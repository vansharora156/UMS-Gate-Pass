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

def reset_all_passwords(new_password):
    db = SessionLocal()
    users = db.query(User).all()
    
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(new_password.encode('utf-8'), salt).decode('utf-8')
    
    for user in users:
        user.password_hash = hashed
        print(f"Password reset for {user.email}")
    
    db.commit()
    db.close()

if __name__ == "__main__":
    reset_all_passwords("vansharora")
