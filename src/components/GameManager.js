/**
 * GameManager Component
 * Manages all games in the learning app and provides a unified interface
 */

class GameManager {
    constructor() {
        this.games = {
            // Splatoon-themed games
            inkSplatSpelling: {
                id: 'inkSplatSpelling',
                title: 'Ink Splat Spelling',
                description: 'Splat correctly spelled words with ink to earn points!',
                icon: 'assets/splatoon_icon.png',
                gameClass: InkSplatSpelling,
                category: 'splatoon',
                skillFocus: 'spelling'
            },
            vocabularyTurfWar: {
                id: 'vocabularyTurfWar',
                title: 'Vocabulary Turf War',
                description: 'Claim territory by matching words with their definitions!',
                icon: 'assets/splatoon_icon.png',
                gameClass: VocabularyTurfWar,
                category: 'splatoon',
                skillFocus: 'vocabulary'
            },
            grammarSalmonRun: {
                id: 'grammarSalmonRun',
                title: 'Grammar Salmon Run',
                description: 'Collect proper grammar elements while avoiding mistakes!',
                icon: 'assets/splatoon_icon.png',
                gameClass: GrammarSalmonRun,
                category: 'splatoon',
                skillFocus: 'grammar'
            },
            splatZonesReading: {
                id: 'splatZonesReading',
                title: 'Splat Zones Reading',
                description: 'Control zones by answering reading comprehension questions!',
                icon: 'assets/splatoon_icon.png',
                gameClass: SplatZonesReading,
                category: 'splatoon',
                skillFocus: 'reading'
            },
            
            // Wild Kratts game
            wildKrattsCreatureRun: {
                id: 'wildKrattsCreatureRun',
                title: 'Wild Kratts Creature Run',
                description: 'Run through different biomes and activate animal powers!',
                icon: 'assets/wild_kratts_icon.png',
                gameClass: WildKrattsCreatureRun,
                category: 'wildKratts',
                skillFocus: 'reading'
            },
            
            // Minecraft games
            minecraftStoryCrafting: {
                id: 'minecraftStoryCrafting',
                title: 'Minecraft Story Crafting',
                description: 'Craft stories by selecting the right words for each blank!',
                icon: 'assets/minecraft_icon.png',
                gameClass: MinecraftStoryCrafting,
                category: 'minecraft',
                skillFocus: 'writing'
            },
            minecraftTNTSpellBlast: {
                id: 'minecraftTNTSpellBlast',
                title: 'Minecraft TNT Spell Blast',
                description: 'Blast TNT blocks by spelling words correctly!',
                icon: 'assets/minecraft_tnt_character.png',
                gameClass: MinecraftTNTSpellBlast,
                category: 'minecraft',
                skillFocus: 'spelling'
            },
            skeletonArcherDodge: {
                id: 'skeletonArcherDodge',
                title: 'Skeleton Archer Dodge',
                description: 'Dodge arrows while collecting vocabulary words!',
                icon: 'assets/skeleton_archer_character.png',
                gameClass: SkeletonArcherDodge,
                category: 'minecraft',
                skillFocus: 'vocabulary'
            },
            
            // Teardown game
            teardownDemolitionDictionary: {
                id: 'teardownDemolitionDictionary',
                title: 'Teardown Demolition Dictionary',
                description: 'Demolish structures by correctly defining vocabulary words!',
                icon: 'assets/teardown_icon.png',
                gameClass: TeardownDemolitionDictionary,
                category: 'teardown',
                skillFocus: 'vocabulary'
            },
            
            // Weather Reading game
            weatherReadingAdventure: {
                id: 'weatherReadingAdventure',
                title: 'Weather Reading Adventure',
                description: 'Read stories with dynamic weather effects!',
                icon: 'assets/wild_kratts_character.png',
                gameClass: ProfessionalWeatherReadingAdventure,
                category: 'wildKratts',
                skillFocus: 'reading'
            }
        };
        
        this.currentGame = null;
        this.gameContainer = null;
        this.gameCanvas = null;
        this.gameInstance = null;
        this.gameScores = {};
        
        // Analytics data for ML integration
        this.analyticsData = {
            gamesPlayed: {},
            skillProgress: {
                spelling: 0,
                vocabulary: 0,
                grammar: 0,
                reading: 0,
                writing: 0
            },
            timeSpent: {},
            lastPlayed: {}
        };
    }
    
