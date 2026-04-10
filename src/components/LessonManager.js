/**
 * LessonManager - Core system for managing structured learning sessions
 * Handles 30+ minute lessons with 10min education + 5min break cycles
 */
class LessonManager {
    constructor() {
        this.currentLesson = null;
        this.sessionState = {
            totalLessonTime: 0, // Target: 30+ minutes
            educationalTime: 0, // Time spent on educational games
            breakTime: 0, // Time spent on fun games/breaks
            currentPhase: 'not_started', // not_started, educational, break, completed
            currentGame: null,
            gamesCompleted: [],
            lessonStartTime: null,
            phaseStartTime: null,
            targetEducationalTime: 30 * 60 * 1000, // 30 minutes in milliseconds
            educationalSegmentTime: 10 * 60 * 1000, // 10 minutes per educational segment
            breakSegmentTime: 5 * 60 * 1000 // 5 minutes per break
        };
        this.educationalGames = [
            'inkSplatSpelling',
            'vocabularyTurfWar', 
            'grammarSalmonRun',
            'splatZonesReading',
            'wildKrattsCreatureRun',
            'minecraftStoryCrafting',
            'teardownDemolitionDictionary',
            'weatherReadingAdventure'
        ];
        this.funGames = [
            'minecraftTNTSpellBlast',
            'skeletonArcherDodge',
            'physicalActivityBreak'
        ];
        this.progressCallbacks = [];
        this.completionCallbacks = [];
    }

    /**
     * Start a new structured learning lesson
     */
    startLesson() {
        this.sessionState = {
            ...this.sessionState,
            totalLessonTime: 0,
            educationalTime: 0,
            breakTime: 0,
            currentPhase: 'educational',
            currentGame: null,
            gamesCompleted: [],
            lessonStartTime: Date.now(),
            phaseStartTime: Date.now()
        };
        
        // Select first educational game based on Ben's needs
        const firstGame = this.selectNextEducationalGame();
        this.launchEducationalGame(firstGame);
        
        this.notifyProgress();
        return firstGame;
    }

    /**
     * Select next educational game based on Ben's learning needs
     */
    selectNextEducationalGame() {
        // Filter out already completed games in this session
        const availableGames = this.educationalGames.filter(game => 
            !this.sessionState.gamesCompleted.includes(game)
        );
        
        if (availableGames.length === 0) {
            // Reset if all games completed
            this.sessionState.gamesCompleted = [];
            return this.educationalGames[0];
        }
        
        // Simple selection - could be enhanced with learning analytics
        return availableGames[0];
    }

    /**
     * Launch an educational game
     */
    launchEducationalGame(gameId) {
        this.sessionState.currentGame = gameId;
        this.sessionState.currentPhase = 'educational';
        this.sessionState.phaseStartTime = Date.now();
        
        // Launch the game through GameManager
        if (window.gameManager) {
            window.gameManager.launchGame(gameId);
        }
        
        // Set timer for educational segment (10 minutes)
        setTimeout(() => {
            this.completeEducationalSegment();
        }, this.sessionState.educationalSegmentTime);
    }

    /**
     * Complete current educational segment and move to break
     */
    completeEducationalSegment() {
        const segmentTime = Date.now() - this.sessionState.phaseStartTime;
        this.sessionState.educationalTime += segmentTime;
        this.sessionState.gamesCompleted.push(this.sessionState.currentGame);
        
        // Check if we've reached minimum educational time
        if (this.sessionState.educationalTime >= this.sessionState.targetEducationalTime) {
            this.completeLesson();
        } else {
            this.startBreakTime();
        }
        
        this.notifyProgress();
    }

    /**
     * Start break time with fun games
     */
    startBreakTime() {
        this.sessionState.currentPhase = 'break';
        this.sessionState.phaseStartTime = Date.now();
        
        // Show fun games menu
        this.showFunGamesMenu();
        
        // Set timer for break (5 minutes)
        setTimeout(() => {
            this.completeBreakSegment();
        }, this.sessionState.breakSegmentTime);
    }

    /**
     * Show fun games menu for break time
     */
    showFunGamesMenu() {
        // Hide current game, show fun games menu
        const gameContainer = document.getElementById('gameContainer');
        const childHub = document.getElementById('childHub');
        
        if (gameContainer) gameContainer.style.display = 'none';
        if (childHub) childHub.style.display = 'none';
        
        // Show fun games interface
        this.displayFunGamesInterface();
    }

