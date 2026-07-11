import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

import requests
import uuid
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from sqlalchemy.orm import Session
from database import SessionLocal
import models

# Configuration
OLLAMA_URL = "http://localhost:11434/api/embeddings"
EMBEDDING_MODEL = "bge-m3"
QDRANT_HOST = "localhost"
QDRANT_PORT = 6333

# Initialize Qdrant Client
qdrant = QdrantClient(QDRANT_HOST, port=QDRANT_PORT)

def init_qdrant_collections():
    """Initializes collections in Qdrant if they don't exist."""
    collections = ["syllabus_chunks", "historical_questions"]
    
    for collection in collections:
        if not qdrant.collection_exists(collection):
            # BGE-M3 produces 1024-dimensional embeddings
            qdrant.create_collection(
                collection_name=collection,
                vectors_config=VectorParams(size=1024, distance=Distance.COSINE),
            )
            print(f"✅ Created Qdrant collection: {collection}")
        else:
            print(f"⚡ Collection '{collection}' already exists.")

def get_embedding(text: str) -> list[float]:
    """Calls local Ollama to generate embeddings using BGE-M3."""
    payload = {
        "model": EMBEDDING_MODEL,
        "prompt": text
    }
    response = requests.post(OLLAMA_URL, json=payload)
    if response.status_code == 200:
        return response.json().get("embedding", [])
    else:
        print(f"❌ Failed to get embedding: {response.text}")
        return []

def embed_and_store_syllabus():
    """Fetches topics from Postgres, embeds them, and stores in Qdrant."""
    print("🔍 Fetching syllabus data from PostgreSQL...")
    db = SessionLocal()
    
    try:
        # Fetch all topics with their parent unit and course
        topics = db.query(models.Topic).all()
        points = []

        for topic in topics:
            unit = topic.unit
            course = unit.course
            
            # Create a rich text representation for the embedding
            chunk_text = f"Course: {course.course_name}. Unit {unit.unit_number}: {unit.title}. Topic: {topic.topic_name}"
            
            print(f"Generating embedding for: {topic.topic_name}")
            vector = get_embedding(chunk_text)
            
            if vector:
                point_id = str(uuid.uuid4())
                points.append(
                    PointStruct(
                        id=point_id,
                        vector=vector,
                        payload={
                            "course_id": course.id,
                            "unit_id": unit.id,
                            "topic_id": topic.id,
                            "course_name": course.course_name,
                            "unit_title": unit.title,
                            "topic_name": topic.topic_name,
                            "content": chunk_text
                        }
                    )
                )

        if points:
            print(f"💾 Upserting {len(points)} chunks into Qdrant...")
            qdrant.upsert(
                collection_name="syllabus_chunks",
                points=points
            )
            print("✅ Syllabus embedding complete!")
        else:
            print("⚠️ No topics found to embed.")

    finally:
        db.close()

if __name__ == "__main__":
    init_qdrant_collections()
    # Uncomment the line below to run the embedding pipeline after you have data in Postgres
    embed_and_store_syllabus()