/**
 * Professional Skeleton Archer Dodge Game
 * Minecraft-themed vocabulary collection with arrow dodging mechanics
 */

class ProfessionalSkeletonArcherDodge {
    constructor(container) {
        this.container = container;
        this.canvas = null;
        this.ctx = null;
        this.gameState = 'playing'; // playing, gameOver
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.timeRemaining = 120; // 2 minutes per level
        
        // Player character
        this.player = {
            x: 400,
            y: 500,
            width: 40,
            height: 44, // Taller for Steve proportions
            speed: 7,
            color: '#4169E1' // Blue for Steve's shirt
        };
        
        // Skeleton archers
        this.skeletons = [];
        this.maxSkeletons = 3;
        
        // Arrows
        this.arrows = [];
        
        // Vocabulary words to collect
        this.vocabularyItems = [];
        this.collectedWords = [];
        
        // 4th grade vocabulary
        this.vocabulary = [
            { word: 'adventure', definition: 'An exciting or dangerous experience', points: 15 },
            { word: 'beautiful', definition: 'Very pretty or attractive to look at', points: 15 },
            { word: 'celebrate', definition: 'To do something special for a happy event', points: 20 },
            { word: 'dangerous', definition: 'Likely to cause harm or injury', points: 20 },
            { word: 'elephant', definition: 'A very large animal with a long trunk', points: 15 },
            { word: 'fantastic', definition: 'Extremely good or impressive', points: 20 },
            { word: 'gigantic', definition: 'Extremely large in size', points: 20 },
            { word: 'happiness', definition: 'The feeling of being happy and joyful', points: 20 },
            { word: 'important', definition: 'Having great value or significance', points: 20 },
            { word: 'journey', definition: 'A trip from one place to another', points: 15 },
            { word: 'knowledge', definition: 'Information and understanding about something', points: 25 },
            { word: 'laughter', definition: 'The sound of laughing', points: 15 },
            { word: 'mountain', definition: 'A very high hill with steep sides', points: 15 },
            { word: 'neighbor', definition: 'A person who lives near you', points: 15 },
            { word: 'opposite', definition: 'Completely different from something else', points: 20 },
            { word: 'peaceful', definition: 'Calm and quiet, without fighting', points: 15 },
            { word: 'question', definition: 'A sentence that asks for information', points: 15 },
            { word: 'remember', definition: 'To bring back to mind something from the past', points: 15 },
            { word: 'strength', definition: 'The quality of being strong', points: 15 },
            { word: 'treasure', definition: 'A collection of valuable things', points: 20 }
        ];
        
        // Visual effects
        this.particles = [];
        this.explosions = [];
        
        // Input handling
        this.keys = {};
        
        // Game timing
        this.lastTime = 0;
        this.gameTimer = 0;
        this.skeletonSpawnTimer = 0;
        this.vocabularySpawnTimer = 0;
        
        this.init();
    }
    
    init() {
        this.createGameInterface();
        this.setupEventListeners();
        this.spawnInitialSkeletons();
        this.spawnVocabularyItem();
        this.startGameLoop();
    }
    
