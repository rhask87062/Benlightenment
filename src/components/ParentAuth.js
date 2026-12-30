/**
 * ParentAuth - Parent Authentication and Control System
 * Manages parent password protection for sensitive controls
 */
class ParentAuth {
    constructor() {
        // Parent credentials are verified by the server, never bundled here.
        this.currentUser = null;
        this.isParentAuthenticated = false;
        this.authCallbacks = [];
    }

    /**
     * Initialize parent authentication system
     */
    init() {
        this.createAuthModal();
        this.setupProtectedControls();
    }

    /**
     * Create authentication modal for parent verification
     */
    createAuthModal() {
        const modalHTML = `
            <div id="parentAuthModal" class="auth-modal" style="display: none;">
                <div class="auth-modal-content">
                    <div class="auth-header">
                        <h3>🔒 Parent Verification Required</h3>
                        <p>Enter the parent password to continue</p>
                    </div>
                    
                    <div class="auth-form">
                        <div class="auth-field">
                            <label for="parentPassword">Parent Password:</label>
                            <input type="password" id="parentPassword" placeholder="Enter parent password">
                        </div>
                        
                        <div class="auth-error" id="authError" style="display: none;">
                            ❌ Incorrect credentials. Please try again.
                        </div>
                        
                        <div class="auth-buttons">
                            <button id="authSubmit" class="auth-btn primary">Verify</button>
                            <button id="authCancel" class="auth-btn secondary">Cancel</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Add event listeners
        document.getElementById('authSubmit')?.addEventListener('click', () => this.verifyParentAuth());
        document.getElementById('authCancel')?.addEventListener('click', () => this.cancelAuth());
        document.getElementById('parentPassword')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.verifyParentAuth();
        });
    }

    /**
     * Setup protected controls that require parent authentication
     */
    setupProtectedControls() {
        // Create protected control buttons
        this.createProtectedButtons();
        
        // Add protection to existing buttons
        this.protectExistingButtons();
        
        // Setup game-specific pause protection
        this.setupGamePauseProtection();
    }

    /**
     * Setup pause button protection and activity monitoring
     */
    setupGamePauseProtection() {
        // Monitor for game launches to apply appropriate pause behavior
        document.addEventListener('gameLoaded', (event) => {
            const gameType = event.detail?.gameType || 'educational';
            const gameId = event.detail?.gameId;
            
            // Setup activity monitoring for educational games
            if (gameType === 'educational') {
                this.startActivityMonitoring(gameId);
            } else {
                // Show timer notification for fun games
                this.showFunGameTimerNotification(gameId);
            }
            
            // Find pause buttons in the current game
            setTimeout(() => {
                const pauseButtons = document.querySelectorAll('[id*="pause"], [class*="pause"], button[onclick*="pause"]');
                
                pauseButtons.forEach(btn => {
                    // Remove existing listeners
                    const newBtn = btn.cloneNode(true);
                    btn.parentNode.replaceChild(newBtn, btn);
                    
                    // All games can be paused freely now
                    newBtn.addEventListener('click', (e) => {
                        if (gameType === 'educational') {
                            this.pauseEducationalGame(gameId);
                        } else {
                            this.pauseFunGame(gameId);
                        }
                    });
                    
                    // Add visual indicator
                    newBtn.title = gameType === 'educational' ? 
                        'Pause Game (All timers pause)' : 
                        'Pause Game (Timers keep running!)';
                    newBtn.classList.add(`game-pause-btn`, gameType);
                });
            }, 500);
        });
    }

    /**
     * Show timer notification for fun games
     */
    showFunGameTimerNotification(gameId) {
        const notificationHTML = `
            <div id="funGameTimerNotification" class="timer-notification fun-game">
                <div class="notification-content">
                    <div class="notification-icon">⏰</div>
                    <div class="notification-text">
                        <h3>Fun Time Alert!</h3>
                        <p>Your break timer keeps running even if you pause this game.</p>
                        <p><strong>No cheating allowed!</strong> 😉</p>
                    </div>
                    <div class="notification-timer">
                        <div class="timer-bar"></div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', notificationHTML);
        
        // Auto-dismiss after 4 seconds with animation
        setTimeout(() => {
            const notification = document.getElementById('funGameTimerNotification');
            if (notification) {
                notification.classList.add('fade-out');
                setTimeout(() => {
                    notification.remove();
                }, 500);
            }
        }, 4000);
        
        // Start timer bar animation
        setTimeout(() => {
            const timerBar = document.querySelector('.timer-bar');
            if (timerBar) {
                timerBar.style.width = '0%';
            }
        }, 100);
    }

