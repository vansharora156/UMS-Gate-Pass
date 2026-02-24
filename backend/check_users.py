from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import User
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

users = db.query(User).all()
print(f"{'ID':<5} {'Email':<30} {'Role':<15} {'Name'}")
print("-" * 60)
for user in users:
    print(f"{user.user_id:<5} {user.email:<30} {user.role:<15} {user.full_name}")

db.close()
