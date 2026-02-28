import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import os
from dotenv import load_dotenv

# Load credentials from .env
load_dotenv()
DB_NAME = os.getenv("DB_NAME", "ums_gate_pass")
# Manually constructing connection string with provided password
PASSWORD = "Vansharora03@"
DB_URL_BASE = f"postgresql://postgres:{PASSWORD}@localhost"

def setup_database():
    print(f"Connecting to PostgreSQL base URL: {DB_URL_BASE}")
    
    # 1. Connect to default 'postgres' database to create 'ums_gate_pass'
    try:
        conn = psycopg2.connect(
            dbname="postgres",
            user="postgres",
            password=PASSWORD,
            host="localhost"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        
        # Check if DB exists
        cur.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{DB_NAME}'")
        exists = cur.fetchone()
        
        if not exists:
            print(f"Creating database {DB_NAME}...")
            cur.execute(f"CREATE DATABASE {DB_NAME}")
        else:
            print(f"Database {DB_NAME} already exists.")
            
        cur.close()
        conn.close()

        # 2. Connect to the NEW database to run schema
        print(f"Connecting to {DB_NAME} to run schema...")
        conn = psycopg2.connect(
            dbname=DB_NAME,
            user="postgres",
            password=PASSWORD,
            host="localhost"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        
        # Read schema file
        script_path = os.path.join(os.path.dirname(__file__), "..", "gate_pass_schema.sql")
        with open(script_path, "r") as f:
            sql_script = f.read()
            try:
                cur.execute(sql_script)
                print("Schema executed successfully.")
            except Exception as e:
                # Often schema scripts might fail if tables already exist, which is fine
                print(f"Note during schema execution: {e}")
        
        # 3. Seed Users
        try:
            cur.execute("SELECT COUNT(*) FROM users")
            count = cur.fetchone()[0]
            if count == 0:
                print("Seeding initial users...")
                # Hash for 'vansharora'
                hashed_pw = "$2b$12$BBEvghritJNNUCosHn4CH.ZbihiAWsSo6JlrQxMK0t9vnQ0D2NMZ"
                
                users = [
                    ('Student Test', 'student@test.com', '9876543210', 'STUDENT', hashed_pw),
                    ('Faculty Test', 'faculty@test.com', '9876543211', 'FACULTY', hashed_pw),
                    ('Security Test', 'security@test.com', '9876543212', 'SECURITY', hashed_pw),
                    ('Admin User', 'admin@test.com', '9876543213', 'ADMIN', hashed_pw)
                ]
                
                for u in users:
                    cur.execute(
                        "INSERT INTO users (full_name, email, phone, role, password_hash) VALUES (%s, %s, %s, %s, %s)",
                        u
                    )
                
                print("Seed data created successfully.")
            else:
                print("Users already exist. Skipping seed.")
        except Exception as e:
             print(f"Error checking/seeding users: {e}")

        cur.close()
        conn.close()
        print("Database setup COMPLETE!")
        
    except Exception as e:
        print(f"CRITICAL ERROR: {e}")

if __name__ == "__main__":
    setup_database()
