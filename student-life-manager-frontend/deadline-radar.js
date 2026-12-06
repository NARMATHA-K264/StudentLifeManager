const API = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

const loading = document.getElementById("loading");
const errorPanel = document.getElementById("error");
const content = document.getElementById("radarContent");
const taskList = document.getElementById("taskList");

async function loadRadar() {
    setLoadingState();

    try {
        const tasksResponse = await fetch(`${API}/tasks/user/${USER_ID}`);

        if (!tasksResponse.ok) {
            throw new Error(`Task request failed with status ${tasksResponse.status}.`);
        }

        const tasks = await tasksResponse.json();
        const radarResults = await Promise.all(tasks.map(loadTaskRadar));

        displayTasks(radarResults);
        loading.hidden = true;
        errorPanel.hidden = true;
        content.hidden = false;
        document.getElementById("lastUpdated").textContent =
            `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    } catch (error) {
        console.error("Deadline Radar error:", error);
        loading.hidden = true;
        content.hidden = true;
        errorPanel.textContent = `Unable to load the Deadline Radar. ${error.message}`;
        errorPanel.hidden = false;
    }
}

async function loadTaskRadar(task) {
    const response = await fetch(`${API}/tasks/${task.id}/radar`);

    if (!response.ok) {
        throw new Error(`Radar request for task ${task.id} failed with status ${response.status}.`);
    }

    return {
        task,
        urgency: await response.text()
    };
}

function displayTasks(results) {
    document.getElementById("taskCount").textContent =
        `${results.length} ${results.length === 1 ? "task" : "tasks"}`;
    taskList.replaceChildren();

    const completed = results.filter(({ task }) =>
        String(task.status || "").toUpperCase() === "COMPLETED"
    ).length;
    const pending = results.length - completed;
    const urgent = results.filter(({ urgency }) => {
        const value = urgency.toLowerCase();
        return value.includes("urgent") || value.includes("overdue");
    }).length;
    const highPriority = results.filter(({ task }) =>
        String(task.priority || "").toUpperCase() === "HIGH"
    ).length;

    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("urgentCount").textContent = urgent;
    document.getElementById("highPriorityCount").textContent = highPriority;
    document.getElementById("completedCount").textContent = completed;

    if (results.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "state-panel";
        emptyMessage.textContent = "No pending deadlines found.";
        taskList.appendChild(emptyMessage);
        return;
    }

    results.forEach(({ task, urgency }) => {
        taskList.appendChild(createTaskCard(task, urgency));
    });
}

function createTaskCard(task, urgency) {
    const card = document.createElement("article");
    const urgencyText = urgency.toLowerCase();
    const urgencyClass = urgencyText.includes("overdue") || urgencyText.includes("urgent")
        ? "urgent"
        : urgencyText.includes("high")
            ? "high"
            : urgencyText.includes("medium")
                ? "medium"
                : urgencyText.includes("low")
                    ? "low"
                    : urgencyText.includes("completed")
                        ? "completed"
                        : "default";
    card.className = `task-card urgency-${urgencyClass}`;

    const heading = document.createElement("div");
    heading.className = "task-heading";

    const titleBlock = document.createElement("div");
    const title = document.createElement("h2");
    title.className = "task-title";
    title.textContent = task.title || "Untitled task";
    titleBlock.appendChild(title);

    const subject = document.createElement("p");
    subject.className = "task-subject";
    subject.textContent = task.subject || "No subject";
    titleBlock.appendChild(subject);

    if (task.description) {
        const description = document.createElement("p");
        description.className = "task-description";
        description.textContent = task.description;
        titleBlock.appendChild(description);
    }

    const badge = document.createElement("span");
    badge.className = "urgency-badge";
    badge.textContent = urgency;

    heading.append(titleBlock, badge);

    const details = document.createElement("div");
    details.className = "task-details";
    addDetail(details, "Deadline", task.deadline || "Not provided");
    addDetail(details, "Priority", task.priority || "Not provided");
    addDetail(details, "Status", task.status || "Not provided");

    card.append(heading, details);
    return card;
}

function addDetail(container, label, value) {
    const row = document.createElement("p");
    row.className = "detail-row";

    const labelElement = document.createElement("span");
    labelElement.textContent = label;
    const valueElement = document.createElement("strong");
    valueElement.textContent = value;

    row.append(labelElement, valueElement);
    container.appendChild(row);
}

function setLoadingState() {
    loading.hidden = false;
    errorPanel.hidden = true;
    content.hidden = true;
    loading.textContent = "Loading deadlines...";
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

loadRadar();
