// Profile JS - handles user profile display, uploaded notes, and download history

document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in - redirect to login if not
  if (!isLoggedIn()) {
    showToast('Please login to view your profile', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
    return;
  }

  // Load profile data, user's notes, and download history
  loadProfile();
  loadMyNotes();
  loadDownloadHistory();

  // Edit note save button handler
  const saveEditBtn = document.getElementById('save-edit-btn');
  if (saveEditBtn) {
    saveEditBtn.addEventListener('click', saveNoteEdit);
  }
});

// ============ LOAD PROFILE DATA ============

async function loadProfile() {
  try {
    const result = await apiRequest('/auth/profile');

    if (result.success) {
      const user = result.user;

      // Update profile header
      document.getElementById('profile-name').textContent = user.name;
      document.getElementById('profile-email').textContent = user.email;
      document.getElementById('profile-role').textContent = user.role === 'admin' ? 'Admin' : 'User';

      // Update profile details table
      document.getElementById('detail-name').textContent = user.name;
      document.getElementById('detail-email').textContent = user.email;
      document.getElementById('detail-role').textContent = user.role === 'admin' ? 'Admin' : 'User';
      document.getElementById('detail-joined').textContent = formatDate(user.createdAt);
    }
  } catch (error) {
    showToast('Error loading profile: ' + error.message, 'danger');
  }
}

// ============ LOAD MY UPLOADED NOTES ============

async function loadMyNotes() {
  const container = document.getElementById('my-notes-container');

  try {
    // Use the dedicated my-notes endpoint that returns all user's notes
    // (including unapproved ones) - no need to filter manually
    const result = await apiRequest('/notes/my-notes');

    if (result.success) {
      const myNotes = result.data;

      if (myNotes.length > 0) {
        container.innerHTML = myNotes.map(note => `
          <div class="card note-card mb-3">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h5 class="card-title mb-1">${note.title}</h5>
                  <div class="d-flex gap-2 mb-2">
                    <span class="badge bg-primary">${note.subject}</span>
                    <span class="badge bg-secondary">${note.category}</span>
                    <span class="badge ${note.approved ? 'bg-success' : 'bg-warning text-dark'}">
                      ${note.approved ? 'Approved' : 'Pending Approval'}
                    </span>
                  </div>
                  <p class="card-text text-muted small">${note.description}</p>
                  <small class="text-muted">
                    <i class="bi bi-download"></i> ${note.downloadCount} downloads | 
                    <i class="bi bi-calendar"></i> ${formatDate(note.createdAt)}
                  </small>
                </div>
                <div class="d-flex gap-1">
                  <button class="btn btn-sm btn-outline-primary" onclick="editNote('${note._id}', '${note.title}', '${note.subject}', '${note.category}', '${note.description.replace(/'/g, "\\'")}')">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm btn-outline-danger" onclick="deleteNote('${note._id}')">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        container.innerHTML = `
          <div class="text-center text-muted py-3">
            <i class="bi bi-cloud-upload" style="font-size:2rem;"></i>
            <p>You haven't uploaded any notes yet.</p>
            <a href="upload.html" class="btn btn-primary btn-sm">Upload a Note</a>
          </div>
        `;
      }
    }
  } catch (error) {
    container.innerHTML = `
      <div class="text-center text-danger py-3">
        <p>Error loading your notes: ${error.message}</p>
      </div>
    `;
  }
}

// ============ LOAD DOWNLOAD HISTORY ============

async function loadDownloadHistory() {
  const container = document.getElementById('download-history-container');

  try {
    const result = await apiRequest('/notes/download-history');

    if (result.success && result.data.length > 0) {
      container.innerHTML = result.data.map(download => {
        // noteId might be null if the note was deleted
        const note = download.noteId;
        if (!note) {
          return `
            <div class="card note-card mb-2">
              <div class="card-body py-2">
                <span class="text-muted">Note has been deleted</span>
                <small class="text-muted float-end">${formatDate(download.downloadedAt)}</small>
              </div>
            </div>
          `;
        }

        return `
          <div class="card note-card mb-2">
            <div class="card-body py-2">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <strong>${note.title}</strong>
                  <span class="badge bg-primary ms-2">${note.subject}</span>
                </div>
                <small class="text-muted">${formatDate(download.downloadedAt)}</small>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      container.innerHTML = `
        <div class="text-center text-muted py-3">
          <i class="bi bi-download" style="font-size:2rem;"></i>
          <p>No download history yet. Start downloading notes!</p>
          <a href="notes.html" class="btn btn-primary btn-sm">Browse Notes</a>
        </div>
      `;
    }
  } catch (error) {
    container.innerHTML = `
      <div class="text-center text-danger py-3">
        <p>Error loading download history: ${error.message}</p>
      </div>
    `;
  }
}

// ============ EDIT NOTE ============

// Function to open the edit note modal with existing data
function editNote(noteId, title, subject, category, description) {
  document.getElementById('edit-note-id').value = noteId;
  document.getElementById('edit-title').value = title;
  document.getElementById('edit-subject').value = subject;
  document.getElementById('edit-category').value = category;
  document.getElementById('edit-description').value = description;

  // Show the modal
  const modal = new bootstrap.Modal(document.getElementById('editNoteModal'));
  modal.show();
}

// Function to save edited note
async function saveNoteEdit() {
  const noteId = document.getElementById('edit-note-id').value;
  const title = document.getElementById('edit-title').value;
  const subject = document.getElementById('edit-subject').value;
  const category = document.getElementById('edit-category').value;
  const description = document.getElementById('edit-description').value;

  try {
    const result = await apiRequest(`/notes/${noteId}`, 'PUT', {
      title,
      subject,
      category,
      description
    });

    if (result.success) {
      showToast('Note updated successfully!', 'success');

      // Close the modal
      const modal = bootstrap.Modal.getInstance(document.getElementById('editNoteModal'));
      modal.hide();

      // Reload my notes
      loadMyNotes();
    }
  } catch (error) {
    showToast('Error updating note: ' + error.message, 'danger');
  }
}

// ============ DELETE NOTE ============

// Function to delete a note with confirmation
async function deleteNote(noteId) {
  // Confirm before deleting
  if (!confirm('Are you sure you want to delete this note? This action cannot be undone.')) {
    return;
  }

  try {
    const result = await apiRequest(`/notes/${noteId}`, 'DELETE');

    if (result.success) {
      showToast('Note deleted successfully!', 'success');
      // Reload my notes
      loadMyNotes();
    }
  } catch (error) {
    showToast('Error deleting note: ' + error.message, 'danger');
  }
}