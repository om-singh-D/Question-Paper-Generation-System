# EduAssess AI Question Engine: Demonstration Guide

This document provides a step-by-step guide to starting up the entire platform for your final-year presentation and demonstration. It covers all the microservices required to run the AI orchestrator locally.

## Prerequisites Ensure

1.  **Ollama** is installed on your PC.
2.  **Docker Desktop** is installed and running (for Qdrant).
3.  **Python 3.9+** and **Node.js 18+** are installed.

---

## Step 1: Start the AI Models (Ollama)

The system relies on local LLMs for generation and embedding to ensure data privacy.

1.  Open a new terminal.
2.  Ensure Ollama is running in the background.
3.  If this is your first time, pull the required models:
    ```bash
    ollama pull qwen3:8b
    ollama pull bge-m3
    ```
*(Note: As per project constraints, `qwen3:8b` is used directly from your host machine.)*

---

## Step 2: Start the Vector Database (Qdrant)

Qdrant stores the semantic chunks of the uploaded syllabus for Retrieval-Augmented Generation (RAG).

1.  Open a new terminal.
2.  Run the official Qdrant Docker container:
    ```bash
    docker run -p 6333:6333 -p 6334:6334 -v qdrant_storage:/qdrant/storage:z qdrant/qdrant
    ```
3.  Verify it is running by navigating to `http://localhost:6333/dashboard` in your browser.

---

## Step 3: Start the Backend (FastAPI & LangGraph)

The backend handles Docling ingestion, LangGraph multi-agent orchestration, and ReportLab PDF generation.

1.  Open a new terminal and navigate to the project root.
2.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
3.  Activate the virtual environment (assuming it was already created, otherwise run `python -m venv venv`):
    ```bash
    # On Windows:
    venv\Scripts\activate
    ```
4.  Install dependencies (if not already done):
    ```bash
    pip install -r requirements.txt
    ```
5.  Start the FastAPI server:
    ```bash
    uvicorn main:app --reload --port 8001
    ```
6.  The backend will be live at `http://127.0.0.1:8001`. You can view the API documentation at `http://127.0.0.1:8001/docs`.

---

## Step 4: Start the Frontend (Next.js)

The interactive Next.js dashboard provides the Drag-and-Drop interface and Recharts analytics.

1.  Open a new terminal and navigate to the project root.
2.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
3.  Install node modules (if not already done):
    ```bash
    npm install
    ```
4.  Start the development server:
    ```bash
    npm run dev
    ```
5.  The platform will be live at `http://localhost:3000`.

---

## 🎬 Demonstration Flow (The "Golden Path")

Once all 4 services are running, follow this script for a flawless presentation:

1.  **Open the Application:** Open your browser and navigate to `http://localhost:3000`. Show the sleek "AI Exam Orchestrator" landing page.
2.  **Ingest Knowledge:** 
    *   Drag and drop a sample PDF syllabus into the **Knowledge Base Ingestion** dropzone. 
    *   Click *Extract & Vectorize Knowledge*. 
    *   *Talking Point:* "Under the hood, IBM's Docling is parsing this complex document, LangChain is chunking it, and it's being embedded into our Qdrant vector database."
3.  **Define Blueprint:** 
    *   Scroll down to the **Exam Blueprint** section.
    *   Enter a Course Code (e.g., `CS-401`).
    *   Adjust the number of sections or marks.
    *   Click *Assemble Examination Paper*.
    *   *Talking Point:* "This triggers our LangGraph multi-agent pipeline. Agent 1 fetches syllabus context. Agent 2 generates the questions using the local Qwen3 model. Agent 3 validates the Bloom's Taxonomy."
4.  **View Analytics:** 
    *   Wait for the pipeline to finish. The UI will seamlessly transition to the **Analytics View**.
    *   *Talking Point:* "The orchestrator has finished. We can see our institutional compliance metrics visualized here via Recharts, proving the generated exam covers our Course Outcomes and Bloom's distribution."
5.  **Download PDF:** 
    *   Click the **Faculty Copy (Rubric)** button.
    *   Open the downloaded PDF.
    *   *Talking Point:* "Finally, ReportLab dynamically compiled the AI's JSON output into this university-grade PDF, complete with the generated grading rubric and CO mappings for the faculty."
