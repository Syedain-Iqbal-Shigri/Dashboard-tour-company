<?php
// app.php
// Billionaire Tours Admin Dashboard - PHP Backend
// Author: Senior Developer

// Enable error reporting (for development)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Set content-type for JSON responses for API endpoints
header('Content-Type: application/json');

// ----------------------------
// Simulated Database / Dummy Data
// ----------------------------
$dashboardMetrics = [
    'totalTours' => 128,
    'bookings' => 1248,
    'revenue' => 1245900,
    'customers' => 5210
];

$recentBookings = [
    [
        'id' => '#BT-01024',
        'customer' => 'Alexander V',
        'tour' => 'Private Karakoram Expedition',
        'date' => '2026-02-08',
        'guests' => 6,
        'status' => 'Confirmed'
    ],
    [
        'id' => '#BT-01023',
        'customer' => 'Madeline P',
        'tour' => 'Hunza Luxury Retreat',
        'date' => '2026-02-14',
        'guests' => 2,
        'status' => 'Pending'
    ],
    [
        'id' => '#BT-01022',
        'customer' => 'Omar S',
        'tour' => 'Skardu Photographic Tour',
        'date' => '2026-03-03',
        'guests' => 4,
        'status' => 'Cancelled'
    ]
];

$toursList = [
    ['id'=>1,'name'=>'K2 Base Camp Expedition','duration'=>'14 days'],
    ['id'=>2,'name'=>'Hunza Luxury Retreat','duration'=>'7 days'],
    ['id'=>3,'name'=>'Skardu Photographic Tour','duration'=>'5 days']
];

// ----------------------------
// Routing Logic
// ----------------------------
$request = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

// API: Dashboard metrics
if ($request === '/api/dashboard' && $method === 'GET') {
    echo json_encode($dashboardMetrics);
    exit;
}

// API: Recent bookings
if ($request === '/api/bookings' && $method === 'GET') {
    echo json_encode($recentBookings);
    exit;
}

// API: Tours list
if ($request === '/api/tours' && $method === 'GET') {
    echo json_encode($toursList);
    exit;
}

// API: Create new booking (POST)
if ($request === '/api/bookings' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    // Normally, save to DB here
    $recentBookings[] = $input;
    echo json_encode(['message'=>'Booking created','booking'=>$input]);
    exit;
}

// Serve HTML dashboard
if ($request === '/' || $request === '/dashboard') {
    header('Content-Type: text/html');
    include __DIR__ . '/public/billionaire-tour-dashboard.html';
    exit;
}

// Serve CSS/JS from public folder
$publicPath = __DIR__ . '/public' . $request;
if (file_exists($publicPath)) {
    $ext = pathinfo($publicPath, PATHINFO_EXTENSION);
    switch ($ext) {
        case 'css': header('Content-Type: text/css'); break;
        case 'js': header('Content-Type: application/javascript'); break;
        case 'svg': header('Content-Type: image/svg+xml'); break;
        default: header('Content-Type: application/octet-stream'); break;
    }
    readfile($publicPath);
    exit;
}

// Fallback: 404
http_response_code(404);
echo json_encode(['error'=>'Not Found']);