    // Initialize the game manager
    init(containerElement) {
        this.gameContainer = containerElement;
        
        // Create game selection UI
        this.createGameSelectionUI();
        
        // Load saved analytics data
        this.loadAnalyticsData();
    }
    
    // Create game selection UI
    createGameSelectionUI() {
        // Clear container
        this.gameContainer.innerHTML = '';
        
        // Create header
        const header = document.createElement('div');
        header.className = 'game-selection-header';
        header.innerHTML = '<h2>Choose a Learning Game</h2>';
        this.gameContainer.appendChild(header);
        
        // Create game categories
        const categories = {
            splatoon: {
                title: 'Splatoon Games',
                icon: 'assets/splatoon_character.png'
            },
            wildKratts: {
                title: 'Wild Kratts Games',
                icon: 'assets/wild_kratts_character.png'
            },
            minecraft: {
                title: 'Minecraft Games',
                icon: 'assets/minecraft_character.png'
            },
            teardown: {
                title: 'Teardown Games',
                icon: 'assets/fast_character.png'
            }
        };
        
        // Create category sections
        Object.keys(categories).forEach(categoryKey => {
            const category = categories[categoryKey];
            
            // Create category container
            const categoryContainer = document.createElement('div');
            categoryContainer.className = 'game-category';
            
            // Create category header
            const categoryHeader = document.createElement('div');
            categoryHeader.className = 'category-header';
            
            // Create category icon
            const categoryIcon = document.createElement('img');
            categoryIcon.src = category.icon;
            categoryIcon.alt = category.title;
            categoryIcon.className = 'category-icon';
            categoryHeader.appendChild(categoryIcon);
            
            // Create category title
            const categoryTitle = document.createElement('h3');
            categoryTitle.textContent = category.title;
            categoryHeader.appendChild(categoryTitle);
            
            categoryContainer.appendChild(categoryHeader);
            
            // Create game cards for this category
            const gameCardsContainer = document.createElement('div');
            gameCardsContainer.className = 'game-cards-container';
            
            // Filter games by category
            const categoryGames = Object.values(this.games).filter(game => game.category === categoryKey);
            
            // Create game cards
            categoryGames.forEach(game => {
                const gameCard = this.createGameCard(game);
                gameCardsContainer.appendChild(gameCard);
            });
            
            categoryContainer.appendChild(gameCardsContainer);
            this.gameContainer.appendChild(categoryContainer);
        });
        
        // Add CSS for game selection UI
        this.addGameSelectionStyles();
    }
    
    // Create a game card
    createGameCard(game) {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.dataset.gameId = game.id;
        
        // Game icon
        const icon = document.createElement('img');
        icon.src = game.icon;
        icon.alt = game.title;
        icon.className = 'game-icon';
        card.appendChild(icon);
        
        // Game title
        const title = document.createElement('h4');
        title.textContent = game.title;
        card.appendChild(title);
        
        // Game description
        const description = document.createElement('p');
        description.textContent = game.description;
        card.appendChild(description);
        
        // Skill focus badge
        const skillBadge = document.createElement('div');
        skillBadge.className = 'skill-badge';
        skillBadge.textContent = game.skillFocus.charAt(0).toUpperCase() + game.skillFocus.slice(1);
        card.appendChild(skillBadge);
        
        // Add click event to launch game
        card.addEventListener('click', () => this.launchGame(game.id));
        
        return card;
    }
    
