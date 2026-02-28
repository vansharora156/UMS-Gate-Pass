// Load UI Utils
if (!document.querySelector('script[src="js/ui-utils.js"]')) {
    const uijs = document.createElement('script');
    uijs.src = 'js/ui-utils.js';
    document.head.appendChild(uijs);
}

let allRequests = []; // Store data for client-side filtering

document.addEventListener("DOMContentLoaded", () => {
    // Initial load: Approvals
    const token = localStorage.getItem("token");
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (!['FACULTY', 'ADMIN', 'WARDEN'].includes(payload.role)) {
                alert("Access Denied: You are logged in as " + payload.role + ". Please login as Faculty.");
                localStorage.removeItem("token");
                window.location.href = "index.html";
                return;
            }
            // Update Sidebar Profile
            document.querySelector('.user-profile-mini .user-avatar').textContent = (payload.sub || "F").charAt(0).toUpperCase();
            document.querySelector('.user-profile-mini div div:first-child').textContent = payload.sub || "Faculty";

        } catch (e) {
            console.error("Invalid token", e);
            localStorage.removeItem("token");
            window.location.href = "index.html";
        }
    }

    loadRequests('PENDING');

    // Sidebar navigation logic
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            // Check if feature is "coming soon" (temporary check)
            if (link.getAttribute('onclick')) return;

            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const view = link.getAttribute('data-view');
            document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
            document.getElementById(`view-${view}`).classList.add('active');

            if (view === 'approvals') {
                loadRequests('PENDING');
            } else if (view === 'history') {
                loadRequests(); // Load ALL (no status filter)
            } else if (view === 'analytics') {
                loadAnalytics();
            }
        });
    });
});

let statusChartInstance = null;
let typeChartInstance = null;

