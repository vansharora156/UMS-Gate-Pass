from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import User
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    DATABASE_URL = "postgresql://postgres:Vansharora03%40@localhost/ums_gate_pass"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def list_users():
    db = SessionLocal()
    users = db.query(User).all()
    print(f"{'ID':<5} {'Email':<30} {'Role':<15} {'Status'}")
    print("-" * 60)
    for u in users:
        print(f"{u.user_id:<5} {u.email:<30} {u.role:<15} {u.status}")
    db.close()

if __name__ == "__main__":
    list_users()
