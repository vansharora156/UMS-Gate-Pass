import os
import sys
import bcrypt
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Add backend to path to import models
sys.path.append(os.path.join(os.getcwd(), 'backend'))
import models

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    DATABASE_URL = "postgresql://postgres:Vansharora03%40@localhost/ums_gate_pass"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def create_student2():
    db = SessionLocal()
    email = "student2@test.com"
    full_name = "Jane Smith" # Example name
    password = "password123"
    
    # Check if user already exists
    exists = db.query(models.User).filter(models.User.email == email).first()
    if exists:
        print(f"User {email} already exists.")
        db.close()
        return

    # Use raw bcrypt
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(password_bytes, salt).decode('utf-8')

    new_user = models.User(
        full_name=full_name,
        email=email,
        role="STUDENT",
        password_hash=hashed_password,
        status="ACTIVE"
    )
    db.add(new_user)
    db.commit()
    print(f"User {email} created successfully with password: {password}")
    db.close()

if __name__ == "__main__":
    create_student2()