async function loadAnalytics() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/gate-passes/analytics`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
            console.error("Failed to load analytics");
            return;
        }

        const data = await response.json();

        // Update stats cards
        document.getElementById('ana-total').textContent = data.total_requests;
        document.getElementById('ana-approved').textContent = data.status_counts.APPROVED || 0;
        document.getElementById('ana-pending').textContent = data.status_counts.PENDING || 0;

        // Render Charts
        renderStatusChart(data.status_counts);
        renderTypeChart(data.type_counts);
        if (data.requests_by_day) renderDailyChart(data.requests_by_day);
        if (data.outcome_counts) renderOutcomeChart(data.outcome_counts);
        if (data.reason_counts) renderReasonChart(data.reason_counts);
        if (data.rejection_remarks_counts) renderRejectionChart(data.rejection_remarks_counts);
        if (data.top_students_counts) renderStudentChart(data.top_students_counts);

    } catch (e) {
        console.error("Error loading analytics", e);
    }
}

function renderStatusChart(statusCounts) {
    const ctx = document.getElementById('statusChart').getContext('2d');

    if (statusChartInstance) {
        statusChartInstance.destroy();
    }

    const labels = Object.keys(statusCounts);
    const values = Object.values(statusCounts);
    const colors = {
        'APPROVED': '#48bb78',
        'PENDING': '#ecc94b',
        'REJECTED': '#f56565',
        'CANCELLED': '#a0aec0'
    };

    const bgColors = labels.map(l => colors[l] || '#cbd5e0');

    statusChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: bgColors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderTypeChart(typeCounts) {
    const ctx = document.getElementById('typeChart').getContext('2d');

    if (typeChartInstance) {
        typeChartInstance.destroy();
    }

    const labels = Object.keys(typeCounts).map(l => l.replace('_', ' '));
    const values = Object.values(typeCounts);

    typeChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Pass Requests by Type',
                data: values,
                backgroundColor: '#4facfe',
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

let dailyChartInstance = null;
let outcomeChartInstance = null;

function renderDailyChart(dailyData) {
    const ctx = document.getElementById('dailyChart').getContext('2d');
    if (dailyChartInstance) dailyChartInstance.destroy();

    const sortedDates = Object.keys(dailyData).sort();
    const values = sortedDates.map(d => dailyData[d]);

    dailyChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedDates,
            datasets: [{
                label: 'Requests',
                data: values,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
        }
    });
}

function renderOutcomeChart(outcomeData) {
    const ctx = document.getElementById('outcomeChart').getContext('2d');
    if (outcomeChartInstance) outcomeChartInstance.destroy();

    const labels = Object.keys(outcomeData);
    const values = Object.values(outcomeData);

    outcomeChartInstance = new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    'rgba(72, 187, 120, 0.6)',
                    'rgba(245, 101, 101, 0.6)',
                    'rgba(66, 153, 225, 0.6)'
                ]
            }]
        },
    });
}

let reasonChartInstance = null;
let rejectionChartInstance = null;

function renderReasonChart(reasonData) {
    const ctx = document.getElementById('reasonChart').getContext('2d');
    if (reasonChartInstance) reasonChartInstance.destroy();

    const labels = Object.keys(reasonData);
    const values = Object.values(reasonData);

    reasonChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Pass Reasons',
                data: values,
                backgroundColor: '#a78bfa',
                borderRadius: 5
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderRejectionChart(rejectionData) {
    const ctx = document.getElementById('rejectionChart').getContext('2d');
    if (rejectionChartInstance) rejectionChartInstance.destroy();

    const labels = Object.keys(rejectionData);
    const values = Object.values(rejectionData);

    rejectionChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#f87171', '#fb923c', '#fbbf24', '#facc15', '#a3e635'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

let studentChartInstance = null;

function renderStudentChart(studentData) {
    const ctx = document.getElementById('studentChart').getContext('2d');
    if (studentChartInstance) studentChartInstance.destroy();

    const labels = Object.keys(studentData);
    const values = Object.values(studentData);

    studentChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Pass Count',
                data: values,
                backgroundColor: '#fbbf24',
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
        }
    });
}

async function loadRequests(status = null) {
    const listId = status === 'PENDING' ? "requestsList" : "historyList";
    const list = document.getElementById(listId);
    if (!list) return;

    // Use spinner depending on view type
    list.innerHTML = status === 'PENDING' ?
        `<div style="grid-column: 1/-1; text-align: center;"><p>Loading...</p></div>` :
        `<tr><td colspan="7" style="text-align: center; padding: 20px;">Loading history...</td></tr>`;

    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        let url = `${API_URL}/gate-passes/`;
        // For History/Full view, fetches all by default
        // For Approvals view, we append PENDING
        if (status === 'PENDING') {
            url += `?status=PENDING`;
        }

        console.log(`Fetching ${url}`);
        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${token}`, "Cache-Control": "no-cache" }
        });

        if (!response.ok) {
            const detail = await response.text();
            if (typeof ui !== 'undefined') ui.showToast(`Error: ${detail}`, "error");
            list.innerHTML = status === 'PENDING' ? `<p style="color:red">Failed.</p>` : `<tr><td colspan="7">Failed to load.</td></tr>`;
            return;
        }

        const requests = await response.json();

        if (status === 'PENDING') {
            renderRequests(requests, listId, false); // Render cards for pending
        } else {
            // For History: Store all data and trigger filter
            allRequests = requests;
            filterRequests(); // Initial render with filters
        }

    } catch (e) {
        console.error("Network Error", e);
        if (typeof ui !== 'undefined') ui.showToast("Network connection error", "error");
        list.innerHTML = `<p style="color:red">Network error.</p>`;
    }
}

