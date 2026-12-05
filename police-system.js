// ============================================================================
// POLICE SYSTEM
// ============================================================================

class PoliceSystem {
  constructor(game) {
    this.game = game;
    this.wantedLevel = 0;
    this.maxWantedLevel = 5;
    this.crimeTimer = 0;
    this.policeCars = [];
    this.policeOfficers = [];

    this.crimeValues = {
      'assault': 1,      // Hit NPC
      'murder': 2,       // Kill NPC
      'carjack': 1,      // Steal car
      'shooting': 0.5    // Fire weapon
    };

    this.createUI();
  }

  createUI() {
    const policeUI = `
      <div id="wantedLevelPanel" style="position: fixed; top: 20px; right: 20px; background: rgba(0,0,0,0.8); padding: 15px 20px; border-radius: 10px; display: none; z-index: 1000; border: 2px solid #e74c3c;">
        <div style="display: flex; gap: 5px; font-size: 24px;">
          <span class="wanted-star" data-level="1" style="color: #555;">★</span>
          <span class="wanted-star" data-level="2" style="color: #555;">★</span>
          <span class="wanted-star" data-level="3" style="color: #555;">★</span>
          <span class="wanted-star" data-level="4" style="color: #555;">★</span>
          <span class="wanted-star" data-level="5" style="color: #555;">★</span>
        </div>
        <div id="wantedText" style="color: #e74c3c; font-size: 12px; margin-top: 5px; text-align: center;">通缉中</div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', policeUI);
  }

  addCrime(crimeType) {
    const crimeValue = this.crimeValues[crimeType] || 0;
    this.wantedLevel = Math.min(this.maxWantedLevel, this.wantedLevel + crimeValue);

    if (this.wantedLevel > 0) {
      this.crimeTimer = this.getEscapeTime();
      this.updateUI();
      this.spawnPolice();
    }
  }

  getEscapeTime() {
    return 120 + (this.wantedLevel * 60); // 2-7 minutes
  }

  spawnPolice() {
    const count = Math.floor(this.wantedLevel);

    while (this.policeCars.length < count) {
      this.spawnPoliceCar();
    }
  }

  spawnPoliceCar() {
    const player = this.game.player;

    // Spawn behind player
    const angle = Math.random() * Math.PI * 2;
    const distance = 50;
    const x = player.position.x + Math.cos(angle) * distance;
    const z = player.position.z + Math.sin(angle) * distance;

    const carGeometry = new THREE.BoxGeometry(2, 1, 4);
    const carMaterial = new THREE.MeshLambertMaterial({
      color: 0x000000,
      emissive: 0x0000FF,
      emissiveIntensity: 0.3
    });
    const car = new THREE.Mesh(carGeometry, carMaterial);
    car.position.set(x, 0.5, z);
    car.castShadow = true;

    // Add police lights
    const lightGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const redLight = new THREE.Mesh(lightGeometry, new THREE.MeshBasicMaterial({ color: 0xFF0000 }));
    redLight.position.set(-0.5, 0.7, 0);
    car.add(redLight);

    const blueLight = new THREE.Mesh(lightGeometry, new THREE.MeshBasicMaterial({ color: 0x0000FF }));
    blueLight.position.set(0.5, 0.7, 0);
    car.add(blueLight);

    this.game.scene.add(car);

    this.policeCars.push({
      mesh: car,
      velocity: new THREE.Vector3(),
      speed: 15,
      lights: [redLight, blueLight],
      lightState: 0
    });
  }

  update(deltaTime) {
    if (this.wantedLevel === 0) return;

    // Decrease wanted level over time if no recent crimes
    this.crimeTimer -= deltaTime;
    if (this.crimeTimer <= 0) {
      this.wantedLevel = Math.max(0, this.wantedLevel - 0.5);
      if (this.wantedLevel > 0) {
        this.crimeTimer = this.getEscapeTime();
      }
      this.updateUI();
    }

    // Update police cars
    const player = this.game.player;

    this.policeCars.forEach((policeCar, index) => {
      if (!policeCar.mesh) return;

      // Chase player
      const direction = new THREE.Vector3()
        .subVectors(player.position, policeCar.mesh.position)
        .normalize();

      policeCar.velocity.copy(direction).multiplyScalar(policeCar.speed * deltaTime);
      policeCar.mesh.position.add(policeCar.velocity);

      // Look at player
      policeCar.mesh.lookAt(player.position);

      // Animate lights
      policeCar.lightState += deltaTime * 5;
      const lightOn = Math.floor(policeCar.lightState) % 2 === 0;
      policeCar.lights[0].material.emissiveIntensity = lightOn ? 1 : 0.2;
      policeCar.lights[1].material.emissiveIntensity = lightOn ? 0.2 : 1;

      // Check if caught player
      const distance = policeCar.mesh.position.distanceTo(player.position);
      if (distance < 3) {
        this.arrestPlayer();
      }

      // Remove if too far and wanted level decreased
      if (distance > 200 && this.policeCars.length > this.wantedLevel) {
        this.game.scene.remove(policeCar.mesh);
        this.policeCars.splice(index, 1);
      }
    });
  }

  arrestPlayer() {
    // Reset wanted level
    this.wantedLevel = 0;
    this.updateUI();

    // Remove all police
    this.policeCars.forEach(car => {
      this.game.scene.remove(car.mesh);
    });
    this.policeCars = [];

    // Show arrest message
    if (this.game.dialogueSystem) {
      this.game.dialogueSystem.show('你被逮捕了！罚款 $500');
    }

    // Respawn player
    this.game.player.position.set(50, 1.8, 50);
    this.game.player.health = 50;
  }

  updateUI() {
    const panel = document.getElementById('wantedLevelPanel');

    if (this.wantedLevel > 0) {
      panel.style.display = 'block';

      // Update stars
      document.querySelectorAll('.wanted-star').forEach((star, index) => {
        if (index < Math.floor(this.wantedLevel)) {
          star.style.color = '#e74c3c';
        } else if (index < Math.ceil(this.wantedLevel)) {
          star.style.color = '#c0392b';
        } else {
          star.style.color = '#555';
        }
      });

      // Update text
      const minutes = Math.floor(this.crimeTimer / 60);
      const seconds = Math.floor(this.crimeTimer % 60);
      document.getElementById('wantedText').textContent =
        `逃跑时间: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    } else {
      panel.style.display = 'none';
    }
  }
}

export { PoliceSystem };
