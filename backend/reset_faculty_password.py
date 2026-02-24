from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import User
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def reset_password():
    db = SessionLocal()
    user = db.query(User).filter(User.email == "faculty@test.com").first()
    if user:
        # Use simple bcrypt hash
        hashed = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode('utf-8')
        user.password_hash = hashed
        db.commit()
        print("Password reset for faculty@test.com using bcrypt directly")
    else:
        print("User not found")
    db.close()

if __name__ == "__main__":
    reset_password()
