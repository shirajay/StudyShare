// Auth JS - handles login and register form submissions

// ============ LOGIN FORM HANDLER ============

document.addEventListener('DOMContentLoaded', function() {
  // Check if user is already logged in, redirect if so
  if (isLoggedIn()) {
    window.location.href = 'profile.html';
    return;
  }

  // Get the login form element
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  // Handle login form submission
  if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
      e.preventDefault(); // Prevent default form submission

      // Get form values
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      // Hide previous error messages
      const errorDiv = document.getElementById('error-message');
      if (errorDiv) errorDiv.style.display = 'none';

      try {
        // Make API request to login endpoint
        const result = await apiRequest('/auth/login', 'POST', {
          email: email,
          password: password
        });

        if (result.success) {
          // Save token and user data to localStorage
          saveToken(result.token);
          saveUser(result.user);

          // Show success message
          showToast('Login successful! Welcome back.', 'success');

          // Redirect to profile page after short delay
          setTimeout(() => {
            // Check if user is admin, redirect to admin dashboard
            if (result.user.role === 'admin') {
              window.location.href = 'admin.html';
            } else {
              window.location.href = 'profile.html';
            }
          }, 500);
        }
      } catch (error) {
        // Show error message on the form
        if (errorDiv) {
          errorDiv.textContent = error.message || 'Login failed. Please check your credentials.';
          errorDiv.style.display = 'block';
        }
        showToast(error.message || 'Login failed', 'danger');
      }
    });
  }

  // Handle register form submission
  if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
      e.preventDefault(); // Prevent default form submission

      // Get form values
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      // Hide previous error messages
      const errorDiv = document.getElementById('error-message');
      if (errorDiv) errorDiv.style.display = 'none';

      try {
        // Make API request to register endpoint
        const result = await apiRequest('/auth/register', 'POST', {
          name: name,
          email: email,
          password: password
        });

        if (result.success) {
          // Save token and user data to localStorage
          saveToken(result.token);
          saveUser(result.user);

          // Show success message
          showToast('Registration successful! Welcome to StudyShare.', 'success');

          // Redirect to profile page after short delay
          setTimeout(() => {
            window.location.href = 'profile.html';
          }, 500);
        }
      } catch (error) {
        // Show error message on the form
        if (errorDiv) {
          errorDiv.textContent = error.message || 'Registration failed. Please try again.';
          errorDiv.style.display = 'block';
        }
        showToast(error.message || 'Registration failed', 'danger');
      }
    });
  }
});