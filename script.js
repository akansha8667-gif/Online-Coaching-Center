// Utility for API calls
async function apiCall(url, method = 'GET', data = null) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (data) options.body = JSON.stringify(data);
  const res = await fetch(url, options);
  return res.json();
}

// Login Form
if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const result = await apiCall('/api/login', 'POST', { email, password });
    document.getElementById('message').textContent = result.message || '';
    if (result.success) {
      window.location.href = result.role === 'admin' ? '/admin' : '/';
    }
  });
}

// Register Form
if (document.getElementById('registerForm')) {
  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const result = await apiCall('/api/register', 'POST', { username, email, password });
    document.getElementById('message').textContent = result.message || '';
    if (result.success) window.location.href = '/';
  });
}

// Fees Page - Load Courses
if (document.getElementById('courses')) {
  apiCall('/api/courses').then(courses => {
    const container = document.getElementById('courses');
    courses.forEach(course => {
      const div = document.createElement('div');
      div.className = 'course';
      div.innerHTML = `<h3>${course.name}</h3><p>Fee: $${course.fee}</p>`;
      container.appendChild(div);
    });
  });
}

// Payment Page - Load Courses and Handle Payment
if (document.getElementById('paymentForm')) {
  apiCall('/api/courses').then(courses => {
    const select = document.getElementById('courseId');
    courses.forEach(course => {
      const option = document.createElement('option');
      option.value = course.id;
      option.textContent = `${course.name} - $${course.fee}`;
      select.appendChild(option);
    });
  });

  document.getElementById('paymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const courseId = document.getElementById('courseId').value;
    const result = await apiCall('/api/payment', 'POST', { courseId });
    document.getElementById('message').textContent = result.success ? 'Payment successful!' : result.message;
  });
}

// Admin Page - Load Data
if (document.getElementById('adminContent')) {
  Promise.all([apiCall('/api/admin/users'), apiCall('/api/admin/payments')]).then(([users, payments]) => {
    const container = document.getElementById('adminContent');
    
    // Users Table
    const usersTable = document.createElement('table');
    usersTable.innerHTML = '<tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th></tr>';
    users.forEach(user => {
      usersTable.innerHTML += `<tr><td>${user.id}</td><td>${user.username}</td><td>${user.email}</td><td>${user.role}</td></tr>`;
    });
    container.appendChild(usersTable