function renderRequests(requests, containerId, readOnly = false) {
    // This function handles the "Cards" view for Approvals (PENDING)
    const list = document.getElementById(containerId);
    if (!list) return;

    if (requests.length === 0) {
        list.innerHTML = "<p>No records found.</p>";
        return;
    }

    list.innerHTML = requests.map(req => `
        <div class="pass-card" style="background:#fff; border:1px solid #ddd; padding:15px; margin-bottom:10px; border-radius:5px; flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                 <h3 style="margin:0; font-size:1.1rem;">#${req.pass_id} - ${req.pass_type.replace('_', ' ')}</h3>
                 <span class="status-${req.status.toLowerCase()}">${req.status}</span>
            </div>
            <div style="font-size:0.95rem; color:#4a5568; margin-bottom:10px;">
                <p><strong>Student ID:</strong> ${req.student_id}</p>
                <p><strong>Reason:</strong> ${req.reason}</p>
                <p><i class="far fa-calendar-alt"></i> <strong>From:</strong> ${new Date(req.from_datetime).toLocaleString()}</p>
                <p><i class="far fa-clock"></i> <strong>Return:</strong> ${new Date(req.expected_return).toLocaleString()}</p>
            </div>
            ${!readOnly && req.status === 'PENDING' ? `
            <div style="display:flex; gap:10px; margin-top:10px;">
                <button onclick="updateStatus(${req.pass_id}, 'APPROVED')" class="ripple-target" style="flex:1; background-color:#48bb78; color:white; padding:8px; border:none; border-radius:4px; cursor:pointer;">
                    <i class="fas fa-check"></i> Approve
                </button>
                <button onclick="updateStatus(${req.pass_id}, 'REJECTED')" class="ripple-target" style="flex:1; background-color:#f56565; color:white; padding:8px; border:none; border-radius:4px; cursor:pointer;">
                    <i class="fas fa-times"></i> Reject
                </button>
            </div>
            ` : ''}
        </div>
    `).join("");
}

function filterRequests() {
    const searchInput = document.getElementById('searchInput');
    const statusSelect = document.getElementById('statusFilter');
    const typeSelect = document.getElementById('typeFilter');

    // Safety check if elements exist (History view might not be active)
    if (!searchInput || !statusSelect || !typeSelect) return;

    const search = searchInput.value.toLowerCase();
    const statusFilter = statusSelect.value;
    const typeFilter = typeSelect.value;

    const filtered = allRequests.filter(req => {
        const matchesSearch = (req.student_id.toString().includes(search) || req.reason.toLowerCase().includes(search));
        const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
        const matchesType = typeFilter === 'ALL' || req.pass_type === typeFilter;
        return matchesSearch && matchesStatus && matchesType;
    });

    renderRequestTable(filtered);
}

function renderRequestTable(requests) {
    const tbody = document.getElementById('historyList');
    const noResults = document.getElementById('noResults');
    if (!tbody) return;

    if (requests.length === 0) {
        tbody.innerHTML = '';
        if (noResults) noResults.style.display = 'block';
        return;
    }

    if (noResults) noResults.style.display = 'none';

    tbody.innerHTML = requests.map(req => `
        <tr style="border-bottom: 1px solid #f7fafc;">
            <td style="padding: 15px;">#${req.pass_id}</td>
            <td style="padding: 15px; font-weight: 500;">${req.student_id}</td>
            <td style="padding: 15px;">
                <span style="font-size: 0.85rem; padding: 4px 8px; background: #ebf8ff; color: #2b6cb0; border-radius: 4px;">
                    ${req.pass_type.replace('_', ' ')}
                </span>
            </td>
            <td style="padding: 15px; width: 25%;">${req.reason}</td>
            <td style="padding: 15px; font-size: 0.9rem; color: #718096;">
                <div>From: ${new Date(req.from_datetime).toLocaleString()}</div>
                <div>To: ${new Date(req.expected_return).toLocaleString()}</div>
            </td>
            <td style="padding: 15px;">
                <span class="status-${req.status.toLowerCase()}">${req.status}</span>
            </td>
            <td style="padding: 15px; font-size: 0.85rem; color: #718096; max-width: 150px;">
                ${req.remarks || '<span style="color: #cbd5e0;">No remarks</span>'}
            </td>
            <td style="padding: 15px;">
                ${req.status === 'APPROVED' ?
            `<button onclick="showQR(${req.pass_id})" style="background: none; border: none; color: #4299e1; cursor: pointer; font-size: 1.1rem;" title="View QR">
                        <i class="fas fa-qrcode"></i>
                    </button>` :
            `<span style="color: #cbd5e0;">-</span>`
        }
            </td>
        </tr>
    `).join("");
}

