# Docker setup

docker compose down
docker compose up -d

docker exec -it exam_ollama ollama list  
- to see the list of models available






# Backend Setup Instructions

These instructions cover the steps required to set up and run the Data & Intelligence Layer (FastAPI backend and PostgreSQL database).

## 1. Start the Database
The backend relies on the PostgreSQL Docker container from Phase 1. Before running the backend, ensure your Docker container is up and running. 
It should be accessible at `localhost:5432`.

## 2. Environment Setup

### Create a Virtual Environment
Navigate to the `backend` directory and create a new virtual environment:

**Windows:**
```powershell
cd backend
python -m venv venv
```

**macOS/Linux:**
```bash
cd backend
python3 -m venv venv
```

### Activate the Virtual Environment
Activate the environment so that dependencies are installed locally to this project.

**Windows:**
```powershell
.\venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```
*(You should see `(venv)` appear at the start of your terminal prompt).*

## 3. Install Dependencies
With the virtual environment activated, install the required packages using the `requirements.txt` file:

```powershell
pip install -r requirements.txt
```

This installs:
- `fastapi` and `uvicorn` for the web server
- `sqlalchemy` and `psycopg2-binary` for database ORM and connection
- `pydantic` for data validation

## 4. Run the Server
Start the FastAPI server. The `--reload` flag enables auto-reloading when you make code changes.

```powershell
uvicorn main:app --reload
```

## 5. Verify the Setup
Open your browser and navigate to the health-check and database connection endpoints:

- **Health Check:** [http://localhost:8000/](http://localhost:8000/)  
  *Expected Output:* `{"status": "healthy", "service": "Core API"}`
- **Database Test:** [http://localhost:8000/db-test](http://localhost:8000/db-test)  
  *Expected Output:* `{"status": "connected", "total_courses": 0}`

If you encounter a `Connection refused` error on the DB test endpoint, ensure that your PostgreSQL Docker container is running and properly mapped to port 5432.
