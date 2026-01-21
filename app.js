// Running Activity Tracker - Main Application
class RunningTracker {
    constructor() {
        this.map = null;
        this.currentPosition = null;
        this.routeCoordinates = [];
        this.routePolyline = null;
        this.currentMarker = null;

        // Run state
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = null;
        this.pausedTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;

        // Metrics
        this.totalDistance = 0; // in kilometers
        this.currentSpeed = 0; // in km/h
        this.averagePace = 0; // in min/km
        this.calories = 0;

        // Tracking
        this.watchId = null;
        this.lastPosition = null;

        // Activities
        this.activities = this.loadActivities();

        this.initializeApp();
    }

    initializeApp() {
        this.initializeMap();
        this.attachEventListeners();
        this.renderActivities();
        this.updateStatistics();
        achievementSystem.renderAchievements();
        this.requestLocationPermission();
    }

    initializeMap() {
        // Initialize Leaflet map
        this.map = L.map('map').setView([28.6139, 77.2090], 13); // Default to Delhi

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Add custom marker icon
        this.currentMarker = L.marker([28.6139, 77.2090], {
            icon: L.divIcon({
                className: 'custom-marker',
                html: '<div style="background: #6366f1; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(99, 102, 241, 0.5);"></div>',
                iconSize: [20, 20]
            })
        }).addTo(this.map);
    }

