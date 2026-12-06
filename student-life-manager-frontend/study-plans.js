const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!USER_ID) {
    window.location.replace("login.html");
}

let studyPlans = [];

const planList = document.getElementById("planList");
const planCount = document.getElementById("planCount");
const pageMessage = document.getElementById("pageMessage");
const planForm = document.getElementById("studyPlanForm");
const formHeading = document.getElementById("formHeading");
const savePlanButton = document.getElementById("savePlanButton");
const savePlanLabel = document.getElementById("savePlanLabel");
const cancelEditButton = document.getElementById("cancelEditButton");

function setMessage(message, type = "") {
    pageMessage.textContent = message;
    pageMessage.className = `page-message ${type}`.trim();
}

function normalizeTime(time) {
    if (!time) {
        return "";
    }

    return time.length === 5 ? `${time}:00` : time;
}

function displayTime(time) {
    return time ? time.slice(0, 5) : "-";
}

function formatDate(date) {
    if (!date) {
        return "No date";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString();
}

function createBadge(text, className = "") {
    const badge = document.createElement("span");
    badge.className = `plan-badge ${className}`.trim();
    badge.textContent = text;
    return badge;
}

function updateOverview() {
    const completed = studyPlans.filter(plan =>
        String(plan.status || "").toUpperCase() === "COMPLETED"
    ).length;

    document.getElementById("totalPlans").textContent = studyPlans.length;
    document.getElementById("completedPlans").textContent = completed;
    document.getElementById("pendingPlans").textContent = studyPlans.length - completed;
}

function displayStudyPlans() {
    planList.replaceChildren();
    planCount.textContent = `${studyPlans.length} plan${studyPlans.length === 1 ? "" : "s"}`;
    updateOverview();

    if (studyPlans.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-plans";
        emptyMessage.textContent = "No study plans yet. Add your first plan.";
        planList.appendChild(emptyMessage);
        return;
    }

    studyPlans.forEach(plan => {
        const completed = String(plan.status || "").toUpperCase() === "COMPLETED";
        const priority = String(plan.priority || "MEDIUM").toLowerCase();
        const item = document.createElement("article");
        item.className = `plan-item${completed ? " completed" : ""}`;

        const top = document.createElement("div");
        top.className = "plan-top";

        const titleGroup = document.createElement("div");
        const title = document.createElement("div");
        title.className = "plan-title";
        title.textContent = plan.subject || "Untitled subject";
        titleGroup.appendChild(title);

        const topic = document.createElement("div");
        topic.className = "plan-topic";
        topic.textContent = plan.topic || "No topic";
        titleGroup.appendChild(topic);
        top.appendChild(titleGroup);

        const status = createBadge(completed ? "COMPLETED" : "PENDING", completed ? "status-completed" : "status-pending");
        top.appendChild(status);
        item.appendChild(top);

        const info = document.createElement("div");
        info.className = "plan-info";
        info.appendChild(createBadge(`📅 ${formatDate(plan.studyDate)}`, "detail-badge"));
        info.appendChild(createBadge(`⏰ ${displayTime(plan.startTime)} - ${displayTime(plan.endTime)}`, "detail-badge"));
        info.appendChild(createBadge(`⚡ ${plan.priority || "MEDIUM"}`, `priority-${priority}`));
        item.appendChild(info);

        const actions = document.createElement("div");
        actions.className = "plan-actions";

        if (!completed) {
            const completeButton = document.createElement("button");
            completeButton.className = "complete-plan-btn";
            completeButton.type = "button";
            completeButton.textContent = "✅ Complete";
            completeButton.addEventListener("click", () => completeStudyPlan(plan));
            actions.appendChild(completeButton);
        }

        const editButton = document.createElement("button");
        editButton.className = "edit-plan-btn";
        editButton.type = "button";
        editButton.textContent = "✏️ Edit";
        editButton.addEventListener("click", () => editStudyPlan(plan));
        actions.appendChild(editButton);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-plan-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "🗑️ Delete";
        deleteButton.addEventListener("click", () => deleteStudyPlan(plan.id));
        actions.appendChild(deleteButton);

        item.appendChild(actions);
        planList.appendChild(item);
    });
}

async function loadStudyPlans() {
    planList.innerHTML = "<p class=\"loading\">Loading study plans...</p>";
    planCount.textContent = "Loading plans...";
    setMessage("");

    try {
        const response = await fetch(`${API_URL}/study-plans/user/${USER_ID}`);
        if (!response.ok) {
            throw new Error(`Unable to load study plans (${response.status})`);
        }

        studyPlans = await response.json();
        displayStudyPlans();
    } catch (error) {
        console.error("Study plan loading error:", error);
        planCount.textContent = "Unable to load plans";
        planList.innerHTML = "<p class=\"loading\">Unable to load study plans.</p>";
        setMessage(error.message || "Unable to load study plans.", "error");
    }
}

function readPlanForm() {
    return {
        userId: USER_ID,
        subject: document.getElementById("subject").value.trim(),
        topic: document.getElementById("topic").value.trim(),
        studyDate: document.getElementById("studyDate").value,
        startTime: normalizeTime(document.getElementById("startTime").value),
        endTime: normalizeTime(document.getElementById("endTime").value),
        priority: document.getElementById("priority").value,
        status: "PENDING"
    };
}

function resetPlanForm() {
    planForm.reset();
    document.getElementById("planId").value = "";
    document.getElementById("priority").value = "MEDIUM";
    formHeading.textContent = "➕ Add Study Plan";
    savePlanLabel.textContent = "Save Study Plan";
    cancelEditButton.hidden = true;
}

function editStudyPlan(plan) {
    document.getElementById("planId").value = plan.id;
    document.getElementById("subject").value = plan.subject || "";
    document.getElementById("topic").value = plan.topic || "";
    document.getElementById("studyDate").value = plan.studyDate || "";
    document.getElementById("startTime").value = displayTime(plan.startTime);
    document.getElementById("endTime").value = displayTime(plan.endTime);
    document.getElementById("priority").value = plan.priority || "MEDIUM";
    formHeading.textContent = "✏️ Edit Study Plan";
    savePlanLabel.textContent = "Update Study Plan";
    cancelEditButton.hidden = false;
    document.querySelector(".plan-form-card").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function saveStudyPlan(event) {
    event.preventDefault();
    savePlanButton.disabled = true;
    savePlanLabel.textContent = document.getElementById("planId").value ? "Updating..." : "Saving...";
    setMessage("Saving study plan...");

    const planId = document.getElementById("planId").value;
    const existingPlan = studyPlans.find(plan => String(plan.id) === planId);
    const plan = readPlanForm();

    if (existingPlan) {
        plan.status = existingPlan.status || "PENDING";
    }

    const url = planId ? `${API_URL}/study-plans/${planId}` : `${API_URL}/study-plans`;
    const method = planId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(plan)
        });

        if (!response.ok) {
            throw new Error(`Unable to save study plan (${response.status})`);
        }

        resetPlanForm();
        await loadStudyPlans();
        setMessage(planId ? "Study plan updated successfully." : "Study plan added successfully.", "success");
    } catch (error) {
        console.error("Study plan save error:", error);
        setMessage(error.message || "Unable to save study plan.", "error");
    } finally {
        savePlanButton.disabled = false;
        savePlanLabel.textContent = document.getElementById("planId").value ? "Update Study Plan" : "Save Study Plan";
    }
}

