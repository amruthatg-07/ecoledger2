
const signupForm = document.getElementById("signupForm");
const signupPassword = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const signupMessage = document.getElementById("signupMessage");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", function () {
    const isPassword = signupPassword.type === "password";

    signupPassword.type = isPassword ? "text" : "password";
    confirmPassword.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword ? "Hide" : "Show";
});

signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (signupPassword.value !== confirmPassword.value) {
        signupMessage.textContent = "Passwords do not match!";
        return;
    }

    signupMessage.textContent = "Account interface complete! Redirecting to login...";

    // Demonstration only: no account is actually created.
    window.location.href = "login.html";
});