    createGameInterface() {
        this.container.innerHTML = `
            <div class="skeleton-archer-game">
                <div class="game-header">
                    <h2>Skeleton Archer Dodge</h2>
                    <div class="game-stats">
                        <div class="stat">Score: <span id="score">0</span></div>
                        <div class="stat">Level: <span id="level">1</span></div>
                        <div class="stat">Lives: <span id="lives">3</span></div>
                        <div class="stat">Time: <span id="time">2:00</span></div>
                    </div>
                </div>
                
                <div class="vocabulary-display">
                    <h3>Collected Words:</h3>
                    <div id="collectedWords" class="collected-words">
                        No words collected yet
                    </div>
                </div>
                
                <div class="game-canvas-container">
                    <canvas id="skeletonCanvas" width="800" height="600"></canvas>
                </div>
                
                <div class="game-controls">
                    <div class="control-instructions">
                        <p><strong>Controls:</strong> Arrow keys to move • Collect vocabulary words • Dodge skeleton arrows!</p>
                        <p><strong>Goal:</strong> Collect as many vocabulary words as possible while avoiding arrows!</p>
                    </div>
                </div>
                
                <div id="gameOverScreen" class="game-over-screen" style="display: none;">
                    <h3>Game Over!</h3>
                    <p>Final Score: <span id="finalScore">0</span></p>
                    <p>Words Collected: <span id="finalWords">0</span></p>
                    <p>Level Reached: <span id="finalLevel">1</span></p>
                    <button onclick="skeletonArcherGame.restart()">Play Again</button>
                    <button onclick="gameManager.returnToGameSelection()">Back to Games</button>
                </div>
            </div>
            
            <style>
                .skeleton-archer-game {
                    max-width: 900px;
                    margin: 0 auto;
                    padding: 20px;
                    background: linear-gradient(135deg, #2C3E50 0%, #34495E 50%, #2C3E50 100%);
                    border-radius: 15px;
                    color: white;
                    font-family: 'Courier New', monospace;
                }
                
                .game-header {
                    text-align: center;
                    margin-bottom: 20px;
                }
                
                .game-header h2 {
                    margin: 0 0 15px 0;
                    font-size: 2.5em;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
                    color: #ECF0F1;
                }
                
                .game-stats {
                    display: flex;
                    justify-content: space-around;
                    background: rgba(0,0,0,0.3);
                    padding: 10px;
                    border-radius: 10px;
                    border: 2px solid #7F8C8D;
                }
                
                .stat {
                    font-weight: bold;
                    font-size: 1.1em;
                    color: #ECF0F1;
                }
                
                .vocabulary-display {
                    background: rgba(0,0,0,0.4);
                    padding: 15px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    border: 2px solid #7F8C8D;
                }
                
                .vocabulary-display h3 {
                    margin: 0 0 10px 0;
                    color: #E74C3C;
                    font-size: 1.3em;
                }
                
                .collected-words {
                    font-size: 1.1em;
                    color: #F39C12;
                    min-height: 25px;
                }
                
                .game-canvas-container {
                    display: flex;
                    justify-content: center;
                    margin: 20px 0;
                }
                
                #skeletonCanvas {
                    border: 3px solid #7F8C8D;
                    border-radius: 10px;
                    background: linear-gradient(180deg, #34495E 0%, #2C3E50 50%, #1A252F 100%);
                    box-shadow: 0 8px 16px rgba(0,0,0,0.3);
                }
                
                .game-controls {
                    text-align: center;
                    background: rgba(0,0,0,0.3);
                    padding: 15px;
                    border-radius: 10px;
                    border: 2px solid #7F8C8D;
                }
                
                .control-instructions p {
                    margin: 5px 0;
                    font-size: 1em;
                    color: #ECF0F1;
                }
                
                .game-over-screen {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: rgba(0,0,0,0.9);
                    padding: 30px;
                    border-radius: 15px;
                    text-align: center;
                    border: 3px solid #E74C3C;
                    z-index: 1000;
                }
                
                .game-over-screen h3 {
                    color: #E74C3C;
                    margin-top: 0;
                    font-size: 2em;
                }
                
                .game-over-screen button {
                    margin: 10px;
                    padding: 15px 25px;
                    background: #2C3E50;
                    color: #ECF0F1;
                    border: 2px solid #E74C3C;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 1em;
                    font-weight: bold;
                }
                
                .game-over-screen button:hover {
                    background: #34495E;
                }
            </style>
        `;
        
        this.canvas = document.getElementById('skeletonCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Make game globally accessible
        window.skeletonArcherGame = this;
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Focus canvas for keyboard input
        this.canvas.focus();
        this.canvas.tabIndex = 1;
    }
    
    startGameLoop() {
        this.gameState = 'playing';
        this.gameLoop();
    }
    
    gameLoop() {
        const currentTime = Date.now();
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (this.gameState === 'playing') {
            this.update(deltaTime);
        }
        
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update(deltaTime) {
        // Update game timer
        this.gameTimer += deltaTime;
        this.skeletonSpawnTimer += deltaTime;
        this.vocabularySpawnTimer += deltaTime;
        this.timeRemaining -= deltaTime / 1000;
        
        if (this.timeRemaining <= 0) {
            this.levelUp();
        }
        
        // Update player movement
        this.updatePlayer();
        
        // Update skeletons
        this.updateSkeletons(deltaTime);
        
        // Update arrows
        this.updateArrows();
        
        // Update vocabulary items
        this.updateVocabularyItems();
        
        // Update particles and explosions
        this.updateParticles();
        this.updateExplosions();
        
        // Spawn new entities
        if (this.skeletonSpawnTimer > 5000 && this.skeletons.length < this.maxSkeletons) {
            this.spawnSkeleton();
            this.skeletonSpawnTimer = 0;
        }
        
        if (this.vocabularySpawnTimer > 3000) {
            this.spawnVocabularyItem();
            this.vocabularySpawnTimer = 0;
        }
        
        // Check collisions
        this.checkCollisions();
        
        // Update UI
        this.updateUI();
    }
    
    updatePlayer() {
        // Handle input
        if (this.keys['ArrowLeft'] && this.player.x > 0) {
            this.player.x -= this.player.speed;
        }
        if (this.keys['ArrowRight'] && this.player.x < this.canvas.width - this.player.width) {
            this.player.x += this.player.speed;
        }
        if (this.keys['ArrowUp'] && this.player.y > 0) {
            this.player.y -= this.player.speed;
        }
        if (this.keys['ArrowDown'] && this.player.y < this.canvas.height - this.player.height) {
            this.player.y += this.player.speed;
        }
    }
    
    updateSkeletons(deltaTime) {
        for (let i = this.skeletons.length - 1; i >= 0; i--) {
            const skeleton = this.skeletons[i];
            
            // Simple AI - move towards player occasionally
            skeleton.aiTimer += deltaTime;
            if (skeleton.aiTimer > 2000) {
                const dx = this.player.x - skeleton.x;
                const dy = this.player.y - skeleton.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    skeleton.targetX = skeleton.x + (dx / distance) * 50;
                    skeleton.targetY = skeleton.y + (dy / distance) * 50;
                }
                skeleton.aiTimer = 0;
            }
            
            // Move towards target
            if (skeleton.targetX !== undefined) {
                const dx = skeleton.targetX - skeleton.x;
                const dy = skeleton.targetY - skeleton.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 5) {
                    skeleton.x += (dx / distance) * skeleton.speed;
                    skeleton.y += (dy / distance) * skeleton.speed;
                }
            }
            
            // Shoot arrows
            skeleton.shootTimer += deltaTime;
            if (skeleton.shootTimer > skeleton.shootInterval) {
                this.skeletonShootArrow(skeleton);
                skeleton.shootTimer = 0;
            }
            
            // Keep skeletons on screen
            skeleton.x = Math.max(0, Math.min(this.canvas.width - 40, skeleton.x));
            skeleton.y = Math.max(0, Math.min(this.canvas.height - 40, skeleton.y));
        }
    }
    