async function completeStudyPlan(plan) {
    const completedPlan = {
        userId: plan.userId,
        subject: plan.subject,
        topic: plan.topic,
        studyDate: plan.studyDate,
        startTime: normalizeTime(plan.startTime),
        endTime: normalizeTime(plan.endTime),
        priority: plan.priority,
        status: "COMPLETED"
    };

    await updateStudyPlan(plan.id, completedPlan, "Study plan completed successfully.");
}

async function updateStudyPlan(id, plan, successMessage) {
    try {
        const response = await fetch(`${API_URL}/study-plans/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(plan)
        });

        if (!response.ok) {
            throw new Error(`Unable to update study plan (${response.status})`);
        }

        await loadStudyPlans();
        setMessage(successMessage, "success");
    } catch (error) {
        console.error("Study plan update error:", error);
        setMessage(error.message || "Unable to update study plan.", "error");
    }
}

async function deleteStudyPlan(id) {
    if (!window.confirm("Are you sure you want to delete this study plan?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/study-plans/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`Unable to delete study plan (${response.status})`);
        }

        await loadStudyPlans();
        setMessage("Study plan deleted successfully.", "success");
    } catch (error) {
        console.error("Study plan delete error:", error);
        setMessage(error.message || "Unable to delete study plan.", "error");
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

planForm.addEventListener("submit", saveStudyPlan);

function setActiveNavItem() {
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.getAttribute("href") === currentPage);
    });
}

setActiveNavItem();
if (USER_ID) {
    loadStudyPlans();
}
