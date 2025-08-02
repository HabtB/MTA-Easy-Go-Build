// MTA Easy Go - Enhanced JavaScript

class MTAEasyGo {
    constructor() {
        this.currentScreen = 'home';
        this.selectedRoute = null;
        this.realTimeData = {
            trains: {
                'N': { nextArrival: 4, status: 'on-time', crowding: 'normal' },
                'Q': { nextArrival: 15, status: 'delayed', crowding: 'light' },
                'R': { nextArrival: 6, status: 'on-time', crowding: 'heavy' }
            },
            alerts: [
                {
                    id: 1,
                    type: 'delay',
                    severity: 'major',
                    line: 'Q',
                    message: 'Q train delayed 15 min',
                    details: 'Signal problems at 14th St-Union Sq',
                    recommendation: 'Take the N or R train instead - only 3 minutes longer but no delays reported'
                }
            ]
        };
        this.init();
    }

    init() {
        this.updateTime();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.loadUserPreferences();
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleString('en-US', {
            weekday: 'long',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        
        document.querySelectorAll('.time').forEach(element => {
            element.textContent = timeString;
        });
    }

    setupEventListeners() {
        // Route selection
        document.querySelectorAll('.route-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectRoute(e.currentTarget);
            });
        });

        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.textContent.toLowerCase();
                this.handleNavigation(action, e.target);
            });
        });

        // Add accessibility support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });
    }

    selectRoute(routeElement) {
        // Remove previous selection
        document.querySelectorAll('.route-option').forEach(option => {
            option.classList.remove('selected');
        });

        // Add selection to clicked route
        routeElement.classList.add('selected');
        
        // Add visual feedback
        this.addRippleEffect(routeElement);
        
        // Store selected route
        const routeName = routeElement.querySelector('.route-name').textContent;
        this.selectedRoute = routeName;
        
        // Provide haptic feedback (if supported)
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }

        // Show confirmation
        this.showRouteConfirmation(routeName);
    }

    addRippleEffect(element) {
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(0, 57, 166, 0.3);
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (rect.width / 2 - size / 2) + 'px';
        ripple.style.top = (rect.height / 2 - size / 2) + 'px';
        
        element.style.position = 'relative';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    showRouteConfirmation(routeName) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--mta-blue);
            color: white;
            padding: 12px 24px;
            border-radius: 24px;
            font-weight: 600;
            z-index: 1000;
            animation: slideUp 0.3s ease;
        `;
        toast.textContent = `Selected: ${routeName}`;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideDown 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    handleNavigation(action, button) {
        switch(action) {
            case 'start trip':
                this.showScreen('navigation');
                this.startTripTracking();
                break;
            case 'recent trips':
                this.showScreen('trip-history');
                break;
            case 'back':
                this.showScreen('home');
                break;
            case 'plan new trip':
                this.showTripPlanner();
                break;
            case "i'm on the train":
                this.startInTransitMode();
                break;
        }
        
        // Add button press animation
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = 'scale(1)';
        }, 150);
    }

    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        
        // Show selected screen with animation
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.remove('hidden');
            this.currentScreen = screenId;
            
            // Announce screen change for accessibility
            this.announceScreenChange(screenId);
        }
    }

    announceScreenChange(screenId) {
        const announcements = {
            'home': 'Home screen. Your next trip options.',
            'navigation': 'Navigation screen. Trip in progress.',
            'trip-history': 'Trip history screen. Your recent journeys.'
        };
        
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(announcements[screenId]);
            utterance.rate = 1.2;
            utterance.volume = 0.8;
            speechSynthesis.speak(utterance);
        }
    }

    startRealTimeUpdates() {
        // Simulate real-time data updates
        setInterval(() => {
            this.updateTrainTimes();
            this.checkForNewAlerts();
        }, 30000); // Update every 30 seconds

        // Update time every minute
        setInterval(() => {
            this.updateTime();
        }, 60000);
    }

    updateTrainTimes() {
        // Simulate decreasing train arrival times
        Object.keys(this.realTimeData.trains).forEach(line => {
            const train = this.realTimeData.trains[line];
            if (train.nextArrival > 0) {
                train.nextArrival = Math.max(0, train.nextArrival - 1);
            }
        });

        // Update UI if on navigation screen
        if (this.currentScreen === 'navigation') {
            this.updateNavigationDisplay();
        }
    }

    updateNavigationDisplay() {
        const nextTrainElement = document.querySelector('.screen#navigation .time-estimate');
        if (nextTrainElement) {
            const nTrain = this.realTimeData.trains['N'];
            nextTrainElement.textContent = `${nTrain.nextArrival} min`;
            
            // Add pulse animation for imminent arrivals
            if (nTrain.nextArrival <= 2) {
                nextTrainElement.classList.add('pulse');
            }
        }
    }

    checkForNewAlerts() {
        // Simulate checking for new service alerts
        // In a real app, this would fetch from MTA APIs
        console.log('Checking for new alerts...');
    }

    startTripTracking() {
        console.log('Starting trip tracking for:', this.selectedRoute);
        // In a real app, this would start GPS tracking and provide turn-by-turn guidance
    }

    startInTransitMode() {
        console.log('Entering in-transit mode');
        // This would show real-time train position, next stops, etc.
    }

    showTripPlanner() {
        // This would open a trip planning interface
        console.log('Opening trip planner');
    }

    handleKeyboardNavigation(e) {
        // Add keyboard accessibility
        switch(e.key) {
            case 'ArrowUp':
            case 'ArrowDown':
                e.preventDefault();
                this.navigateRouteOptions(e.key === 'ArrowUp' ? -1 : 1);
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                const focused = document.activeElement;
                if (focused.classList.contains('route-option')) {
                    this.selectRoute(focused);
                }
                break;
            case 'Escape':
                this.showScreen('home');
                break;
        }
    }

    navigateRouteOptions(direction) {
        const options = document.querySelectorAll('.route-option');
        const currentIndex = Array.from(options).findIndex(option => option === document.activeElement);
        const newIndex = Math.max(0, Math.min(options.length - 1, currentIndex + direction));
        options[newIndex].focus();
    }

    loadUserPreferences() {
        // Load user preferences from localStorage
        const preferences = localStorage.getItem('mtaEasyGoPreferences');
        if (preferences) {
            const prefs = JSON.parse(preferences);
            this.applyPreferences(prefs);
        }
    }

    applyPreferences(preferences) {
        // Apply accessibility and user preferences
        if (preferences.highContrast) {
            document.body.classList.add('high-contrast');
        }
        if (preferences.largeText) {
            document.body.classList.add('large-text');
        }
        if (preferences.reducedMotion) {
            document.body.classList.add('reduced-motion');
        }
    }

    savePreferences(preferences) {
        localStorage.setItem('mtaEasyGoPreferences', JSON.stringify(preferences));
        this.applyPreferences(preferences);
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to { transform: scale(4); opacity: 0; }
    }
    
    @keyframes slideUp {
        from { transform: translate(-50%, 100%); opacity: 0; }
        to { transform: translate(-50%, 0); opacity: 1; }
    }
    
    @keyframes slideDown {
        from { transform: translate(-50%, 0); opacity: 1; }
        to { transform: translate(-50%, 100%); opacity: 0; }
    }
    
    .route-option.selected {
        border-color: var(--mta-blue);
        background: linear-gradient(135deg, rgba(0, 57, 166, 0.1) 0%, rgba(0, 57, 166, 0.05) 100%);
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 57, 166, 0.2);
    }
    
    .high-contrast {
        filter: contrast(1.5);
    }
    
    .large-text {
        font-size: 1.2em;
    }
    
    .reduced-motion * {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mtaApp = new MTAEasyGo();
});

// Legacy function support for existing HTML
function showScreen(screenId) {
    if (window.mtaApp) {
        window.mtaApp.showScreen(screenId);
    }
}

function selectRoute(routeType) {
    console.log(`Selected ${routeType} route! Enhanced interaction now available.`);
}
