/*
  TourMaster Admin Dashboard — app.js
  "Best-in-class" JavaScript for a high-end admin dashboard.
  Features:
   - Sidebar collapse + persistence
   - Mobile menu
   - Search with debounce
   - Mock data loader to populate metrics and bookings table
   - Inspector panel (view booking details)
   - Export bookings to CSV
   - Chart integration (works with Chart.js if loaded)
   - Map placeholder initialization (Leaflet if loaded)
   - Accessibility helpers and keyboard handlers
   - Maintenance mode + cache flush hooks
   - Clean event delegation and modular functions

  NOTE: This file assumes the HTML skeleton (tour-admin-dashboard.html)
  and styles (tour-admin-dashboard.css) were loaded. External libs (Chart.js, Leaflet)
  are optional — code will gracefully fallback when they're not available.
*/

(() => {
  'use strict';

  const SELECTORS = {
    sidebar: '#sidebar',
    collapseBtn: '#collapseBtn',
    mobileMenuBtn: '#mobileMenuBtn',
    sidebarOpenClass: 'open',
    sidebarCollapsedClass: 'collapsed',
    mobileMenuBtnEl: '#mobileMenuBtn',
    searchInput: '#searchInput',
    rangeSelect: '#rangeSelect',
    newBookingBtn: '#newBookingBtn',
    bookingsTableBody: '#bookingsTable tbody',
    inspector: '#inspector',
    inspectorClose: '.inspector .close',
    activityList: '#activityList',
    notifBtn: '#notifBtn',
    maintenanceMode: '#maintenanceMode',
    flushCache: '#flushCache',
    exportBtn: '.card .card-actions button', // generic, will be picked by label
  };

  // Local storage keys
  const LS = {
    SIDEBAR_COLLAPSED: 'tm_sidebar_collapsed',
    MAINTENANCE_MODE: 'tm_maintenance_mode'
  };

  // ------------------------- Utilities -------------------------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const debounce = (fn, wait = 220) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  };

  const formatCurrency = (n) => {
    return (typeof n === 'number') ? `$${n.toLocaleString(undefined, {maximumFractionDigits:0})}` : n;
  };

  const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;

  // ------------------------- Mock Data -------------------------
  // Use mock data so the dashboard looks alive. In production, fetch from API.
  const mock = {
    metrics: {
      revenue: 1243200,
      bookings: 482,
      occupancy: 78,
      nps: 63,
      avgRating: 4.8,
      activeTrips: 26
    },

    bookings: [
      { id: '#BK-0001', customer: 'Jane Doe', tour: 'Karakoram Peaks — 7 days', depart: '2026-03-12', status: 'Confirmed', amount: 1200, notes: 'Vegetarian' },
      { id: '#BK-0002', customer: 'Omar Khayyam', tour: 'Everest Basecamp — 12 days', depart: '2026-05-01', status: 'Pending', amount: 3200, notes: 'Needs porter' },
      { id: '#BK-0003', customer: 'Emma Stone', tour: 'Annapurna Circuit — 10 days', depart: '2026-04-10', status: 'Confirmed', amount: 2100, notes: 'Allergic to nuts' },
      { id: '#BK-0004', customer: 'Liam Smith', tour: 'Ladakh Explorer — 8 days', depart: '2026-06-20', status: 'Cancelled', amount: 900, notes: 'Cancelled by user' },
    ],

    activity: [
      { who: 'John', text: 'updated the Everest Basecamp tour', time: '2h ago' },
      { who: 'System', text: 'processed payout for Tour ID #T-093', time: '4h ago' },
      { who: 'Sana', text: 'added 3 photos to Ladakh Explorer', time: '6h ago' }
    ],

    notifications: [
      'Low availability on Everest Basecamp — Sep 2026',
      'New review from Emma — 5 stars',
      'Stripe payout succeeded — $12,400'
    ]
  };

  // ------------------------- State -------------------------
  const state = {
    sidebarCollapsed: false,
    mobileOpen: false,
    inspectorOpen: false,
    selectedBooking: null,
    bookings: mock.bookings.slice()
  };

  // ------------------------- Persistence -------------------------
  const loadState = () => {
    try {
      const sc = localStorage.getItem(LS.SIDEBAR_COLLAPSED);
      state.sidebarCollapsed = sc === '1';
      const mm = localStorage.getItem(LS.MAINTENANCE_MODE);
      if (mm !== null) {
        const el = $(SELECTORS.maintenanceMode);
        if (el) el.checked = mm === '1';
      }
    } catch (e) { console.warn('Could not load state', e); }
  };

  const saveSidebarState = () => {
    try { localStorage.setItem(LS.SIDEBAR_COLLAPSED, state.sidebarCollapsed ? '1' : '0'); } catch (e) {}
  };

  const saveMaintenanceMode = (on) => {
    try { localStorage.setItem(LS.MAINTENANCE_MODE, on ? '1' : '0'); } catch (e) {}
  };

  // ------------------------- Sidebar & Mobile Menu -------------------------
  function applySidebarState() {
    const sidebar = $(SELECTORS.sidebar);
    if (!sidebar) return;
    if (state.sidebarCollapsed) {
      sidebar.classList.add(SELECTORS.sidebarCollapsedClass);
    } else {
      sidebar.classList.remove(SELECTORS.sidebarCollapsedClass);
    }
  }

  function toggleSidebar() {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    applySidebarState();
    saveSidebarState();
  }

  function toggleMobileMenu() {
    const sidebar = $(SELECTORS.sidebar);
    if (!sidebar) return;
    state.mobileOpen = !state.mobileOpen;
    sidebar.classList.toggle(SELECTORS.sidebarOpenClass, state.mobileOpen);
    const btn = $(SELECTORS.mobileMenuBtnEl);
    if (btn) btn.setAttribute('aria-expanded', String(state.mobileOpen));
  }

  // ------------------------- Populate UI -------------------------
  function populateMetrics(metrics = mock.metrics) {
    const elRev = document.getElementById('metricRevenue');
    const elBookings = document.getElementById('metricBookings');
    const elOccupancy = document.getElementById('metricOccupancy');
    const elNps = document.getElementById('metricNps');
    const elRating = document.getElementById('avgRating');
    const elActive = document.getElementById('activeTrips');
    if (elRev) elRev.textContent = formatCurrency(metrics.revenue);
    if (elBookings) elBookings.textContent = metrics.bookings;
    if (elOccupancy) elOccupancy.textContent = `${metrics.occupancy}%`;
    if (elNps) elNps.textContent = metrics.nps;
    if (elRating) elRating.textContent = metrics.avgRating.toFixed(1);
    if (elActive) elActive.textContent = metrics.activeTrips;
  }

  function populateActivity(activity = mock.activity) {
    const list = $(SELECTORS.activityList);
    if (!list) return;
    list.innerHTML = '';
    activity.forEach(a => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${a.who}</strong> ${a.text}. <span class="muted">${a.time}</span>`;
      list.appendChild(li);
    });
  }

  function populateNotifications(notifs = mock.notifications) {
    const btn = $(SELECTORS.notifBtn);
    if (!btn) return;
    const badge = btn.querySelector('.badge');
    if (badge) badge.textContent = String(notifs.length);
    // Optionally show a toast feed when clicked — handled by click handler
  }

  function populateBookingsTable(rows = state.bookings) {
    const tbody = $(SELECTORS.bookingsTableBody);
    if (!tbody) return;
    tbody.innerHTML = '';
    rows.forEach(r => {
      const tr = document.createElement('tr');
      tr.dataset.bookingId = r.id;
      tr.innerHTML = `
        <td>${r.id}</td>
        <td>${r.customer}</td>
        <td>${r.tour}</td>
        <td>${r.depart}</td>
        <td><span class="pill ${r.status === 'Confirmed' ? 'success' : (r.status === 'Cancelled' ? 'danger' : '')}">${r.status}</span></td>
        <td class="numeric">${formatCurrency(r.amount)}</td>
        <td class="actions">
          <button class="btn sm" data-action="view">View</button>
          <button class="btn sm ghost" data-action="edit">Edit</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // ------------------------- Inspector (Detail Panel) -------------------------
  function openInspector(contentHtml, bookingId = null) {
    const inspector = $(SELECTORS.inspector);
    if (!inspector) return;
    inspector.querySelector('.inspector-body').innerHTML = contentHtml;
    inspector.setAttribute('aria-hidden', 'false');
    state.inspectorOpen = true;
    state.selectedBooking = bookingId;
    inspector.style.transform = 'translateX(0)';
  }

  function closeInspector() {
    const inspector = $(SELECTORS.inspector);
    if (!inspector) return;
    inspector.setAttribute('aria-hidden', 'true');
    state.inspectorOpen = false;
    state.selectedBooking = null;
    inspector.style.transform = '';
  }

  // ------------------------- Table Actions -------------------------
  function onTableAction(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const tr = btn.closest('tr');
    const bookingId = tr?.dataset?.bookingId;
    const booking = state.bookings.find(b => b.id === bookingId);
    if (action === 'view') {
      showBookingDetails(booking);
    } else if (action === 'edit') {
      // For demo we just open inspector with edit form (simplified)
      openInspector(`<h4>Edit ${booking.id}</h4>
        <p><strong>Customer:</strong> ${booking.customer}</p>
        <p><strong>Tour:</strong> ${booking.tour}</p>
        <p><strong>Depart:</strong> ${booking.depart}</p>
        <p><strong>Status:</strong> ${booking.status}</p>
        <div style="margin-top:.5rem"><button class='btn primary' id='saveEdit'>Save</button></div>
      `, bookingId);
      // attach save handler
      setTimeout(() => {
        const saveBtn = document.getElementById('saveEdit');
        if (saveBtn) saveBtn.addEventListener('click', () => {
          // In real app, validation + API call here
          closeInspector();
          toast('Booking updated');
        });
      }, 40);
    }
  }

  function showBookingDetails(booking) {
    if (!booking) return;
    const html = `
      <div class="card-body">
        <h3>${booking.id}</h3>
        <p><strong>Customer:</strong> ${booking.customer}</p>
        <p><strong>Tour:</strong> ${booking.tour}</p>
        <p><strong>Depart:</strong> ${booking.depart}</p>
        <p><strong>Status:</strong> ${booking.status}</p>
        <p><strong>Amount:</strong> ${formatCurrency(booking.amount)}</p>
        <p><strong>Notes:</strong> ${booking.notes || '—'}</p>
        <div style="margin-top:1rem; display:flex; gap:.5rem">
          <button class="btn primary" id="markPaid">Mark as paid</button>
          <button class="btn" id="sendInvoice">Send invoice</button>
        </div>
      </div>
    `;
    openInspector(html, booking.id);

    // attach handlers
    setTimeout(() => {
      const markPaid = document.getElementById('markPaid');
      if (markPaid) markPaid.addEventListener('click', () => {
        toast(`${booking.id} marked as paid`);
        closeInspector();
      });
      const sendInvoice = document.getElementById('sendInvoice');
      if (sendInvoice) sendInvoice.addEventListener('click', () => {
        toast('Invoice sent');
      });
    }, 40);
  }

  // ------------------------- Export CSV -------------------------
  function exportBookingsCSV(filename = 'bookings.csv') {
    const rows = state.bookings;
    if (!rows || rows.length === 0) return toast('No bookings to export');
    const headers = ['Booking ID','Customer','Tour','Depart','Status','Amount','Notes'];
    const csv = [headers.join(',')].concat(rows.map(r => [r.id, r.customer, r.tour, r.depart, r.status, r.amount, r.notes].map(csvEscape).join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Bookings exported');
  }

  // ------------------------- Toasts / Notifications -------------------------
  function toast(message, duration = 2500) {
    const id = `tm-toast`;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div'); el.id = id;
      el.style.position = 'fixed'; el.style.right = '1rem'; el.style.bottom = '1rem'; el.style.zIndex = 9999;
      document.body.appendChild(el);
    }
    const t = document.createElement('div');
    t.className = 'tm-toast';
    t.textContent = message;
    t.style.background = 'rgba(31,41,55,0.95)'; t.style.color = '#fff'; t.style.padding = '0.6rem 1rem'; t.style.borderRadius = '0.5rem'; t.style.marginTop = '0.5rem'; t.style.boxShadow = '0 6px 18px rgba(0,0,0,0.12)';
    el.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; }, duration - 300);
    setTimeout(() => t.remove(), duration);
  }

  // ------------------------- Charts -------------------------
  function initCharts() {
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;
    if (typeof Chart === 'undefined') {
      // Simple fallback: draw a tiny sparkline using canvas API
      try {
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f3f4f6'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 2;
        const data = [10, 20, 40, 60, 85, 60, 100];
        const w = canvas.width; const h = canvas.height; const step = w / (data.length - 1);
        ctx.beginPath();
        data.forEach((v,i) => { const x = i*step; const y = h - (v/100)*h; if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); });
        ctx.stroke();
      } catch (e) { /* ignore */ }
      return;
    }

    // If Chart.js is available, render a polished chart
    try {
      const ctx = canvas.getContext('2d');
      const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul'];
      const data = {
        labels,
        datasets: [
          { label: 'Revenue', data: [12000, 15000, 18000, 22000, 28000, 32000, 41000], fill: true, tension: 0.35, borderWidth: 2, backgroundColor: 'rgba(79,70,229,0.08)', borderColor: 'rgba(79,70,229,1)' },
          { label: 'Bookings', data: [20,30,40,50,55,60,70], tension: 0.35, borderDash: [6,4], borderWidth: 1, borderColor: 'rgba(16,185,129,0.9)', backgroundColor: 'rgba(16,185,129,0.06)' }
        ]
      };
      // eslint-disable-next-line no-unused-vars
      const myChart = new Chart(ctx, {
        type: 'line',
        data,
        options: {
          responsive: true,
          plugins: { legend: { display: true } },
          scales: { x: { grid: { display: false } }, y: { beginAtZero: true } }
        }
      });
    } catch (e) { console.warn('Chart init failed', e); }
  }

  // ------------------------- Map Placeholder -------------------------
  function initMap() {
    const placeholder = document.getElementById('mapPlaceholder');
    if (!placeholder) return;
    if (typeof L === 'undefined') {
      // show a simple placeholder message
      placeholder.textContent = 'Map library not loaded. Include Leaflet or Mapbox in your HTML to show interactive map.';
      return;
    }

    try {
      const map = L.map('mapPlaceholder', { center: [28.0, 84.0], zoom: 5, scrollWheelZoom: false });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
      // Add mock tour markers
      const tours = [ [28.5983,83.9311,'Everest Basecamp'], [35.8828,76.5167,'Karakoram'] ];
      tours.forEach(t => L.marker([t[0], t[1]]).addTo(map).bindPopup(t[2]));
    } catch (e) { console.warn('Map init failed', e); }
  }

  // ------------------------- Event Wiring -------------------------
  function attachEvents() {
    // Sidebar collapse
    const collapseBtn = $(SELECTORS.collapseBtn);
    if (collapseBtn) collapseBtn.addEventListener('click', toggleSidebar);

    // Mobile menu
    const mobileBtn = $(SELECTORS.mobileMenuBtnEl);
    if (mobileBtn) mobileBtn.addEventListener('click', toggleMobileMenu);

    // Search debounce
    const search = $(SELECTORS.searchInput);
    if (search) search.addEventListener('input', debounce((e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) { populateBookingsTable(state.bookings); return; }
      const filtered = state.bookings.filter(b => [b.id,b.customer,b.tour,b.status].join(' ').toLowerCase().includes(q));
      populateBookingsTable(filtered);
    }, 200));

    // range select change (for demo just toast)
    const range = $(SELECTORS.rangeSelect);
    if (range) range.addEventListener('change', (e) => {
      toast('Date range changed');
    });

    // New booking button
    const nb = $(SELECTORS.newBookingBtn);
    if (nb) nb.addEventListener('click', () => {
      // open simple quick-create modal in inspector
      openInspector(`<h3>Create quick booking</h3><p>Quick create UI goes here.</p><div style="margin-top:1rem"><button class='btn primary' id='quickCreate'>Create</button></div>`);
      setTimeout(() => {
        const qc = document.getElementById('quickCreate');
        if (qc) qc.addEventListener('click', () => { closeInspector(); toast('Booking created (mock)'); });
      }, 40);
    });

    // bookings table action delegation
    const bookingsTable = document.getElementById('bookingsTable');
    if (bookingsTable) bookingsTable.addEventListener('click', onTableAction);

    // inspector close
    const inspector = $(SELECTORS.inspector);
    const inspectorClose = inspector?.querySelector('.close');
    if (inspectorClose) inspectorClose.addEventListener('click', closeInspector);

    // notifications button
    const notif = $(SELECTORS.notifBtn);
    if (notif) notif.addEventListener('click', () => {
      const list = mock.notifications.map(n => `<li>${n}</li>`).join('');
      openInspector(`<h4>Notifications</h4><ul>${list}</ul>`);
    });

    // maintenance mode
    const mm = $(SELECTORS.maintenanceMode);
    if (mm) mm.addEventListener('change', (e) => { saveMaintenanceMode(e.target.checked); toast('Maintenance mode ' + (e.target.checked ? 'enabled' : 'disabled')); });

    // flush cache
    const flush = $(SELECTORS.flushCache);
    if (flush) flush.addEventListener('click', () => {
      // in real app we would call backend; here just a UI action
      toast('Cache flushed');
    });

    // export bookings — find the export button in bookings card actions by label text
    const exportBtns = $$('.card .card-actions button');
    exportBtns.forEach(b => {
      if (/export/i.test(b.textContent)) b.addEventListener('click', () => exportBookingsCSV());
    });

    // keyboard: ESC closes inspector and mobile menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.inspectorOpen) closeInspector();
        if (state.mobileOpen) toggleMobileMenu();
      }
    });
  }

  // ------------------------- Initialization -------------------------
  function init() {
    loadState();
    applySidebarState();
    populateMetrics();
    populateActivity();
    populateNotifications();
    populateBookingsTable();
    attachEvents();
    initCharts();
    initMap();

    // small performance tweak: remove no-js warning
    const nos = document.querySelectorAll('.no-js-warning'); nos.forEach(n=>n.remove());

    // Tiny accessibility improvement: focus trap to inspector when open
    const observer = new MutationObserver(() => {
      if (state.inspectorOpen) {
        const inspector = $(SELECTORS.inspector);
        const focusable = inspector.querySelector('button, [href], input, select, textarea');
        if (focusable) focusable.focus();
      }
    });
    const inspectorEl = $(SELECTORS.inspector);
    if (inspectorEl) observer.observe(inspectorEl, { attributes: true, childList: true, subtree: true });

    // If user had collapsed sidebar persisted, apply aria-pressed
    const collapseBtn = $(SELECTORS.collapseBtn);
    if (collapseBtn) collapseBtn.setAttribute('aria-pressed', String(state.sidebarCollapsed));
  }

  // Run the initialization when DOM is ready
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

})();