    // Add CSS styles for game selection UI
    addGameSelectionStyles() {
        const styleElement = document.createElement('style');
        styleElement.textContent = `
            .game-selection-header {
                text-align: center;
                margin-bottom: 20px;
                padding: 10px;
                background-color: #f0f0f0;
                border-radius: 10px;
            }
            
            .game-category {
                margin-bottom: 30px;
            }
            
            .category-header {
                display: flex;
                align-items: center;
                margin-bottom: 15px;
                padding: 10px;
                background-color: #e0e0e0;
                border-radius: 10px;
            }
            
            .category-icon {
                width: 40px;
                height: 40px;
                margin-right: 15px;
            }
            
            .game-cards-container {
                display: flex;
                flex-wrap: wrap;
                gap: 20px;
                justify-content: center;
            }
            
            .game-card {
                width: 200px;
                padding: 15px;
                background-color: white;
                border-radius: 10px;
                box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                cursor: pointer;
                transition: transform 0.2s, box-shadow 0.2s;
                position: relative;
                overflow: hidden;
            }
            
            .game-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
            }
            
            .game-icon {
                width: 60px;
                height: 60px;
                display: block;
                margin: 0 auto 10px;
            }
            
            .skill-badge {
                position: absolute;
                top: 10px;
                right: 10px;
                padding: 5px 10px;
                background-color: #4CAF50;
                color: white;
                border-radius: 15px;
                font-size: 12px;
                font-weight: bold;
            }
            
            .back-button {
                padding: 10px 20px;
                background-color: #f0f0f0;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                margin-bottom: 20px;
                font-weight: bold;
            }
            
            .back-button:hover {
                background-color: #e0e0e0;
            }
        `;
        document.head.appendChild(styleElement);
    }
    
    // Launch a game
    launchGame(gameId) {
        // Get game data
        const game = this.games[gameId];
        if (!game) return;
        
        this.currentGame = game;
        
        // Clear container
        this.gameContainer.innerHTML = '';
        
        // Create back button
        const backButton = document.createElement('button');
        backButton.className = 'back-button';
        backButton.textContent = '← Back to Games';
        backButton.addEventListener('click', () => this.returnToGameSelection());
        this.gameContainer.appendChild(backButton);
        
        // Create game title
        const gameTitle = document.createElement('h2');
        gameTitle.textContent = game.title;
        this.gameContainer.appendChild(gameTitle);
        
        // Create game canvas
        this.gameCanvas = document.createElement('canvas');
        this.gameCanvas.id = 'gameCanvas';
        this.gameCanvas.width = 800;
        this.gameCanvas.height = 600;
        this.gameCanvas.style.display = 'block';
        this.gameCanvas.style.margin = '0 auto';
        this.gameCanvas.style.border = '2px solid #333';
        this.gameContainer.appendChild(this.gameCanvas);
        
        // Record game start time for analytics
        const startTime = new Date();
        
        // Create game instance
        try {
            // Special handling for professional games
            if (gameId === 'inkSplatSpelling') {
                // Load and create the professional Ink Splat Spelling game
                this.loadProfessionalGame('games/ProfessionalInkSplatSpelling.js', 'ProfessionalInkSplatSpelling');
                return;
            }
            
            if (gameId === 'wildKrattsCreatureRun') {
                // Load and create the professional Wild Kratts game
                this.loadProfessionalGame('games/ProfessionalWildKrattsCreatureRun.js', 'ProfessionalWildKrattsCreatureRun');
                return;
            }
            
            if (gameId === 'minecraftStoryCrafting') {
                // Load and create the professional Minecraft game
                this.loadProfessionalGame('games/ProfessionalMinecraftStoryCrafting.js', 'ProfessionalMinecraftStoryCrafting');
                return;
            }
            
            if (gameId === 'weatherReadingAdventure') {
                // Load and create the professional Weather Reading Adventure game
                this.loadProfessionalGame('games/ProfessionalWeatherReadingAdventure.js', 'ProfessionalWeatherReadingAdventure');
                return;
            }
            
            if (gameId === 'vocabularyTurfWar') {
                // Load and create the professional Vocabulary Turf War game
                this.loadProfessionalGame('games/ProfessionalVocabularyTurfWar.js', 'ProfessionalVocabularyTurfWar');
                return;
            }
            
            if (gameId === 'teardownDemolitionDictionary') {
                // Load and create the professional Teardown Demolition Dictionary game
                this.loadProfessionalGame('games/ProfessionalTeardownDemolitionDictionary.js', 'ProfessionalTeardownDemolitionDictionary');
                return;
            }
            
            if (gameId === 'grammarSalmonRun') {
                // Load and create the professional Grammar Salmon Run game
                this.loadProfessionalGame('games/ProfessionalGrammarSalmonRun.js', 'ProfessionalGrammarSalmonRun');
                return;
            }
            
            if (gameId === 'splatZonesReading') {
                // Load and create the professional Splat Zones Reading game
                this.loadProfessionalGame('games/ProfessionalSplatZonesReading.js', 'ProfessionalSplatZonesReading');
                return;
            }
            
            if (gameId === 'minecraftTNTSpellBlast') {
                // Load and create the professional Minecraft TNT Spell Blast game
                this.loadProfessionalGame('games/ProfessionalMinecraftTNTSpellBlast.js', 'ProfessionalMinecraftTNTSpellBlast');
                return;
            }
            
            if (gameId === 'skeletonArcherDodge') {
                // Create the Skeleton Archer Dodge game directly
                this.gameInstance = new SkeletonArcherDodge(this.gameContainer);
                window.skeletonArcherGame = this.gameInstance;
                return;
            }
            
            // For other games, show under development message
            this.showUnderDevelopmentMessage(game.title);
            
        } catch (error) {
            console.error('Error creating game instance:', error);
            
            // Show error message
            const errorMessage = document.createElement('div');
            errorMessage.className = 'error-message';
            errorMessage.innerHTML = `
                <h3>Game Loading Error</h3>
                <p>Sorry, this game is still being developed. Please try another game!</p>
                <button onclick="gameManager.returnToGameSelection()">Back to Games</button>
            `;
            this.gameContainer.appendChild(errorMessage);
        }
    }
    
