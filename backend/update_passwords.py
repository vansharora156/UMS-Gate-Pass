import bcrypt
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import User
import os
import getpass
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("Error: DATABASE_URL not found in .env")
    exit(1)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def update_all_passwords(new_password: str):
    print(f"Generating hash for: {new_password}")
    try:
        # Use python-bcrypt directly
        password_bytes = new_password.encode('utf-8')
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(password_bytes, salt).decode('utf-8')
        print(f"Generated hash: {hashed_password}")
    except Exception as e:
        print(f"Error generating hash: {e}")
        return

    db = SessionLocal()
    try:
        users = db.query(User).all()
        print(f"Found {len(users)} users. Updating passwords...")
        
        for user in users:
            user.password_hash = hashed_password
            print(f"Updated user: {user.email}")
            
        db.commit()
        print("All passwords updated successfully!")
    except Exception as e:
        print(f"Error updating database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":

    try:
        password = getpass.getpass("Enter new password for all users: ")
        confirm_password = getpass.getpass("Confirm new password: ")
        
        if password != confirm_password:
            print("Error: Passwords do not match!")
            exit(1)
            
        if not password:
            print("Error: Password cannot be empty!")
            exit(1)
            
        confirm = input(f"Are you sure you want to update ALL user passwords to '{password}'? (y/N): ")
        if confirm.lower() != 'y':
            print("Operation cancelled.")
            exit(0)
            
        update_all_passwords(password)
    except KeyboardInterrupt:
        print("\nOperation cancelled.")
        exit(0)
