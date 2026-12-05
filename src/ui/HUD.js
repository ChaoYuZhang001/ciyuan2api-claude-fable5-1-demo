/**
 * VICE CITY 3D - HUD System
 * Complete Heads-Up Display with Miami/Vice City aesthetic
 * Features: Health, Wanted Level, Minimap, Speed, Time/Weather, Missions, Controls
 */

// ============================================================================
// MAIN HUD MANAGER
// ============================================================================
export class HUD {
  constructor(player, scene) {
    this.player = player;
    this.scene = scene;
    
    // HUD Elements
    this.elements = {
      health: document.getElementById('healthFill'),
      wantedStars: document.querySelectorAll('.wanted-container .star'),
      speedometer: document.getElementById('speedometer'),
      vehicleInfo: document.getElementById('vehicleInfo'),
      timeDisplay: document.getElementById('timeDisplay'),
      minimap: document.getElementById('minimap'),
      missionText: null, // Will create dynamically
      controlsHelp: document.querySelector('.controls-help')
    };

    // Game state
    this.gameState = {
      wantedLevel: 0,
      currentTime: { hour: 12, minute: 0 },
      weather: 'Sunny',
      currentMission: null,
      missionObjective: ''
    };

    // Time system (24-hour cycle, 1 minute = 1 second real time)
    this.timeSpeed = 1; // 1 real second = 1 game minute
    this.timeAccumulator = 0;

    // Weather patterns
    this.weatherPatterns = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Rain', 'Thunderstorm', 'Clear Night'];
    this.weatherTransitionTime = 300; // Change weather every 5 minutes game time
    
    // Minimap system
    this.minimapCanvas = this.elements.minimap;
    this.minimapCtx = this.minimapCanvas.getContext('2d');
    this.minimapScale = 1;
    this.minimapSize = 200;

    // Initialize
    this.init();
  }

  init() {
    // Create mission objective display
    this.createMissionDisplay();
    
    // Create additional HUD elements
    this.createRadarBlips();
    
    // Apply neon styling enhancements
    this.applyNeonStyling();
    
    // Set initial wanted level
    this.setWantedLevel(0);
    
    console.log('HUD System initialized');
  }

  // ==========================================================================
  // MISSION SYSTEM
  // ==========================================================================
  createMissionDisplay() {
    const missionDiv = document.createElement('div');
    missionDiv.id = 'missionObjective';
    missionDiv.className = 'mission-objective';
    missionDiv.innerHTML = `
      <div class="mission-title"></div>
      <div class="mission-text"></div>
    `;
    document.getElementById('hud').appendChild(missionDiv);
    this.elements.missionText = missionDiv;
  }

  setMission(title, objective) {
    this.gameState.currentMission = title;
    this.gameState.missionObjective = objective;
    
    const missionTitle = this.elements.missionText.querySelector('.mission-title');
    const missionText = this.elements.missionText.querySelector('.mission-text');
    
    missionTitle.textContent = title;
    missionText.textContent = objective;
    
    this.elements.missionText.classList.add('active');
    
    // Auto-hide after 10 seconds if no active mission
    if (!title) {
      setTimeout(() => {
        this.elements.missionText.classList.remove('active');
      }, 10000);
    }
  }

  updateMissionObjective(objective) {
    this.gameState.missionObjective = objective;
    const missionText = this.elements.missionText.querySelector('.mission-text');
    missionText.textContent = objective;
  }

  completeMission() {
    this.setMission('MISSION PASSED', '+$5000');
    setTimeout(() => {
      this.elements.missionText.classList.remove('active');
      this.gameState.currentMission = null;
    }, 3000);
  }

  // ==========================================================================
  // HEALTH SYSTEM
  // ==========================================================================
  updateHealth(health, maxHealth = 100) {
    const healthPercent = Math.max(0, Math.min(100, (health / maxHealth) * 100));
    this.elements.health.style.width = `${healthPercent}%`;
    
    // Color transitions based on health
    if (healthPercent > 60) {
      this.elements.health.style.background = 'linear-gradient(90deg, #00FF88, #00CC66)';
    } else if (healthPercent > 30) {
      this.elements.health.style.background = 'linear-gradient(90deg, #FFD700, #FFA500)';
    } else {
      this.elements.health.style.background = 'linear-gradient(90deg, #FF4757, #FF1744)';
      // Pulse effect when low health
      this.elements.health.style.animation = 'healthPulse 0.5s infinite';
    }
  }