    /**
     * Start activity monitoring for educational games
     */
    startActivityMonitoring(gameId) {
        // Clear any existing monitoring
        this.stopActivityMonitoring();
        
        this.activityMonitoring = {
            gameId: gameId,
            lastActivity: Date.now(),
            warningTimer: null,
            alertTimer: null,
            isActive: true
        };
        
        // Track user interactions
        this.setupActivityTrackers();
        
        // Start monitoring timer
        this.startInactivityTimer();
        
        this.notifyParent(`Started activity monitoring for educational game: ${gameId}`);
    }

    /**
     * Setup activity tracking for user interactions
     */
    setupActivityTrackers() {
        const events = ['click', 'keydown', 'mousemove', 'touchstart', 'scroll'];
        
        this.activityListeners = events.map(event => {
            const listener = () => this.recordActivity();
            document.addEventListener(event, listener, { passive: true });
            return { event, listener };
        });
    }

    /**
     * Record user activity
     */
    recordActivity() {
        if (this.activityMonitoring && this.activityMonitoring.isActive) {
            this.activityMonitoring.lastActivity = Date.now();
            
            // Clear any pending alerts
            if (this.activityMonitoring.alertTimer) {
                clearTimeout(this.activityMonitoring.alertTimer);
                this.activityMonitoring.alertTimer = null;
            }
            
            // Restart inactivity timer
            this.startInactivityTimer();
        }
    }

    /**
     * Start inactivity monitoring timer
     */
    startInactivityTimer() {
        if (!this.activityMonitoring) return;
        
        // Clear existing timer
        if (this.activityMonitoring.alertTimer) {
            clearTimeout(this.activityMonitoring.alertTimer);
        }
        
        // Set 2-minute inactivity alert
        this.activityMonitoring.alertTimer = setTimeout(() => {
            this.handleInactivity();
        }, 2 * 60 * 1000); // 2 minutes
    }

    /**
     * Handle detected inactivity
     */
    handleInactivity() {
        if (!this.activityMonitoring || !this.activityMonitoring.isActive) return;
        
        const gameId = this.activityMonitoring.gameId;
        const inactiveTime = Math.floor((Date.now() - this.activityMonitoring.lastActivity) / 1000);
        
        // Send parent notification
        this.notifyParent(`⚠️ INACTIVITY ALERT: Ben has been inactive for ${Math.floor(inactiveTime/60)} minutes in ${this.getGameTitle(gameId)}`, 'warning');
        
        // Show gentle reminder to Ben
        this.showInactivityReminder(gameId);
        
        // Continue monitoring for extended inactivity
        this.startExtendedInactivityTimer();
    }

