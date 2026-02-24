const uijs = document.createElement('script');
uijs.src = 'js/ui-utils.js';
document.head.appendChild(uijs);

const API_URL = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? `http://${window.location.hostname}:8000`
    : "https://ums-gate-pass-backend.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const errorDiv = document.getElementById("error-message");
            const loginBtn = document.getElementById("loginBtn");

            // Clear previous errors
            errorDiv.textContent = "";

            // Set loading state
            const originalBtnContent = loginBtn.innerHTML;
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            loginBtn.style.opacity = "0.7";
            loginBtn.style.cursor = "not-allowed";

            try {
                const formData = new URLSearchParams();
                formData.append('username', email); // OAuth2 expects username
                formData.append('password', password);

                console.log("Sending login request to:", `${API_URL}/auth/login`);

                const response = await fetch(`${API_URL}/auth/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: formData,
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    let errorMessage = "Login failed (Server Error)";
                    try {
                        const errorJson = JSON.parse(errorText);
                        errorMessage = errorJson.detail || "Invalid credentials";
                    } catch (e) {
                        console.error("Could not parse error JSON:", errorText);
                        if (response.status === 401) errorMessage = "Invalid credentials";
                    }
                    throw new Error(errorMessage);
                }

                const data = await response.json();
                localStorage.setItem("token", data.access_token);

                // Decode token to get role (simple check, better done securily but this is MVP)
                const payload = JSON.parse(atob(data.access_token.split('.')[1]));

                // Add a small delay to show the success state/spinner for a smoother UX
                loginBtn.innerHTML = '<i class="fas fa-check"></i> Success!';
                loginBtn.style.background = "#48bb78"; // Green color

                setTimeout(() => {
                    if (payload.role === "STUDENT") {
                        window.location.href = "dashboard_student.html";
                    } else if (["FACULTY", "ADMIN", "WARDEN"].includes(payload.role)) {
                        window.location.href = "dashboard_faculty.html";
                    } else if (payload.role === "SECURITY") {
                        window.location.href = "dashboard_security.html";
                    } else {
                        window.location.href = "index.html"; // Unknown role
                    }
                }, 800);

            } catch (error) {
                console.error("Login failed:", error);

                // Show fancy error toast
                if (typeof ui !== 'undefined') {
                    ui.showToast(error.message, 'error');
                } else {
                    errorDiv.textContent = error.message;
                }

                // Shake animation for error
                loginForm.classList.add('shake');
                setTimeout(() => loginForm.classList.remove('shake'), 500);

                // Reset button
                loginBtn.disabled = false;
                loginBtn.innerHTML = originalBtnContent;
                loginBtn.style.opacity = "1";
                loginBtn.style.cursor = "pointer";
            }
        });
    }

    // Check auth on protected pages
    if (window.location.pathname.includes("dashboard")) {
        const token = localStorage.getItem("token");
        if (!token) {
            window.location.href = "index.html";
        }
    }
});