  // ==========================================================================
  // WANTED LEVEL SYSTEM
  // ==========================================================================
  setWantedLevel(level) {
    this.gameState.wantedLevel = Math.max(0, Math.min(5, level));
    
    this.elements.wantedStars.forEach((star, index) => {
      if (index < this.gameState.wantedLevel) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });
    
    // Play sound or trigger police spawn at wanted level 1+
    if (this.gameState.wantedLevel > 0) {
      console.log(`Wanted Level: ${this.gameState.wantedLevel} stars!`);
    }
  }

  increaseWantedLevel() {
    this.setWantedLevel(this.gameState.wantedLevel + 1);
  }

  decreaseWantedLevel() {
    this.setWantedLevel(this.gameState.wantedLevel - 1);
  }

  clearWantedLevel() {
    this.setWantedLevel(0);
  }

  // ==========================================================================
  // VEHICLE/SPEED SYSTEM
  // ==========================================================================
  updateSpeed(speed) {
    // Convert m/s to MPH
    const mph = Math.floor(speed * 2.237);
    this.elements.speedometer.textContent = `${mph} MPH`;
    
    // Show/hide vehicle info
    if (this.player.isInVehicle) {
      this.elements.vehicleInfo.classList.add('active');
    } else {
      this.elements.vehicleInfo.classList.remove('active');
    }
  }

  // ==========================================================================
  // TIME & WEATHER SYSTEM
  // ==========================================================================
  updateTime(deltaTime) {
    this.timeAccumulator += deltaTime;
    
    // Update game time (1 real second = 1 game minute)
    if (this.timeAccumulator >= this.timeSpeed) {
      this.timeAccumulator = 0;
      
      this.gameState.currentTime.minute++;
      
      if (this.gameState.currentTime.minute >= 60) {
        this.gameState.currentTime.minute = 0;
        this.gameState.currentTime.hour++;
        
        if (this.gameState.currentTime.hour >= 24) {
          this.gameState.currentTime.hour = 0;
        }
        
        // Update weather every hour
        if (Math.random() < 0.3) {
          this.updateWeather();
        }
      }
      
      this.displayTime();
    }
  }

  displayTime() {
    const { hour, minute } = this.gameState.currentTime;
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    const displayMinute = minute.toString().padStart(2, '0');
    
    this.elements.timeDisplay.innerHTML = `
      <div>${displayHour}:${displayMinute} ${period}</div>
      <div style="font-size: 0.8rem; opacity: 0.7;">${this.gameState.weather}</div>
    `;
  }

  updateWeather() {
    const hour = this.gameState.currentTime.hour;
    
    // Time-based weather logic
    if (hour >= 6 && hour < 19) {
      // Daytime
      const dayWeather = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Rain'];
      this.gameState.weather = dayWeather[Math.floor(Math.random() * dayWeather.length)];
    } else {
      // Nighttime
      const nightWeather = ['Clear Night', 'Cloudy', 'Rain'];
      this.gameState.weather = nightWeather[Math.floor(Math.random() * nightWeather.length)];
    }
    
    console.log(`Weather changed to: ${this.gameState.weather}`);
  }

  setWeather(weather) {
    if (this.weatherPatterns.includes(weather)) {
      this.gameState.weather = weather;
      this.displayTime();
    }
  }

  // ==========================================================================
  // MINIMAP SYSTEM (Enhanced)
  // ==========================================================================
  updateMinimap() {
    const ctx = this.minimapCtx;
    const size = this.minimapSize;
    
    // Clear canvas
    ctx.fillStyle = 'rgba(10, 20, 40, 0.9)';
    ctx.fillRect(0, 0, size, size);
    
    // Draw grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < size; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    
    // Calculate player position on minimap (center)
    const centerX = size / 2;
    const centerY = size / 2;
    
    // Draw buildings (simplified)
    this.drawMinimapBuildings(ctx, centerX, centerY);
    
    // Draw vehicles
    this.drawMinimapVehicles(ctx, centerX, centerY);
    
    // Draw player marker (always at center)
    this.drawPlayerMarker(ctx, centerX, centerY);
    
    // Draw compass
    this.drawCompass(ctx);
  }

