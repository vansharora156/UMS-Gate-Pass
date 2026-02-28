<div align="center">
  <h1>🏛️ UMS Gate Pass Management System 🚀</h1>
  <p><i>A modern, secure, and blazing-fast system for digital gate pass processing!</i></p>
</div>

---

<div align="center">
  <img src="dashboard.png" alt="Dashboard Preview" width="100%" style="border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
</div>

## ✨ About the Project

Welcome to the **UMS Gate Pass Management System**! Designed to eliminate paper trails and long approval delays, this web app seamlessly tracks, issues, and processes gate passes across campus. Whether you're a student requesting a pass, a faculty member approving it, or a security guard verifying it at the gate—we've got you covered with an intuitive, seamless workflow.

### 🌟 Key Features
- **🔐 Role-Based Portals:** Tailored, feature-rich dashboards for **Students**, **Faculty**, and **Security**.
- **⚡ Instant Approvals:** Faculty can review, approve, or reject gate passes with a single click.
- **🛡️ High Security:** Robust JWT-based authentication ensures your data remains private.
- **📲 QR Code Integration:** Instant ticket validity verification for security personnel.
- **🎨 Modern UI/UX:** A beautifully clean, responsive, and mobile-friendly interface.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
|-----------|------------|-------------|
| **Backend** | ![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi) | High-performance async Python framework. |
| **Database**| ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql) | Reliable relational data storage. |
| **ORM**     | ![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-black?style=flat) | Powerful Object-Relational Mapping. |
| **Frontend**| ![HTML5 & CSS3 & JS](https://img.shields.io/badge/Vanilla_Web-E34F26?style=flat&logo=html5) | Fast, lightweight vanilla web stack. |

---

## 🚀 Quick Start Guide

### 1️⃣ Prerequisites
- **Python 3.8+** installed on your system.
- **PostgreSQL** installed and running on your local machine.

### 2️⃣ Database Setup
1. Create a fresh PostgreSQL database named `ums_gate_pass`.
2. Run our automated migration script to create tables and seed default users:
   ```bash
   python backend/init_db.py
   ```

### 3️⃣ Backend Setup
1. Navigate into the `backend` folder:
   ```bash
   cd backend
   ```
2. Set up your Python virtual environment (highly recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the blazing-fast API server:
   ```bash
   python -m uvicorn main:app --reload
   ```
   > **Tip:** The API will be active at `http://localhost:8000`. You can test endpoints live at our interactive **[Swagger UI Docs](http://localhost:8000/docs)**!

### 4️⃣ Frontend Setup
1. Navigate to the `frontend` folder.
2. Spin up a local HTTP server:
   ```bash
   python -m http.server 5500
   ```
3. Open `http://localhost:5500` in your browser and enjoy! 🎉

---

## 🔑 Default Sandbox Users

Want to test it out instantly? The default password for **ALL** seeded sandbox users is securely set to: **`vansharora`**

| Role | Login Email | Purpose |
|------|-------------|---------|
| 🎓 **Student** | `student@test.com` | Create gate pass requests. |
| 👨‍🏫 **Faculty** | `faculty@test.com` | Review and approve/reject passes. |
| 👮 **Security** | `security@test.com` | Scan QR codes & verify exits. |

*(Note: In a production environment, always use the secure registration endpoints!)*

---

<p align="center">
  <i>Built with ❤️ by <a href="https://github.com/vansharora156">Vansh Arora</a></i>
</p>
