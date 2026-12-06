const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!Number.isInteger(USER_ID) || USER_ID <= 0) {
    window.location.replace("login.html");
}

let expenses = [];

const expenseList = document.getElementById("expenseList");
const listStatus = document.getElementById("listStatus");
const pageMessage = document.getElementById("pageMessage");
const expenseForm = document.getElementById("expenseForm");
const saveButton = document.getElementById("saveExpenseButton");
const analysisPeriod = document.getElementById("analysisPeriod");
const analysisPeriodLabel = document.getElementById("analysisPeriodLabel");
const analysisTotalLabel = document.getElementById("analysisTotalLabel");
const analysisTotal = document.getElementById("analysisTotal");
const analysisGroups = document.getElementById("analysisGroups");

function setMessage(message, type = "") {
    pageMessage.textContent = message;
    pageMessage.className = `page-message ${type}`.trim();
}

function formatCurrency(amount) {
    return `₹${Number(amount || 0).toFixed(2)}`;
}

function formatDate(date) {
    if (!date) {
        return "No date";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString();
}

function createBadge(text) {
    const badge = document.createElement("span");
    badge.className = "expense-badge";
    badge.textContent = text;
    return badge;
}

function updateSummary() {
    const total = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
    );

    document.getElementById("totalSpending").textContent = formatCurrency(total);
    document.getElementById("weeklySpending").textContent = formatCurrency(
        buildAnalysisGroups("week").reduce((sum, group) => sum + group.amount, 0)
    );
    document.getElementById("monthlySpending").textContent = formatCurrency(
        buildAnalysisGroups("month").reduce((sum, group) => sum + group.amount, 0)
    );
    document.getElementById("expenseCount").textContent = expenses.length;
}

function dateFromExpense(expense) {
    if (!expense.expenseDate) {
        return null;
    }

    const [year, month, day] = expense.expenseDate.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function startOfCurrentWeek(date) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = start.getDay();
    const daysSinceMonday = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - daysSinceMonday);
    return start;
}

function isSameDate(first, second) {
    return first.getFullYear() === second.getFullYear()
        && first.getMonth() === second.getMonth()
        && first.getDate() === second.getDate();
}

function buildAnalysisGroups(period) {
    const today = new Date();

    if (period === "week") {
        const weekStart = startOfCurrentWeek(today);
        const labels = [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday"
        ];

        return labels.map((label, index) => {
            const groupDate = new Date(weekStart);
            groupDate.setDate(weekStart.getDate() + index);

            return {
                label,
                amount: expenses.reduce((sum, expense) => {
                    const expenseDate = dateFromExpense(expense);
                    return expenseDate && isSameDate(expenseDate, groupDate)
                        ? sum + Number(expense.amount || 0)
                        : sum;
                }, 0)
            };
        });
    }

    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const numberOfWeeks = Math.ceil(daysInMonth / 7);

    return Array.from({ length: numberOfWeeks }, (_, index) => {
        const firstDay = index * 7 + 1;
        const lastDay = Math.min(firstDay + 6, daysInMonth);

        return {
            label: `Week ${index + 1}`,
            amount: expenses.reduce((sum, expense) => {
                const expenseDate = dateFromExpense(expense);
                return expenseDate
                    && expenseDate.getFullYear() === year
                    && expenseDate.getMonth() === month
                    && expenseDate.getDate() >= firstDay
                    && expenseDate.getDate() <= lastDay
                    ? sum + Number(expense.amount || 0)
                    : sum;
            }, 0)
        };
    });
}

function renderAnalysis() {
    const period = analysisPeriod.value;
    const groups = buildAnalysisGroups(period);
    const total = groups.reduce((sum, group) => sum + group.amount, 0);

    analysisPeriodLabel.textContent = period === "week" ? "This week" : "This month";
    analysisTotalLabel.textContent = period === "week" ? "Weekly Total" : "Monthly Total";
    analysisTotal.textContent = formatCurrency(total);
    analysisGroups.replaceChildren();

    groups.forEach(group => {
        const row = document.createElement("div");
        row.className = "analysis-row";

        const label = document.createElement("span");
        label.className = "analysis-row-label";
        label.textContent = group.label;

        const amount = document.createElement("span");
        amount.className = "analysis-row-amount";
        amount.textContent = formatCurrency(group.amount);

        row.appendChild(label);
        row.appendChild(amount);
        analysisGroups.appendChild(row);
    });
}

