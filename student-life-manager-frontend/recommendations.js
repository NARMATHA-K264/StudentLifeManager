const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

function setMessage(message, isError = false) {
    const element = document.getElementById("pageMessage");
    element.textContent = message;
    element.classList.toggle("error", isError);
}

function renderRecommendations(recommendations) {
    const list = document.getElementById("recommendationList");
    list.innerHTML = "";
    document.getElementById("recommendationCount").textContent =
        `${recommendations.length} recommendation${recommendations.length === 1 ? "" : "s"}`;
    document.getElementById("recommendationsContent").hidden = false;

    if (recommendations.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "recommendation-text";
        emptyMessage.textContent = "No recommendations available.";
        list.appendChild(emptyMessage);
        return;
    }

    recommendations.forEach((recommendation, index) => {
        const card = document.createElement("article");
        card.className = "recommendation-card";

        const number = document.createElement("span");
        number.className = "recommendation-number";
        number.textContent = String(index + 1);

        const text = document.createElement("p");
        text.className = "recommendation-text";
        text.textContent = recommendation;

        card.append(number, text);
        list.appendChild(card);
    });
}

async function loadRecommendations() {
    const refreshButton = document.querySelector(".refresh-btn");
    refreshButton.disabled = true;
    setMessage("Loading your recommendations...");

    try {
        const response = await fetch(`${API_URL}/recommendations/${USER_ID}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(Array.isArray(data) ? data.join(" ") : "Unable to load recommendations.");
        }

        if (!Array.isArray(data) || !data.every((recommendation) => typeof recommendation === "string")) {
            throw new Error("The backend returned an unrecognized recommendations response.");
        }

        renderRecommendations(data);
        setMessage("Recommendations updated from the backend.");
    } catch (error) {
        console.error("Recommendations error:", error);
        document.getElementById("recommendationsContent").hidden = true;
        setMessage(error.message || "Unable to load recommendations.", true);
    } finally {
        refreshButton.disabled = false;
    }
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function logout() {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    window.location.href = "index.html";
}

function setActiveNavItem() {
    document.querySelectorAll(".nav-item").forEach((item) => {
        item.classList.toggle("active", item.getAttribute("href") === "recommendations.html");
    });
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

setActiveNavItem();
loadRecommendations();