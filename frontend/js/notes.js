// Notes JS - handles browsing, searching, filtering, and downloading notes

// Current page state for pagination
let currentPage = 1;
let currentSearch = '';
let currentSubject = '';
let currentCategory = '';

// ============ LOAD NOTES ============

document.addEventListener('DOMContentLoaded', function() {
  // Load notes on page load
  loadNotes();

  // Search button click handler
  const searchBtn = document.getElementById('search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', function() {
      currentSearch = document.getElementById('search-input').value.trim();
      currentPage = 1;
      loadNotes();
    });
  }

  // Search on Enter key press
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        currentSearch = searchInput.value.trim();
        currentPage = 1;
        loadNotes();
      }
    });
  }

  // Subject filter change handler
  const subjectFilter = document.getElementById('subject-filter');
  if (subjectFilter) {
    subjectFilter.addEventListener('change', function() {
      currentSubject = this.value;
      currentPage = 1;
      loadNotes();
    });
  }

  // Category filter change handler
  const categoryFilter = document.getElementById('category-filter');
  if (categoryFilter) {
    categoryFilter.addEventListener('change', function() {
      currentCategory = this.value;
      currentPage = 1;
      loadNotes();
    });
  }

  // Clear filter button handler
  const clearBtn = document.getElementById('clear-filter-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      currentSearch = '';
      currentSubject = '';
      currentCategory = '';
      currentPage = 1;
      document.getElementById('search-input').value = '';
      document.getElementById('subject-filter').value = '';
      document.getElementById('category-filter').value = '';
      loadNotes();
    });
  }

  // Download button in modal
  const downloadBtn = document.getElementById('modal-download-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', handleDownload);
  }
});

// Function to load notes from the API
async function loadNotes() {
  const container = document.getElementById('notes-container');
  const heading = document.getElementById('notes-heading');

  try {
    // Build the API URL with query parameters
    let url = `/notes?page=${currentPage}&limit=6`;

    // If searching, use the search endpoint instead
    if (currentSearch) {
      url = `/notes/search?q=${encodeURIComponent(currentSearch)}&page=${currentPage}&limit=6`;
      heading.textContent = `Search Results for "${currentSearch}"`;
    } else {
      // Add subject filter if selected
      if (currentSubject) {
        url += `&subject=${encodeURIComponent(currentSubject)}`;
        heading.textContent = `Notes - ${currentSubject}`;
      }
      // Add category filter if selected
      if (currentCategory) {
        url += `&category=${encodeURIComponent(currentCategory)}`;
      }
      if (!currentSubject && !currentCategory) {
        heading.textContent = 'All Notes';
      }
    }

    const result = await apiRequest(url);

    if (result.success && result.data.length > 0) {
      // Render notes as cards
      container.innerHTML = result.data.map(note => `
        <div class="col-md-6 col-lg-4">
          <div class="card note-card">
            <div class="card-body">
              <h5 class="card-title">${note.title}</h5>
              <p class="card-text text-muted small">${note.description.substring(0, 100)}...</p>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-primary">${note.subject}</span>
                <span class="badge bg-secondary">${note.category}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center">
                <small class="text-muted">
                  <i class="bi bi-person"></i> ${note.uploadedBy ? note.uploadedBy.name : 'Unknown'}
                </small>
                <small class="text-muted">
                  <i class="bi bi-download"></i> ${note.downloadCount} downloads
                </small>
              </div>
              <div class="d-flex justify-content-between align-items-center mt-1">
                <small class="text-muted">
                  <i class="bi bi-calendar"></i> ${formatDate(note.createdAt)}
                </small>
              </div>
              <button class="btn btn-sm btn-primary mt-2 w-100" onclick="viewNoteDetail('${note._id}')">
                <i class="bi bi-eye"></i> View Details
              </button>
            </div>
          </div>
        </div>
      `).join('');

      // Render pagination
      renderPagination(result.pagination);
    } else {
      // No notes found
      container.innerHTML = `
        <div class="col-12 text-center text-muted py-5">
          <i class="bi bi-journal-x" style="font-size:3rem;"></i>
          <p class="mt-2">No notes found. Try different search terms or filters.</p>
        </div>
      `;
      document.getElementById('pagination-container').style.display = 'none';
    }
  } catch (error) {
    container.innerHTML = `
      <div class="col-12 text-center text-danger py-5">
        <i class="bi bi-exclamation-circle" style="font-size:3rem;"></i>
        <p class="mt-2">Error loading notes: ${error.message}</p>
        <p class="small">Make sure the server is running on port 5000.</p>
      </div>
    `;
    document.getElementById('pagination-container').style.display = 'none';
  }
}