    updateArrows() {
        for (let i = this.arrows.length - 1; i >= 0; i--) {
            const arrow = this.arrows[i];
            
            arrow.x += arrow.vx;
            arrow.y += arrow.vy;
            
            // Remove arrows that are off screen
            if (arrow.x < -20 || arrow.x > this.canvas.width + 20 || 
                arrow.y < -20 || arrow.y > this.canvas.height + 20) {
                this.arrows.splice(i, 1);
            }
        }
    }
    
    updateVocabularyItems() {
        for (let i = this.vocabularyItems.length - 1; i >= 0; i--) {
            const item = this.vocabularyItems[i];
            
            // Floating animation
            item.animTime += 0.1;
            item.floatY = Math.sin(item.animTime) * 5;
            
            // Remove old items
            item.age += 16;
            if (item.age > 15000) { // 15 seconds
                this.vocabularyItems.splice(i, 1);
            }
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // gravity
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    updateExplosions() {
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const explosion = this.explosions[i];
            explosion.life--;
            explosion.radius += 1;
            
            if (explosion.life <= 0) {
                this.explosions.splice(i, 1);
            }
        }
    }
    
    spawnInitialSkeletons() {
        for (let i = 0; i < 2; i++) {
            this.spawnSkeleton();
        }
    }
    
    spawnSkeleton() {
        // Spawn from edges
        let x, y;
        const side = Math.floor(Math.random() * 4);
        switch (side) {
            case 0: // Top
                x = Math.random() * this.canvas.width;
                y = 0;
                break;
            case 1: // Right
                x = this.canvas.width - 40;
                y = Math.random() * this.canvas.height;
                break;
            case 2: // Bottom
                x = Math.random() * this.canvas.width;
                y = this.canvas.height - 40;
                break;
            case 3: // Left
                x = 0;
                y = Math.random() * this.canvas.height;
                break;
        }
        
        this.skeletons.push({
            x: x,
            y: y,
            width: 40,
            height: 40,
            speed: 1 + Math.random(),
            shootTimer: 0,
            shootInterval: 6000 + Math.random() * 4000, // 6-10 seconds between shots
            aiTimer: 0,
            targetX: undefined,
            targetY: undefined
        });
    }
    
    spawnVocabularyItem() {
        const wordData = this.vocabulary[Math.floor(Math.random() * this.vocabulary.length)];
        
        this.vocabularyItems.push({
            x: Math.random() * (this.canvas.width - 100) + 50,
            y: Math.random() * (this.canvas.height - 100) + 50,
            width: 80,
            height: 40,
            word: wordData.word,
            definition: wordData.definition,
            points: wordData.points,
            animTime: Math.random() * Math.PI * 2,
            floatY: 0,
            age: 0
        });
    }
    
    skeletonShootArrow(skeleton) {
        // Calculate direction to player
        const dx = this.player.x - skeleton.x;
        const dy = this.player.y - skeleton.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const speed = 2.5; // Slower arrow speed for better dodging
            const angle = Math.atan2(dy, dx); // Calculate angle for proper arrow rotation
            this.arrows.push({
                x: skeleton.x + 20,
                y: skeleton.y + 20,
                vx: (dx / distance) * speed,
                vy: (dy / distance) * speed,
                angle: angle, // Store angle for proper arrow rotation
                width: 20,
                height: 5
            });
        }
    }
    
