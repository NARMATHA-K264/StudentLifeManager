const API_URL = "http://localhost:8081";
const USER_ID = Number(localStorage.getItem("userId"));

if (!USER_ID) {
    window.location.replace("login.html");
}

let profileExists = false;

const loadingMessage = document.getElementById("profileLoading");
const profileMessage = document.getElementById("profileMessage");
const profileContent = document.getElementById("profileContent");
const saveButton = document.getElementById("saveProfileButton");
const saveButtonLabel = document.querySelector(".save-button-label");
const saveStatus = document.getElementById("saveStatus");

function setMessage(message, type = "") {
    profileMessage.textContent = message;
    profileMessage.className = `profile-message ${type}`.trim();
}

function setField(id, value) {
    document.getElementById(id).value = value ?? "";
}

function setText(id, value, fallback = "Not provided") {
    document.getElementById(id).textContent = value || fallback;
}

function renderUser(user) {
    setText("profileName", user.name, "Unnamed student");
    setField("fullName", user.name);
    setField("email", user.email);
    setText("profileEmail", user.email, "No email available");
    setText("accountEmail", user.email, "No email available");
}

function renderProfile(profile) {
    setField("department", profile?.department);
    setField("year", profile?.year || "");
    setField("college", profile?.college);
    setField("phone", profile?.phone);

    setText("summaryDepartment", profile?.department);
    setText("summaryYear", profile?.year ? `Year ${profile.year}` : "Not provided");
    setText("summaryCollege", profile?.college);
    setText("summaryContact", profile?.phone);
    setText("accountStatus", profile ? "Profile connected" : "Profile setup needed");
}

async function loadProfile() {
    loadingMessage.hidden = false;
    profileContent.hidden = true;
    setMessage("");

    try {
        const usersResponse = await fetch(`${API_URL}/users`);
        if (!usersResponse.ok) {
            throw new Error(`Unable to load account details (${usersResponse.status})`);
        }

        const users = await usersResponse.json();
        const user = users.find(candidate => Number(candidate.id) === USER_ID);

        if (!user) {
            throw new Error(`User ${USER_ID} was not found`);
        }

        renderUser(user);

        const profileResponse = await fetch(`${API_URL}/profiles/user/${USER_ID}`);
        if (!profileResponse.ok) {
            throw new Error(`Unable to load student profile (${profileResponse.status})`);
        }

        const profile = await profileResponse.json();
        profileExists = Boolean(profile);

        renderProfile(profile);

        loadingMessage.hidden = true;
        profileContent.hidden = false;
        return true;
    } catch (error) {
        console.error("Profile loading error:", error);
        loadingMessage.hidden = true;
        setMessage(error.message || "Unable to load profile.", "error");
        return false;
    }
}

async function saveProfile(event) {
    event.preventDefault();
    saveButton.disabled = true;
    saveButtonLabel.textContent = "Saving...";
    saveStatus.textContent = "Saving your profile details";
    setMessage("Saving profile...");

    const yearValue = document.getElementById("year").value;
    const profile = {
        userId: USER_ID,
        department: document.getElementById("department").value.trim(),
        year: yearValue ? Number(yearValue) : 0,
        college: document.getElementById("college").value.trim(),
        phone: document.getElementById("phone").value.trim()
    };

    try {
        const response = await fetch(
            profileExists
                ? `${API_URL}/profiles/user/${USER_ID}`
                : `${API_URL}/profiles`,
            {
                method: profileExists ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(profile)
            }
        );

        if (!response.ok) {
            throw new Error(`Unable to save profile (${response.status})`);
        }

        profileExists = true;
        const reloaded = await loadProfile();
        if (reloaded) {
            setMessage("Profile saved successfully.", "success");
            saveStatus.textContent = "Changes saved";
        }
    } catch (error) {
        console.error("Profile save error:", error);
        setMessage(error.message || "Unable to save profile.", "error");
        saveStatus.textContent = "Save failed";
    } finally {
        saveButton.disabled = false;
        saveButtonLabel.textContent = "Save Changes";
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

document.getElementById("profileForm").addEventListener("submit", saveProfile);

function setActiveNavItem() {
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.getAttribute("href") === currentPage);
    });
}

setActiveNavItem();
if (USER_ID) {
    loadProfile();
}
