from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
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

@app.get("/")
def read_root():
    return {"message": "Welcome to UMS Gate Pass System API"}
