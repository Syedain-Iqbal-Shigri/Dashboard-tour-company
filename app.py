# app.py
# Billionaire Tours Admin Dashboard - Flask Backend
# Author: Senior Developer

from flask import Flask, jsonify, request, send_from_directory
import os

app = Flask(__name__, static_folder='public', static_url_path='')

# ----------------------------
# Dummy data (simulate DB)
# ----------------------------
dashboard_metrics = {
    "totalTours": 128,
    "bookings": 1248,
    "revenue": 1245900,
    "customers": 5210
}

recent_bookings = [
    {
        "id": "#BT-01024",
        "customer": "Alexander V",
        "tour": "Private Karakoram Expedition",
        "date": "2026-02-08",
        "guests": 6,
        "status": "Confirmed"
    },
    {
        "id": "#BT-01023",
        "customer": "Madeline P",
        "tour": "Hunza Luxury Retreat",
        "date": "2026-02-14",
        "guests": 2,
        "status": "Pending"
    },
    {
        "id": "#BT-01022",
        "customer": "Omar S",
        "tour": "Skardu Photographic Tour",
        "date": "2026-03-03",
        "guests": 4,
        "status": "Cancelled"
    }
]

tours_list = [
    {"id": 1, "name": "K2 Base Camp Expedition", "duration": "14 days"},
    {"id": 2, "name": "Hunza Luxury Retreat", "duration": "7 days"},
    {"id": 3, "name": "Skardu Photographic Tour", "duration": "5 days"}
]

# ----------------------------
# API Endpoints
# ----------------------------
@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    return jsonify(dashboard_metrics)

@app.route('/api/bookings', methods=['GET'])
def get_bookings():
    return jsonify(recent_bookings)

@app.route('/api/bookings', methods=['POST'])
def create_booking():
    new_booking = request.get_json()
    recent_bookings.append(new_booking)
    return jsonify({"message": "Booking created", "booking": new_booking}), 201

@app.route('/api/tours', methods=['GET'])
def get_tours():
    return jsonify(tours_list)

# ----------------------------
# Serve static dashboard files
# ----------------------------
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_dashboard(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'billionaire-tour-dashboard.html')

# ----------------------------
# Run the server
# ----------------------------
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
