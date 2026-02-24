from database import SessionLocal
from models import User

if __name__ == "__main__":
    db = SessionLocal()
    user = db.query(User).filter(User.email == "faculty@test.com").first()
    if user:
        print(f"Before: '{user.role}'")
        user.role = "FACULTY"
        db.commit()
        print(f"After: '{user.role}' - Updated successfully")
    else:
        print("User not found!")
    db.close()
