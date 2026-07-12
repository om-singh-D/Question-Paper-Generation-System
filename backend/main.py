import sys
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

import sys
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Exam Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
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
    course_count = db.query(models.Course).count()
    return {"status": "connected", "total_courses": course_count}

import time
import uuid
import traceback
from typing import List
from pydantic import BaseModel
from fastapi import UploadFile, File, BackgroundTasks

# ── Models ──────────────────────────────────────────────────────────────────

class SectionConfig(BaseModel):
    name: str
    questionCount: int
    marksPerQuestion: int

class Blueprint(BaseModel):
    courseCode: str = "CS-401"
    difficulty: str = "Balanced"
    taxonomy: str = "Understand"
    sections: List[SectionConfig] = []

# ── Upload Syllabus ──────────────────────────────────────────────────────────

@app.post("/api/upload-syllabus")
async def upload_syllabus(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    import shutil, os
    upload_dir = "uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    from services.document_service import process_document
    background_tasks.add_task(process_document, file_path, file.filename)
    return {"status": "success", "filename": file.filename, "message": "Document uploaded and queued for ingestion."}

# ── In-memory job store ──────────────────────────────────────────────────────

generation_jobs = {}

# ── Pipeline ─────────────────────────────────────────────────────────────────

# Bloom levels to cycle through across sections so the paper has variety
BLOOM_LEVELS = ["Remember", "Understand", "Apply", "Analyze", "Evaluate", "Create"]

def generate_one_question(topic: str, bloom_level: str, marks: int, context_hint: str = ""):
    """Runs the LangGraph agent once and returns the final state dict."""
    from services.agent_engine import question_engine, QuestionState
    state = QuestionState(
        unit="Unit 1",
        topic=topic,
        target_bloom=bloom_level,
        target_marks=marks,
        context=context_hint,
        generated_question="",
        actual_bloom="",
        is_valid_bloom=False,
        is_duplicate=False,
        marking_scheme=[],
        generation_attempts=0,
    )
    return question_engine.invoke(state)


def run_pipeline(paper_id: str, blueprint: Blueprint):
    generation_jobs[paper_id] = {"status": "Starting pipeline...", "result": None}

    try:
        from services.pdf_generator import generate_exam_paper
        import os

        pdf_sections = []
        bloom_tracker = {}   # for analytics
        co_counter = {}      # for CO coverage analytics
        section_index = 0

        total_sections = len(blueprint.sections)

        for sec_cfg in blueprint.sections:
            section_index += 1
            sec_name = f"SECTION {sec_cfg.name.upper()}" if not sec_cfg.name.upper().startswith("SECTION") else sec_cfg.name.upper()
            desc = f"Attempt all {sec_cfg.questionCount} questions. Each carries {sec_cfg.marksPerQuestion} mark(s)."

            generation_jobs[paper_id]["status"] = f"Generating {sec_name} ({sec_cfg.questionCount} questions)..."

            import concurrent.futures
            
            # Helper for thread pool mapping
            def process_question(args):
                q_idx, sec_name, bloom, co_label, marks = args
                print(f"  [{sec_name}] Q{q_idx+1}: {bloom} — {marks}M")
                
                # LLM Call
                state = generate_one_question(
                    topic=blueprint.courseCode,
                    bloom_level=bloom,
                    marks=marks,
                )
                
                # Track bloom distribution & CO
                bloom_used = state.get("actual_bloom") or bloom
                
                # Sanitize rubric
                rubric = state.get("marking_scheme", [])
                if isinstance(rubric, dict):
                    rubric = [{"point": k, "marks": v} for k, v in rubric.items()]
                elif not isinstance(rubric, list):
                    rubric = [{"point": "See examiner notes", "marks": marks}]
                
                return {
                    "q_idx": q_idx,
                    "bloom_used": bloom_used,
                    "co_label": co_label,
                    "marks": marks,
                    "question_dict": {
                        "text": state.get("generated_question", f"Question {q_idx+1} for {blueprint.courseCode}"),
                        "marks": marks,
                        "co": co_label,
                        "bloom": bloom_used,
                        "difficulty": blueprint.difficulty,
                        "rubric": rubric,
                    }
                }

            questions = []
            args_list = []
            for q_idx in range(sec_cfg.questionCount):
                bloom = BLOOM_LEVELS[(q_idx + section_index) % len(BLOOM_LEVELS)]
                co_label = f"CO{(q_idx % 4) + 1}"
                args_list.append((q_idx, sec_name, bloom, co_label, sec_cfg.marksPerQuestion))
            
            # Execute in parallel
            with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
                results = list(executor.map(process_question, args_list))
            
            # Sort back by original index and update trackers
            results.sort(key=lambda x: x["q_idx"])
            for res in results:
                bloom_tracker[res["bloom_used"]] = bloom_tracker.get(res["bloom_used"], 0) + 1
                co_counter[res["co_label"]] = co_counter.get(res["co_label"], 0) + res["marks"]
                questions.append(res["question_dict"])

            pdf_sections.append({
                "name": sec_name,
                "description": desc,
                "questions": questions,
            })

        # Compute total marks
        total_marks = sum(
            s.questionCount * s.marksPerQuestion for s in blueprint.sections
        )

        paper_data = {
            "university_name": "EDUASSESS INSTITUTE OF TECHNOLOGY",
            "course_name": blueprint.courseCode,
            "course_code": blueprint.courseCode,
            "semester": "Fall 2026",
            "duration": "3 Hours",
            "max_marks": total_marks,
            "sections": pdf_sections,
        }

        generation_jobs[paper_id]["status"] = "Compiling PDFs..."
        os.makedirs("uploads", exist_ok=True)
        generate_exam_paper(f"uploads/{paper_id}_student.pdf", paper_data, is_faculty_copy=False)
        generate_exam_paper(f"uploads/{paper_id}_faculty.pdf", paper_data, is_faculty_copy=True)

        # Build analytics from actual data
        total_q = sum(len(s["questions"]) for s in pdf_sections)
        max_marks_for_co = max(co_counter.values()) if co_counter else 1
        bloom_distribution = [
            {"level": level, "percentage": round(count / total_q * 100)}
            for level, count in bloom_tracker.items()
        ]
        co_coverage = [
            {"id": co, "name": co, "progress": round(marks / max_marks_for_co * 100)}
            for co, marks in co_counter.items()
        ]

        generation_jobs[paper_id]["status"] = "Complete"
        generation_jobs[paper_id]["result"] = {
            "paperId": paper_id,
            "bloomDistribution": bloom_distribution,
            "coCoverage": co_coverage,
            "totalMarks": total_marks,
            "totalQuestions": total_q,
        }
        print(f"✅ Pipeline complete for paper {paper_id}")

    except Exception as e:
        traceback.print_exc()
        print(f"❌ Pipeline error: {e}")
        generation_jobs[paper_id]["status"] = "Error"
        generation_jobs[paper_id]["error"] = str(e)

# ── Endpoints ────────────────────────────────────────────────────────────────

@app.post("/api/generate-paper")
async def generate_paper(blueprint: Blueprint, background_tasks: BackgroundTasks):
    paper_id = str(uuid.uuid4())
    generation_jobs[paper_id] = {"status": "Queued", "result": None}
    background_tasks.add_task(run_pipeline, paper_id, blueprint)
    return {"status": "started", "paperId": paper_id}

@app.get("/api/paper-status/{paper_id}")
async def paper_status(paper_id: str):
    job = generation_jobs.get(paper_id, {"status": "Unknown"})
    return {"status": job["status"], "paperId": paper_id, "result": job.get("result")}

@app.get("/api/analytics/{paper_id}")
async def paper_analytics(paper_id: str):
    job = generation_jobs.get(paper_id, {})
    result = job.get("result") or {}
    return {
        "paperId": paper_id,
        "coCoverage": result.get("coCoverage", [
            {"id": "CO1", "name": "CO1", "progress": 85},
            {"id": "CO2", "name": "CO2", "progress": 60},
            {"id": "CO3", "name": "CO3", "progress": 100},
            {"id": "CO4", "name": "CO4", "progress": 45},
        ]),
        "bloomDistribution": result.get("bloomDistribution", [
            {"level": "Remember", "percentage": 20},
            {"level": "Understand", "percentage": 30},
            {"level": "Apply", "percentage": 30},
            {"level": "Analyze", "percentage": 20},
        ]),
    }

from fastapi.responses import FileResponse

@app.get("/api/download/{paper_id}")
async def download_paper(paper_id: str, type: str = "faculty"):
    import os
    filename = f"{paper_id}_{type}.pdf"
    filepath = os.path.join("uploads", filename)
    if os.path.exists(filepath):
        return FileResponse(filepath, media_type="application/pdf", filename=filename)
    return {"status": "error", "message": "File not found. Pipeline may still be running."}