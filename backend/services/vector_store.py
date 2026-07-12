import sys
import os
import uuid
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

# Try importing database/models for local running vs module importing
try:
    from database import SessionLocal
    import models
except ImportError:
    pass

# Use sentence-transformers for local embeddings (no Ollama dependency)
_embedding_model = None

def _get_model():
    global _embedding_model
    if _embedding_model is None:
        from sentence_transformers import SentenceTransformer
        # bge-small is fast and lightweight (384-dim), downloads automatically
        _embedding_model = SentenceTransformer('BAAI/bge-small-en-v1.5')
    return _embedding_model


# Try importing database/models for local running vs module importing
try:
    from database import SessionLocal
    import models
except ImportError:
    pass

QDRANT_HOST = "localhost"
QDRANT_PORT = 6333

# Initialize Qdrant Client
qdrant = QdrantClient(QDRANT_HOST, port=QDRANT_PORT)

def init_qdrant_collections():
    """Initializes collections in Qdrant if they don't exist."""
    collections = ["syllabus_chunks", "historical_questions"]
    
    for collection in collections:
        if not qdrant.collection_exists(collection):
            # bge-small-en produces 384-dimensional embeddings
            qdrant.create_collection(
                collection_name=collection,
                vectors_config=VectorParams(size=384, distance=Distance.COSINE),
            )
            print(f"✅ Created Qdrant collection: {collection}")
        else:
            print(f"⚡ Collection '{collection}' already exists.")

def get_embedding(text: str) -> list[float]:
    """Generates embeddings using local sentence-transformers (no Ollama needed)."""
    try:
        model = _get_model()
        embedding = model.encode(text, normalize_embeddings=True)
        return embedding.tolist()
    except Exception as e:
        print(f"❌ Failed to get embedding: {e}")
        return []

def upsert_chunks(chunks: list[dict], collection_name: str = "syllabus_chunks"):
    """
    Takes a list of chunk dictionaries, generates embeddings, and upserts to Qdrant.
    Expected chunk format: {"text": "...", "metadata": {...}}
    """
    points = []
    for i, chunk in enumerate(chunks):
        text = chunk.get("text", "")
        if not text.strip():
            continue
            
        vector = get_embedding(text)
        if vector:
            point_id = str(uuid.uuid4())
            payload = chunk.get("metadata", {})
            payload["content"] = text  # Always store the raw content

            points.append(
                PointStruct(
                    id=point_id,
                    vector=vector,
                    payload=payload
                )
            )
            
    if points:
        print(f"💾 Upserting {len(points)} chunks into Qdrant collection '{collection_name}'...")
        qdrant.upsert(
            collection_name=collection_name,
            points=points
        )
        print("✅ Upsert complete!")
    else:
        print("⚠️ No valid chunks to upsert.")

def search_chunks(query: str, collection_name: str = "syllabus_chunks", limit: int = 3) -> str:
    """
    Searches Qdrant for chunks similar to the query.
    Returns a concatenated string of the chunk contents.
    """
    vector = get_embedding(query)
    if not vector:
        return ""
        
    try:
        result = qdrant.query_points(
            collection_name=collection_name,
            query=vector,
            limit=limit
        )
        search_result = result.points
        
        contexts = []
        for hit in search_result:
            content = hit.payload.get("content", "")
            if content:
                contexts.append(content)
                
        return "\n\n---\n\n".join(contexts)
    except Exception as e:
        print(f"❌ Error searching Qdrant: {e}")
        return ""

if __name__ == "__main__":
    init_qdrant_collections()