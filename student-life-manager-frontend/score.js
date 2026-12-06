const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

const factorDefinitions = [
    { key: "attendance", label: "Attendance", weight: "30%" },
    { key: "tasks", label: "Task Completion", weight: "25%" },
    { key: "planning", label: "Study Planning", weight: "20%" },
    { key: "finance", label: "Financial Management", weight: "15%" },
    { key: "exams", label: "Exam Preparation", weight: "10%" }
];

function setMessage(message, isError = false) {
    const element = document.getElementById("pageMessage");
    element.textContent = message;
    element.classList.toggle("error", isError);
}

function parseScoreResponse(responseText) {
    const scoreMatch = responseText.match(/STUDENT LIFE SCORE 2\.0:\s*([\d.]+)\/100/);
    if (!scoreMatch) {
        throw new Error("The backend returned an unrecognized score response.");
    }

    const factors = factorDefinitions.map((factor) => {
        const line = new RegExp(`${factor.label.replace(" ", "\\s+")} \\(${factor.weight}\\):\\s*([\\d.]+)`, "i");
        const match = responseText.match(line);
        if (!match) {
            throw new Error(`The backend response is missing ${factor.label}.`);
        }
        return { ...factor, value: Number(match[1]) };
    });

    return { score: Number(scoreMatch[1]), factors };
}

function renderScore(scoreData) {
    const score = Math.max(0, Math.min(100, scoreData.score));
    const degrees = score * 3.6;

    document.getElementById("scoreValue").textContent = scoreData.score.toFixed(2);
    document.getElementById("scoreRing").style.background =
        `conic-gradient(#667eea 0deg, #667eea ${degrees}deg, #e8eafa ${degrees}deg, #e8eafa 360deg)`;
    document.getElementById("scoreLabel").textContent = `${scoreData.score.toFixed(2)} out of 100`;
    document.getElementById("scoreSummary").textContent = "This score is calculated from your current backend records.";
    document.getElementById("factorCount").textContent = `${scoreData.factors.length} factors`;

    document.getElementById("factors").innerHTML = scoreData.factors.map((factor) => {
        const factorValue = Math.max(0, Math.min(100, factor.value));
        return `
            <article class="factor-card">
                <div class="factor-top">
                    <div class="factor-label"><span>${factor.label}</span></div>
                    <span class="factor-value">${factor.value.toFixed(2)}</span>
                </div>
                <div class="factor-weight">Weight: ${factor.weight}</div>
                <div class="factor-bar" aria-label="${factor.label} score ${factor.value} out of 100">
                    <span style="width: ${factorValue}%"></span>
                </div>
            </article>`;
    }).join("");

    document.getElementById("scoreContent").hidden = false;
}

async function loadScore() {
    const refreshButton = document.querySelector(".refresh-btn");
    refreshButton.disabled = true;
    setMessage("Loading your score...");

    try {
        const response = await fetch(`${API_URL}/student-life/${USER_ID}/score`);
        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(responseText || `Unable to load score (${response.status}).`);
        }

        renderScore(parseScoreResponse(responseText));
        setMessage("Score updated from the backend.");
    } catch (error) {
        console.error("Student Life Score error:", error);
        document.getElementById("scoreContent").hidden = true;
        setMessage(error.message || "Unable to load the Student Life Score.", true);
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
        item.classList.toggle("active", item.getAttribute("href") === "score.html");
    });
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

setActiveNavItem();
loadScore();