    /**
     * Display fun games interface
     */
    displayFunGamesInterface() {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;
        
        const funGamesHTML = `
            <div id="funGamesContainer" class="fun-games-container">
                <div class="fun-games-header">
                    <h2>🎮 Break Time! Choose a Fun Activity</h2>
                    <div class="break-timer">
                        <span id="breakTimeRemaining">5:00</span> remaining
                    </div>
                </div>
                
                <div class="fun-games-grid">
                    <div class="fun-game-card" data-game="minecraftTNTSpellBlast">
                        <img src="assets/minecraft_tnt_character.png" alt="TNT Blast">
                        <h3>Minecraft TNT Blast</h3>
                        <p>Explosive fun with TNT blocks!</p>
                    </div>
                    
                    <div class="fun-game-card" data-game="skeletonArcherDodge">
                        <img src="assets/skeleton_archer_character.png" alt="Skeleton Archer">
                        <h3>Skeleton Archer Dodge</h3>
                        <p>Dodge arrows in this action game!</p>
                    </div>
                    
                    <div class="fun-game-card" data-game="physicalActivityBreak">
                        <img src="assets/physical_activity_icon.png" alt="Physical Activity">
                        <h3>🏃‍♂️ Physical Activity</h3>
                        <p>Get up and move around!</p>
                    </div>
                </div>
            </div>
        `;
        
        mainContent.innerHTML = funGamesHTML;
        
        // Add event listeners for fun game selection
        document.querySelectorAll('.fun-game-card').forEach(card => {
            card.addEventListener('click', () => {
                const gameId = card.dataset.game;
                this.launchFunGame(gameId);
            });
        });
        
        // Start break timer countdown
        this.startBreakTimer();
    }

    /**
     * Start break timer countdown
     */
    startBreakTimer() {
        const timerElement = document.getElementById('breakTimeRemaining');
        if (!timerElement) return;
        
        let timeRemaining = this.sessionState.breakSegmentTime;
        
        const countdown = setInterval(() => {
            timeRemaining -= 1000;
            const minutes = Math.floor(timeRemaining / 60000);
            const seconds = Math.floor((timeRemaining % 60000) / 1000);
            
            timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            if (timeRemaining <= 0) {
                clearInterval(countdown);
                this.completeBreakSegment();
            }
        }, 1000);
    }

    /**
     * Launch a fun game during break time
     */
    launchFunGame(gameId) {
        this.sessionState.currentGame = gameId;
        
        if (gameId === 'physicalActivityBreak') {
            this.startPhysicalActivityBreak();
        } else {
            // Launch regular fun game
            if (window.gameManager) {
                window.gameManager.launchGame(gameId);
            }
        }
    }

    /**
     * Start physical activity break with timer
     */
    startPhysicalActivityBreak() {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;
        
        const physicalActivityHTML = `
            <div id="physicalActivityContainer" class="physical-activity-container">
                <div class="activity-header">
                    <h2>🏃‍♂️ Physical Activity Time!</h2>
                    <p>Get up and move around. Do some stretches, jumping jacks, or just walk around!</p>
                </div>
                
                <div class="activity-timer">
                    <div class="timer-circle">
                        <span id="activityTimeRemaining">5:00</span>
                    </div>
                    <p>Time remaining for your break</p>
                </div>
                
                <div class="activity-suggestions">
                    <h3>Try these activities:</h3>
                    <ul>
                        <li>🤸‍♂️ Do 10 jumping jacks</li>
                        <li>🧘‍♂️ Stretch your arms and legs</li>
                        <li>🚶‍♂️ Walk around the room</li>
                        <li>💪 Do some arm circles</li>
                        <li>🦵 March in place</li>
                    </ul>
                </div>
            </div>
        `;
        
        mainContent.innerHTML = physicalActivityHTML;
        
        // Start physical activity timer
        this.startPhysicalActivityTimer();
    }

    /**
     * Start physical activity timer
     */
    startPhysicalActivityTimer() {
        const timerElement = document.getElementById('activityTimeRemaining');
        if (!timerElement) return;
        
        let timeRemaining = this.sessionState.breakSegmentTime;
        
        const countdown = setInterval(() => {
            timeRemaining -= 1000;
            const minutes = Math.floor(timeRemaining / 60000);
            const seconds = Math.floor((timeRemaining % 60000) / 1000);
            
            timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            if (timeRemaining <= 0) {
                clearInterval(countdown);
                // Play alarm sound
                this.playBreakEndAlarm();
                this.completeBreakSegment();
            }
        }, 1000);
    }

    /**
     * Play alarm when break time is over
     */
    playBreakEndAlarm() {
        // Create simple beep sound
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 1);
        
