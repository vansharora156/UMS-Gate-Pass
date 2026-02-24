from database import SessionLocal
from models import User

if __name__ == "__main__":
    db = SessionLocal()
    for u in db.query(User).all():
        print(f"ID:{u.user_id} E:{u.email} R:{u.role}")
    db.close()
