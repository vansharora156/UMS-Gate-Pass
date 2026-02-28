let html5QrCode;

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "index.html";
        return;
    }

    // Load User Profile
    const payload = JSON.parse(atob(token.split('.')[1]));
    document.getElementById('userName').textContent = payload.sub || "Security Officer";

    // Setup Navigation
    setupNavigation();

    // Start Scanner
    startScanner();
});

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            document.querySelectorAll('.view-section').forEach(view => {
                view.classList.remove('active');
            });

            const viewId = link.getAttribute('data-view');
            document.getElementById(`view-${viewId}`).classList.add('active');

            if (viewId === 'scanner') {
                startScanner();
            } else {
                if (html5QrCode) html5QrCode.stop().catch(console.error);
                if (viewId === 'logs') loadRecentLogs();
            }
        });
    });
}

function startScanner() {
    if (html5QrCode && html5QrCode.isScanning) return;

    html5QrCode = new Html5Qrcode("reader");
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    html5QrCode.start(
        { facingMode: "environment" },
        config,
        onScanSuccess,
        onScanFailure
    ).catch(err => {
        console.error("Scanner start error:", err);
        // Fallback or alert if camera access denied
    });
}

async function onScanSuccess(decodedText, decodedResult) {
    if (html5QrCode) {
        await html5QrCode.stop().catch(console.error);
    }

    const token = localStorage.getItem("token");
    try {
        const response = await fetch(`${API_URL}/qr/scan?qr_data=${encodeURIComponent(decodedText)}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
        });

        const data = await response.json();

        if (response.ok) {
            showScanResult(data);
            if (typeof ui !== 'undefined') ui.showToast(`${data.type} Logged for ${data.student_name}`, "success");
        } else {
            if (typeof ui !== 'undefined') ui.showToast(data.detail || "Scan Failed", "error");
            resetScanner();
        }
    } catch (e) {
        console.error("Scan API error", e);
        if (typeof ui !== 'undefined') ui.showToast("Network Error", "error");
        resetScanner();
    }
}

function onScanFailure(error) {
    // silently ignore scan failures
}

function showScanResult(data) {
    document.getElementById("reader").style.display = "none";
    document.getElementById("scan-result").style.display = "block";

    document.getElementById("student-name").textContent = data.student_name;
    document.getElementById("pass-details").textContent = `${data.pass_type.replace('_', ' ')} | ${data.reason}`;

    const badge = document.getElementById("scan-status-badge");
    badge.textContent = `${data.type} LOGGED`;
    badge.style.background = data.type === "EXIT" ? "rgba(245, 101, 101, 0.2)" : "rgba(72, 187, 120, 0.2)";
    badge.style.color = data.type === "EXIT" ? "#e53e3e" : "#38a169";
}

function resetScanner() {
    document.getElementById("scan-result").style.display = "none";
    document.getElementById("reader").style.display = "block";
    startScanner();
}

async function loadRecentLogs() {
    // This would ideally be a new endpoint, but we can reuse list passes if needed
    // For now, let's keep it empty or try a mock list
    const list = document.getElementById("scanLogsList");
    list.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem; color: #718096;">History feature coming soon.</td></tr>';
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "index.html";
}
