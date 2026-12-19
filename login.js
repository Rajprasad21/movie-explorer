const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberMe = document.getElementById("rememberMe");
const togglePassword = document.getElementById("togglePassword");
const loginStatus = document.getElementById("loginStatus");

const storedUser =
    localStorage.getItem("movieExplorerUser") ||
    sessionStorage.getItem("movieExplorerUser");

if (storedUser) {
    window.location.href = "index.html";
}

togglePassword.addEventListener("click", function() {
    const isPasswordVisible = passwordInput.type === "text";
    passwordInput.type = isPasswordVisible ? "password" : "text";
    togglePassword.textContent = isPasswordVisible ? "Show" : "Hide";
    togglePassword.setAttribute(
        "aria-label",
        isPasswordVisible ? "Show password" : "Hide password"
    );
    togglePassword.setAttribute(
        "aria-pressed",
        String(!isPasswordVisible)
    );
});

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!loginForm.checkValidity()) {
        loginForm.reportValidity();
        return;
    }

    const email = emailInput.value.trim();
    const storage = rememberMe.checked
        ? localStorage
        : sessionStorage;

    localStorage.removeItem("movieExplorerUser");
    sessionStorage.removeItem("movieExplorerUser");
    storage.setItem("movieExplorerUser", email);

    loginStatus.textContent = "Signed in successfully. Redirecting...";
    window.location.href = "index.html";
});