function displayExpenses() {
    expenseList.replaceChildren();
    listStatus.textContent = `${expenses.length} expense record${expenses.length === 1 ? "" : "s"}`;

    if (expenses.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-expenses";
        emptyMessage.textContent = "No expenses yet. Add your first expense.";
        expenseList.appendChild(emptyMessage);
        return;
    }

    expenses.forEach(expense => {
        const record = document.createElement("article");
        record.className = "expense-record";

        const top = document.createElement("div");
        top.className = "expense-record-top";

        const category = document.createElement("div");
        category.className = "expense-category";
        category.textContent = expense.category || "Uncategorized";
        top.appendChild(category);

        const amount = document.createElement("div");
        amount.className = "expense-amount";
        amount.textContent = formatCurrency(expense.amount);
        top.appendChild(amount);
        record.appendChild(top);

        const description = document.createElement("div");
        description.className = "expense-description";
        description.textContent = expense.description || "No description";
        record.appendChild(description);

        const info = document.createElement("div");
        info.className = "expense-info";
        info.appendChild(createBadge(`📅 ${formatDate(expense.expenseDate)}`));
        record.appendChild(info);

        const actions = document.createElement("div");
        actions.className = "expense-actions";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "🗑️ Delete";
        deleteButton.addEventListener("click", () => deleteExpense(expense.id));
        actions.appendChild(deleteButton);
        record.appendChild(actions);

        expenseList.appendChild(record);
    });
}

async function loadExpenses() {
    expenseList.innerHTML = "<p class=\"loading\">Loading expenses...</p>";
    listStatus.textContent = "Loading expenses...";
    setMessage("");

    try {
        const response = await fetch(`${API_URL}/expenses/user/${USER_ID}`);
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Unable to load expenses (${response.status})`);
        }

        expenses = await response.json();
        updateSummary();
        displayExpenses();
        renderAnalysis();
    } catch (error) {
        console.error("Expense loading error:", error);
        expenses = [];
        updateSummary();
        renderAnalysis();
        listStatus.textContent = "Unable to load expenses";
        expenseList.innerHTML = "<p class=\"loading\">Unable to load expenses.</p>";
        setMessage(error.message || "Unable to load expenses.", "error");
    }
}

async function addExpense(event) {
    event.preventDefault();
    saveButton.disabled = true;
    setMessage("Saving expense...");

    const expense = {
        userId: USER_ID,
        category: document.getElementById("category").value.trim(),
        description: document.getElementById("description").value.trim(),
        amount: Number(document.getElementById("amount").value),
        expenseDate: document.getElementById("expenseDate").value
    };

    try {
        const response = await fetch(`${API_URL}/expenses`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(expense)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Unable to save expense (${response.status})`);
        }

        expenseForm.reset();
        await loadExpenses();
        setMessage("Expense added successfully.", "success");
    } catch (error) {
        console.error("Expense save error:", error);
        setMessage(error.message || "Unable to save expense.", "error");
    } finally {
        saveButton.disabled = false;
    }
}

async function deleteExpense(id) {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/expenses/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Unable to delete expense (${response.status})`);
        }

        await loadExpenses();
        setMessage("Expense deleted successfully.", "success");
    } catch (error) {
        console.error("Expense delete error:", error);
        setMessage(error.message || "Unable to delete expense.", "error");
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

expenseForm.addEventListener("submit", addExpense);
analysisPeriod.addEventListener("change", renderAnalysis);

function setActiveNavItem() {
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.getAttribute("href") === currentPage);
    });
}

setActiveNavItem();
loadExpenses();