function exportToCSV() {
    if (!allRequests || allRequests.length === 0) {
        if (typeof ui !== 'undefined') ui.showToast("No data to export", "info");
        else alert("No data to export");
        return;
    }

    // Header
    let csv = "Pass ID,Student ID,Type,Reason,From,To,Status,Remarks\n";

    // Filter rows based on current view
    const searchInput = document.getElementById('searchInput');
    const statusSelect = document.getElementById('statusFilter');
    const typeSelect = document.getElementById('typeFilter');

    let filtered = allRequests;
    if (searchInput && statusSelect && typeSelect) {
        const search = searchInput.value.toLowerCase();
        const statusFilter = statusSelect.value;
        const typeFilter = typeSelect.value;
        filtered = allRequests.filter(req => {
            const matchesSearch = (req.student_id.toString().includes(search) || req.reason.toLowerCase().includes(search));
            const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
            const matchesType = typeFilter === 'ALL' || req.pass_type === typeFilter;
            return matchesSearch && matchesStatus && matchesType;
        });
    }

    // Generate CSV
    filtered.forEach(req => {
        const row = [
            req.pass_id,
            req.student_id,
            req.pass_type,
            `"${req.reason.replace(/"/g, '""')}"`, // Escape quotes
            new Date(req.from_datetime).toISOString(),
            new Date(req.expected_return).toISOString(),
            req.status,
            `"${(req.remarks || "").replace(/"/g, '""')}"`
        ];
        csv += row.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ums_gate_passes_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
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
            ui.showToast(`Request ${decision.toLowerCase()} successfully!`, 'success');
            loadRequests('PENDING'); // Reload approvals list
        } else {
            const err = await response.text();
            ui.showToast(`Error: ${err}`, 'error');
        }
    } catch (e) {
        ui.showToast(`Network Error: ${e.message}`, 'error');
    }
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "index.html";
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
            // Reuse the QR Modal from the HTML (if exists) or create one
            let modal = document.getElementById("qrModal");
            if (!modal) {
                // If modal doesn't exist in faculty dashboard, create it dynamically
                modal = document.createElement('div');
                modal.id = 'qrModal';
                modal.className = 'modal';
                modal.innerHTML = `
                    <div class="modal-content">
                        <span class="close" onclick="document.getElementById('qrModal').style.display='none'">&times;</span>
                        <h2 style="margin-bottom: 1rem;">Gate Pass QR Code</h2>
                        <div id="qrCodeContainer" style="margin:20px auto; display: flex; justify-content: center;"></div>
                        <p style="color: #718096;">Scan this at the security gate for entry/exit.</p>
                    </div>
                 `;
                document.body.appendChild(modal);
                // Add basic modal css if missing
                if (!document.getElementById('modal-css-inject')) {
                    const style = document.createElement('style');
                    style.id = 'modal-css-inject';
                    style.innerHTML = `
                        .modal { display: none; position: fixed; z-index: 1000; left: 0; top: 0; width: 100%; height: 100%; overflow: auto; background-color: rgba(0,0,0,0.4); }
                        .modal-content { background-color: #fefefe; margin: 15% auto; padding: 20px; border: 1px solid #888; width: 80%; max-width: 400px; border-radius: 10px; text-align: center; }
                        .close { color: #aaa; float: right; font-size: 28px; font-weight: bold; cursor: pointer; }
                        .close:hover { color: black; }
                     `;
                    document.head.appendChild(style);
                }
                // Load QRCode.js if missing
                if (typeof QRCode === 'undefined') {
                    const script = document.createElement('script');
                    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
                    script.onload = () => showQR(passId); // Retry after load
                    document.head.appendChild(script);
                    return;
                }
            }

            modal.style.display = "block";
            const container = document.getElementById("qrCodeContainer");
            container.innerHTML = "";
            new QRCode(container, qrData);
        } else {
            const err = await response.text(); // Get specific error
            if (typeof ui !== 'undefined') ui.showToast(`Failed to generate QR: ${err}`, "error");
            else alert(`Failed to generate QR: ${err}`);
        }
    } catch (e) {
        console.error("Error QR", e);
        if (typeof ui !== 'undefined') ui.showToast("Network error generating QR", "error");
    }
}
