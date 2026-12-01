
const $ = id => document.getElementById(id);

const form = $('signupForm');
const message = $('signupMessage');
const roleSelect = $('role');

// Create the Planner Code field dynamically
const plannerCodeContainer = document.createElement('div');
plannerCodeContainer.style.display = 'none';
plannerCodeContainer.innerHTML = `
  <label for="plannerCode">Private Planner Code</label>
  <input
    type="password"
    id="plannerCode"
    placeholder="Enter your Planner Code"
    autocomplete="off"
  />
`;

roleSelect.parentElement.insertAdjacentElement(
  'afterend',
  plannerCodeContainer
);

// Show or hide Planner Code depending on selected role
roleSelect.addEventListener('change', () => {
  const isPlanner = roleSelect.value === 'planner';

  plannerCodeContainer.style.display = isPlanner ? 'block' : 'none';
});

// Show / hide password
$('togglePassword').addEventListener('click', () => {
  const password = $('password');
  const showing = password.type === 'text';

  password.type = showing ? 'password' : 'text';
  $('togglePassword').textContent = showing ? 'Show' : 'Hide';
});

// Registration
form.addEventListener('submit', async event => {
  event.preventDefault();

  const name = $('fullname').value.trim();
  const email = $('email').value.trim();
  const password = $('password').value;
  const confirmPassword = $('confirmPassword').value;
  const role = roleSelect.value;

  const plannerCode = role === 'planner'
    ? $('plannerCode').value.trim()
    : '';

  message.style.color = '#b33';

  if (!name || !email || !password) {
    message.textContent = 'Please fill in all required fields.';
    return;
  }

  if (password.length < 8) {
    message.textContent =
      'Password must contain at least 8 characters.';
    return;
  }

  if (password !== confirmPassword) {
    message.textContent = 'Passwords do not match.';
    return;
  }

  if (role === 'planner' && !plannerCode) {
    message.textContent = 'Please enter your Planner Code.';
    return;
  }

  message.style.color = '#527b43';
  message.textContent = 'Creating your account...';

  try {
    const response = await fetch(
      'https://ecoledger2-1.onrender.com/api/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          ...(role === 'planner' ? { plannerCode } : {})
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed.');
    }

    message.textContent =
      'Account created successfully! Redirecting to login...';

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);

  } catch (error) {
    message.style.color = '#b33';
    message.textContent = error.message;
  }
});