// Function to render pagination controls
function renderPagination(pagination) {
  const paginationContainer = document.getElementById('pagination-container');
  const paginationList = document.getElementById('pagination');

  if (!pagination || pagination.totalPages <= 1) {
    paginationContainer.style.display = 'none';
    return;
  }

  paginationContainer.style.display = 'block';
  let html = '';

  // Previous button
  if (pagination.hasPrev) {
    html += `<li class="page-item"><a class="page-link" href="#" onclick="changePage(${pagination.currentPage - 1})">Previous</a></li>`;
  } else {
    html += `<li class="page-item disabled"><a class="page-link" href="#">Previous</a></li>`;
  }

  // Page numbers
  for (let i = 1; i <= pagination.totalPages; i++) {
    if (i === pagination.currentPage) {
      html += `<li class="page-item active"><a class="page-link" href="#">${i}</a></li>`;
    } else {
      html += `<li class="page-item"><a class="page-link" href="#" onclick="changePage(${i})">${i}</a></li>`;
    }
  }

  // Next button
  if (pagination.hasNext) {
    html += `<li class="page-item"><a class="page-link" href="#" onclick="changePage(${pagination.currentPage + 1})">Next</a></li>`;
  } else {
    html += `<li class="page-item disabled"><a class="page-link" href="#">Next</a></li>`;
  }

  paginationList.innerHTML = html;
}

// Function to change page number
function changePage(page) {
  currentPage = page;
  loadNotes();
}

// ============ VIEW NOTE DETAIL ============

// Store the current note ID for download
let currentNoteId = null;

// Function to view note details in a modal
async function viewNoteDetail(noteId) {
  currentNoteId = noteId;

  try {
    const result = await apiRequest(`/notes/${noteId}`);

    if (result.success) {
      const note = result.data;

      // Set modal title
      document.getElementById('modal-note-title').textContent = note.title;

      // Set modal body content
      document.getElementById('modal-note-body').innerHTML = `
        <div class="row">
          <div class="col-md-8">
            <h6>Description</h6>
            <p>${note.description}</p>
            <div class="d-flex gap-2 mb-3">
              <span class="badge bg-primary">${note.subject}</span>
              <span class="badge bg-secondary">${note.category}</span>
              <span class="badge bg-success"><i class="bi bi-download"></i> ${note.downloadCount} downloads</span>
            </div>
            <p class="text-muted">
              <i class="bi bi-person"></i> Uploaded by: ${note.uploadedBy ? note.uploadedBy.name : 'Unknown'}
            </p>
            <p class="text-muted">
              <i class="bi bi-calendar"></i> Uploaded on: ${formatDate(note.createdAt)}
            </p>
          </div>
          <div class="col-md-4 text-center">
            <i class="bi bi-file-earmark-pdf text-danger" style="font-size:5rem;"></i>
            <p class="mt-2">PDF Document</p>
          </div>
        </div>
      `;

      // Show or hide download button based on login status
      const downloadBtn = document.getElementById('modal-download-btn');
      if (isLoggedIn()) {
        downloadBtn.style.display = 'inline-block';
      } else {
        downloadBtn.style.display = 'none';
        document.getElementById('modal-note-body').innerHTML += `
          <div class="alert alert-info mt-3">
            <i class="bi bi-info-circle"></i> Please <a href="login.html">login</a> to download this note.
          </div>
        `;
      }

      // Show the modal
      const modal = new bootstrap.Modal(document.getElementById('noteDetailModal'));
      modal.show();
    }
  } catch (error) {
    showToast('Error loading note details: ' + error.message, 'danger');
  }
}

// ============ DOWNLOAD NOTE ============

// Function to handle note download
async function handleDownload() {
  if (!currentNoteId) return;

  if (!isLoggedIn()) {
    showToast('Please login to download notes', 'warning');
    window.location.href = 'login.html';
    return;
  }

  try {
    const result = await apiRequest(`/notes/${currentNoteId}/download`);

    if (result.success) {
      showToast('Download recorded! PDF will open in a new tab.', 'success');

      // Open the PDF file in a new tab for download
      // The fileUrl points to the uploads directory on the server
      // Derive server origin from API_BASE_URL (remove '/api' suffix)
      const serverOrigin = API_BASE_URL.replace('/api', '');
      const fileUrl = `${serverOrigin}${result.fileUrl}`;
      window.open(fileUrl, '_blank');

      // Update download count in modal
      const modalBody = document.getElementById('modal-note-body');
      const downloadBadge = modalBody.querySelector('.badge.bg-success');
      if (downloadBadge) {
        downloadBadge.innerHTML = `<i class="bi bi-download"></i> ${result.downloadCount} downloads`;
      }
    }
  } catch (error) {
    showToast('Error downloading note: ' + error.message, 'danger');
  }
}