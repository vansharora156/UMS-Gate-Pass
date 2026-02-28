// Load UI Utils if not already loaded
if (!document.querySelector('script[src="js/ui-utils.js"]')) {
    const uijs = document.createElement('script');
    uijs.src = 'js/ui-utils.js';
    document.head.appendChild(uijs);
}

let passesData = [];

document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "index.html";
        return;
    }

    // Initialize Navigation
    setupNavigation();

    // Load User Profile (decode JWT)
    loadProfile(token);

    // Initial check for restrictions
    checkPassRestrictions();

    // Fetch Stats and Passes
    fetchDashboardData(token);

    // Handle Request Form
    setupRequestForm(token);
});

async function fetchDashboardData(token) {
    try {
        // Fetch Passes
        const passesResp = await fetch(`${API_URL}/gate-passes/`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        passesData = await passesResp.json();

        // Fetch Stats (Quotas)
        const statsResp = await fetch(`${API_URL}/gate-passes/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const stats = await statsResp.json();

        // Update Stats UI
        updateStats(stats);

        // Render Views
        renderRecentActivity(passesData);
        renderHistory(passesData);

    } catch (e) {
        console.error("Error fetching data", e);
        if (typeof ui !== 'undefined') ui.showToast("Failed to load dashboard data", "error");
    }
}

function checkPassRestrictions() {
    const dayPassOption = document.querySelector('#passType option[value="DAY_PASS"]');
    if (!dayPassOption) return;

    // Check IST time roughly (browser time is usually fine for local use)
    const now = new Date();
    const currentHour = now.getHours();

    if (currentHour >= 19) {
        dayPassOption.disabled = true;
        dayPassOption.textContent = "Day Pass (Unavailable after 7 PM)";

        // If currently selected, switch to next available
        const select = document.getElementById('passType');
        if (select.value === "DAY_PASS") {
            select.value = "NIGHT_PASS";
        }
    }
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            link.classList.add('active');

            // Hide all views
            document.querySelectorAll('.view-section').forEach(view => {
                view.classList.remove('active');
            });

            // Show target view
            const viewId = link.getAttribute('data-view');
            document.getElementById(`view-${viewId}`).classList.add('active');
        });
    });
}

function loadProfile(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        document.getElementById('userName').textContent = payload.sub || "Student";
        document.getElementById('profileName').textContent = payload.sub || "Student Name";
        document.getElementById('profileEmail').textContent = payload.sub || "student@example.com"; // JWT might not have email, using sub as fallback
        document.getElementById('profileRole').textContent = payload.role;

        // Initials for avatar
        const initial = (payload.sub || "S").charAt(0).toUpperCase();
        document.getElementById('userAvatar').textContent = initial;
    } catch (e) {
        console.error("Invalid token", e);
    }
}

function updateStats(stats) {
    document.getElementById('totalPasses').textContent = stats.total_passes;
    document.getElementById('approvedPasses').textContent = stats.approved_passes;

    // Day Leaves Left
    document.getElementById('dayLeavesLeft').textContent = `${stats.day_leaves_left}/${stats.max_day_leaves}`;

    // Night Leaves Left
    document.getElementById('nightLeavesLeft').textContent = `${stats.night_leaves_left}/${stats.max_night_leaves}`;
}

function renderRecentActivity(passes) {
    const list = document.getElementById("recentActivityList");
    // Sort by requested_at desc and take top 5
    const recent = [...passes].sort((a, b) => new Date(b.requested_at) - new Date(a.requested_at)).slice(0, 5);

    if (recent.length === 0) {
        list.innerHTML = "<p>No recent activity.</p>";
        return;
    }

    list.innerHTML = recent.map(pass => `
        <div style="background: white; padding: 1rem; border-radius: 10px; margin-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid ${pass.status === 'REJECTED' ? '#f56565' : 'var(--primary-color)'};">
            <div style="flex: 1;">
                <h4 style="margin: 0;">${pass.pass_type.replace('_', ' ')}</h4>
                <p style="margin: 0; font-size: 0.8rem; color: #718096;">${new Date(pass.requested_at || pass.from_datetime).toLocaleDateString()}</p>
                ${pass.status === 'REJECTED' && pass.remarks ? `<p style="margin: 5px 0 0 0; font-size: 0.75rem; color: #e53e3e;"><strong>Note:</strong> ${pass.remarks}</p>` : ''}
            </div>
            <span class="status-${pass.status.toLowerCase()}">${pass.status}</span>
        </div>
    `).join("");
}

function renderHistory(passes) {
    const list = document.getElementById("passesList");
    if (passes.length === 0) {
        list.innerHTML = "<p>No active passes.</p>";
        return;
    }

    list.innerHTML = passes.map(pass => `
        <div class="pass-card">
            <div style="flex: 1;">
                <h3 style="font-size: 1.1rem; color: #2d3748;">${pass.pass_type.replace('_', ' ')}</h3>
                <p style="font-size: 1rem; color: #4a5568;"><strong>Reason:</strong> ${pass.reason}</p>
                <div style="margin: 0.8rem 0; font-size: 0.85rem; color: #718096;">
                    <i class="far fa-calendar-alt"></i> <strong>From:</strong> ${new Date(pass.from_datetime).toLocaleString()}<br>
                    <i class="far fa-clock"></i> <strong>Return:</strong> ${new Date(pass.expected_return).toLocaleString()}
                </div>
                ${pass.remarks ? `
                    <div style="margin-top: 10px; padding: 10px; background: #f7fafc; border-radius: 8px; border-left: 3px solid #cbd5e0;">
                        <p style="font-size: 0.9rem; color: #4a5568; margin: 0;"><strong>Feedback:</strong> ${pass.remarks}</p>
                    </div>
                ` : ''}
            </div>
            <div style="text-align: right; min-width: 120px;">
                <p style="margin-bottom: 0.5rem;">Status: <span class="status-${pass.status.toLowerCase()}">${pass.status}</span></p>
                ${pass.status === "APPROVED" ?
            `<button class="ripple-target" style="padding: 8px 15px; font-size: 0.85rem;" onclick="showQR(${pass.pass_id})"><i class="fas fa-qrcode"></i> View QR</button>`
            : ""}
            </div>
        </div>
    `).join("");
}

function setupRequestForm(token) {
    document.getElementById("passForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const passType = document.getElementById("passType").value;
        const reason = document.getElementById("reason").value;
        const fromTime = document.getElementById("fromTime").value;
        const returnTime = document.getElementById("returnTime").value;

        // Frontend Policy Validation
        if (passType === "DAY_PASS") {
            const retDate = new Date(returnTime);
            if (retDate.getHours() >= 19) {
                if (typeof ui !== 'undefined') {
                    ui.showToast("Day Passes must return by 7 PM. Please select Night Pass instead.", "error");
                } else {
                    alert("Day Passes must return by 7 PM.");
                }
                return;
            }
        }

        try {
            const response = await fetch(`${API_URL}/gate-passes/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    pass_type: passType,
                    reason: reason,
                    from_datetime: fromTime,
                    expected_return: returnTime
                })
            });

            if (response.ok) {
                if (typeof ui !== 'undefined') {
                    ui.showToast("Pass requested successfully!", "success");
                } else {
                    alert("Pass requested!");
                }

                // Clear form
                document.getElementById("passForm").reset();

                // Refresh Data
                fetchDashboardData(token);

                // Switch to History View
                document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

                document.getElementById('view-history').classList.add('active');
                document.querySelector('[data-view="history"]').classList.add('active');

            } else {
                const err = await response.json();
                if (typeof ui !== 'undefined') {
                    ui.showToast(err.detail || "Request failed", "error");
                } else {
                    alert("Error: " + err.detail);
                }
            }
        } catch (e) {
            console.error("Error requesting pass", e);
            if (typeof ui !== 'undefined') ui.showToast("Network error", "error");
        }
    });
}

async function showQR(passId) {
    const token = localStorage.getItem("token");
    try {
        const response = await fetch(`${API_URL}/qr/generate/${passId}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
            const qrData = await response.json();
            document.getElementById("qrModal").style.display = "block";
            const container = document.getElementById("qrCodeContainer");
            container.innerHTML = "";
            new QRCode(container, qrData);
        } else {
            if (typeof ui !== 'undefined') ui.showToast("Failed to generate QR", "error");
            else alert("Failed to generate QR");
        }
    } catch (e) {
        console.error("Error QR", e);
    }
}

function closeModal() {
    document.getElementById("qrModal").style.display = "none";
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "index.html";
}