    /**
     * Show gentle inactivity reminder to Ben
     */
    showInactivityReminder(gameId) {
        const reminderHTML = `
            <div id="inactivityReminder" class="activity-reminder">
                <div class="reminder-content">
                    <h3>👋 Hey Ben!</h3>
                    <p>Are you still there? Let's keep learning!</p>
                    <div class="reminder-actions">
                        <button id="continueGame" class="reminder-btn primary">✅ I'm here!</button>
                        <button id="takeBreak" class="reminder-btn secondary">😴 Take a break</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', reminderHTML);
        
        document.getElementById('continueGame')?.addEventListener('click', () => {
            this.dismissInactivityReminder();
            this.recordActivity(); // Reset activity timer
        });
        
        document.getElementById('takeBreak')?.addEventListener('click', () => {
            this.dismissInactivityReminder();
            this.requestBreakTime();
        });
        
        // Auto-dismiss after 30 seconds if no response
        setTimeout(() => {
            this.dismissInactivityReminder();
        }, 30000);
    }

    /**
     * Start extended inactivity monitoring
     */
    startExtendedInactivityTimer() {
        if (!this.activityMonitoring) return;
        
        // Set 5-minute extended inactivity alert
        this.activityMonitoring.extendedTimer = setTimeout(() => {
            this.handleExtendedInactivity();
        }, 3 * 60 * 1000); // Additional 3 minutes (5 total)
    }

    /**
     * Handle extended inactivity (5+ minutes)
     */
    handleExtendedInactivity() {
        if (!this.activityMonitoring || !this.activityMonitoring.isActive) return;
        
        const gameId = this.activityMonitoring.gameId;
        
        // Send urgent parent notification
        this.notifyParent(`🚨 EXTENDED INACTIVITY: Ben has been inactive for 5+ minutes in ${this.getGameTitle(gameId)}. Consider checking on him.`, 'urgent');
        
        // Pause the game automatically
        this.pauseEducationalGame(gameId, 'auto-pause-inactivity');
    }

    /**
     * Dismiss inactivity reminder
     */
    dismissInactivityReminder() {
        const reminder = document.getElementById('inactivityReminder');
        if (reminder) {
            reminder.remove();
        }
    }

    /**
     * Stop activity monitoring
     */
    stopActivityMonitoring() {
        if (this.activityMonitoring) {
            // Clear timers
            if (this.activityMonitoring.alertTimer) {
                clearTimeout(this.activityMonitoring.alertTimer);
            }
            if (this.activityMonitoring.extendedTimer) {
                clearTimeout(this.activityMonitoring.extendedTimer);
            }
            
            this.activityMonitoring.isActive = false;
            this.activityMonitoring = null;
        }
        
        // Remove activity listeners
        if (this.activityListeners) {
            this.activityListeners.forEach(({ event, listener }) => {
                document.removeEventListener(event, listener);
            });
            this.activityListeners = [];
        }
        
        // Remove any reminder
        this.dismissInactivityReminder();
    }

    /**
     * Create protected control buttons (Home, Pause, etc.)
     */
    createProtectedButtons() {
        const controlsHTML = `
            <div id="protectedControls" class="protected-controls">
                <button id="homeButton" class="protected-btn" title="Return to Main Menu (Parent Access Required)">
                    🏠 Home
                </button>
                <button id="pauseButton" class="protected-btn" title="Pause Lesson (Parent Access Required)">
                    ⏸️ Pause
                </button>
                <button id="quitButton" class="protected-btn" title="Quit Lesson (Parent Access Required)">
                    🚪 Quit
                </button>
            </div>
        `;
        
        // Add controls to the top of the main content
        const mainContent = document.getElementById('mainContent');
        if (mainContent) {
            mainContent.insertAdjacentHTML('afterbegin', controlsHTML);
        }
        
        // Add event listeners for protected buttons
        document.getElementById('homeButton')?.addEventListener('click', () => this.requestParentAuth('home'));
        document.getElementById('pauseButton')?.addEventListener('click', () => this.requestParentAuth('pause'));
        document.getElementById('quitButton')?.addEventListener('click', () => this.requestParentAuth('quit'));
    }

    /**
     * Protect existing buttons that should require parent auth
     */
    protectExistingButtons() {
        // Protect parent dashboard access
        const parentNavBtn = document.querySelector('[onclick="showParentDashboard()"]');
        if (parentNavBtn) {
            parentNavBtn.onclick = null;
            parentNavBtn.addEventListener('click', () => this.requestParentAuth('parentDashboard'));
        }
        
        // Protect any settings buttons
        const settingsButtons = document.querySelectorAll('.settings-btn, .admin-btn');
        settingsButtons.forEach(btn => {
            const originalClick = btn.onclick;
            btn.onclick = null;
            btn.addEventListener('click', () => this.requestParentAuth('settings', originalClick));
        });
    }

    /**
     * Request parent authentication for protected action
     */
    requestParentAuth(action, callback = null) {
        this.currentAction = action;
        this.currentCallback = callback;
        
        // Show authentication modal
        const modal = document.getElementById('parentAuthModal');
        if (modal) {
            modal.style.display = 'flex';
            document.getElementById('parentPassword')?.focus();
        }
        
        // Clear previous inputs
        document.getElementById('parentPassword').value = '';
        document.getElementById('authError').style.display = 'none';
    }

    /**
     * Verify parent authentication
     */
    async verifyParentAuth() {
        const input = document.getElementById('parentPassword');
        const password = input?.value || '';
        if (input) input.value = '';
        try {
            const response = await fetch('/api/parent/login', {
                method: 'POST', credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            if (!response.ok || !(await response.json()).authenticated) {
                this.showAuthError();
                return;
            }
            this.isParentAuthenticated = true;
            clearTimeout(this.parentSessionTimer);
            this.parentSessionTimer = setTimeout(() => {
                this.isParentAuthenticated = false;
            }, 300000);
            this.hideAuthModal();
            this.executeProtectedAction();
        } catch {
            this.isParentAuthenticated = false;
            this.showAuthError();
        }
    }

    executeProtectedAction() {
        const action = this.currentAction;
        const callback = this.currentCallback;
        this.currentAction = null;
        this.currentCallback = null;
        if (typeof callback === 'function') { callback(); return; }
        const actions = {
            home: () => this.goToHome(),
            pause: () => this.pauseLesson(),
            quit: () => this.quitLesson(),
            parentDashboard: () => this.showParentDashboard()
        };
        if (actions[action]) actions[action]();
    }

    /**
     * Show authentication error
     */
    showAuthError() {
        const errorElement = document.getElementById('authError');
        if (errorElement) {
            errorElement.style.display = 'block';
            errorElement.textContent = '❌ Incorrect credentials. Please try again.';
        }
        
        // Clear password field
        document.getElementById('parentPassword').value = '';
        document.getElementById('parentPassword').focus();
    }

    /**
     * Cancel authentication
     */
    cancelAuth() {
        this.hideAuthModal();
        this.currentAction = null;
        this.currentCallback = null;
    }

    /**
     * Hide authentication modal
     */
    hideAuthModal() {
        const modal = document.getElementById('parentAuthModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    /**
     * Pause educational game (Ben can do this freely, timers pause)
     */
    pauseEducationalGame(gameId, reason = 'user') {
        // Stop activity monitoring while paused
        if (this.activityMonitoring) {
            this.activityMonitoring.isActive = false;
        }
        
        // Pause the game and PAUSE all timers
        if (window.gameManager && window.gameManager.currentGame) {
            const game = window.gameManager.currentGame;
            
            // Pause game if it has pause method
            if (typeof game.pause === 'function') {
                game.pause();
            } else if (typeof game.pauseGame === 'function') {
                game.pauseGame();
            }
            
            // PAUSE ALL TIMERS for educational games (fair learning time)
            if (game.gameTimer) {
                clearInterval(game.gameTimer);
                game.isPaused = true;
                game.pausedTime = Date.now(); // Track when paused
                game.remainingTime = game.timeLeft || game.timeRemaining; // Save remaining time
            }
            
            // SESSION timer also pauses for educational games
            // This is handled by lesson manager
            
            // Show educational pause screen
            this.showEducationalPauseScreen(gameId, reason);
        }
        
        // Notify parent of pause
        const pauseReason = reason === 'auto-pause-inactivity' ? ' (auto-paused due to inactivity)' : '';
        this.notifyParent(`Ben paused educational game: ${gameId}${pauseReason} - all timers paused`);
    }

    /**
     * Pause fun game (timers keep running)
     */
    pauseFunGame(gameId) {
        // Pause the game but let ALL timers continue
        if (window.gameManager && window.gameManager.currentGame) {
            const game = window.gameManager.currentGame;
            
            // Pause game visuals/interaction only
            if (typeof game.pause === 'function') {
                game.pause();
            } else if (typeof game.pauseGame === 'function') {
                game.pauseGame();
            }
            
            // KEEP ALL TIMERS RUNNING for fun games (prevents extending fun time)
            // Don't clear the gameTimer - let it continue counting down
            game.isPaused = true;
            game.pausedTime = Date.now();
            // Don't save remainingTime - let timer keep running
            
            // Break timer also continues in lesson manager
            // This prevents Ben from extending break time by pausing
            
            this.showFunGamePauseScreen(gameId);
        }
        
        this.notifyParent(`Ben paused fun game: ${gameId} - timers keep running (no cheating!)`);
    }

    /**
     * Show educational game pause screen (Ben can resume)
     */
    showEducationalPauseScreen(gameId, reason = 'user') {
        const pauseHTML = `
            <div id="educationalPauseScreen" class="pause-screen educational">
                <div class="pause-content">
                    <h2>⏸️ Learning Paused</h2>
                    <p>${reason === 'auto-pause-inactivity' ? 'Game paused due to inactivity' : 'Take a moment to rest your eyes and stretch!'}</p>
                    <div class="pause-info">
                        <p>🎮 Game: ${this.getGameTitle(gameId)}</p>
                        <p>⏸️ All timers are paused</p>
                        <p>📚 Fair learning time</p>
                    </div>
                    <div class="pause-controls">
                        <button id="resumeEducationalGame" class="pause-btn primary">▶️ Resume Learning</button>
                        <button id="exitEducationalGame" class="pause-btn secondary">🏠 Exit to Menu</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', pauseHTML);
        
        document.getElementById('resumeEducationalGame')?.addEventListener('click', () => {
            this.resumeEducationalGame(gameId);
        });
        
        document.getElementById('exitEducationalGame')?.addEventListener('click', () => {
            this.requestParentAuth('exitGame', () => {
                this.exitToMainMenu();
            });
        });
    }

