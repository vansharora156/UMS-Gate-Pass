from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from database import engine, Base
from routers import auth, gate_pass, qr

# Create tables if not exist (though we prefer using the SQL script)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="UMS Gate Pass System")

print("DEBUG: STARTING WITH NEW QR LOGIC")


# CORS
origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(gate_pass.router)
app.include_router(qr.router)

# Serve Frontend
frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend")

# Serve specific HTML files at root for easier navigation
@app.get("/")
async def read_index():
    return FileResponse(os.path.join(frontend_path, "index.html"))

@app.get("/login")
async def login_page():
    return FileResponse(os.path.join(frontend_path, "index.html"))

@app.get("/dashboard_student.html")
async def student_dash():
    return FileResponse(os.path.join(frontend_path, "dashboard_student.html"))

@app.get("/dashboard_faculty.html")
async def faculty_dash():
    return FileResponse(os.path.join(frontend_path, "dashboard_faculty.html"))

@app.get("/dashboard_security.html")
async def security_dash():
    return FileResponse(os.path.join(frontend_path, "dashboard_security.html"))

# Mount the rest of the frontend (css, js, etc.)
app.mount("/", StaticFiles(directory=frontend_path), name="frontend")
