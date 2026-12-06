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

function renderInsights(insights) {
    const list = document.getElementById("insightList");
    list.innerHTML = "";
    document.getElementById("insightCount").textContent = `${insights.length} insight${insights.length === 1 ? "" : "s"}`;
    document.getElementById("insightsContent").hidden = false;

    if (insights.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "insight-text";
        emptyMessage.textContent = "No new insights available.";
        list.appendChild(emptyMessage);
        return;
    }

    insights.forEach((insight, index) => {
        const card = document.createElement("article");
        card.className = "insight-card";

        const number = document.createElement("span");
        number.className = "insight-number";
        number.textContent = String(index + 1);

        const text = document.createElement("p");
        text.className = "insight-text";
        text.textContent = insight;

        card.append(number, text);
        list.appendChild(card);
    });

}

async function loadInsights() {
    const refreshButton = document.querySelector(".refresh-btn");
    refreshButton.disabled = true;
    setMessage("Loading your insights...");

    try {
        const response = await fetch(`${API_URL}/smart-insights/${USER_ID}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(Array.isArray(data) ? data.join(" ") : "Unable to load Smart Insights.");
        }

        if (!Array.isArray(data) || !data.every((insight) => typeof insight === "string")) {
            throw new Error("The backend returned an unrecognized Smart Insights response.");
        }

        renderInsights(data);
        setMessage("Insights updated from the backend.");
    } catch (error) {
        console.error("Smart Insights error:", error);
        document.getElementById("insightsContent").hidden = true;
        setMessage(error.message || "Unable to load Smart Insights.", true);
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
        item.classList.toggle("active", item.getAttribute("href") === "insights.html");
    });
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

setActiveNavItem();
loadInsights();