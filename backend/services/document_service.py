import os
import shutil
from pathlib import Path
from docling.document_converter import DocumentConverter
from langchain_text_splitters import RecursiveCharacterTextSplitter
from .vector_store import upsert_chunks, init_qdrant_collections

def _safe_init():
    try:
        init_qdrant_collections()
    except Exception as e:
        print(f"⚠️  Qdrant init skipped at startup: {e}")

_safe_init()

def process_document(file_path: str, filename: str):
    """
    Parses a PDF using Docling, chunks it with LangChain, and stores it in Qdrant.
    """
    print(f"📄 Processing document: {filename}")
    
    # 1. Parse with Docling
    print("🔄 Converting PDF to Markdown with Docling...")
    converter = DocumentConverter()
    result = converter.convert(file_path)
    markdown_content = result.document.export_to_markdown()
    
    if not markdown_content:
        raise ValueError("Docling failed to extract any text.")
        
    print(f"✅ Extraction complete. Got {len(markdown_content)} characters.")

    # 2. Chunk the Markdown
    print("✂️ Chunking text...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
        is_separator_regex=False,
    )
    
    texts = text_splitter.split_text(markdown_content)
    print(f"🔪 Split into {len(texts)} chunks.")

    # 3. Format chunks for vector store
    chunks_for_db = []
    for i, text in enumerate(texts):
        chunks_for_db.append({
            "text": text,
            "metadata": {
                "source_file": filename,
                "chunk_index": i
            }
        })

    # 4. Upsert to Qdrant (using local Ollama BGE-M3 for embeddings)
    upsert_chunks(chunks_for_db, collection_name="syllabus_chunks")
    print(f"🎉 Successfully ingested {filename} into vector store.")
    
    return len(texts)
