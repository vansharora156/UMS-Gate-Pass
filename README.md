# UMS Gate Pass Management System

## Prerequisites
- PostgreSQL installed and running.
- Python 3.8+ installed.

## Database Setup
1. Create a database named `ums_gate_pass` in PostgreSQL.
2. Run the SQL script `gate_pass_schema.sql` to create the tables.
   ```bash
   python backend/init_db.py
   ```
   (This script will create the database, tables, and seed initial users).

## Backend Setup
1. Navigate to the `backend` directory.
   ```bash
   cd backend
   ```
2. Create a virtual environment (optional but recommended).
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies.
   ```bash
   pip install -r requirements.txt
   ```
4. Run the server.
   ```bash
   uvicorn main:app --reload
   ```
   The API will be available at `http://localhost:8000`.
   Swagger UI is at `http://localhost:8000/docs`.

## Frontend
1. Open `frontend/index.html` in your browser.
2. You can use a simple HTTP server (e.g., Live Server in VS Code) for better experience.

## Default Users
The default password for ALL seeded users is: **vansharora**

| Role      | Email               | Password   |
|-----------|---------------------|------------|
| Student   | student@test.com    | vansharora |
| Faculty   | faculty@test.com    | vansharora |
| Security  | security@test.com   | vansharora |

Note: Use the registration endpoint or a bcrypt generator for real passwords.
