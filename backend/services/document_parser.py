import json
import requests
from docling.document_converter import DocumentConverter
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models

# Ensure tables exist
models.Base.metadata.create_all(bind=engine)

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"

def extract_text_with_docling(pdf_path: str) -> str:
    """Converts a messy PDF into clean Markdown using Docling."""
    print(f"Parsing {pdf_path} with Docling...")
    converter = DocumentConverter()
    result = converter.convert(pdf_path)
    return result.document.export_to_markdown()

def structure_syllabus_with_llm(markdown_content: str) -> dict:
    """Uses local Qwen model to convert Markdown into strictly formatted JSON."""
    print("Structuring data with Qwen3...")
    
    prompt = f"""
    You are an expert academic data extractor. Convert the following syllabus markdown into a strict JSON object.
    Do not include any text outside the JSON block.
    
    Expected Format:
    {{
      "course_code": "CS401",
      "course_name": "Artificial Intelligence",
      "semester": 6,
      "units": [
        {{
          "unit_number": 1,
          "title": "Introduction to AI",
          "topics": ["Search Algorithms", "Knowledge Representation"]
        }}
      ],
      "outcomes": [
        {{"co_code": "CO1", "description": "Understand search algorithms"}}
      ]
    }}

    Syllabus Markdown:
    {markdown_content}
    """

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "format": "json" # Forces Ollama to return valid JSON
    }

    response = requests.post(OLLAMA_URL, json=payload)
    response_data = response.json()
    
    try:
        return json.loads(response_data["response"])
    except json.JSONDecodeError:
        print("Failed to parse LLM response into JSON.")
        return {}

def ingest_to_db(structured_data: dict, db: Session):
    """Inserts the structured JSON into the PostgreSQL database."""
    print("Saving structured data to PostgreSQL...")
    
    # 1. Create Course
    course = models.Course(
        course_code=structured_data.get("course_code", "UNKNOWN"),
        course_name=structured_data.get("course_name", "Unknown Course"),
        semester=structured_data.get("semester", 1)
    )
    db.add(course)
    db.commit()
    db.refresh(course)

    # 2. Create Course Outcomes (COs)
    for co in structured_data.get("outcomes", []):
        db_co = models.CourseOutcome(
            course_id=course.id,
            co_code=co.get("co_code"),
            description=co.get("description")
        )
        db.add(db_co)

    # 3. Create Units and Topics
    for unit in structured_data.get("units", []):
        db_unit = models.Unit(
            course_id=course.id,
            unit_number=unit.get("unit_number"),
            title=unit.get("title")
        )
        db.add(db_unit)
        db.commit()
        db.refresh(db_unit)

        for topic_name in unit.get("topics", []):
            db_topic = models.Topic(
                unit_id=db_unit.id,
                topic_name=topic_name
            )
            db.add(db_topic)

    db.commit()
    print(f"Successfully ingested {course.course_code} into the database.")

def process_syllabus(pdf_path: str):
    """Main execution pipeline."""
    db = SessionLocal()
    try:
        markdown_text = extract_text_with_docling(pdf_path)
        structured_json = structure_syllabus_with_llm(markdown_text)
        
        if structured_json:
            ingest_to_db(structured_json, db)
    finally:
        db.close()

if __name__ == "__main__":
    import os
    # Provide the exact relative path to the pdf
    pdf_path = os.path.join(os.path.dirname(__file__), "Om_Resume_061126.pdf")
    process_syllabus(pdf_path)
    pass