        // Show break end notification
        alert('Break time is over! Time to get back to learning! 📚');
    }

    /**
     * Complete break segment and return to educational games
     */
    completeBreakSegment() {
        const segmentTime = Date.now() - this.sessionState.phaseStartTime;
        this.sessionState.breakTime += segmentTime;
        
        // Remove fun games interface
        const funGamesContainer = document.getElementById('funGamesContainer');
        const physicalActivityContainer = document.getElementById('physicalActivityContainer');
        
        if (funGamesContainer) funGamesContainer.remove();
        if (physicalActivityContainer) physicalActivityContainer.remove();
        
        // Start next educational segment
        const nextGame = this.selectNextEducationalGame();
        this.launchEducationalGame(nextGame);
        
        this.notifyProgress();
    }

    /**
     * Complete the entire lesson
     */
    completeLesson() {
        this.sessionState.currentPhase = 'completed';
        this.sessionState.totalLessonTime = Date.now() - this.sessionState.lessonStartTime;
        
        // Notify parent of completion
        this.notifyParentOfCompletion();
        
        // Show completion screen
        this.showLessonCompletionScreen();
        
        this.notifyProgress();
        this.completionCallbacks.forEach(callback => callback(this.sessionState));
    }

    /**
     * Show lesson completion screen
     */
    showLessonCompletionScreen() {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;
        
        const completionHTML = `
            <div id="lessonCompletionContainer" class="lesson-completion-container">
                <div class="completion-header">
                    <h2>🎉 Great Job, Ben!</h2>
                    <p>You've completed your learning lesson!</p>
                </div>
                
                <div class="completion-stats">
                    <div class="stat-item">
                        <h3>📚 Educational Time</h3>
                        <p>${Math.round(this.sessionState.educationalTime / 60000)} minutes</p>
                    </div>
                    <div class="stat-item">
                        <h3>🎮 Games Completed</h3>
                        <p>${this.sessionState.gamesCompleted.length} games</p>
                    </div>
                    <div class="stat-item">
                        <h3>⏱️ Total Time</h3>
                        <p>${Math.round(this.sessionState.totalLessonTime / 60000)} minutes</p>
                    </div>
                </div>
                
                <div class="completion-actions">
                    <button id="startNewLessonBtn" class="completion-btn">Start New Lesson</button>
                    <button id="freePlayBtn" class="completion-btn">Free Play Mode</button>
                </div>
            </div>
        `;
        
        mainContent.innerHTML = completionHTML;
        
        // Add event listeners
        document.getElementById('startNewLessonBtn')?.addEventListener('click', () => {
            this.startLesson();
        });
        
        document.getElementById('freePlayBtn')?.addEventListener('click', () => {
            this.enterFreePlayMode();
        });
    }

    /**
     * Enter free play mode
     */
    enterFreePlayMode() {
        // Show regular game selection
        const childHub = document.getElementById('childHub');
        const lessonCompletionContainer = document.getElementById('lessonCompletionContainer');
        
        if (lessonCompletionContainer) lessonCompletionContainer.remove();
        if (childHub) childHub.style.display = 'block';
    }

    /**
     * Notify parent of lesson completion
     */
    notifyParentOfCompletion() {
        // Store completion data for parent dashboard
        const completionData = {
            timestamp: Date.now(),
            educationalTime: this.sessionState.educationalTime,
            gamesCompleted: this.sessionState.gamesCompleted,
            totalTime: this.sessionState.totalLessonTime,
            breakTime: this.sessionState.breakTime
        };
        
        // Save to localStorage for parent dashboard
        const existingData = JSON.parse(localStorage.getItem('lessonHistory') || '[]');
        existingData.push(completionData);
        localStorage.setItem('lessonHistory', JSON.stringify(existingData));
        
        // Could also send notification to parent (email, etc.)
        console.log('Lesson completed - Parent notified', completionData);
    }

    /**
     * Get current lesson progress
     */
    getProgress() {
        const educationalProgress = Math.min(
            (this.sessionState.educationalTime / this.sessionState.targetEducationalTime) * 100,
            100
        );
        
        const currentGameProgress = this.getCurrentGameProgress();
        
        return {
            lessonProgress: educationalProgress,
            gameProgress: currentGameProgress,
            currentPhase: this.sessionState.currentPhase,
            timeRemaining: Math.max(0, this.sessionState.targetEducationalTime - this.sessionState.educationalTime),
            gamesCompleted: this.sessionState.gamesCompleted.length
        };
    }

    /**
     * Get current game progress (placeholder - would integrate with actual games)
     */
    getCurrentGameProgress() {
        // This would integrate with individual games to get their progress
        // For now, return a placeholder
        return 0;
    }

    /**
     * Add progress callback
     */
    onProgress(callback) {
        this.progressCallbacks.push(callback);
    }

    /**
     * Add completion callback
     */
    onCompletion(callback) {
        this.completionCallbacks.push(callback);
    }

    /**
     * Notify progress callbacks
     */
    notifyProgress() {
        const progress = this.getProgress();
        this.progressCallbacks.forEach(callback => callback(progress));
    }

    /**
     * Pause current lesson
     */
    pauseLesson() {
        // This would be called by parent-protected pause button
        this.sessionState.currentPhase = 'paused';
        // Pause timers, save state, etc.
    }

    /**
     * Resume paused lesson
     */
    resumeLesson() {
        // Resume from paused state
        this.sessionState.phaseStartTime = Date.now();
        // Resume timers, restore state, etc.
    }
}

// Make LessonManager globally available
window.LessonManager = LessonManager;