    /**
     * Show fun game pause screen (timers continue)
     */
    showFunGamePauseScreen(gameId) {
        const pauseHTML = `
            <div id="funGamePauseScreen" class="pause-screen fun-game">
                <div class="pause-content">
                    <h2>⏸️ Fun Time Paused</h2>
                    <p>Game paused, but your break time continues!</p>
                    <div class="pause-info">
                        <p>🎮 Game: ${this.getGameTitle(gameId)}</p>
                        <p>⏱️ All timers keep running</p>
                        <p>🎯 Break timer continues</p>
                        <p>💡 No time advantage from pausing!</p>
                    </div>
                    <div class="pause-controls">
                        <button id="resumeFunGame" class="pause-btn primary">▶️ Resume Fun</button>
                        <button id="endBreakTime" class="pause-btn secondary">📚 Return to Learning</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', pauseHTML);
        
        document.getElementById('resumeFunGame')?.addEventListener('click', () => {
            this.resumeFunGame(gameId);
        });
        
        document.getElementById('endBreakTime')?.addEventListener('click', () => {
            this.endBreakTime();
        });
    }

    /**
     * Resume educational game (Ben can do this)
     */
    resumeEducationalGame(gameId) {
        const pauseScreen = document.getElementById('educationalPauseScreen');
        if (pauseScreen) {
            pauseScreen.remove();
        }
        
        // Resume the game
        if (window.gameManager && window.gameManager.currentGame) {
            const game = window.gameManager.currentGame;
            
            if (typeof game.resume === 'function') {
                game.resume();
            } else if (typeof game.resumeGame === 'function') {
                game.resumeGame();
            }
            
            // Restart timer if needed
            if (game.startTimer && typeof game.startTimer === 'function') {
                game.startTimer();
            }
        }
        
        this.notifyParent(`Ben resumed educational game: ${gameId}`);
    }

    /**
     * Resume fun game (parent only)
     */
    resumeFunGame(gameId) {
        const pauseScreen = document.getElementById('funGamePauseScreen');
        if (pauseScreen) {
            pauseScreen.remove();
        }
        
        // Resume the game
        if (window.gameManager && window.gameManager.currentGame) {
            const game = window.gameManager.currentGame;
            
            if (typeof game.resume === 'function') {
                game.resume();
            } else if (typeof game.resumeGame === 'function') {
                game.resumeGame();
            }
            
            if (game.startTimer && typeof game.startTimer === 'function') {
                game.startTimer();
            }
        }
        
        this.notifyParent(`Parent resumed fun game: ${gameId}`);
    }

    /**
     * End break time and return to learning
     */
    endBreakTime() {
        const pauseScreen = document.getElementById('funGamePauseScreen');
        if (pauseScreen) {
            pauseScreen.remove();
        }
        
        // Exit current game
        if (window.gameManager) {
            window.gameManager.exitCurrentGame();
        }
        
        // Return to lesson if lesson manager exists
        if (window.lessonManager) {
            window.lessonManager.endBreakTime();
        } else {
            // Fallback to main dashboard
            this.showMainDashboard();
        }
        
        this.notifyParent('Ben ended break time early and returned to learning');
    }

    /**
     * Get game title from game ID
     */
    getGameTitle(gameId) {
        const gameTitles = {
            'inkSplatSpelling': 'Ink Splat Spelling',
            'vocabularyTurfWar': 'Vocabulary Turf War',
            'grammarSalmonRun': 'Grammar Salmon Run',
            'splatZonesReading': 'Splat Zones Reading',
            'wildKrattsCreatureRun': 'Wild Kratts Creature Run',
            'minecraftStoryCrafting': 'Minecraft Story Crafting',
            'minecraftTNTSpellBlast': 'Minecraft TNT Spell Blast',
            'skeletonArcherDodge': 'Skeleton Archer Dodge',
            'teardownDemolitionDictionary': 'Teardown Demolition Dictionary',
            'weatherReadingAdventure': 'Weather Reading Adventure',
            'simpleTNTBlast': 'TNT Blast Fun',
            'simpleSkeletonDodge': 'Skeleton Dodge Fun'
        };
        
        return gameTitles[gameId] || gameId;
    }

    /**
     * Go to home/main menu
     */
    goToHome() {
        // Stop any running games or lessons
        if (window.lessonManager) {
            window.lessonManager.stopLesson();
        }
        
        if (window.gameManager) {
            window.gameManager.exitCurrentGame();
        }
        
        // Show main dashboard
        this.showMainDashboard();
        
        // Send notification to parent
        this.notifyParent('Ben returned to main menu');
    }

    /**
     * Pause current lesson
     */
    pauseLesson() {
        if (window.lessonManager) {
            window.lessonManager.pauseLesson();
        }
        
        // Show pause screen
        this.showPauseScreen();
        
        this.notifyParent('Lesson paused by parent');
    }

    /**
     * Quit current lesson
     */
    quitLesson() {
        if (window.lessonManager) {
            window.lessonManager.stopLesson();
        }
        
        if (window.gameManager) {
            window.gameManager.exitCurrentGame();
        }
        
        this.showMainDashboard();
        this.notifyParent('Lesson ended by parent');
    }

    /**
     * Show parent dashboard
     */
    showParentDashboard() {
        if (!this.isParentAuthenticated) { this.requestParentAuth('parentDashboard'); return; }
        // Hide other sections
        document.getElementById('childHub')?.style.setProperty('display', 'none');
        document.getElementById('gameContainer')?.style.setProperty('display', 'none');
        
        // Show parent dashboard
        const parentDashboard = document.getElementById('parentDashboard');
        if (parentDashboard) {
            parentDashboard.style.display = 'block';
        }
        
        // Update parent dashboard with real data
        this.updateParentDashboard();
    }

    /**
     * Show main dashboard
     */
    showMainDashboard() {
        // Hide all sections
        document.getElementById('parentDashboard')?.style.setProperty('display', 'none');
        document.getElementById('gameContainer')?.style.setProperty('display', 'none');
        
        // Show child hub
        const childHub = document.getElementById('childHub');
        if (childHub) {
            childHub.style.display = 'block';
        }
    }

    /**
     * Show pause screen
     */
    showPauseScreen() {
        const pauseHTML = `
            <div id="pauseScreen" class="pause-screen">
                <div class="pause-content">
                    <h2>⏸️ Lesson Paused</h2>
                    <p>The lesson has been paused by a parent.</p>
                    <div class="pause-controls">
                        <button id="resumeLesson" class="pause-btn">▶️ Resume Lesson</button>
                        <button id="endLesson" class="pause-btn">🏠 End Lesson</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', pauseHTML);
        
        document.getElementById('resumeLesson')?.addEventListener('click', () => this.resumeLesson());
        document.getElementById('endLesson')?.addEventListener('click', () => this.requestParentAuth('quit'));
    }

