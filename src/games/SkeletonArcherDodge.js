/**
 * Enhanced Skeleton Archer Dodge Game
 * 
 * A reaction-based break game where the player dodges arrows shot by skeleton archers.
 * This game replaces the simpler Minecraft Block Jumper with more engaging mechanics.
 * 
 * ADHD-friendly features:
 * - Fast-paced action maintains attention
 * - Quick reaction mechanics provide dopamine hits
 * - Clear visual and audio feedback
 * - Simple controls with engaging challenge
 * - Educational vocabulary integration
 */

class SkeletonArcherDodge {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      duration: 300, // 5 minutes in seconds
      difficulty: 1,
      onComplete: () => {},
      onTimeUpdate: () => {},
      onScoreUpdate: () => {},
      vocabularyList: [
        {word: "necessary", definition: "needed to be done"},
        {word: "different", definition: "not the same"},
        {word: "separate", definition: "to keep things apart"},
        {word: "favorite", definition: "preferred above all others"},
        {word: "beautiful", definition: "pleasing to the senses"},
        {word: "government", definition: "the group of people who control a country"},
        {word: "important", definition: "of great significance or value"},
        {word: "knowledge", definition: "facts, information, and skills acquired through experience"},
        {word: "remember", definition: "have in or be able to bring to one's mind"},
        {word: "experience", definition: "practical contact with and observation of facts or events"}
      ],
      ...options
    };

    // Game state
    this.state = {
      isActive: false,
      timeRemaining: this.options.duration,
      score: 0,
      playerPosition: { x: 50, y: 80 },
      playerSize: { width: 40, height: 60 },
      archers: [],
      arrows: [],
      powerUps: [],
      vocabularyItems: [],
      lastArcherSpawn: 0,
      archerSpawnRate: 3000, // milliseconds
      playerSpeed: 5,
      playerJumping: false,
      playerVerticalVelocity: 0,
      gravity: 0.5,
      groundLevel: 80,
      shieldActive: false,
      shieldTimeRemaining: 0,
      comboMultiplier: 1,
      comboTimer: 0,
      particles: [],
      currentVocabWord: null,
      vocabularyCollected: [],
      gameMessages: []
    };

    // Bind methods
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.update = this.update.bind(this);
    this.render = this.render.bind(this);
    this.handleInput = this.handleInput.bind(this);
    this.spawnArcher = this.spawnArcher.bind(this);
    this.spawnPowerUp = this.spawnPowerUp.bind(this);
    this.spawnVocabularyItem = this.spawnVocabularyItem.bind(this);
    this.checkCollisions = this.checkCollisions.bind(this);
    this.createParticles = this.createParticles.bind(this);

    // Setup
    this.canvas = document.createElement('canvas');
    this.canvas.width = container.clientWidth;
    this.canvas.height = container.clientHeight;
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    // Create UI elements
    this.createUI();

    // Load assets
    this.assets = {
      player: new Image(),
      playerJump: new Image(),
      playerRun1: new Image(),
      playerRun2: new Image(),
      archer: new Image(),
      archerShoot: new Image(),
      arrow: new Image(),
      shield: new Image(),
      background: new Image(),
      ground: new Image(),
      vocabularyOrb: new Image(),
      speedBoost: new Image(),
      clearScreen: new Image(),
      particle: new Image()
    };
    
    // Set default placeholder images
    this.setPlaceholderImages();
    
    // Try to load actual assets
    this.loadAssets();

    // Sound effects
    this.sounds = {
      arrow: this.createAudio('arrow_sound.mp3'),
      jump: this.createAudio('jump_sound.mp3'),
      hit: this.createAudio('hit_sound.mp3'),
      powerUp: this.createAudio('powerup_sound.mp3'),
      vocabulary: this.createAudio('vocabulary_collect.mp3'),
      background: this.createAudio('game_background_music.mp3'),
      combo: this.createAudio('combo_sound.mp3')
    };

    // Animation frames
    this.animationState = {
      playerFrame: 0,
      archerFrame: 0,
      frameCounter: 0
    };

    // Set up input handlers
    document.addEventListener('keydown', this.handleInput);
    this.canvas.addEventListener('touchstart', this.handleTouchInput.bind(this));
    
    // For mobile devices, add tilt controls
    window.addEventListener('deviceorientation', this.handleTiltInput.bind(this));
    
    // Resize handler
    window.addEventListener('resize', this.handleResize.bind(this));
    
    // Initialize vocabulary
    this.initializeVocabulary();
  }

  createAudio(src) {
    // Create audio element with error handling
    const audio = new Audio();
    audio.src = `assets/${src}`;
    audio.addEventListener('error', () => {
      console.log(`Failed to load audio: ${src}`);
    });
    return audio;
  }

  setPlaceholderImages() {
    // Create colored rectangles as placeholders with better Minecraft-style sprites
    const createMinecraftSteve = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 60;
      const ctx = canvas.getContext('2d');
      
      // Steve's head (brown hair)
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(8, 0, 24, 16);
      
      // Steve's face (skin tone)
      ctx.fillStyle = '#FDBCB4';
      ctx.fillRect(12, 4, 16, 12);
      
      // Steve's eyes
      ctx.fillStyle = '#000000';
      ctx.fillRect(14, 6, 2, 2);
      ctx.fillRect(20, 6, 2, 2);
      
      // Steve's nose
      ctx.fillStyle = '#F4A460';
      ctx.fillRect(17, 8, 2, 3);
      
      // Steve's mouth
      ctx.fillStyle = '#000000';
      ctx.fillRect(16, 11, 4, 1);
      
      // Steve's body (blue shirt)
      ctx.fillStyle = '#4169E1';
      ctx.fillRect(12, 16, 16, 24);
      
      // Steve's arms
      ctx.fillStyle = '#FDBCB4';
      ctx.fillRect(4, 16, 8, 20);
      ctx.fillRect(28, 16, 8, 20);
      
      // Steve's legs (dark blue pants)
      ctx.fillStyle = '#191970';
      ctx.fillRect(12, 40, 7, 20);
      ctx.fillRect(21, 40, 7, 20);
      
      // Steve's shoes (brown)
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(12, 56, 7, 4);
      ctx.fillRect(21, 56, 7, 4);
      
      return canvas.toDataURL();
    };

    const createMinecraftSkeleton = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 60;
      const ctx = canvas.getContext('2d');
      
      // Skeleton head (skull)
      ctx.fillStyle = '#F5F5DC';
      ctx.fillRect(8, 0, 24, 16);
      
      // Eye sockets (black)
      ctx.fillStyle = '#000000';
      ctx.fillRect(12, 4, 4, 6);
      ctx.fillRect(20, 4, 4, 6);
      
      // Nasal cavity
      ctx.fillStyle = '#000000';
      ctx.fillRect(17, 8, 2, 4);
      
      // Skeleton body (ribcage)
      ctx.fillStyle = '#F5F5DC';
      ctx.fillRect(12, 16, 16, 24);
      
      // Ribs (darker lines)
      ctx.fillStyle = '#E0E0E0';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(14, 18 + i * 3, 12, 1);
      }
      
      // Skeleton arms (bone colored)
      ctx.fillStyle = '#F5F5DC';
      ctx.fillRect(4, 16, 8, 20);
      ctx.fillRect(28, 16, 8, 20);
      
      // Skeleton legs (bone colored)
      ctx.fillStyle = '#F5F5DC';
      ctx.fillRect(12, 40, 7, 20);
      ctx.fillRect(21, 40, 7, 20);
      
      // Bow (curved brown shape)
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(32, 20, 2, 12);
      ctx.fillRect(30, 20, 2, 2);
      ctx.fillRect(30, 30, 2, 2);
      
      // Bow string
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(29, 22, 1, 8);
      
      return canvas.toDataURL();
    };

    const createMinecraftArrow = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 30;
      canvas.height = 10;
      const ctx = canvas.getContext('2d');
      
      // Arrow shaft (brown wood)
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(5, 3, 20, 4);
      
      // Arrow tip (gray iron)
      ctx.fillStyle = '#696969';
      ctx.fillRect(0, 2, 8, 6);
      ctx.fillRect(2, 1, 4, 8);
      
      // Arrow fletching (white feathers)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(22, 1, 6, 2);
      ctx.fillRect(22, 7, 6, 2);
      
      return canvas.toDataURL();
    };

    this.assets.player.src = createMinecraftSteve();
    this.assets.playerJump.src = createMinecraftSteve();
    this.assets.playerRun1.src = createMinecraftSteve();
    this.assets.playerRun2.src = createMinecraftSteve();
    this.assets.archer.src = createMinecraftSkeleton();
    this.assets.archerShoot.src = createMinecraftSkeleton();
    this.assets.arrow.src = createMinecraftArrow();
    this.assets.shield.src = this.createPlaceholder(50, 70, 'rgba(52, 152, 219, 0.5)');
    this.assets.background.src = this.createPlaceholder(800, 600, '#87CEEB');
    this.assets.ground.src = this.createPlaceholder(800, 100, '#228B22');
    this.assets.vocabularyOrb.src = this.createPlaceholder(30, 30, '#f1c40f');
    this.assets.speedBoost.src = this.createPlaceholder(30, 30, '#2ecc71');
    this.assets.clearScreen.src = this.createPlaceholder(30, 30, '#9b59b6');
    this.assets.particle.src = this.createPlaceholder(10, 10, '#f39c12');
  }

  createPlaceholder(width, height, color) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    return canvas.toDataURL();
  }

  loadAssets() {
    // Try to load actual assets
    const tryLoadImage = (img, src) => {
      img.addEventListener('error', () => {
        console.log(`Failed to load image: ${src}`);
        // Keep using placeholder
      });
      img.src = `assets/${src}`;
    };

    tryLoadImage(this.assets.player, 'minecraft_player.png');
    tryLoadImage(this.assets.playerJump, 'minecraft_player_jump.png');
    tryLoadImage(this.assets.playerRun1, 'minecraft_player_run1.png');
    tryLoadImage(this.assets.playerRun2, 'minecraft_player_run2.png');
    tryLoadImage(this.assets.archer, 'minecraft_skeleton.png');
    tryLoadImage(this.assets.archerShoot, 'minecraft_skeleton_shoot.png');
    tryLoadImage(this.assets.arrow, 'minecraft_arrow.png');
    tryLoadImage(this.assets.shield, 'minecraft_shield.png');
    tryLoadImage(this.assets.background, 'minecraft_background.png');
    tryLoadImage(this.assets.ground, 'minecraft_ground.png');
    tryLoadImage(this.assets.vocabularyOrb, 'vocabulary_orb.png');
    tryLoadImage(this.assets.speedBoost, 'speed_boost.png');
    tryLoadImage(this.assets.clearScreen, 'clear_screen.png');
    tryLoadImage(this.assets.particle, 'particle.png');
  }

  createUI() {
    // Create score display
    this.scoreDisplay = document.createElement('div');
    this.scoreDisplay.className = 'game-score';
    this.scoreDisplay.style.position = 'absolute';
    this.scoreDisplay.style.top = '10px';
    this.scoreDisplay.style.left = '10px';
    this.scoreDisplay.style.padding = '5px 10px';
    this.scoreDisplay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    this.scoreDisplay.style.color = 'white';
    this.scoreDisplay.style.borderRadius = '5px';
    this.scoreDisplay.style.fontFamily = 'Arial, sans-serif';
    this.scoreDisplay.style.fontSize = '18px';
    this.scoreDisplay.style.fontWeight = 'bold';
    this.scoreDisplay.textContent = 'Score: 0';
    this.container.appendChild(this.scoreDisplay);

    // Create timer display
    this.timerDisplay = document.createElement('div');
    this.timerDisplay.className = 'game-timer';
    this.timerDisplay.style.position = 'absolute';
    this.timerDisplay.style.top = '10px';
    this.timerDisplay.style.right = '10px';
    this.timerDisplay.style.padding = '5px 10px';
    this.timerDisplay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    this.timerDisplay.style.color = 'white';
    this.timerDisplay.style.borderRadius = '5px';
    this.timerDisplay.style.fontFamily = 'Arial, sans-serif';
    this.timerDisplay.style.fontSize = '18px';
    this.timerDisplay.style.fontWeight = 'bold';
    this.timerDisplay.textContent = 'Time: 5:00';
    this.container.appendChild(this.timerDisplay);

    // Create vocabulary display
    this.vocabDisplay = document.createElement('div');
    this.vocabDisplay.className = 'game-vocab';
    this.vocabDisplay.style.position = 'absolute';
    this.vocabDisplay.style.bottom = '10px';
    this.vocabDisplay.style.left = '10px';
    this.vocabDisplay.style.padding = '5px 10px';
    this.vocabDisplay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    this.vocabDisplay.style.color = 'white';
    this.vocabDisplay.style.borderRadius = '5px';
    this.vocabDisplay.style.fontFamily = 'Arial, sans-serif';
    this.vocabDisplay.style.fontSize = '16px';
    this.vocabDisplay.style.maxWidth = '50%';
    this.vocabDisplay.style.display = 'none';
    this.container.appendChild(this.vocabDisplay);

    // Create combo display
    this.comboDisplay = document.createElement('div');
    this.comboDisplay.className = 'game-combo';
    this.comboDisplay.style.position = 'absolute';
    this.comboDisplay.style.top = '50px';
    this.comboDisplay.style.left = '10px';
    this.comboDisplay.style.padding = '5px 10px';
    this.comboDisplay.style.backgroundColor = 'rgba(255, 165, 0, 0.7)';
    this.comboDisplay.style.color = 'white';
    this.comboDisplay.style.borderRadius = '5px';
    this.comboDisplay.style.fontFamily = 'Arial, sans-serif';
    this.comboDisplay.style.fontSize = '16px';
    this.comboDisplay.style.fontWeight = 'bold';
    this.comboDisplay.style.display = 'none';
    this.container.appendChild(this.comboDisplay);

    // Create controls help
    this.controlsHelp = document.createElement('div');
    this.controlsHelp.className = 'game-controls';
    this.controlsHelp.style.position = 'absolute';
    this.controlsHelp.style.bottom = '10px';
    this.controlsHelp.style.right = '10px';
    this.controlsHelp.style.padding = '5px 10px';
    this.controlsHelp.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    this.controlsHelp.style.color = 'white';
    this.controlsHelp.style.borderRadius = '5px';
    this.controlsHelp.style.fontFamily = 'Arial, sans-serif';
    this.controlsHelp.style.fontSize = '14px';
    this.controlsHelp.innerHTML = 'Controls: ← → to move, ↑ or SPACE to jump';
    this.container.appendChild(this.controlsHelp);
  }

  initializeVocabulary() {
    // Shuffle vocabulary list
    this.vocabularyPool = [...this.options.vocabularyList];
    this.shuffleArray(this.vocabularyPool);
    
    // Set current word
    if (this.vocabularyPool.length > 0) {
      this.state.currentVocabWord = this.vocabularyPool[0];
    }
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  start() {
    this.state.isActive = true;
    this.state.timeRemaining = this.options.duration;
    this.state.score = 0;
    this.state.archers = [];
    this.state.arrows = [];
    this.state.powerUps = [];
    this.state.vocabularyItems = [];
    this.state.particles = [];
    this.state.gameMessages = [];
    this.state.playerPosition = { x: 50, y: this.state.groundLevel };
    this.state.vocabularyCollected = [];
    this.state.comboMultiplier = 1;
    this.state.comboTimer = 0;
    
    // Update UI
    this.updateScoreDisplay();
    this.updateTimerDisplay();
    this.showControlsHelp();
    
    // Start background music
    this.sounds.background.loop = true;
    this.sounds.background.volume = 0.3;
    this.sounds.background.play().catch(e => console.log("Audio play prevented:", e));
    
    // Start game loop
    this.lastTimestamp = performance.now();
    requestAnimationFrame(this.gameLoop.bind(this));
    
    // Start archer spawning
    this.spawnArcher();
    
    // Occasionally spawn power-ups
    this.powerUpInterval = setInterval(this.spawnPowerUp, 10000);
    
    // Occasionally spawn vocabulary items
    this.vocabularyInterval = setInterval(this.spawnVocabularyItem, 5000);
    
    // Update timer
    this.timerInterval = setInterval(() => {
      this.state.timeRemaining--;
      this.updateTimerDisplay();
      this.options.onTimeUpdate(this.state.timeRemaining);
      
      if (this.state.timeRemaining <= 0) {
        this.stop();
      }
    }, 1000);
  }

  stop() {
    this.state.isActive = false;
    clearInterval(this.timerInterval);
    clearInterval(this.powerUpInterval);
    clearInterval(this.vocabularyInterval);
    this.sounds.background.pause();
    this.sounds.background.currentTime = 0;
    
    // Hide UI elements
    this.vocabDisplay.style.display = 'none';
    this.comboDisplay.style.display = 'none';
    
    // Report results
    this.options.onComplete({
      score: this.state.score,
      duration: this.options.duration - this.state.timeRemaining,
      vocabularyCollected: this.state.vocabularyCollected
    });
  }

  gameLoop(timestamp) {
    if (!this.state.isActive) return;
    
    // Calculate delta time
    const deltaTime = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;
    
    // Update game state
    this.update(deltaTime);
    
    // Render game
    this.render();
    
    // Continue loop
    requestAnimationFrame(this.gameLoop.bind(this));
  }

  update(deltaTime) {
    // Update animation frames
    this.animationState.frameCounter += deltaTime;
    if (this.animationState.frameCounter > 200) {
      this.animationState.playerFrame = 1 - this.animationState.playerFrame;
      this.animationState.archerFrame = 1 - this.animationState.archerFrame;
      this.animationState.frameCounter = 0;
    }
    
    // Update player
    this.updatePlayer(deltaTime);
    
    // Update archers
    this.updateArchers(deltaTime);
    
    // Update arrows
    this.updateArrows(deltaTime);
    
    // Update power-ups
    this.updatePowerUps(deltaTime);
    
    // Update vocabulary items
    this.updateVocabularyItems(deltaTime);
    
    // Update particles
    this.updateParticles(deltaTime);
    
    // Update game messages
    this.updateGameMessages(deltaTime);
    
    // Check collisions
    this.checkCollisions();
    
    // Update shield timer if active
    if (this.state.shieldActive) {
      this.state.shieldTimeRemaining -= deltaTime;
      if (this.state.shieldTimeRemaining <= 0) {
        this.state.shieldActive = false;
      }
    }
    
    // Update combo timer
    if (this.state.comboTimer > 0) {
      this.state.comboTimer -= deltaTime;
      if (this.state.comboTimer <= 0) {
        this.state.comboMultiplier = 1;
        this.comboDisplay.style.display = 'none';
      }
    }
  }

  updatePlayer(deltaTime) {
    // Apply gravity if jumping
    if (this.state.playerJumping) {
      this.state.playerVerticalVelocity += this.state.gravity;
      this.state.playerPosition.y += this.state.playerVerticalVelocity;
      
      // Check if landed
      if (this.state.playerPosition.y >= this.state.groundLevel) {
        this.state.playerPosition.y = this.state.groundLevel;
        this.state.playerJumping = false;
        this.state.playerVerticalVelocity = 0;
      }
    }
    
    // Keep player within bounds
    if (this.state.playerPosition.x < 0) {
      this.state.playerPosition.x = 0;
    }
    if (this.state.playerPosition.x > this.canvas.width - this.state.playerSize.width) {
      this.state.playerPosition.x = this.canvas.width - this.state.playerSize.width;
    }
  }

  updateArchers(deltaTime) {
    // Check if it's time to spawn a new archer
    const now = Date.now();
    if (now - this.state.lastArcherSpawn > this.state.archerSpawnRate) {
      this.spawnArcher();
      this.state.lastArcherSpawn = now;
      
      // Gradually increase spawn rate based on time elapsed
      this.state.archerSpawnRate = Math.max(
        1000, 
        3000 - (this.options.duration - this.state.timeRemaining) * 10
      );
    }
    
    // Make archers shoot arrows
    this.state.archers.forEach(archer => {
      archer.timeSinceLastShot += deltaTime;
      if (archer.timeSinceLastShot > archer.shootRate) {
        this.shootArrow(archer);
        archer.timeSinceLastShot = 0;
        archer.isShooting = true;
        
        // Reset shooting animation after a short delay
        setTimeout(() => {
          if (archer && this.state.archers.includes(archer)) {
            archer.isShooting = false;
          }
        }, 300);
      }
    });
  }

  updateArrows(deltaTime) {
    // Move arrows
    this.state.arrows = this.state.arrows.filter(arrow => {
      arrow.position.x += arrow.velocity.x * (deltaTime / 16);
      arrow.position.y += arrow.velocity.y * (deltaTime / 16);
      
      // Add trail particles
      if (Math.random() > 0.7) {
        this.createParticles(
          arrow.position.x, 
          arrow.position.y, 
          1, 
          { color: '#7f8c8d', size: 3, lifespan: 300 }
        );
      }
      
      // Remove arrows that are off-screen
      return arrow.position.x > -20 && 
             arrow.position.x < this.canvas.width + 20 &&
             arrow.position.y > -20 &&
             arrow.position.y < this.canvas.height + 20;
    });
  }

  updatePowerUps(deltaTime) {
    // Move power-ups (they float down)
    this.state.powerUps = this.state.powerUps.filter(powerUp => {
      powerUp.position.y += 1;
      
      // Add sparkle particles
      if (Math.random() > 0.8) {
        let color;
        switch (powerUp.type) {
          case 'shield': color = '#3498db'; break;
          case 'speed': color = '#2ecc71'; break;
          case 'clear': color = '#9b59b6'; break;
          default: color = '#f1c40f';
        }
        
        this.createParticles(
          powerUp.position.x + powerUp.size.width/2, 
          powerUp.position.y + powerUp.size.height/2, 
          2, 
          { color, size: 4, lifespan: 500 }
        );
      }
      
      // Remove power-ups that are off-screen
      return powerUp.position.y < this.canvas.height + 20;
    });
  }

  updateVocabularyItems(deltaTime) {
    // Move vocabulary items (they float down with slight horizontal movement)
    this.state.vocabularyItems = this.state.vocabularyItems.filter(item => {
      item.position.y += 1.5;
      item.position.x += Math.sin(Date.now() / 500 + item.id) * 0.5;
      
      // Add sparkle particles
      if (Math.random() > 0.8) {
        this.createParticles(
          item.position.x + item.size.width/2, 
          item.position.y + item.size.height/2, 
          2, 
          { color: '#f1c40f', size: 4, lifespan: 500 }
        );
      }
      
      // Remove items that are off-screen
      return item.position.y < this.canvas.height + 20;
    });
  }

  updateParticles(deltaTime) {
    // Update and remove expired particles
    this.state.particles = this.state.particles.filter(particle => {
      particle.life -= deltaTime;
      particle.x += particle.vx * (deltaTime / 16);
      particle.y += particle.vy * (deltaTime / 16);
      particle.size *= 0.97;
      
      return particle.life > 0 && particle.size > 0.5;
    });
  }

  updateGameMessages(deltaTime) {
    // Update and remove expired game messages
    this.state.gameMessages = this.state.gameMessages.filter(msg => {
      msg.life -= deltaTime;
      msg.y -= 0.5; // Float upward
      
      return msg.life > 0;
    });
  }

  spawnArcher() {
    // Randomly position archer on left or right side
    const side = Math.random() > 0.5 ? 'left' : 'right';
    const x = side === 'left' ? -30 : this.canvas.width;
    const y = this.state.groundLevel - 10;
    
    this.state.archers.push({
      position: { x, y },
      size: { width: 40, height: 60 },
      side,
      shootRate: 6000 - (this.options.difficulty * 500), // Increased from 2000 to 6000 for slower shooting
      timeSinceLastShot: 0,
      isShooting: false,
      id: Date.now() + Math.random()
    });
    
    // Remove oldest archer if there are too many
    if (this.state.archers.length > 3) {
      this.state.archers.shift();
    }
  }

  shootArrow(archer) {
    // Calculate direction toward player
    const dx = this.state.playerPosition.x + this.state.playerSize.width/2 - (archer.position.x + archer.size.width/2);
    const dy = this.state.playerPosition.y + this.state.playerSize.height/2 - (archer.position.y + archer.size.height/2);
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Normalize and set speed (slower for better gameplay)
    const speed = 2.5 + (this.options.difficulty * 0.5); // Reduced from 5 + difficulty
    const vx = (dx / distance) * speed;
    const vy = (dy / distance) * speed;
    
    // Add some randomness based on difficulty (higher difficulty = more accurate)
    const accuracy = 0.7 + (this.options.difficulty * 0.1);
    const randomVx = vx * (accuracy + Math.random() * (1 - accuracy));
    const randomVy = vy * (accuracy + Math.random() * (1 - accuracy));
    
    // Calculate proper arrow angle (pointing in direction of travel)
    const arrowAngle = Math.atan2(randomVy, randomVx);
    
    // Create arrow
    this.state.arrows.push({
      position: { 
        x: archer.position.x + (archer.side === 'left' ? 30 : 0), 
        y: archer.position.y + 20 
      },
      velocity: { x: randomVx, y: randomVy },
      size: { width: 30, height: 10 },
      angle: arrowAngle, // Now properly calculated
      id: Date.now() + Math.random()
    });
    
    // Play sound
    this.sounds.arrow.currentTime = 0;
    this.sounds.arrow.play().catch(e => console.log("Audio play prevented:", e));
  }

  spawnPowerUp() {
    if (!this.state.isActive) return;
    
    // Randomly position power-up
    const x = Math.random() * (this.canvas.width - 30);
    const y = -30;
    
    // Different types of power-ups
    const types = ['shield', 'speed', 'clear'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    this.state.powerUps.push({
      position: { x, y },
      size: { width: 30, height: 30 },
      type,
      id: Date.now() + Math.random()
    });
  }

  spawnVocabularyItem() {
    if (!this.state.isActive || !this.state.currentVocabWord) return;
    
    // Randomly position vocabulary item
    const x = Math.random() * (this.canvas.width - 30);
    const y = -30;
    
    this.state.vocabularyItems.push({
      position: { x, y },
      size: { width: 30, height: 30 },
      word: this.state.currentVocabWord,
      id: Date.now() + Math.random()
    });
  }

  checkCollisions() {
    // Check arrow collisions with player
    this.state.arrows.forEach((arrow, index) => {
      if (this.isColliding(
        arrow.position, arrow.size,
        this.state.playerPosition, this.state.playerSize
      )) {
        // If shield is active, destroy arrow without damage
        if (this.state.shieldActive) {
          this.createParticles(
            arrow.position.x, 
            arrow.position.y, 
            10, 
            { color: '#3498db', size: 5, lifespan: 800 }
          );
          this.state.arrows.splice(index, 1);
          return;
        }
        
        // Player hit by arrow
        this.sounds.hit.currentTime = 0;
        this.sounds.hit.play().catch(e => console.log("Audio play prevented:", e));
        
        // Visual feedback (screen shake)
        this.container.classList.add('screen-shake');
        setTimeout(() => {
          this.container.classList.remove('screen-shake');
        }, 500);
        
        // Create hit particles
        this.createParticles(
          arrow.position.x, 
          arrow.position.y, 
          15, 
          { color: '#e74c3c', size: 5, lifespan: 800 }
        );
        
        // Remove arrow
        this.state.arrows.splice(index, 1);
        
        // Reduce score
        this.state.score = Math.max(0, this.state.score - 10);
        this.updateScoreDisplay();
        
        // Reset combo
        this.state.comboMultiplier = 1;
        this.state.comboTimer = 0;
        this.comboDisplay.style.display = 'none';
        
        // Add game message
        this.addGameMessage('Ouch! -10 points', this.state.playerPosition.x, this.state.playerPosition.y - 20, '#e74c3c');
      }
    });
    
    // Check power-up collisions with player
    this.state.powerUps.forEach((powerUp, index) => {
      if (this.isColliding(
        powerUp.position, powerUp.size,
        this.state.playerPosition, this.state.playerSize
      )) {
        // Apply power-up effect
        this.applyPowerUp(powerUp.type);
        
        // Create collection particles
        let color;
        switch (powerUp.type) {
          case 'shield': color = '#3498db'; break;
          case 'speed': color = '#2ecc71'; break;
          case 'clear': color = '#9b59b6'; break;
          default: color = '#f1c40f';
        }
        
        this.createParticles(
          powerUp.position.x + powerUp.size.width/2, 
          powerUp.position.y + powerUp.size.height/2, 
          20, 
          { color, size: 5, lifespan: 1000 }
        );
        
        // Remove power-up
        this.state.powerUps.splice(index, 1);
        
        // Play sound
        this.sounds.powerUp.currentTime = 0;
        this.sounds.powerUp.play().catch(e => console.log("Audio play prevented:", e));
        
        // Increase combo
        this.increaseCombo();
        
        // Add game message
        let message;
        switch (powerUp.type) {
          case 'shield': message = 'Shield activated! +20 points'; break;
          case 'speed': message = 'Speed boost! +20 points'; break;
          case 'clear': message = 'Arrows cleared! +20 points'; break;
          default: message = 'Power-up! +20 points';
        }
        this.addGameMessage(message, powerUp.position.x, powerUp.position.y - 20, color);
      }
    });
    
    // Check vocabulary item collisions with player
    this.state.vocabularyItems.forEach((item, index) => {
      if (this.isColliding(
        item.position, item.size,
        this.state.playerPosition, this.state.playerSize
      )) {
        // Collect vocabulary
        this.collectVocabulary(item.word);
        
        // Create collection particles
        this.createParticles(
          item.position.x + item.size.width/2, 
          item.position.y + item.size.height/2, 
          20, 
          { color: '#f1c40f', size: 5, lifespan: 1000 }
        );
        
        // Remove item
        this.state.vocabularyItems.splice(index, 1);
        
        // Play sound
        this.sounds.vocabulary.currentTime = 0;
        this.sounds.vocabulary.play().catch(e => console.log("Audio play prevented:", e));
        
        // Increase combo
        this.increaseCombo();
        
        // Add game message
        this.addGameMessage(`Word collected! +30 points`, item.position.x, item.position.y - 20, '#f1c40f');
      }
    });
  }

  applyPowerUp(type) {
    switch (type) {
      case 'shield':
        this.state.shieldActive = true;
        this.state.shieldTimeRemaining = 5000; // 5 seconds
        break;
      case 'speed':
        this.state.playerSpeed = 8;
        setTimeout(() => {
          this.state.playerSpeed = 5;
        }, 5000);
        break;
      case 'clear':
        this.state.arrows = [];
        break;
    }
    
    // Increase score
    this.addScore(20);
  }

  collectVocabulary(word) {
    // Add to collected words
    this.state.vocabularyCollected.push(word);
    
    // Show word and definition
    this.showVocabularyDefinition(word);
    
    // Get next word
    this.getNextVocabularyWord();
    
    // Increase score
    this.addScore(30);
  }

  showVocabularyDefinition(word) {
    // Display word and definition
    this.vocabDisplay.innerHTML = `<strong>${word.word}</strong>: ${word.definition}`;
    this.vocabDisplay.style.display = 'block';
    
    // Hide after a few seconds
    setTimeout(() => {
      this.vocabDisplay.style.display = 'none';
    }, 5000);
  }

  getNextVocabularyWord() {
    // Remove current word from pool
    this.vocabularyPool = this.vocabularyPool.filter(w => 
      w.word !== this.state.currentVocabWord.word
    );
    
    // If pool is empty, refill it
    if (this.vocabularyPool.length === 0) {
      this.vocabularyPool = [...this.options.vocabularyList];
      this.shuffleArray(this.vocabularyPool);
    }
    
    // Set next word
    if (this.vocabularyPool.length > 0) {
      this.state.currentVocabWord = this.vocabularyPool[0];
    }
  }

  increaseCombo() {
    // Increase combo multiplier
    this.state.comboMultiplier += 0.5;
    this.state.comboTimer = 5000; // 5 seconds
    
    // Update combo display
    this.comboDisplay.textContent = `Combo: x${this.state.comboMultiplier.toFixed(1)}`;
    this.comboDisplay.style.display = 'block';
    
    // Play combo sound if multiplier is high enough
    if (this.state.comboMultiplier >= 2) {
      this.sounds.combo.currentTime = 0;
      this.sounds.combo.play().catch(e => console.log("Audio play prevented:", e));
    }
  }

  addScore(points) {
    // Apply combo multiplier
    const adjustedPoints = Math.round(points * this.state.comboMultiplier);
    this.state.score += adjustedPoints;
    
    // Update display
    this.updateScoreDisplay();
    
    // Notify score change
    this.options.onScoreUpdate(this.state.score);
  }

  updateScoreDisplay() {
    this.scoreDisplay.textContent = `Score: ${this.state.score}`;
  }

  updateTimerDisplay() {
    const minutes = Math.floor(this.state.timeRemaining / 60);
    const seconds = this.state.timeRemaining % 60;
    this.timerDisplay.textContent = `Time: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }

  showControlsHelp() {
    // Show controls help for a few seconds
    this.controlsHelp.style.display = 'block';
    setTimeout(() => {
      this.controlsHelp.style.display = 'none';
    }, 5000);
  }

  addGameMessage(text, x, y, color = '#ffffff') {
    this.state.gameMessages.push({
      text,
      x,
      y,
      color,
      life: 2000 // 2 seconds
    });
  }

  createParticles(x, y, count, options = {}) {
    const defaults = {
      color: '#ffffff',
      size: 5,
      lifespan: 1000
    };
    
    const settings = { ...defaults, ...options };
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: settings.color,
        size: settings.size * (0.5 + Math.random() * 0.5),
        life: settings.lifespan * (0.8 + Math.random() * 0.4)
      });
    }
  }

  isColliding(pos1, size1, pos2, size2) {
    return pos1.x < pos2.x + size2.width &&
           pos1.x + size1.width > pos2.x &&
           pos1.y < pos2.y + size2.height &&
           pos1.y + size1.height > pos2.y;
  }

  handleInput(event) {
    if (!this.state.isActive) return;
    
    switch (event.key) {
      case 'ArrowLeft':
        this.state.playerPosition.x -= this.state.playerSpeed;
        break;
      case 'ArrowRight':
        this.state.playerPosition.x += this.state.playerSpeed;
        break;
      case 'ArrowUp':
      case ' ':
        if (!this.state.playerJumping) {
          this.state.playerJumping = true;
          this.state.playerVerticalVelocity = -10;
          this.sounds.jump.currentTime = 0;
          this.sounds.jump.play().catch(e => console.log("Audio play prevented:", e));
          
          // Create jump particles
          this.createParticles(
            this.state.playerPosition.x + this.state.playerSize.width/2, 
            this.state.playerPosition.y + this.state.playerSize.height, 
            10, 
            { color: '#8B4513', size: 5, lifespan: 500 }
          );
        }
        break;
    }
  }

  handleTouchInput(event) {
    if (!this.state.isActive) return;
    
    // Jump on tap
    if (!this.state.playerJumping) {
      this.state.playerJumping = true;
      this.state.playerVerticalVelocity = -10;
      this.sounds.jump.currentTime = 0;
      this.sounds.jump.play().catch(e => console.log("Audio play prevented:", e));
      
      // Create jump particles
      this.createParticles(
        this.state.playerPosition.x + this.state.playerSize.width/2, 
        this.state.playerPosition.y + this.state.playerSize.height, 
        10, 
        { color: '#8B4513', size: 5, lifespan: 500 }
      );
    }
    
    // Move based on tap position
    const touchX = event.touches[0].clientX;
    const canvasRect = this.canvas.getBoundingClientRect();
    const canvasCenterX = canvasRect.left + (canvasRect.width / 2);
    
    if (touchX < canvasCenterX) {
      this.state.playerPosition.x -= this.state.playerSpeed * 2;
    } else {
      this.state.playerPosition.x += this.state.playerSpeed * 2;
    }
  }

  handleTiltInput(event) {
    if (!this.state.isActive || !event.gamma) return;
    
    // Use device tilt for movement
    const tilt = event.gamma; // Left/right tilt in degrees
    
    // Apply tilt to player movement (scaled)
    this.state.playerPosition.x += (tilt / 10) * this.state.playerSpeed;
  }

  handleResize() {
    // Resize canvas to match container
    this.canvas.width = this.container.clientWidth;
    this.canvas.height = this.container.clientHeight;
  }

  render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw background
    this.ctx.drawImage(
      this.assets.background, 
      0, 0, 
      this.canvas.width, this.canvas.height
    );
    
    // Draw ground
    this.ctx.drawImage(
      this.assets.ground,
      0, 
      this.state.groundLevel + this.state.playerSize.height, 
      this.canvas.width, 
      this.canvas.height - this.state.groundLevel - this.state.playerSize.height
    );
    
    // Draw vocabulary items
    this.state.vocabularyItems.forEach(item => {
      this.ctx.drawImage(
        this.assets.vocabularyOrb,
        item.position.x,
        item.position.y,
        item.size.width,
        item.size.height
      );
    });
    
    // Draw power-ups
    this.state.powerUps.forEach(powerUp => {
      let img;
      switch (powerUp.type) {
        case 'shield': img = this.assets.shield; break;
        case 'speed': img = this.assets.speedBoost; break;
        case 'clear': img = this.assets.clearScreen; break;
        default: img = this.assets.vocabularyOrb;
      }
      
      this.ctx.drawImage(
        img,
        powerUp.position.x,
        powerUp.position.y,
        powerUp.size.width,
        powerUp.size.height
      );
    });
    
    // Draw arrows
    this.state.arrows.forEach(arrow => {
      this.ctx.save();
      this.ctx.translate(arrow.position.x, arrow.position.y);
      this.ctx.rotate(arrow.angle);
      this.ctx.drawImage(
        this.assets.arrow,
        0, 0,
        arrow.size.width,
        arrow.size.height
      );
      this.ctx.restore();
    });
    
    // Draw archers
    this.state.archers.forEach(archer => {
      // Flip image based on side
      this.ctx.save();
      if (archer.side === 'right') {
        this.ctx.scale(-1, 1);
        this.ctx.drawImage(
          archer.isShooting ? this.assets.archerShoot : this.assets.archer,
          -archer.position.x - archer.size.width,
          archer.position.y,
          archer.size.width,
          archer.size.height
        );
      } else {
        this.ctx.drawImage(
          archer.isShooting ? this.assets.archerShoot : this.assets.archer,
          archer.position.x,
          archer.position.y,
          archer.size.width,
          archer.size.height
        );
      }
      this.ctx.restore();
    });
    
    // Draw player
    this.ctx.save();
    if (this.state.shieldActive) {
      // Draw shield effect
      this.ctx.globalAlpha = 0.5;
      this.ctx.drawImage(
        this.assets.shield,
        this.state.playerPosition.x - 5,
        this.state.playerPosition.y - 5,
        this.state.playerSize.width + 10,
        this.state.playerSize.height + 10
      );
      this.ctx.globalAlpha = 1;
    }
    
    // Choose player image based on state
    let playerImg;
    if (this.state.playerJumping) {
      playerImg = this.assets.playerJump;
    } else {
      playerImg = this.animationState.playerFrame === 0 ? 
        this.assets.playerRun1 : this.assets.playerRun2;
    }
    
    this.ctx.drawImage(
      playerImg,
      this.state.playerPosition.x,
      this.state.playerPosition.y,
      this.state.playerSize.width,
      this.state.playerSize.height
    );
    this.ctx.restore();
    
    // Draw particles
    this.state.particles.forEach(particle => {
      this.ctx.save();
      this.ctx.globalAlpha = particle.life / 1000;
      this.ctx.fillStyle = particle.color;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });
    
    // Draw game messages
    this.state.gameMessages.forEach(msg => {
      this.ctx.save();
      this.ctx.globalAlpha = msg.life / 2000;
      this.ctx.fillStyle = msg.color;
      this.ctx.font = 'bold 16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(msg.text, msg.x, msg.y);
      this.ctx.restore();
    });
  }
}

// Export the class
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SkeletonArcherDodge;
}
