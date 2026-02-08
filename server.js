// server.js
// Billionaire Tours Admin Dashboard - Node.js Server
// Author: Senior Developer

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// ----------------------------
// Middleware
// ----------------------------
app.use(express.json()); // Parse JSON requests
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded requests

// Serve static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname, 'public')));

// ----------------------------
// API Routes (Example)
// ----------------------------

// Get dashboard metrics (dummy data, replace with DB later)
app.get('/api/dashboard', (req, res) => {
  res.json({
    totalTours: 128,
    bookings: 1248,
    revenue: 1245900,
    customers: 5210
  });
});

// Get recent bookings
app.get('/api/bookings', (req, res) => {
  res.json([
    {
      id: '#BT-01024',
      customer: 'Alexander V',
      tour: 'Private Karakoram Expedition',
      date: '2026-02-08',
      guests: 6,
      status: 'Confirmed'
    },
    {
      id: '#BT-01023',
      customer: 'Madeline P',
      tour: 'Hunza Luxury Retreat',
      date: '2026-02-14',
      guests: 2,
      status: 'Pending'
    },
    {
      id: '#BT-01022',
      customer: 'Omar S',
      tour: 'Skardu Photographic Tour',
      date: '2026-03-03',
      guests: 4,
      status: 'Cancelled'
    }
  ]);
});

// Get tours list
app.get('/api/tours', (req, res) => {
  res.json([
    { id: 1, name: 'K2 Base Camp Expedition', duration: '14 days' },
    { id: 2, name: 'Hunza Luxury Retreat', duration: '7 days' },
    { id: 3, name: 'Skardu Photographic Tour', duration: '5 days' }
  ]);
});

// Post new booking (example)
app.post('/api/bookings', (req, res) => {
  const newBooking = req.body;
  // TODO: Save booking to database
  console.log('New Booking:', newBooking);
  res.status(201).json({ message: 'Booking created', booking: newBooking });
});

// ----------------------------
// Fallback route for SPA
// ----------------------------
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'billionaire-tour-dashboard.html'));
});

// ----------------------------
// Start Server
// ----------------------------
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
