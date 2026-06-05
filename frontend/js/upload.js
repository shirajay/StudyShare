// Upload JS - handles note upload form and file selection

document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in - redirect to login if not
  if (!isLoggedIn()) {
    showToast('Please login to upload notes', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
    return;
  }

  // ============ FILE UPLOAD AREA INTERACTION ============

  const fileUploadArea = document.getElementById('file-upload-area');
  const fileInput = document.getElementById('file-input');
  const fileNameDisplay = document.getElementById('file-name-display');
  const selectedFileName = document.getElementById('selected-file-name');

  // Click on upload area triggers file input
  if (fileUploadArea) {
    fileUploadArea.addEventListener('click', function() {
      fileInput.click();
    });
  }

  // Handle file selection
  if (fileInput) {
    fileInput.addEventListener('change', function() {
      if (this.files && this.files[0]) {
        const file = this.files[0];

        // Validate file type (only PDF allowed)
        if (file.type !== 'application/pdf') {
          showToast('Only PDF files are allowed!', 'danger');
          this.value = ''; // Clear the file input
          fileNameDisplay.style.display = 'none';
          return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          showToast('File size must be less than 10MB!', 'danger');
          this.value = '';
          fileNameDisplay.style.display = 'none';
          return;
        }

        // Show selected file name
        selectedFileName.textContent = file.name;
        fileNameDisplay.style.display = 'block';
      }
    });
  }

  // ============ UPLOAD FORM SUBMISSION ============

  const uploadForm = document.getElementById('upload-form');

  if (uploadForm) {
    uploadForm.addEventListener('submit', async function(e) {
      e.preventDefault(); // Prevent default form submission

      // Hide previous messages
      const errorDiv = document.getElementById('error-message');
      const successDiv = document.getElementById('success-message');
      if (errorDiv) errorDiv.style.display = 'none';
      if (successDiv) successDiv.style.display = 'none';

      // Get form values
      const title = document.getElementById('title').value;
      const subject = document.getElementById('subject').value;
      const category = document.getElementById('category').value;
      const description = document.getElementById('description').value;
      const file = fileInput.files[0];

      // Validate that a file is selected
      if (!file) {
        showToast('Please select a PDF file to upload', 'warning');
        return;
      }

      // Create FormData object for multipart/form-data upload
      const formData = new FormData();
      formData.append('title', title);
      formData.append('subject', subject);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('file', file);

      try {
        // Show loading spinner
        showSpinner();

        // Make API request to upload endpoint (using FormData, not JSON)
        const result = await apiRequest('/notes', 'POST', formData, true);

        // Hide spinner
        hideSpinner();

        if (result.success) {
          // Show success message
          successDiv.textContent = result.message || 'Note uploaded successfully! Waiting for admin approval.';
          successDiv.style.display = 'block';
          showToast('Note uploaded successfully!', 'success');

          // Reset the form
          uploadForm.reset();
          fileNameDisplay.style.display = 'none';
        }
      } catch (error) {
        hideSpinner();

        // Show error message
        errorDiv.textContent = error.message || 'Upload failed. Please try again.';
        errorDiv.style.display = 'block';
        showToast('Upload failed: ' + error.message, 'danger');
      }
    });
  }
});