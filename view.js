/* -----------------------------
  Billionaire Tours Admin Dashboard JS
  Handles theme toggle, sidebar collapse, drag-drop, charts, profile menu
----------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarToggleBtn = document.getElementById('sidebar-toggle');
  const profileBtn = document.getElementById('profile-btn');
  const profileMenu = document.querySelector('.profile-menu');

  // ---------- Theme Toggle ----------
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    body.setAttribute('data-theme', newTheme);
    themeToggleBtn.setAttribute('aria-pressed', newTheme === 'dark');
  });

  // ---------- Sidebar Collapse ----------
  sidebarToggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // ---------- Profile Dropdown ----------
  profileBtn.addEventListener('click', () => {
    const expanded = profileBtn.getAttribute('aria-expanded') === 'true';
    profileBtn.setAttribute('aria-expanded', !expanded);
    profileMenu.style.display = expanded ? 'none' : 'flex';
  });

  // ---------- Drag & Drop Widgets ----------
  const widgetsContainer = document.getElementById('widgets');
  let dragged;

  widgetsContainer.addEventListener('dragstart', (e) => {
    dragged = e.target;
    e.target.style.opacity = 0.5;
  });

  widgetsContainer.addEventListener('dragend', (e) => {
    e.target.style.opacity = '';
  });

  widgetsContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
  });

  widgetsContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.target.classList.contains('draggable') && e.target !== dragged) {
      const nodes = Array.from(widgetsContainer.children);
      const draggedIndex = nodes.indexOf(dragged);
      const targetIndex = nodes.indexOf(e.target);
      if(draggedIndex < targetIndex){
        widgetsContainer.insertBefore(dragged, e.target.nextSibling);
      } else {
        widgetsContainer.insertBefore(dragged, e.target);
      }
    }
  });

  // ---------- Animated Charts using Chart.js ----------
  // Revenue chart
  const revenueCtx = document.getElementById('revenueChart').getContext('2d');
  const revenueChart = new Chart(revenueCtx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug','Sep','Oct','Nov','Dec'],
      datasets: [{
        label: 'Revenue ($)',
        data: [120000,150000,130000,170000,160000,180000,190000,200000,210000,195000,220000,230000],
        backgroundColor: 'rgba(37,99,235,0.2)',
        borderColor: 'rgba(37,99,235,1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false }},
      scales: {
        y: { beginAtZero: false, ticks: { callback: (val) => `$${val/1000}k` } }
      }
    }
  });

  // Bookings chart
  const bookingsCtx = document.getElementById('bookingsChart').getContext('2d');
  const bookingsChart = new Chart(bookingsCtx, {
    type: 'doughnut',
    data: {
      labels: ['Website','Agency','Direct','Referral'],
      datasets: [{
        data: [45, 25, 20, 10],
        backgroundColor: ['#2563eb','#f59e0b','#10b981','#ef4444'],
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });

});
