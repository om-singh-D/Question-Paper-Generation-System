# Trigger reload
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models
from database import engine, get_db

# Creates all tables in Postgres
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Exam Platform API")

# Configure CORS so your Next.js app can securely query the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "healthy", "service": "Core API"}

@app.get("/db-test")
def test_db_connection(db: Session = Depends(get_db)):
    # Simple query to ensure the DB connection is active
    course_count = db.query(models.Course).count()
    return {"status": "connected", "total_courses": course_count}

import time
import uuid
from pydantic import BaseModel
from fastapi import UploadFile, File, BackgroundTasks

class Blueprint(BaseModel):
    courseCode: str = "PHYS101"
    totalMarks: int = 100
    difficulty: str = "Balanced"
    taxonomy: str = "bloom"

@app.post("/api/upload-syllabus")
async def upload_syllabus(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    import shutil
    import os
    
    # Save the uploaded file temporarily
    upload_dir = "uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Queue the document processing in the background so API responds quickly
    from services.document_service import process_document
    background_tasks.add_task(process_document, file_path, file.filename)
    
    return {"status": "success", "filename": file.filename, "message": "Document uploaded and queued for ingestion."}

# In-memory store for generation jobs (use Redis in prod)
generation_jobs = {}

def run_pipeline(paper_id: str, blueprint: Blueprint):
    from services.agent_engine import question_engine, QuestionState
    import time
    
    generation_jobs[paper_id] = {"status": "Extracting concepts...", "result": None}
    time.sleep(1) # simulate delay
    
    # Initialize state
    initial_state = QuestionState(
        unit="Unit 1",
        topic=blueprint.courseCode,
        target_bloom=blueprint.taxonomy,
        target_marks=blueprint.totalMarks,
        context="",
        generated_question="",
        actual_bloom="",
        is_valid_bloom=False,
        is_duplicate=False,
        marking_scheme=[],
        generation_attempts=0
    )
    
    generation_jobs[paper_id]["status"] = "Validating Bloom Level..."
    
    try:
        # Run graph
        final_state = question_engine.invoke(initial_state)
        generation_jobs[paper_id]["status"] = "Generating drafting scheme..."
        time.sleep(1)
        
        # Generate PDFs
        from services.pdf_generator import generate_exam_paper
        import os
        
        paper_data = {
            "university_name": "EDUASSESS INSTITUTE OF TECHNOLOGY",
            "course_name": blueprint.courseCode,
            "course_code": blueprint.courseCode,
            "semester": "Fall 2026",
            "duration": "3 Hours",
            "max_marks": blueprint.totalMarks,
            "sections": [
                {
                    "name": "SECTION A",
                    "description": "Auto-generated questions.",
                    "questions": [
                        {
                            "text": final_state["generated_question"],
                            "marks": final_state["target_marks"],
                            "co": "CO1",
                            "bloom": final_state["actual_bloom"],
                            "difficulty": blueprint.difficulty,
                            "rubric": final_state["marking_scheme"]
                        }
                    ]
                }
            ]
        }
        
        os.makedirs("uploads", exist_ok=True)
        generate_exam_paper(f"uploads/{paper_id}_student.pdf", paper_data, is_faculty_copy=False)
        generate_exam_paper(f"uploads/{paper_id}_faculty.pdf", paper_data, is_faculty_copy=True)
        
        generation_jobs[paper_id]["status"] = "Complete"
        generation_jobs[paper_id]["result"] = final_state
    except Exception as e:
        print(f"Pipeline error: {e}")
        generation_jobs[paper_id]["status"] = "Error"

@app.post("/api/generate-paper")
async def generate_paper(blueprint: Blueprint, background_tasks: BackgroundTasks):
    paper_id = str(uuid.uuid4())
    generation_jobs[paper_id] = {"status": "Queued", "result": None}
    background_tasks.add_task(run_pipeline, paper_id, blueprint)
    return {"status": "started", "paperId": paper_id, "message": "Multi-agent generation pipeline initiated."}

@app.get("/api/paper-status/{paper_id}")
async def paper_status(paper_id: str):
    job = generation_jobs.get(paper_id, {"status": "Unknown"})
    return {"status": job["status"], "paperId": paper_id}

@app.get("/api/analytics/{paper_id}")
async def paper_analytics(paper_id: str):
    job = generation_jobs.get(paper_id, {})
    # Mocking Analytics response for Recharts based on generated data or defaults
    return {
        "paperId": paper_id,
        "coCoverage": [
            {"id": "CO1", "name": "Kinematics", "progress": 85},
            {"id": "CO2", "name": "Dynamics", "progress": 60},
            {"id": "CO3", "name": "Energy", "progress": 100},
            {"id": "CO4", "name": "Momentum", "progress": 45}
        ],
        "bloomDistribution": [
            {"level": "Remember", "percentage": 20},
            {"level": "Understand", "percentage": 30},
            {"level": "Apply", "percentage": 30},
            {"level": "Analyze", "percentage": 20},
        ]
    }

from fastapi.responses import FileResponse

@app.get("/api/download/{paper_id}")
async def download_paper(paper_id: str, type: str = "faculty"):
    import os
    # Serve the generated PDF
    filename = f"{paper_id}_{type}.pdf"
    filepath = os.path.join("uploads", filename)
    
    if os.path.exists(filepath):
        return FileResponse(filepath, media_type="application/pdf", filename=filename)
    
    return {"status": "error", "message": "File not found"}