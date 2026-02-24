// For local development:
// const API_URL = "http://127.0.0.1:8000";

// For production (Render):
// Replace 'your-app-name' with your actual Render service name
const API_URL = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? `http://${window.location.hostname}:8000`
    : "https://ums-backend-v1.loca.lt"; // Updated backend tunnel URL
