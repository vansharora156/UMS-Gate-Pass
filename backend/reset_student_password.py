from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import User
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    DATABASE_URL = "postgresql://postgres:Vansharora03%40@localhost/ums_gate_pass"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def reset_password(email, new_password="password123"):
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    if user:
        # Use simple bcrypt hash
        hashed = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        user.password_hash = hashed
        db.commit()
        print(f"Password reset for {email} to '{new_password}'")
    else:
        print(f"User {email} not found")
    db.close()

if __name__ == "__main__":
    reset_password("student@test.com")
