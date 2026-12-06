const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

const pageMessage = document.getElementById("pageMessage");
const performanceContent = document.getElementById("performanceContent");

function setMessage(message, isError = false) {
    pageMessage.textContent = message;
    pageMessage.classList.toggle("error", isError);
}

async function loadPerformance() {
    const refreshButton = document.querySelector(".refresh-btn");
    refreshButton.disabled = true;
    performanceContent.hidden = true;
    setMessage("Loading performance...");

    try {
        const response = await fetch(`${API_URL}/performance/${USER_ID}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load performance analytics from the backend.");
        }

        renderPerformance(data);
        performanceContent.hidden = false;
        setMessage("Performance updated from the backend.");
    } catch (error) {
        console.error("Performance error:", error);
        setMessage(error.message || "Unable to load performance analytics.", true);
    } finally {
        refreshButton.disabled = false;
    }
}

function renderPerformance(data) {
    document.getElementById("studentLifeScore").textContent = formatNumber(data.studentLifeScore);
    document.getElementById("riskLevel").textContent = data.riskLevel || "Not provided";

    renderFactors([
        { label: "Attendance", value: data.attendancePercentage },
        { label: "Task completion", value: data.taskCompletionRate },
        { label: "Study-plan completion", value: data.studyPlanCompletionRate }
    ]);

    renderCounts([
        ["Total tasks", data.totalTasks],
        ["Completed tasks", data.completedTasks],
        ["Pending tasks", data.pendingTasks],
        ["Total study plans", data.totalStudyPlans],
        ["Completed study plans", data.completedStudyPlans],
        ["Pending study plans", data.pendingStudyPlans],
        ["Total exams", data.totalExams],
        ["Completed exams", data.completedExams],
        ["Upcoming exams", data.upcomingExams],
        ["Total expenses", data.totalExpenses]
    ]);

    renderTextList("strengthList", data.strengths, "No strengths were returned by the backend.");
    renderTextList("weaknessList", data.weaknesses, "No weaknesses were returned by the backend.");
    renderTextList("recommendationList", data.recommendations, "No recommendations were returned by the backend.");
}

function renderFactors(factors) {
    const list = document.getElementById("factorList");
    list.replaceChildren();

    factors.forEach(({ label, value }) => {
        const item = document.createElement("article");
        item.className = "factor-item";

        const header = document.createElement("div");
        header.className = "factor-header";
        const labelElement = document.createElement("span");
        labelElement.textContent = label;
        const valueElement = document.createElement("strong");
        valueElement.textContent = `${formatNumber(value)}%`;
        header.append(labelElement, valueElement);

        const track = document.createElement("div");
        track.className = "factor-track";
        const fill = document.createElement("span");
        fill.style.width = `${clampPercentage(value)}%`;
        track.appendChild(fill);

        item.append(header, track);
        list.appendChild(item);
    });
}

function renderCounts(counts) {
    const list = document.getElementById("countList");
    list.replaceChildren();

    counts.forEach(([label, value]) => {
        const item = document.createElement("div");
        item.className = "count-item";
        const valueElement = document.createElement("strong");
        valueElement.textContent = formatNumber(value);
        const labelElement = document.createElement("span");
        labelElement.textContent = label;
        item.append(valueElement, labelElement);
        list.appendChild(item);
    });
}

function renderTextList(elementId, values, emptyText) {
    const list = document.getElementById(elementId);
    list.replaceChildren();

    if (!Array.isArray(values) || values.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = emptyText;
        list.appendChild(empty);
        return;
    }

    values.forEach((value) => {
        const item = document.createElement("p");
        item.className = "text-item";
        item.textContent = value;
        list.appendChild(item);
    });
}

function formatNumber(value) {
    return typeof value === "number" ? String(value) : "--";
}

function clampPercentage(value) {
    return typeof value === "number" ? Math.min(100, Math.max(0, value)) : 0;
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function logout() {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    window.location.href = "index.html";
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

loadPerformance();
