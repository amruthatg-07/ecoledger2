
const signupForm = document.getElementById("signupForm");
const signupPassword = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const signupMessage = document.getElementById("signupMessage");
const togglePassword = document.getElementById("togglePassword");

// Show / Hide Password
togglePassword.addEventListener("click", function () {
    const isPassword = signupPassword.type === "password";

    signupPassword.type = isPassword ? "text" : "password";
    confirmPassword.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword ? "Hide" : "Show";
});

// Signup Form Submission
signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Check whether passwords match
    if (signupPassword.value !== confirmPassword.value) {
        signupMessage.textContent = "Passwords do not match!";
        signupMessage.style.color = "red";
        return;
    }

    signupMessage.textContent =
        "Account interface complete! Redirecting to login...";

    signupMessage.style.color = "green";

    // Demonstration only: no account is actually created.
    window.location.href = "login.html";
});
