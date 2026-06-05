// Common JavaScript - shared utilities used across all pages

// API base URL - change this when deploying to a different server
const API_BASE_URL = 'http://localhost:5000/api';

// ============ LOCAL STORAGE HELPERS ============

// Save auth token to localStorage
function saveToken(token) {
  localStorage.setItem('studyshare_token', token);
}

// Get auth token from localStorage
function getToken() {
  return localStorage.getItem('studyshare_token');
}

// Save user data to localStorage
function saveUser(user) {
  localStorage.setItem('studyshare_user', JSON.stringify(user));
}

// Get user data from localStorage
function getUser() {
  const userData = localStorage.getItem('studyshare_user');
  return userData ? JSON.parse(userData) : null;
}

// Check if user is logged in
function isLoggedIn() {
  return getToken() !== null;
}

// Check if user is admin
function isAdmin() {
  const user = getUser();
  return user && user.role === 'admin';
}

// Clear all auth data (logout)
function clearAuth() {
  localStorage.removeItem('studyshare_token');
  localStorage.removeItem('studyshare_user');
}

// ============ API REQUEST HELPERS ============

// Make an authenticated API request
async function apiRequest(url, method = 'GET', data = null, isFormData = false) {
  // Build request options
  const options = {
    method: method,
    headers: {}
  };

  // Add auth token if available
  const token = getToken();
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  // Add body data for POST, PUT, PATCH requests
  if (data && method !== 'GET') {
    if (isFormData) {
      // For file uploads, don't set Content-Type (browser sets it automatically with boundary)
      options.body = data;
    } else {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(data);
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, options);
    const result = await response.json();

    // If response is not OK, throw an error
    if (!response.ok) {
      throw new Error(result.message || 'Something went wrong');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// ============ UI HELPERS ============

// Show a toast notification on the page
function showToast(message, type = 'success') {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `custom-toast alert alert-${type} alert-dismissible fade show`;
  toast.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  // Add to page body
  document.body.appendChild(toast);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Show loading spinner
function showSpinner() {
  const spinner = document.createElement('div');
  spinner.className = 'spinner-overlay';
  spinner.id = 'loading-spinner';
  spinner.innerHTML = `
    <div class="spinner-border text-light" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
  `;
  document.body.appendChild(spinner);
}

// Hide loading spinner
function hideSpinner() {
  const spinner = document.getElementById('loading-spinner');
  if (spinner) {
    spinner.remove();
  }
}

// Update navbar based on login status
function updateNavbar() {
  const user = getUser();
  const loggedIn = isLoggedIn();

  // Get navbar elements by their IDs
  const loginLink = document.getElementById('nav-login');
  const registerLink = document.getElementById('nav-register');
  const profileLink = document.getElementById('nav-profile');
  const uploadLink = document.getElementById('nav-upload');
  const logoutLink = document.getElementById('nav-logout');
  const adminLink = document.getElementById('nav-admin');
  const darkModeToggle = document.getElementById('nav-dark-mode');

  if (loggedIn && user) {
    // User is logged in - show appropriate links
    if (loginLink) loginLink.style.display = 'none';
    if (registerLink) registerLink.style.display = 'none';
    if (profileLink) profileLink.style.display = 'block';
    if (uploadLink) uploadLink.style.display = 'block';
    if (logoutLink) logoutLink.style.display = 'block';

    // Show admin link only for admin users
    if (adminLink) {
      adminLink.style.display = user.role === 'admin' ? 'block' : 'none';
    }
  } else {
    // User is not logged in - show login/register links
    if (loginLink) loginLink.style.display = 'block';
    if (registerLink) registerLink.style.display = 'block';
    if (profileLink) profileLink.style.display = 'none';
    if (uploadLink) uploadLink.style.display = 'none';
    if (logoutLink) logoutLink.style.display = 'none';
    if (adminLink) adminLink.style.display = 'none';
  }
}

// Handle logout
function handleLogout() {
  clearAuth();
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    // Detect if we're in the pages/ subdirectory for correct redirect path
    const isInPages = window.location.pathname.includes('/pages/');
    window.location.href = isInPages ? '../index.html' : 'index.html';
  }, 500);
}

// ============ DARK MODE ============

// Toggle dark mode
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('studyshare_darkmode', isDark);

  // Update toggle button icon
  const toggleBtn = document.getElementById('dark-mode-icon');
  if (toggleBtn) {
    toggleBtn.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
  }
}

// Load dark mode preference
function loadDarkMode() {
  const isDark = localStorage.getItem('studyshare_darkmode') === 'true';
  if (isDark) {
    document.body.classList.add('dark-mode');
  }

  // Set initial icon
  const toggleBtn = document.getElementById('dark-mode-icon');
  if (toggleBtn) {
    toggleBtn.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
  }
}

// ============ DATE FORMATTING ============

// Format date to readable string
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// ============ PAGE INITIALIZATION ============

// Common initialization for all pages
function initPage() {
  loadDarkMode();
  updateNavbar();

  // Attach logout handler
  const logoutBtn = document.getElementById('nav-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  // Attach dark mode toggle handler
  const darkModeBtn = document.getElementById('nav-dark-mode');
  if (darkModeBtn) {
    darkModeBtn.addEventListener('click', toggleDarkMode);
  }
}

// Run init when DOM is ready
document.addEventListener('DOMContentLoaded', initPage);