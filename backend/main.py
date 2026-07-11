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
    allow_origins=["http://localhost:3000"], # Next.js local server port
    allow_credentials=True,
    allow_methods=["*"], # Allows GET, POST, PUT, DELETE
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