    /**
     * Resume lesson (child can do this)
     */
    resumeLesson() {
        const pauseScreen = document.getElementById('pauseScreen');
        if (pauseScreen) {
            pauseScreen.remove();
        }
        
        if (window.lessonManager) {
            window.lessonManager.resumeLesson();
        }
        
        this.notifyParent('Lesson resumed by Ben');
    }

    /**
     * Update parent dashboard with real statistics
     */
    updateParentDashboard() {
        // Get real data from lesson manager and local storage
        const lessonHistory = JSON.parse(localStorage.getItem('lessonHistory') || '[]');
        const parentNotifications = JSON.parse(localStorage.getItem('parentNotifications') || '[]');
        
        // Calculate statistics
        const totalSessions = lessonHistory.length;
        const totalEducationalTime = lessonHistory.reduce((sum, session) => sum + (session.educationalTime || 0), 0);
        const totalGamesCompleted = lessonHistory.reduce((sum, session) => sum + (session.gamesCompleted?.length || 0), 0);
        const averageSessionTime = totalSessions > 0 ? Math.round(totalEducationalTime / totalSessions / 60000) : 0;
        
        // Get current session status
        const currentStatus = window.lessonManager?.sessionState?.currentPhase || 'not_active';
        const currentGame = window.lessonManager?.sessionState?.currentGame || 'none';
        
        const dashboardContent = document.querySelector('.parent-dashboard .under-construction');
        if (dashboardContent) {
            dashboardContent.innerHTML = `
                <div class="parent-dashboard-content">
                    <div class="dashboard-header">
                        <h3>📊 Ben's Learning Dashboard</h3>
                        <p class="last-updated">Last updated: ${new Date().toLocaleTimeString()}</p>
                    </div>
                    
                    <div class="dashboard-grid">
                        <div class="dashboard-card current-status">
                            <h4>🎯 Current Status</h4>
                            <div class="status-info">
                                <p><strong>Phase:</strong> ${currentStatus === 'educational' ? '📚 Learning' : 
                                                              currentStatus === 'break' ? '🎮 Break Time' : 
                                                              currentStatus === 'completed' ? '✅ Session Complete' : '⏸️ Not Active'}</p>
                                <p><strong>Current Activity:</strong> ${currentGame !== 'none' ? currentGame : 'None'}</p>
                            </div>
                        </div>
                        
                        <div class="dashboard-card session-stats">
                            <h4>📈 Session Statistics</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <span class="stat-number">${totalSessions}</span>
                                    <span class="stat-label">Total Sessions</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-number">${Math.round(totalEducationalTime / 60000)}</span>
                                    <span class="stat-label">Minutes Learned</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-number">${totalGamesCompleted}</span>
                                    <span class="stat-label">Games Completed</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-number">${averageSessionTime}</span>
                                    <span class="stat-label">Avg Session (min)</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="dashboard-card recent-activity">
                            <h4>🕒 Recent Activity</h4>
                            <div class="activity-list">
                                ${lessonHistory.slice(0, 3).map(session => `
                                    <div class="activity-item">
                                        <span class="activity-time">${new Date(session.timestamp).toLocaleDateString()}</span>
                                        <span class="activity-desc">${session.gamesCompleted?.length || 0} games completed</span>
                                        <span class="activity-duration">${Math.round((session.educationalTime || 0) / 60000)}min</span>
                                    </div>
                                `).join('') || '<p class="no-activity">No recent sessions</p>'}
                            </div>
                        </div>
                        
                        <div class="dashboard-card notifications">
                            <h4>🔔 Recent Notifications</h4>
                            <div class="notification-list">
                                ${parentNotifications.slice(0, 5).map(notification => `
                                    <div class="notification-item">
                                        <span class="notification-time">${new Date(notification.timestamp).toLocaleTimeString()}</span>
                                        <span class="notification-message">${notification.message}</span>
                                    </div>
                                `).join('') || '<p class="no-notifications">No recent notifications</p>'}
                            </div>
                        </div>
                    </div>
                    
                    <div class="dashboard-actions">
                        <button class="dashboard-btn" onclick="window.parentAuth.refreshDashboard()">🔄 Refresh Data</button>
                        <button class="dashboard-btn" onclick="window.parentAuth.exportReport()">📄 Export Report</button>
                        <button class="dashboard-btn" onclick="window.parentAuth.clearHistory()">🗑️ Clear History</button>
                    </div>
                </div>
            `;
        }
    }
    
