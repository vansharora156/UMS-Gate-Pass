# 🏫 UMS Gate Pass System - Walkthrough

Welcome to the **University Management System (UMS) Gate Pass System**. This project is a modern, digital solution designed to replace traditional paper-based gate passes with a secure, QR-code-driven workflow.

---

## 🚀 1. The Core Objective
The system is built to manage student movement in and out of the campus. It ensures accountability, improves security, and provides administrators with powerful data insights—all through a single, easy-to-use web interface.

---

## 👥 2. User Roles & Portals

### 🎓 Student Portal
Students are the primary users of the system.
- **Request Pass:** Students can apply for 3 types of passes:
    - **Day Pass:** For short errands (must return the same day).
    - **Night Pass:** For staying out overnight (returns the next day).
    - **Emergency Pass:** For urgent medical or personal reasons.
- **Gate Pass Quotas:** Each student has a monthly limit (e.g., 10 Day Passes, 5 Night Passes).
- **QR Code Identity:** Once a pass is approved, the student receives a dynamic QR code used for "scanning out" at the gate.
- **History:** A list of past requests with feedback (remarks) from teachers.

### 👨‍🏫 Faculty/Admin Portal
Faculty members act as the gatekeepers.
- **Approvals:** A real-time stream of pending requests. They can review the student's reason and either `Approve` or `Reject` it.
- **Analytics:** A high-impact dashboard with charts (Status distribution, Requests per day, Top reasons) to monitor campus trends.
- **Data Export:** Capability to export logs to CSV for official university records.

### 🛡️ Security Portal
Security officers at the gate use this mobile-friendly tool.
- **Live Scanner:** A built-in camera scanner that reads student QR codes.
- **Automated Logging:** The system automatically detects if a student is **Exiting** or **Entering** and timestamps the log instantly.
- **Instant Validation:** Checks if the pass is actually approved and valid before letting the student through.

---

## 🛠️ 3. How the System Works (Step-by-Step)

1.  **Application:** Student applies for a "Day Pass" at 2:00 PM to go to the market.
2.  **Validation:** The system checks if it's after 7:00 PM (if so, it blocks the Day Pass and suggests a Night Pass).
3.  **Faculty Review:** The Faculty sees the request, reads "Market visit," and clicks **Approve**.
4.  **QR Generation:** The student's dashboard updates. They click **"View QR"** and show it to the guard at the main gate.
5.  **Exit Scan:** Guard scans the QR. The system logs: *[Student Name] - EXIT - 2:15 PM*. 
6.  **Entry Scan:** When the student returns, the guard scans the same QR. The system logs: *[Student Name] - ENTRY - 6:00 PM*.

---

## 💻 4. Technical Architecture

### 🛡️ Backend (Python/FastAPI)
- **FastAPI:** Handles all API requests asynchronously (very fast).
- **PostgreSQL:** A professional-grade database storing Users, Roles, and every single Gate Log.
- **JWT Auth:** Secure "token-based" login system.
- **Static Serving:** The backend is configured to serve the entire website, making it easy to deploy.

### 🎨 Frontend (HTML/CSS/JS)
- **Modern UI:** Uses "Glassmorphism" (semi-transparent blurred panels) and a vibrant blue/purple theme.
- **Responsive:** Works on both desktops (for Faculty) and mobile phones (for Security).
- **Chart.js:** Powers the interactive graphs on the Analytics dashboard.
- **Ngrok:** Makes the local development site live on a public URL for real-world testing.

---

## 🔑 5. Getting Started (Default Logins)
All test users have the password: **vansharora**

| Role | Email | Best For... |
| :--- | :--- | :--- |
| **Student** | `student@test.com` | Applying for passes & viewing QR codes. |
| **Faculty** | `faculty@test.com` | Approving requests & viewing Analytics charts. |
| **Security** | `security@test.com` | Using the camera to scan and log entries. |

---

*This system ensures a safer, more transparent, and fully digital campus experience!*