    // Method to load professional games
    async loadProfessionalGame(scriptPath, className) {
        try {
            // Load the script
            await this.loadScript(scriptPath);
            
            // Clear container
            this.gameContainer.innerHTML = '';
            
            // Create game instance
            const GameClass = window[className];
            if (GameClass) {
                this.gameInstance = new GameClass(this.gameContainer);
                
                // Make game globally accessible for button callbacks
                window.game = this.gameInstance;
                
                // For Wild Kratts game, make it globally accessible with specific name
                if (className === 'ProfessionalWildKrattsCreatureRun') {
                    window.wildKrattsGame = this.gameInstance;
                }
                
                // For Minecraft game, make it globally accessible with specific name
                if (className === 'ProfessionalMinecraftStoryCrafting') {
                    window.minecraftGame = this.gameInstance;
                }
                
                // For Weather Reading Adventure game, make it globally accessible with specific name
                if (className === 'ProfessionalWeatherReadingAdventure') {
                    window.weatherGame = this.gameInstance;
                }
                
                // For Vocabulary Turf War game, make it globally accessible with specific name
                if (className === 'ProfessionalVocabularyTurfWar') {
                    window.vocabularyTurfWarGame = this.gameInstance;
                }
                
                // For Teardown Demolition Dictionary game, make it globally accessible with specific name
                if (className === 'ProfessionalTeardownDemolitionDictionary') {
                    window.teardownGame = this.gameInstance;
                }
                
                // For Grammar Salmon Run game, make it globally accessible with specific name
                if (className === 'ProfessionalGrammarSalmonRun') {
                    window.grammarSalmonGame = this.gameInstance;
                }
                
                // For Splat Zones Reading game, make it globally accessible with specific name
                if (className === 'ProfessionalSplatZonesReading') {
                    window.splatZonesGame = this.gameInstance;
                }
                
                // For Minecraft TNT Spell Blast game, make it globally accessible with specific name
                if (className === 'ProfessionalMinecraftTNTSpellBlast') {
                    window.tntSpellGame = this.gameInstance;
                }
                
                // For Skeleton Archer Dodge game, make it globally accessible with specific name
                if (className === 'ProfessionalSkeletonArcherDodge') {
                    window.skeletonArcherGame = this.gameInstance;
                }
            } else {
                throw new Error(`Game class ${className} not found`);
            }
            
        } catch (error) {
            console.error('Error loading professional game:', error);
            this.showErrorMessage('Failed to load game');
        }
    }
    
    // Method to load scripts dynamically
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    
    // Show under development message
    showUnderDevelopmentMessage(gameTitle) {
        this.gameContainer.innerHTML = `
            <div class="under-development">
                <h3>🚧 ${gameTitle} - Coming Soon!</h3>
                <p>This game is currently under development and will be available soon.</p>
                <p>In the meantime, try the <strong>Ink Splat Spelling</strong> game which is fully functional!</p>
                <button onclick="gameManager.returnToGameSelection()" class="back-button">← Back to Games</button>
            </div>
            
            <style>
                .under-development {
                    text-align: center;
                    padding: 60px 40px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 15px;
                    color: white;
                    font-family: 'Comic Sans MS', cursive, sans-serif;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                    max-width: 600px;
                    margin: 0 auto;
                }
                
                .under-development h3 {
                    font-size: 2em;
                    margin-bottom: 20px;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
                }
                
                .under-development p {
                    font-size: 1.2em;
                    margin-bottom: 15px;
                    line-height: 1.5;
                }
                
                .back-button {
                    background: linear-gradient(45deg, #00b894, #00cec9);
                    border: none;
                    padding: 15px 30px;
                    border-radius: 25px;
                    color: white;
                    font-size: 1.2em;
                    font-weight: bold;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    font-family: inherit;
                    margin-top: 20px;
                }
                
                .back-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(0,0,0,0.3);
                }
            </style>
        `;
    }
    