  drawMinimapBuildings(ctx, centerX, centerY) {
    // Simple building representation (sample data)
    ctx.fillStyle = 'rgba(100, 100, 100, 0.6)';
    
    // Draw nearby buildings relative to player position
    const playerPos = this.player.position;
    const viewRange = 50; // meters
    
    // This would normally iterate through scene buildings
    // For now, draw sample blocks
    for (let x = -40; x < 40; x += 10) {
      for (let z = -40; z < 40; z += 10) {
        const relX = x;
        const relZ = z;
        
        const mapX = centerX + (relX * this.minimapScale);
        const mapY = centerY - (relZ * this.minimapScale);
        
        ctx.fillRect(mapX - 2, mapY - 2, 4, 4);
      }
    }
  }

  drawMinimapVehicles(ctx, centerX, centerY) {
    // Draw vehicles as yellow dots
    ctx.fillStyle = '#FFD700';
    
    // Sample vehicle positions
    const vehicles = [
      { x: 10, z: 15 },
      { x: -20, z: 10 },
      { x: 5, z: -25 }
    ];
    
    vehicles.forEach(v => {
      const mapX = centerX + (v.x * this.minimapScale);
      const mapY = centerY - (v.z * this.minimapScale);
      
      ctx.beginPath();
      ctx.arc(mapX, mapY, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  drawPlayerMarker(ctx, centerX, centerY) {
    // Player position (center, neon pink)
    ctx.fillStyle = '#FF10F0';
    ctx.shadowColor = '#FF10F0';
    ctx.shadowBlur = 10;
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    
    // Player direction indicator
    const dirLength = 15;
    const angle = this.player.rotation;
    const dirX = Math.sin(angle) * dirLength;
    const dirY = -Math.cos(angle) * dirLength;
    
    ctx.strokeStyle = '#FF10F0';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + dirX, centerY + dirY);
    ctx.stroke();
  }

  drawCompass(ctx) {
    // North indicator
    const size = this.minimapSize;
    ctx.fillStyle = '#FF4444';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('N', size / 2, 15);
  }

  // ==========================================================================
  // RADAR BLIPS
  // ==========================================================================
  createRadarBlips() {
    // This would be used to show mission objectives, enemies, etc. on minimap
    this.radarBlips = [];
  }

  addRadarBlip(x, z, color = '#00FF00', label = '') {
    this.radarBlips.push({ x, z, color, label });
  }

  clearRadarBlips() {
    this.radarBlips = [];
  }

  // ==========================================================================
  // CONTROLS HELP
  // ==========================================================================
  toggleControlsHelp() {
    const controlsHelp = this.elements.controlsHelp;
    controlsHelp.classList.toggle('hidden');
  }

  hideControlsHelp() {
    this.elements.controlsHelp.classList.add('hidden');
  }

  showControlsHelp() {
    this.elements.controlsHelp.classList.remove('hidden');
  }

  // ==========================================================================
  // NEON AESTHETIC STYLING
  // ==========================================================================
  applyNeonStyling() {
    // Inject additional CSS for Vice City neon aesthetic
    const style = document.createElement('style');
    style.textContent = `
      /* Additional Vice City HUD Styling */
      
      @keyframes healthPulse {
        0%, 100% { opacity: 1; box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.3); }
        50% { opacity: 0.7; box-shadow: inset 0 0 20px rgba(255, 255, 255, 0.6); }
      }
      
      /* Mission Objective */
      .mission-objective {
        position: absolute;
        top: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.85);
        border: 2px solid #FF10F0;
        border-radius: 10px;
        padding: 20px 30px;
        min-width: 400px;
        text-align: center;
        box-shadow: 0 0 30px rgba(255, 16, 240, 0.6),
                    inset 0 0 20px rgba(255, 16, 240, 0.2);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s;
      }
      
      .mission-objective.active {
        opacity: 1;
      }
      
      .mission-title {
        font-size: 1.5rem;
        font-weight: bold;
        color: #FF10F0;
        text-shadow: 0 0 10px rgba(255, 16, 240, 0.8);
        margin-bottom: 10px;
        text-transform: uppercase;
        letter-spacing: 2px;
      }
      
      .mission-text {
        font-size: 1rem;
        color: #00FFFF;
        text-shadow: 0 0 5px rgba(0, 255, 255, 0.6);
        line-height: 1.5;
      }
      
      /* Enhanced wanted stars */
      .wanted-container {
        background: rgba(0, 0, 0, 0.6);
        padding: 10px 15px;
        border-radius: 10px;
        border: 2px solid rgba(255, 215, 0, 0.3);
      }
      
      .star {
        filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.8));
        transition: all 0.3s;
      }
      
      /* Enhanced minimap */
      .minimap-container {
        border: 3px solid #00FFFF;
        box-shadow: 0 0 20px rgba(0, 255, 255, 0.5),
                    inset 0 0 20px rgba(0, 255, 255, 0.1);
      }
      
      /* Enhanced speedometer */
      .vehicle-info {
        background: rgba(0, 0, 0, 0.7);
        padding: 10px 20px;
        border-radius: 10px;
        border: 2px solid #FFD700;
        box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
      }
      
      #speedometer {
        color: #FFD700;
        text-shadow: 0 0 10px rgba(255, 215, 0, 0.8);
        font-family: 'Courier New', monospace;
      }
      
      /* Enhanced time display */
      .time-display {
        background: rgba(0, 0, 0, 0.7);
        padding: 10px 15px;
        border-radius: 10px;
        border: 2px solid #00FFFF;
        box-shadow: 0 0 15px rgba(0, 255, 255, 0.5);
        color: #00FFFF;
        text-shadow: 0 0 8px rgba(0, 255, 255, 0.8);
        font-family: 'Courier New', monospace;
      }
      
      /* Enhanced health bar */
      .health-container {
        background: rgba(0, 0, 0, 0.7);
        padding: 10px 15px;
        border-radius: 10px;
        border: 2px solid rgba(255, 255, 255, 0.3);
      }
      
      .health-label {
        color: #00FF88;
        font-weight: bold;
        letter-spacing: 1px;
        text-shadow: 0 0 5px rgba(0, 255, 136, 0.8);
      }
      
      /* Controls overlay enhancement */
      .controls-help {
        backdrop-filter: blur(10px);
        box-shadow: 0 0 30px rgba(0, 0, 0, 0.8),
                    0 0 15px rgba(0, 255, 255, 0.3);
        border: 2px solid rgba(0, 255, 255, 0.3);
      }
      
      .controls-help.hidden {
        opacity: 0;
        pointer-events: none;
      }
      
      .controls-help h3 {
        text-shadow: 0 0 10px rgba(254, 193, 99, 0.8);
        letter-spacing: 2px;
      }
      
      .controls-help kbd {
        background: linear-gradient(135deg, rgba(255, 16, 240, 0.3), rgba(0, 255, 255, 0.3));
        border: 1px solid rgba(255, 255, 255, 0.4);
        box-shadow: 0 0 5px rgba(0, 255, 255, 0.5);
      }
      
      /* Neon glow animations */
      @keyframes neonPulse {
        0%, 100% {
          box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
        }
        50% {
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.8),
                      0 0 30px rgba(255, 16, 240, 0.4);
        }
      }
      
      /* Apply pulse to key HUD elements */
      .minimap-container,
      .health-container,
      .wanted-container,
      .time-display {
        animation: neonPulse 3s infinite;
      }
    `;
    
    document.head.appendChild(style);
  }

  // ==========================================================================
  // MAIN UPDATE METHOD
  // ==========================================================================
  update(deltaTime) {
    // Update health
    this.updateHealth(this.player.health, this.player.maxHealth);
    
    // Update speed/vehicle info
    if (this.player.isInVehicle && this.player.currentVehicle) {
      const velocity = this.player.velocity;
      const speed = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
      this.updateSpeed(speed);
    } else {
      this.updateSpeed(0);
    }
    
    // Update time
    this.updateTime(deltaTime);
    
    // Update minimap
    this.updateMinimap();
  }

  // ==========================================================================
  // UTILITY METHODS
  // ==========================================================================
  showNotification(message, duration = 3000) {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.className = 'hud-notification';
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.9);
      border: 2px solid #FF10F0;
      padding: 20px 40px;
      border-radius: 10px;
      font-size: 1.5rem;
      color: #FF10F0;
      text-shadow: 0 0 10px rgba(255, 16, 240, 0.8);
      box-shadow: 0 0 30px rgba(255, 16, 240, 0.6);
      z-index: 9999;
      pointer-events: none;
      animation: fadeInOut 0.5s;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => notification.remove(), 500);
    }, duration);
  }

  reset() {
    this.setWantedLevel(0);
    this.gameState.currentMission = null;
    this.elements.missionText.classList.remove('active');
  }
}

// ============================================================================
// EXPORT
// ============================================================================
export default HUD;
