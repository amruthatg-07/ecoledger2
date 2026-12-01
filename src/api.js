
const API_BASE_URL = "https://ecoledger2-1.onrender.com/api";

// Login
export async function loginUser(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    // Save the real backend token and user
    localStorage.setItem("ecoledger_token", data.token);
    localStorage.setItem("ecoledger_user", JSON.stringify(data.user));
    localStorage.setItem("ecoledger_user_role", data.user.role);

    return data;
}

// Authenticated API requests
export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("ecoledger_token");

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "API request failed");
    }

    return data;
}
