// Achievements System
const ACHIEVEMENTS = [
    {
        id: 'first_run',
        name: 'First Steps',
        description: 'Complete your first run',
        icon: '🎯',
        condition: (stats) => stats.totalRuns >= 1
    },
    {
        id: 'five_k',
        name: '5K Runner',
        description: 'Run 5 kilometers',
        icon: '🏃',
        condition: (stats) => stats.longestRun >= 5
    },
    {
        id: 'ten_k',
        name: '10K Champion',
        description: 'Run 10 kilometers',
        icon: '🏆',
        condition: (stats) => stats.longestRun >= 10
    },
    {
        id: 'half_marathon',
        name: 'Half Marathon',
        description: 'Run 21.1 kilometers',
        icon: '🥇',
        condition: (stats) => stats.longestRun >= 21.1
    },
    {
        id: 'marathon',
        name: 'Marathon Legend',
        description: 'Run 42.2 kilometers',
        icon: '👑',
        condition: (stats) => stats.longestRun >= 42.2
    },
    {
        id: 'speed_demon',
        name: 'Speed Demon',
        description: 'Achieve pace under 4:00 min/km',
        icon: '⚡',
        condition: (stats) => stats.bestPace > 0 && stats.bestPace < 4
    },
    {
        id: 'consistent',
        name: 'Consistency King',
        description: 'Complete 10 runs',
        icon: '📅',
        condition: (stats) => stats.totalRuns >= 10
    },
    {
        id: 'century',
        name: 'Century Club',
        description: 'Run 100km total',
        icon: '💯',
        condition: (stats) => stats.totalDistance >= 100
    },
    {
        id: 'calorie_burner',
        name: 'Calorie Crusher',
        description: 'Burn 5000 calories total',
        icon: '🔥',
        condition: (stats) => stats.totalCalories >= 5000
    },
    {
        id: 'endurance',
        name: 'Endurance Master',
        description: 'Run for 2+ hours',
        icon: '⏰',
        condition: (stats) => stats.longestTime >= 7200 // 2 hours in seconds
    }
];

class AchievementSystem {
    constructor() {
        this.unlockedAchievements = this.loadUnlockedAchievements();
    }

    loadUnlockedAchievements() {
        const saved = localStorage.getItem('unlockedAchievements');
        return saved ? JSON.parse(saved) : [];
    }

    saveUnlockedAchievements() {
        localStorage.setItem('unlockedAchievements', JSON.stringify(this.unlockedAchievements));
    }

    checkAchievements(stats) {
        const newlyUnlocked = [];

        ACHIEVEMENTS.forEach(achievement => {
            if (!this.unlockedAchievements.includes(achievement.id)) {
                if (achievement.condition(stats)) {
                    this.unlockedAchievements.push(achievement.id);
                    newlyUnlocked.push(achievement);
                }
            }
        });

        if (newlyUnlocked.length > 0) {
            this.saveUnlockedAchievements();
            this.showAchievementNotification(newlyUnlocked);
        }

        return newlyUnlocked;
    }

    showAchievementNotification(achievements) {
        achievements.forEach(achievement => {
            // Create notification element
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 20px;
                border-radius: 16px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                z-index: 10000;
                animation: slideIn 0.5s ease;
                max-width: 300px;
            `;

            notification.innerHTML = `
                <div style="font-size: 3rem; text-align: center; margin-bottom: 10px;">${achievement.icon}</div>
                <div style="font-weight: 700; font-size: 1.2rem; margin-bottom: 5px;">Achievement Unlocked!</div>
                <div style="font-weight: 600; margin-bottom: 5px;">${achievement.name}</div>
                <div style="font-size: 0.9rem; opacity: 0.9;">${achievement.description}</div>
            `;

            document.body.appendChild(notification);

            // Remove after 5 seconds
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.5s ease';
                setTimeout(() => notification.remove(), 500);
            }, 5000);
        });
    }

    renderAchievements() {
        const grid = document.getElementById('achievements-grid');
        if (!grid) return;

        grid.innerHTML = '';

        ACHIEVEMENTS.forEach(achievement => {
            const isUnlocked = this.unlockedAchievements.includes(achievement.id);

            const badge = document.createElement('div');
            badge.className = `achievement-badge ${isUnlocked ? 'unlocked' : 'locked'}`;

            badge.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-desc">${achievement.description}</div>
            `;

            grid.appendChild(badge);
        });
    }

    getUnlockedCount() {
        return this.unlockedAchievements.length;
    }
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize achievement system
const achievementSystem = new AchievementSystem();
