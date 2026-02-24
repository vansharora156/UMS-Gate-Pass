const API_URL = "http://127.0.0.1:8000";

document.addEventListener("DOMContentLoaded", () => {
    loadRequests();
});

async function loadRequests() {
    console.log("Loading requests...");
    const token = localStorage.getItem("token");
    if (!token) {
        console.warn("No token found. Redirecting...");
        window.location.href = "index.html";
        return;
    }

    const list = document.getElementById("requestsList");
    if (list) list.innerHTML = "<p>Loading pending requests...</p>";

    try {
        console.log(`Fetching ${API_URL}/gate-passes/`);
        const response = await fetch(`${API_URL}/gate-passes/`, {
            headers: { Authorization: `Bearer ${token}`, "Cache-Control": "no-cache" }
        });

        if (!response.ok) {
            const detail = await response.text();
            console.error("Fetch failed", response.status, detail);
            if (list) list.innerHTML = `<div style="color:red; border:1px solid red; padding:10px;">
                <h3>Error Loading Requests</h3>
                <p>Status: ${response.status}</p>
                <p>Backend Message: ${detail}</p>
             </div>`;
            return;
        }

        const requests = await response.json();
        console.log("Requests loaded:", requests);
        renderRequests(requests);

    } catch (e) {
        console.error("Network Error", e);
        if (list) list.innerHTML = `<div style="color:red; border:1px solid red; padding:10px;">
            <h3>Connection Error</h3>
            <p>${e.message}</p>
            <p>Ensure backend is running at ${API_URL}</p>
        </div>`;
    }
}

function renderRequests(requests) {
    const list = document.getElementById("requestsList");
    if (!list) return;

    if (!Array.isArray(requests)) {
        console.error("Expected array, got:", requests);
        list.innerHTML = "<p style='color:red'>Invalid data format received from server.</p>";
        return;
    }

    if (requests.length === 0) {
        list.innerHTML = "<p>No pending requests.</p>";
        return;
    }

    list.innerHTML = requests.map(req => `
        <div class="pass-card" style="background:#fff; border:1px solid #ddd; padding:15px; margin-bottom:10px; border-radius:5px;">
            <div>
                <h3>Student ID: ${req.student_id}</h3>
                <p>Type: <strong>${req.pass_type}</strong></p>
                <p>Reason: ${req.reason}</p>
                <p>From: ${new Date(req.from_datetime).toLocaleString()}</p>
                <p>Return: ${new Date(req.expected_return).toLocaleString()}</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:5px;">
                <button onclick="updateStatus(${req.pass_id}, 'APPROVED')" style="background-color:green; color:white; padding:8px; border:none; border-radius:4px; cursor:pointer;">Approve</button>
                <button onclick="updateStatus(${req.pass_id}, 'REJECTED')" style="background-color:red; color:white; padding:8px; border:none; border-radius:4px; cursor:pointer;">Reject</button>
            </div>
        </div>
    `).join("");
}

async function updateStatus(passId, decision) {
    const token = localStorage.getItem("token");
    const remarks = prompt("Enter remarks (optional):");
    if (remarks === null) return; // User cancelled

    try {
        const response = await fetch(`${API_URL}/gate-passes/${passId}/approve`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ decision, remarks })
        });

        if (response.ok) {
            alert("Status updated successfully!");
            loadRequests();
        } else {
            const err = await response.text();
            alert("Error: " + err);
        }
    } catch (e) {
        alert("Network Error: " + e.message);
    }
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "index.html";
}
