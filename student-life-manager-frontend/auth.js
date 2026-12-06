const AUTH_LOGIN_PAGE = "login.html";

function hasAuthenticatedUser() {
    return Boolean(localStorage.getItem("userId"));
}

function redirectToLogin() {
    window.location.replace(AUTH_LOGIN_PAGE);
}

function enforceAuthentication() {
    if (!hasAuthenticatedUser()) {
        redirectToLogin();
    }
}

function logout() {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    redirectToLogin();
}

window.addEventListener("pageshow", enforceAuthentication);
enforceAuthentication();