    checkCollisions() {
        // Check arrow collisions with player
        for (let i = this.arrows.length - 1; i >= 0; i--) {
            const arrow = this.arrows[i];
            
            if (this.isColliding(this.player, arrow)) {
                this.lives--;
                this.createExplosion(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#E74C3C');
                this.arrows.splice(i, 1);
                
                if (this.lives <= 0) {
                    this.gameOver();
                    return;
                }
            }
        }
        
        // Check vocabulary item collection
        for (let i = this.vocabularyItems.length - 1; i >= 0; i--) {
            const item = this.vocabularyItems[i];
            
            if (this.isColliding(this.player, item)) {
                this.score += item.points;
                this.collectedWords.push(item.word);
                this.createExplosion(item.x + item.width/2, item.y + item.height/2, '#F39C12');
                this.vocabularyItems.splice(i, 1);
                this.updateCollectedWordsDisplay();
            }
        }
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    createExplosion(x, y, color) {
        this.explosions.push({
            x: x,
            y: y,
            radius: 5,
            life: 20,
            color: color
        });
        
        // Create particles
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8 - 3,
                life: 40,
                color: color
            });
        }
    }
    
    levelUp() {
        this.level++;
        this.timeRemaining = 120;
        this.maxSkeletons = Math.min(this.maxSkeletons + 1, 6);
        this.score += 100; // Level bonus
        
        // Add more skeletons
        if (this.skeletons.length < this.maxSkeletons) {
            this.spawnSkeleton();
        }
    }
    
    updateCollectedWordsDisplay() {
        const display = document.getElementById('collectedWords');
        if (this.collectedWords.length === 0) {
            display.textContent = 'No words collected yet';
        } else {
            display.textContent = this.collectedWords.join(', ');
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#34495E');
        gradient.addColorStop(0.5, '#2C3E50');
        gradient.addColorStop(1, '#1A252F');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw vocabulary items
        this.vocabularyItems.forEach(item => {
            this.ctx.fillStyle = '#F39C12';
            this.ctx.fillRect(item.x, item.y + item.floatY, item.width, item.height);
            
            // Draw word text
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 12px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(item.word, item.x + item.width/2, item.y + item.height/2 + 4 + item.floatY);
        });
        
        // Draw skeletons (proper Minecraft skeleton design)
        this.skeletons.forEach(skeleton => {
            this.drawMinecraftSkeleton(skeleton.x, skeleton.y);
        });
        
        // Draw arrows
        this.arrows.forEach(arrow => {
            this.drawMinecraftArrow(arrow.x, arrow.y, arrow.width, arrow.height, arrow.angle);
        });
        
        // Draw player (Steve)
        this.drawMinecraftSteve(this.player.x, this.player.y);
        
        // Draw explosions
        this.explosions.forEach(explosion => {
            this.ctx.globalAlpha = explosion.life / 20;
            this.ctx.fillStyle = explosion.color;
            this.ctx.beginPath();
            this.ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;
        
        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(particle.x - 1, particle.y - 1, 2, 2);
        });
    }
    
    drawMinecraftSteve(x, y) {
        // Steve's head (brown hair - darker and more recognizable)
        this.ctx.fillStyle = '#654321';
        this.ctx.fillRect(x + 6, y - 2, 28, 26);
        
        // Steve's face (proper skin tone)
        this.ctx.fillStyle = '#FDBCB4';
        this.ctx.fillRect(x + 10, y + 2, 20, 18);
        
        // Steve's hair details (darker brown strands)
        this.ctx.fillStyle = '#4A2C17';
        this.ctx.fillRect(x + 8, y, 24, 4);
        this.ctx.fillRect(x + 6, y + 2, 4, 8);
        this.ctx.fillRect(x + 30, y + 2, 4, 8);
        
        // Steve's eyes (more defined)
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(x + 14, y + 8, 3, 3);
        this.ctx.fillRect(x + 23, y + 8, 3, 3);
        
        // Steve's eyebrows
        this.ctx.fillStyle = '#654321';
        this.ctx.fillRect(x + 13, y + 6, 4, 1);
        this.ctx.fillRect(x + 23, y + 6, 4, 1);
        
        // Steve's nose (more prominent)
        this.ctx.fillStyle = '#F4A460';
        this.ctx.fillRect(x + 18, y + 12, 4, 3);
        
        // Steve's mouth
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(x + 16, y + 17, 8, 2);
        
        // Steve's body (iconic blue shirt)
        this.ctx.fillStyle = '#4169E1';
        this.ctx.fillRect(x + 10, y + 24, 20, 14);
        
        // Steve's shirt details (darker blue trim)
        this.ctx.fillStyle = '#1E3A8A';
        this.ctx.fillRect(x + 10, y + 24, 20, 2); // collar
        this.ctx.fillRect(x + 10, y + 36, 20, 2); // bottom trim
        
        // Steve's arms (skin tone)
        this.ctx.fillStyle = '#FDBCB4';
        this.ctx.fillRect(x + 2, y + 24, 8, 14);
        this.ctx.fillRect(x + 30, y + 24, 8, 14);
        
        // Steve's legs (dark blue pants)
        this.ctx.fillStyle = '#000080';
        this.ctx.fillRect(x + 12, y + 38, 7, 10);
        this.ctx.fillRect(x + 21, y + 38, 7, 10);
        
        // Steve's shoes (brown)
        this.ctx.fillStyle = '#654321';
        this.ctx.fillRect(x + 10, y + 46, 9, 4);
        this.ctx.fillRect(x + 21, y + 46, 9, 4);
    }
    
    drawMinecraftSkeleton(x, y) {
        // Skeleton head (skull)
        this.ctx.fillStyle = '#F5F5DC';
        this.ctx.fillRect(x + 8, y, 24, 24);
        
        // Skull details
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(x + 12, y + 8, 4, 4); // left eye socket
        this.ctx.fillRect(x + 20, y + 8, 4, 4); // right eye socket
        this.ctx.fillRect(x + 16, y + 14, 2, 4); // nasal cavity
        this.ctx.fillRect(x + 14, y + 18, 8, 2); // mouth
        
        // Skeleton body (ribcage)
        this.ctx.fillStyle = '#F5F5DC';
        this.ctx.fillRect(x + 12, y + 24, 16, 12);
        
        // Rib details
        this.ctx.fillStyle = '#E5E5E5';
        this.ctx.fillRect(x + 14, y + 26, 12, 1);
        this.ctx.fillRect(x + 14, y + 28, 12, 1);
        this.ctx.fillRect(x + 14, y + 30, 12, 1);
        this.ctx.fillRect(x + 14, y + 32, 12, 1);
        
        // Skeleton arms (bone)
        this.ctx.fillStyle = '#F5F5DC';
        this.ctx.fillRect(x + 4, y + 24, 8, 12);
        this.ctx.fillRect(x + 28, y + 24, 8, 12);
        
        // Skeleton legs (bone)
        this.ctx.fillRect(x + 12, y + 36, 6, 8);
        this.ctx.fillRect(x + 22, y + 36, 6, 8);
        
        // Bow (proper curved bow shape)
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(x + 36, y + 20, 8, -Math.PI/3, Math.PI/3);
        this.ctx.stroke();
        
        // Bow string
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(x + 32, y + 14);
        this.ctx.lineTo(x + 32, y + 26);
        this.ctx.stroke();
    }
    
    drawMinecraftArrow(x, y, width, height, angle) {
        this.ctx.save(); // Save current context state
        
        // Translate to arrow center and rotate
        this.ctx.translate(x + width/2, y + height/2);
        this.ctx.rotate(angle);
        
        // Draw arrow pointing right (will be rotated to correct direction)
        // Arrow shaft (wood)
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(-width/2 + 3, -height/2 + 1, width - 6, height - 2);
        
        // Arrow tip (iron) - pointed triangle
        this.ctx.fillStyle = '#C0C0C0';
        this.ctx.beginPath();
        this.ctx.moveTo(width/2, 0); // tip point
        this.ctx.lineTo(width/2 - 6, -height/2);
        this.ctx.lineTo(width/2 - 6, height/2);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Arrow fletching (feathers) - triangle at back
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.moveTo(-width/2, 0);
        this.ctx.lineTo(-width/2 + 4, -height/2);
        this.ctx.lineTo(-width/2 + 4, height/2);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.restore(); // Restore context state
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lives').textContent = this.lives;
        
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = Math.floor(this.timeRemaining % 60);
        document.getElementById('time').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalWords').textContent = this.collectedWords.length;
        document.getElementById('finalLevel').textContent = this.level;
        document.getElementById('gameOverScreen').style.display = 'block';
    }
    
    restart() {
        this.gameState = 'playing';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.timeRemaining = 120;
        this.skeletons = [];
        this.arrows = [];
        this.vocabularyItems = [];
        this.collectedWords = [];
        this.particles = [];
        this.explosions = [];
        this.gameTimer = 0;
        this.skeletonSpawnTimer = 0;
        this.vocabularySpawnTimer = 0;
        this.maxSkeletons = 3;
        
        document.getElementById('gameOverScreen').style.display = 'none';
        this.spawnInitialSkeletons();
        this.spawnVocabularyItem();
        this.updateCollectedWordsDisplay();
    }
}

// Make the class globally available
window.ProfessionalSkeletonArcherDodge = ProfessionalSkeletonArcherDodge;

