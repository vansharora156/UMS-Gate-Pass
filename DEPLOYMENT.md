# Deployment Guide: UMS Gate Pass System

This guide explains how to deploy the UMS Gate Pass System to the cloud using **Render** (recommended for beginners).

## 1. Database Setup (Render PostgreSQL)
1. Log in to [Render](https://render.com).
2. Click **New** -> **PostgreSQL**.
3. Name it `ums-gate-pass-db`.
4. Copy the **Internal Database URL** (for the backend) and **External Database URL** (for local testing).

## 2. Backend Deployment (FastAPI)
1. Click **New** -> **Web Service**.
2. Connect your GitHub repository.
3. **Name**: `ums-gate-pass-backend`
4. **Root Directory**: `backend`
5. **Runtime**: `Python`
6. **Build Command**: `pip install -r requirements.txt`
7. **Start Command**: `gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app`
8. **Environment Variables**:
   - `DATABASE_URL`: (Paste your Render PostgreSQL Internal URL here)
   - `SECRET_KEY`: `your_random_secret_key`
   - `ALGORITHM`: `HS256`
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `30`

## 3. Frontend Deployment (Static Site)
1. Click **New** -> **Static Site**.
2. Connect your GitHub repository.
3. **Name**: `ums-gate-pass-frontend`
4. **Root Directory**: `frontend`
5. **Build Command**: (Leave empty)
6. **Publish Directory**: `.`
7. **Production URL**: Copy the URL Render gives you (e.g., `https://ums-gate-pass-frontend.onrender.com`).

## 4. Final Connection
1. Go back to your **Backend Service** settings.
2. Ensure `origins` in `main.py` allows your frontend URL (currently set to `*` which is fine for testing).
3. In `frontend/js/config.js`, update the fallback URL:
   ```javascript
   const API_URL = ... ? "..." : "https://your-backend-name.onrender.com";
   ```
4. Push your changes to GitHub.

## 5. Initialize Production Database
To create tables and seed users in your live database:
1. Locally, update your `.env` with the **External Database URL**.
2. Run:
   ```bash
   python backend/init_db.py
   ```
   (Alternatively, use Render's "Shell" tab to run it directly on the server).
