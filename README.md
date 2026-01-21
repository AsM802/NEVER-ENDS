# NEVER ENDS - Running Activity Tracker 🏃

A modern, feature-rich running activity tracker built with vanilla JavaScript, featuring real-time GPS tracking, music integration, and comprehensive performance metrics.

![Running Tracker](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### Core Functionality
- 🗺️ **Interactive Map** - Real-time GPS tracking with route visualization using Leaflet.js
- ⏱️ **Timer** - Accurate time tracking with pause/resume functionality
- 📍 **Distance Tracking** - Precise distance measurement in kilometers
- 🎵 **Music Player** - Built-in music player with playlist support
- 🔥 **Calorie Counter** - Real-time calorie burn estimation
- ⚡ **Speed & Pace** - Current speed and average pace tracking
- 💾 **Activity History** - Save and review past runs
- 📊 **Statistics Dashboard** - Comprehensive stats and personal records

### Enhanced Features
- 🏆 **Achievement System** - 10 unique badges to unlock
- 📈 **Performance Analytics** - Track your progress over time
- 🎨 **Beautiful UI** - Modern dark theme with glassmorphism effects
- 📱 **Responsive Design** - Works perfectly on mobile and desktop
- 🌐 **Offline Support** - No backend required, works completely offline
- 🎯 **Personal Records** - Track your best performances

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Location services enabled
- HTTPS connection (required for GPS) or localhost

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/AsM802/NEVER-ENDS.git
   cd NEVER-ENDS
   ```

2. **Run locally**
   
   Option 1: Using Python
   ```bash
   python -m http.server 8080
   ```
   
   Option 2: Using Node.js
   ```bash
   npx -y http-server -p 8080
   ```
   
   Option 3: Using VS Code Live Server extension

3. **Open in browser**
   ```
   http://localhost:8080
   ```

## 📖 How to Use

### Starting a Run
1. Click the **"Start Run"** button
2. Allow location permissions when prompted
3. Your route will be tracked in real-time on the map
4. All metrics update automatically

### Music Player
1. Click **"+ Add Music Files"** to upload audio files
2. Select tracks from your playlist
3. Use playback controls to manage music during your run

### Pause & Resume
- Click **"Pause"** to temporarily stop tracking
- Click **"Resume"** to continue your run
- Time and distance tracking pauses automatically

### Finishing a Run
1. Click **"Finish Run"** when done
2. Your activity is automatically saved
3. View it in the **History** tab
4. Check if you unlocked any achievements!

## 🏆 Achievements

Unlock badges by completing challenges:
- 🎯 **First Steps** - Complete your first run
- 🏃 **5K Runner** - Run 5 kilometers
- 🏆 **10K Champion** - Run 10 kilometers
- 🥇 **Half Marathon** - Run 21.1 kilometers
- 👑 **Marathon Legend** - Run 42.2 kilometers
- ⚡ **Speed Demon** - Achieve pace under 4:00 min/km
- 📅 **Consistency King** - Complete 10 runs
- 💯 **Century Club** - Run 100km total
- 🔥 **Calorie Crusher** - Burn 5000 calories total
- ⏰ **Endurance Master** - Run for 2+ hours

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Mapping**: Leaflet.js with OpenStreetMap
- **APIs**: Geolocation API, Web Audio API
- **Storage**: localStorage (client-side)
- **Design**: Custom CSS with glassmorphism and gradients

## 📁 Project Structure

```
running-tracker/
├── index.html          # Main HTML structure
├── styles.css          # Complete design system
├── app.js             # Core tracking functionality
├── music-player.js    # Music player module
├── achievements.js    # Achievement system
└── README.md          # Documentation
```

## 🎨 Design Features

- **Dark Theme** - Easy on the eyes during night runs
- **Glassmorphism** - Modern frosted glass effects
- **Vibrant Gradients** - Eye-catching color schemes
- **Smooth Animations** - Polished micro-interactions
- **Responsive Layout** - Perfect on all screen sizes

## 📊 Metrics Calculated

- **Distance**: Using Haversine formula for GPS coordinates
- **Speed**: Real-time km/h calculation
- **Pace**: Average minutes per kilometer
- **Calories**: Estimated based on distance (60 cal/km)
- **Time**: Accurate elapsed time with pause support

## 🔒 Privacy

- All data stored locally in your browser
- No server communication
- No data collection or tracking
- Complete privacy and control

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenStreetMap for map tiles
- Leaflet.js for mapping library
- Google Fonts for Inter typeface

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Built with ❤️ for runners everywhere**

*Keep running, NEVER ENDS!* 🏃‍♂️💨