    /**
     * Refresh dashboard data
     */
    refreshDashboard() {
        this.updateParentDashboard();
        this.notifyParent('Dashboard data refreshed');
    }
    
    /**
     * Export learning report
     */
    exportReport() {
        if (!this.isParentAuthenticated) { this.requestParentAuth('export', () => this.exportReport()); return; }
        const lessonHistory = JSON.parse(localStorage.getItem('lessonHistory') || '[]');
        const reportData = {
            child: 'Ben',
            reportDate: new Date().toISOString(),
            sessions: lessonHistory,
            summary: {
                totalSessions: lessonHistory.length,
                totalEducationalTime: lessonHistory.reduce((sum, session) => sum + (session.educationalTime || 0), 0),
                totalGamesCompleted: lessonHistory.reduce((sum, session) => sum + (session.gamesCompleted?.length || 0), 0)
            }
        };
        
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `ben_learning_report_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        this.notifyParent('Learning report exported');
    }
    
    /**
     * Clear learning history
     */
    clearHistory() {
        if (!this.isParentAuthenticated) { this.requestParentAuth('clear', () => this.clearHistory()); return; }
        if (confirm('Are you sure you want to clear all learning history? This cannot be undone.')) {
            localStorage.removeItem('lessonHistory');
            localStorage.removeItem('parentNotifications');
            this.updateParentDashboard();
            this.notifyParent('Learning history cleared');
        }
    }

    /**
     * Send notification to parent (placeholder for future email/SMS integration)
     */
    notifyParent(message) {
        console.log(`Parent Notification: ${message} at ${new Date().toLocaleTimeString()}`);
        
        // Store notification for parent dashboard
        const notifications = JSON.parse(localStorage.getItem('parentNotifications') || '[]');
        notifications.unshift({
            message: message,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 10 notifications
        notifications.splice(10);
        localStorage.setItem('parentNotifications', JSON.stringify(notifications));
    }

    /**
     * Check if user is currently authenticated as parent
     */
    isParentAuth() {
        return this.isParentAuthenticated;
    }

    /**
     * Login user (called from main login system)
     */
    loginUser(username, userType) {
        this.currentUser = { username, userType };
        // Selecting a parent role is not authentication.
        this.isParentAuthenticated = false;
        clearTimeout(this.parentSessionTimer);
    }

    /**
     * Logout current user
     */
    logout() {
        clearTimeout(this.parentSessionTimer);
        fetch('/api/parent/logout', {
            method: 'POST', credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' }, body: '{}'
        }).catch(() => {});
        this.currentUser = null;
        this.isParentAuthenticated = false;
    }
}

// Make ParentAuth globally available
window.ParentAuth = ParentAuth;

