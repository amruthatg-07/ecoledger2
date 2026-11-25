<<<<<<< HEAD

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const forgotPassword = document.getElementById("forgotPassword");

togglePassword.addEventListener("click", function () {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );
});

forgotPassword.addEventListener("click", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
        message.textContent = "Please enter your email address first.";
        document.getElementById("email").focus();
        return;
    }

    message.textContent =
        "Password recovery will be available when we connect the backend.";
});

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    message.textContent = "Opening your EcoLedger dashboard...";

    // Demonstration only: no real account verification yet.
    window.location.href = "dashboard.html";
});
=======

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const forgotPassword = document.getElementById("forgotPassword");

togglePassword.addEventListener("click", function () {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );
});

forgotPassword.addEventListener("click", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
        message.textContent = "Please enter your email address first.";
        document.getElementById("email").focus();
        return;
    }

    message.textContent =
        "Password recovery will be available when we connect the backend.";
});

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    message.textContent = "Opening your EcoLedger dashboard...";

    // Demonstration only: no real account verification yet.
    window.location.href = "dashboard.html";
});
>>>>>>> ca91a49ace0af6cc9820ceaae2d72d4dbaf896f5
