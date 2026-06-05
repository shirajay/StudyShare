// Admin JS - handles admin dashboard, user management, and note approval

document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in and is an admin
  if (!isLoggedIn()) {
    showToast('Please login to access admin dashboard', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
    return;
  }

  if (!isAdmin()) {
    // Show access denied message
    document.getElementById('admin-access-check').style.display = 'block';
    document.getElementById('admin-content').style.display = 'none';
    return;
  }

  // Show admin content
  document.getElementById('admin-access-check').style.display = 'none';
  document.getElementById('admin-content').style.display = 'block';

  // Load all admin data
  loadDashboardStats();
  loadPendingNotes();
  loadAllUsers();
  loadAllNotes();
});

// ============ DASHBOARD STATISTICS ============

async function loadDashboardStats() {
  try {
    const result = await apiRequest('/admin/dashboard');

    if (result.success) {
      const data = result.data;

      // Update stat cards
      document.getElementById('stat-total-users').textContent = data.totalUsers;
      document.getElementById('stat-total-notes').textContent = data.totalNotes;
      document.getElementById('stat-approved-notes').textContent = data.approvedNotes;
      document.getElementById('stat-pending-notes').textContent = data.pendingNotes;
      document.getElementById('stat-total-downloads').textContent = data.totalDownloads;

      // Update notes by subject list
      if (data.notesBySubject && data.notesBySubject.length > 0) {
        const subjectList = document.getElementById('stat-subjects-list');
        subjectList.innerHTML = data.notesBySubject.map(item => `
          <div class="d-flex justify-content-between">
            <span>${item._id}</span>
            <span class="badge bg-primary">${item.count}</span>
          </div>
        `).join('');
      }
    }
  } catch (error) {
    showToast('Error loading dashboard stats: ' + error.message, 'danger');
  }
}

// ============ PENDING NOTES ============

async function loadPendingNotes() {
  const tbody = document.getElementById('pending-notes-body');

  try {
    const result = await apiRequest('/admin/pending-notes');

    if (result.success && result.data.length > 0) {
      tbody.innerHTML = result.data.map(note => `
        <tr>
          <td>${note.title}</td>
          <td><span class="badge bg-primary">${note.subject}</span></td>
          <td>${note.uploadedBy ? note.uploadedBy.name : 'Unknown'}</td>
          <td>${formatDate(note.createdAt)}</td>
          <td>
            <button class="btn btn-sm btn-success" onclick="approveNote('${note._id}')">
              <i class="bi bi-check-circle"></i> Approve
            </button>
            <button class="btn btn-sm btn-danger" onclick="adminDeleteNote('${note._id}')">
              <i class="bi bi-trash"></i> Delete
            </button>
          </td>
        </tr>
      `).join('');
    } else {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-muted">
            <i class="bi bi-check-circle"></i> No pending notes. All notes are approved!
          </td>
        </tr>
      `;
    }
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-danger">
          Error loading pending notes: ${error.message}
        </td>
      </tr>
    `;
  }
}

// ============ ALL USERS ============

async function loadAllUsers() {
  const tbody = document.getElementById('users-body');

  try {
    const result = await apiRequest('/admin/users');

    if (result.success && result.data.length > 0) {
      tbody.innerHTML = result.data.map(user => `
        <tr>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td>
            <span class="badge ${user.role === 'admin' ? 'bg-danger' : 'bg-info'}">
              ${user.role}
            </span>
          </td>
          <td>${formatDate(user.createdAt)}</td>
          <td>
            ${user.role !== 'admin' ? `
              <button class="btn btn-sm btn-danger" onclick="deleteUser('${user._id}', '${user.name}')">
                <i class="bi bi-trash"></i> Delete
              </button>
            ` : '<span class="text-muted">Admin</span>'}
          </td>
        </tr>
      `).join('');
    } else {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-muted">No users found.</td>
        </tr>
      `;
    }
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-danger">
          Error loading users: ${error.message}
        </td>
      </tr>
    `;
  }
}

// ============ ALL NOTES MANAGEMENT ============

async function loadAllNotes() {
  const tbody = document.getElementById('all-notes-body');

  try {
    const result = await apiRequest('/admin/all-notes');

    if (result.success && result.data.length > 0) {
      tbody.innerHTML = result.data.map(note => `
        <tr>
          <td>${note.title}</td>
          <td><span class="badge bg-primary">${note.subject}</span></td>
          <td>${note.uploadedBy ? note.uploadedBy.name : 'Unknown'}</td>
          <td>
            <span class="badge ${note.approved ? 'bg-success' : 'bg-warning text-dark'}">
              ${note.approved ? 'Approved' : 'Pending'}
            </span>
          </td>
          <td>${note.downloadCount}</td>
          <td>
            <button class="btn btn-sm ${note.approved ? 'btn-warning' : 'btn-success'}" onclick="approveNote('${note._id}')">
              <i class="bi bi-${note.approved ? 'x-circle' : 'check-circle'}"></i>
              ${note.approved ? 'Unapprove' : 'Approve'}
            </button>
            <button class="btn btn-sm btn-danger" onclick="adminDeleteNote('${note._id}')">
              <i class="bi bi-trash"></i> Delete
            </button>
          </td>
        </tr>
      `).join('');
    } else {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted">No notes found.</td>
        </tr>
      `;
    }
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-danger">
          Error loading notes: ${error.message}
        </td>
      </tr>
    `;
  }
}

// ============ ADMIN ACTIONS ============

// Function to approve or unapprove a note
async function approveNote(noteId) {
  try {
    const result = await apiRequest(`/admin/approve-note/${noteId}`, 'PUT');

    if (result.success) {
      showToast(result.message, 'success');
      // Reload all admin data to reflect changes
      loadDashboardStats();
      loadPendingNotes();
      loadAllNotes();
    }
  } catch (error) {
    showToast('Error: ' + error.message, 'danger');
  }
}

// Function to delete a note (admin can delete any note)
async function adminDeleteNote(noteId) {
  // Confirm before deleting
  if (!confirm('Are you sure you want to delete this note? This action cannot be undone.')) {
    return;
  }

  try {
    const result = await apiRequest(`/notes/${noteId}`, 'DELETE');

    if (result.success) {
      showToast('Note deleted successfully!', 'success');
      // Reload all admin data
      loadDashboardStats();
      loadPendingNotes();
      loadAllNotes();
    }
  } catch (error) {
    showToast('Error deleting note: ' + error.message, 'danger');
  }
}

// Function to delete a user
async function deleteUser(userId, userName) {
  // Confirm before deleting
  if (!confirm(`Are you sure you want to delete user "${userName}"? All their notes will also be deleted.`)) {
    return;
  }

  try {
    const result = await apiRequest(`/admin/users/${userId}`, 'DELETE');

    if (result.success) {
      showToast('User deleted successfully!', 'success');
      // Reload all admin data
      loadDashboardStats();
      loadAllUsers();
      loadAllNotes();
    }
  } catch (error) {
    showToast('Error deleting user: ' + error.message, 'danger');
  }
}