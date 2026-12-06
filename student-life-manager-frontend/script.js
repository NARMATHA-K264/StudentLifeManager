const API_URL = "http://localhost:8081";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";
    message.style.color = "#333";

    try {

        const response = await fetch(`${API_URL}/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.text();

        if (response.ok && result.startsWith("Login successful")) {

            message.textContent = result;
            message.style.color = "green";

            const usersResponse = await fetch(`${API_URL}/users`);
            const users = await usersResponse.json();
            const authenticatedUser = Array.isArray(users)
                ? users.find((user) => String(user.email).toLowerCase() === email.toLowerCase())
                : null;

            if (!usersResponse.ok || !authenticatedUser || !Number.isInteger(authenticatedUser.id)) {
                throw new Error("Login succeeded, but the authenticated user could not be resolved.");
            }

            localStorage.setItem("userEmail", email);
            localStorage.setItem("userId", String(authenticatedUser.id));

            window.location.href = "dashboard.html";

        } else {

            message.textContent = result;
            message.style.color = "red";
        }

    } catch (error) {

        console.error("Login error:", error);

        message.textContent =
            "Cannot connect to backend. Make sure Spring Boot is running.";

        message.style.color = "red";
    }
});