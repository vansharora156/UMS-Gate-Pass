import bcrypt
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import User
import os
from dotenv import load_dotenv

load_dotenv("backend/.env")

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def reset_password(email, new_password):
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    if not user:
        print(f"User {email} not found")
        return
    
    salt = bcrypt.gensalt()
    # Explicitly use $2b$ and utf-8
    hashed = bcrypt.hashpw(new_password.encode('utf-8'), salt).decode('utf-8')
    user.password_hash = hashed
    db.commit()
    print(f"Password reset for {email} to {new_password}")
    print(f"New Hash: {hashed}")
    db.close()

if __name__ == "__main__":
    reset_password("student@test.com", "vansharora")
