// Utility for API calls
async function apiCall(url, method = 'GET', data = null) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (data) options.body = JSON.stringify(data);
  try {
    const res = await fetch(url, options);
    return await res.json();
  } catch (error) {
    console.error('API Error:', error);
    return { error: 'Network error' };
  }
}

// Check if user is logged in and update nav
async function checkAuth() {
  const profileLinks = document.querySelectorAll('#profileLink, #logoutBtn');
  try {
    const session = await apiCall('/api/session'); // Assume endpoint exists in backend
    if (session.user) {
      profileLinks.forEach(el => el.style.display = 'block');
    } else {
      profileLinks.forEach(el => el.style.display = 'none');
    }
  } catch {
    profileLinks.forEach(el => el.style.display = 'none');
  }
}

// Logout functionality
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await apiCall('/api/logout', 'POST');
      window.location.href = '/';
    });
  }
});

// Course Details Page - Load Specific Course and Reviews
if (document.getElementById('courseDetails')) {
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('id');
  if (courseId) {
    apiCall(`/api/course/${courseId}`).then(course => {
      if (course.error) {
        document.getElementById('courseDetails').innerHTML = '<p>Course not found.</p>';
      } else {
        const syllabusList = course.syllabus.map(item => `<li>${item}</li>`).join('');
        document.getElementById('courseDetails').innerHTML = `
          <h2>${course.name}</h2>
          <p><strong>Description:</strong> ${course.description}</p>
          <p><strong>Instructor:</strong> ${course.instructor}</p>
          <p><strong>Duration:</strong> ${course.duration}</p>
          <p><strong>Fee:</strong> $${course.fee}</p>
          <div class="syllabus">
            <strong>Syllabus:</strong>
            <ul>${syllabusList}</ul>
          </div>
          <a href="/payment" class="btn enroll-btn">Enroll Now</a>
        `;
      }
    });

    // Load mock reviews (in real app, fetch from API)
    const reviews = [
      { name: 'Alice', rating: 5, comment: 'Excellent course!' },
      { name: 'Bob', rating: 4, comment: 'Very helpful.' }
    ];
    const reviewsHtml = reviews.map(review => `
      <div class="review-card">
        <p><strong>${review.name}</strong> (${review.rating}/5)</p>
        <p>${review.comment}</p>
      </div>
    `).join('');
    document.getElementById('reviewsList').innerHTML = reviewsHtml;
  } else {
    document.getElementById('courseDetails').innerHTML = '<p>No course selected.</p>';
  }
}

// Student Details Page - Load Profile, Courses, Payments
if (document.getElementById('studentDetailsContainer')) {
  // Load Profile
  apiCall('/api/user/profile').then(profile => { // Assume endpoint exists
    if (profile.error) {
      document.getElementById('profileInfo').innerHTML = '<p>Please log in to view your profile.</p>';
    } else {
      document.getElementById('profileInfo').innerHTML = `
        <p><strong>Username:</strong> ${profile.username}</p>
        <p><strong>Email:</strong> ${profile.email}</p>
        <p><strong>Role:</strong> ${profile.role}</p>
      `;
    }
  });

  // Edit Profile Functionality
  const editBtn = document.getElementById('editProfileBtn');
  const editForm = document.getElementById('editProfileForm');
  const cancelBtn = document.getElementById('cancelEdit');
  editBtn.addEventListener('click', () => {
    editForm.style.display = 'block';
    editBtn.style.display = 'none';
  });
  cancelBtn.addEventListener('click', () => {
    editForm.style.display = 'none';
    edit