    requestLocationPermission() {
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    this.currentPosition = [lat, lng];
                    this.map.setView(this.currentPosition, 15);
                    this.currentMarker.setLatLng(this.currentPosition);
                },
                (error) => {
                    console.error('Location error:', error);
                    alert('Please enable location services to use this app.');
                }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
        }
    }

    attachEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.switchView(e.target.dataset.view));
        });

        // Control buttons
        document.getElementById('start-btn').addEventListener('click', () => this.startRun());
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseRun());
        document.getElementById('resume-btn').addEventListener('click', () => this.resumeRun());
        document.getElementById('finish-btn').addEventListener('click', () => this.finishRun());
        document.getElementById('center-map-btn').addEventListener('click', () => this.centerMap());
    }

    switchView(viewName) {
        // Update tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.view === viewName) {
                tab.classList.add('active');
            }
        });

        // Update views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(`${viewName}-view`).classList.add('active');

        // Refresh map if switching to run view
        if (viewName === 'run') {
            setTimeout(() => this.map.invalidateSize(), 100);
        }

        // Refresh stats if switching to stats view
        if (viewName === 'stats') {
            this.updateStatistics();
            achievementSystem.renderAchievements();
        }

        // Refresh history if switching to history view
        if (viewName === 'history') {
            this.renderActivities();
        }
    }

    startRun() {
        if (!this.currentPosition) {
            alert('Waiting for GPS signal...');
            return;
        }

        this.isRunning = true;
        this.isPaused = false;
        this.startTime = Date.now();
        this.routeCoordinates = [this.currentPosition];
        this.totalDistance = 0;
        this.calories = 0;

        // Start GPS tracking
        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.updatePosition(position),
            (error) => console.error('GPS error:', error),
            { enableHighAccuracy: true, maximumAge: 0 }
        );

        // Start timer
        this.timerInterval = setInterval(() => this.updateTimer(), 1000);

        // Update UI
        document.getElementById('start-btn').style.display = 'none';
        document.getElementById('pause-btn').style.display = 'inline-flex';
        document.getElementById('finish-btn').style.display = 'inline-flex';

        // Initialize route polyline
        this.routePolyline = L.polyline(this.routeCoordinates, {
            color: '#6366f1',
            weight: 4,
            opacity: 0.8
        }).addTo(this.map);
    }

    pauseRun() {
        this.isPaused = true;
        this.pausedTime = Date.now();

        // Stop timer
        clearInterval(this.timerInterval);

        // Stop GPS tracking
        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        // Update UI
        document.getElementById('pause-btn').style.display = 'none';
        document.getElementById('resume-btn').style.display = 'inline-flex';
    }

    resumeRun() {
        this.isPaused = false;

        // Adjust start time to account for pause
        const pauseDuration = Date.now() - this.pausedTime;
        this.startTime += pauseDuration;

        // Resume GPS tracking
        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.updatePosition(position),
            (error) => console.error('GPS error:', error),
            { enableHighAccuracy: true, maximumAge: 0 }
        );

        // Resume timer
        this.timerInterval = setInterval(() => this.updateTimer(), 1000);

        // Update UI
        document.getElementById('resume-btn').style.display = 'none';
        document.getElementById('pause-btn').style.display = 'inline-flex';
    }

    finishRun() {
        if (!confirm('Are you sure you want to finish this run?')) {
            return;
        }

        // Stop everything
        this.isRunning = false;
        clearInterval(this.timerInterval);

        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        // Save activity
        this.saveActivity();

        // Reset UI
        document.getElementById('start-btn').style.display = 'inline-flex';
        document.getElementById('pause-btn').style.display = 'none';
        document.getElementById('resume-btn').style.display = 'none';
        document.getElementById('finish-btn').style.display = 'none';

        // Reset metrics display
        this.resetMetrics();

        // Show completion message
        alert(`Run completed!\n\nDistance: ${this.totalDistance.toFixed(2)} km\nTime: ${this.formatTime(this.elapsedTime)}\nCalories: ${Math.round(this.calories)}`);

        // Switch to history view
        this.switchView('history');
    }

    updatePosition(position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const newPosition = [lat, lng];

        this.currentPosition = newPosition;
        this.currentMarker.setLatLng(newPosition);

        // Calculate distance if we have a previous position
        if (this.lastPosition && this.isRunning && !this.isPaused) {
            const distance = this.calculateDistance(
                this.lastPosition[0], this.lastPosition[1],
                lat, lng
            );

            this.totalDistance += distance;
            this.routeCoordinates.push(newPosition);

            // Update route polyline
            if (this.routePolyline) {
                this.routePolyline.setLatLngs(this.routeCoordinates);
            }

            // Calculate speed (km/h)
            if (position.coords.speed !== null && position.coords.speed > 0) {
                this.currentSpeed = position.coords.speed * 3.6; // m/s to km/h
            } else {
                // Fallback calculation
                const timeDiff = (Date.now() - this.startTime) / 1000 / 3600; // hours
                this.currentSpeed = this.totalDistance / timeDiff;
            }

            // Calculate average pace (min/km)
            if (this.totalDistance > 0) {
                const timeInMinutes = this.elapsedTime / 60;
                this.averagePace = timeInMinutes / this.totalDistance;
            }

            // Calculate calories (rough estimate: 60 calories per km for average person)
            this.calories = this.totalDistance * 60;

            this.updateMetricsDisplay();
        }

        this.lastPosition = newPosition;
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        // Haversine formula
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        return distance;
    }

    toRad(degrees) {
        return degrees * (Math.PI / 180);
    }

    updateTimer() {
        this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        document.getElementById('timer-display').textContent = this.formatTime(this.elapsedTime);
    }

    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    updateMetricsDisplay() {
        document.getElementById('distance-display').textContent = this.totalDistance.toFixed(2);
        document.getElementById('speed-display').textContent = this.currentSpeed.toFixed(1);
        document.getElementById('pace-display').textContent = this.formatPace(this.averagePace);
        document.getElementById('calories-display').textContent = Math.round(this.calories);
    }

    formatPace(pace) {
        if (!isFinite(pace) || pace === 0) return '0:00';
        const minutes = Math.floor(pace);
        const seconds = Math.round((pace - minutes) * 60);
        return `${minutes}:${String(seconds).padStart(2, '0')}`;
    }

    resetMetrics() {
        this.totalDistance = 0;
        this.currentSpeed = 0;
        this.averagePace = 0;
        this.calories = 0;
        this.elapsedTime = 0;
        this.routeCoordinates = [];
        this.lastPosition = null;

        if (this.routePolyline) {
            this.map.removeLayer(this.routePolyline);
            this.routePolyline = null;
        }

        document.getElementById('timer-display').textContent = '00:00:00';
        document.getElementById('distance-display').textContent = '0.00';
        document.getElementById('speed-display').textContent = '0.0';
        document.getElementById('pace-display').textContent = '0:00';
        document.getElementById('calories-display').textContent = '0';
    }

    centerMap() {
        if (this.currentPosition) {
            this.map.setView(this.currentPosition, 15);
        }
    }

    saveActivity() {
        const activity = {
            id: Date.now(),
            date: new Date().toISOString(),
            duration: this.elapsedTime,
            distance: this.totalDistance,
            averagePace: this.averagePace,
            calories: this.calories,
            route: this.routeCoordinates
        };

        this.activities.unshift(activity);
        localStorage.setItem('runningActivities', JSON.stringify(this.activities));

        // Check achievements
        this.updateStatistics();
        const stats = this.getStatistics();
        achievementSystem.checkAchievements(stats);

        this.renderActivities();
    }

    loadActivities() {
        const saved = localStorage.getItem('runningActivities');
        return saved ? JSON.parse(saved) : [];
    }

    renderActivities() {
        const listEl = document.getElementById('activities-list');
        const emptyEl = document.getElementById('empty-history');

        if (this.activities.length === 0) {
            listEl.style.display = 'none';
            emptyEl.style.display = 'block';
            return;
        }

        listEl.style.display = 'grid';
        emptyEl.style.display = 'none';
        listEl.innerHTML = '';

        this.activities.forEach(activity => {
            const card = document.createElement('div');
            card.className = 'activity-card';

            const date = new Date(activity.date);
            const dateStr = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            const timeStr = date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });

            card.innerHTML = `
                <div class="activity-header">
                    <div>
                        <div class="activity-date">${dateStr}</div>
                        <div class="activity-time">${timeStr}</div>
                    </div>
                </div>
                <div class="activity-stats">
                    <div class="activity-stat">
                        <div class="activity-stat-value">${activity.distance.toFixed(2)}</div>
                        <div class="activity-stat-label">km</div>
                    </div>
                    <div class="activity-stat">
                        <div class="activity-stat-value">${this.formatTime(activity.duration)}</div>
                        <div class="activity-stat-label">time</div>
                    </div>
                    <div class="activity-stat">
                        <div class="activity-stat-value">${this.formatPace(activity.averagePace)}</div>
                        <div class="activity-stat-label">pace</div>
                    </div>
                    <div class="activity-stat">
                        <div class="activity-stat-value">${Math.round(activity.calories)}</div>
                        <div class="activity-stat-label">cal</div>
                    </div>
                </div>
                <button class="delete-activity-btn" onclick="tracker.deleteActivity(${activity.id})">Delete</button>
            `;

            listEl.appendChild(card);
        });
    }

    deleteActivity(id) {
        if (!confirm('Are you sure you want to delete this activity?')) {
            return;
        }

        this.activities = this.activities.filter(a => a.id !== id);
        localStorage.setItem('runningActivities', JSON.stringify(this.activities));
        this.renderActivities();
        this.updateStatistics();
    }

    getStatistics() {
        const stats = {
            totalRuns: this.activities.length,
            totalDistance: 0,
            totalTime: 0,
            totalCalories: 0,
            bestPace: Infinity,
            longestRun: 0,
            longestTime: 0
        };

        this.activities.forEach(activity => {
            stats.totalDistance += activity.distance;
            stats.totalTime += activity.duration;
            stats.totalCalories += activity.calories;

            if (activity.averagePace > 0 && activity.averagePace < stats.bestPace) {
                stats.bestPace = activity.averagePace;
            }

            if (activity.distance > stats.longestRun) {
                stats.longestRun = activity.distance;
            }

            if (activity.duration > stats.longestTime) {
                stats.longestTime = activity.duration;
            }
        });

        if (stats.bestPace === Infinity) {
            stats.bestPace = 0;
        }

        return stats;
    }

    updateStatistics() {
        const stats = this.getStatistics();

        document.getElementById('total-runs').textContent = stats.totalRuns;
        document.getElementById('total-distance').textContent = stats.totalDistance.toFixed(1) + ' km';

        const hours = Math.floor(stats.totalTime / 3600);
        const minutes = Math.floor((stats.totalTime % 3600) / 60);
        document.getElementById('total-time').textContent = `${hours}h ${minutes}m`;

        document.getElementById('total-calories').textContent = Math.round(stats.totalCalories);
        document.getElementById('best-pace').textContent = this.formatPace(stats.bestPace);
        document.getElementById('longest-run').textContent = stats.longestRun.toFixed(2) + ' km';
    }
}

// Initialize the app
let tracker;
document.addEventListener('DOMContentLoaded', () => {
    tracker = new RunningTracker();
});