    // Show error message
    showErrorMessage(message) {
        this.gameContainer.innerHTML = `
            <div class="error-message">
                <h3>⚠️ Error</h3>
                <p>${message}</p>
                <button onclick="gameManager.returnToGameSelection()" class="back-button">← Back to Games</button>
            </div>
        `;
    }
    
    // Add a loadGame method for external use
    loadGame(gameId, container) {
        this.gameContainer = container;
        this.launchGame(gameId);
    }
    
    // Return to game selection screen
    returnToGameSelection() {
        // Clean up current game
        if (this.gameInstance && typeof this.gameInstance.destroy === 'function') {
            this.gameInstance.destroy();
        }
        
        this.currentGame = null;
        this.gameInstance = null;
        
        // Remove global reporting function
        window.parentApp = null;
        
        // Show game selection UI
        this.createGameSelectionUI();
    }
    
    // Update analytics data
    updateAnalytics(gameId, score, timeSpent) {
        // Update games played count
        if (!this.analyticsData.gamesPlayed[gameId]) {
            this.analyticsData.gamesPlayed[gameId] = 0;
        }
        this.analyticsData.gamesPlayed[gameId]++;
        
        // Update time spent
        if (!this.analyticsData.timeSpent[gameId]) {
            this.analyticsData.timeSpent[gameId] = 0;
        }
        this.analyticsData.timeSpent[gameId] += timeSpent;
        
        // Update last played timestamp
        this.analyticsData.lastPlayed[gameId] = new Date().toISOString();
        
        // Update skill progress
        const game = this.games[gameId];
        if (game && game.skillFocus) {
            const skillFocus = game.skillFocus;
            
            // Calculate progress based on score and previous progress
            const maxScore = 100; // Assume 100 is max score for simplicity
            const normalizedScore = Math.min(score, maxScore) / maxScore;
            
            // Weight new score with previous progress (70% previous, 30% new)
            const currentProgress = this.analyticsData.skillProgress[skillFocus] || 0;
            const newProgress = (currentProgress * 0.7) + (normalizedScore * 0.3);
            
            // Cap progress at 1.0 (100%)
            this.analyticsData.skillProgress[skillFocus] = Math.min(newProgress, 1.0);
        }
        
        // Save analytics data
        this.saveAnalyticsData();
        
        // Send data to ML analytics engine if available
        if (window.MLAnalyticsEngine && typeof window.MLAnalyticsEngine.processGameData === 'function') {
            window.MLAnalyticsEngine.processGameData({
                gameId,
                score,
                timeSpent,
                skillFocus: game ? game.skillFocus : null,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    // Save analytics data to local storage
    saveAnalyticsData() {
        try {
            localStorage.setItem('learningAppAnalytics', JSON.stringify(this.analyticsData));
        } catch (error) {
            console.error('Failed to save analytics data:', error);
        }
    }
    
    // Load analytics data from local storage
    loadAnalyticsData() {
        try {
            const savedData = localStorage.getItem('learningAppAnalytics');
            if (savedData) {
                this.analyticsData = JSON.parse(savedData);
            }
        } catch (error) {
            console.error('Failed to load analytics data:', error);
        }
    }
    
    // Get analytics data for parent dashboard
    getAnalyticsData() {
        return this.analyticsData;
    }
    
    // Get game scores for parent dashboard
    getGameScores() {
        return this.gameScores;
    }
    
    // Get skill progress for parent dashboard
    getSkillProgress() {
        return this.analyticsData.skillProgress;
    }
}

// Export the GameManager class
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameManager;
} else {
    window.GameManager = GameManager;
}
