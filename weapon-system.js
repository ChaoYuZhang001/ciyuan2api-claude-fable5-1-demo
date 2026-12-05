// ============================================================================
// WEAPON SYSTEM
// ============================================================================

class WeaponManager {
  constructor(game) {
    this.game = game;
    this.weapons = {
      pistol: { name: '手枪', damage: 20, ammo: 12, maxAmmo: 120, fireRate: 400, range: 50, spread: 0.02 },
      smg: { name: '冲锋枪', damage: 15, ammo: 30, maxAmmo: 300, fireRate: 100, range: 40, spread: 0.05 },
      shotgun: { name: '霰弹枪', damage: 50, ammo: 6, maxAmmo: 60, fireRate: 800, range: 20, spread: 0.15 },
      sniper: { name: '狙击枪', damage: 100, ammo: 5, maxAmmo: 50, fireRate: 1500, range: 200, spread: 0.001 }
    };

    this.currentWeapon = 'pistol';
    this.lastFireTime = 0;
    this.isReloading = false;
    this.raycaster = new THREE.Raycaster();

    this.createUI();
    this.setupControls();
    this.createMuzzleFlash();
  }

  createUI() {
    const weaponUI = `
      <div id="weaponPanel" style="position: fixed; bottom: 20px; right: 20px; background: rgba(0,0,0,0.8); padding: 15px 25px; border-radius: 10px; color: white; min-width: 200px; z-index: 1000; border: 2px solid #FF6B9D;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <span id="weaponName" style="color: #FF6B9D; font-weight: bold; font-size: 18px;">手枪</span>
          <span id="weaponAmmo" style="font-size: 18px; font-weight: bold;">12/120</span>
        </div>
        <div style="font-size: 12px; color: #aaa;">
          <div>左键/空格: 射击</div>
          <div>R: 换弹 | 1-4: 切换武器</div>
        </div>
      </div>

      <div id="crosshair" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 20px; height: 20px; z-index: 999;">
        <div style="position: absolute; width: 2px; height: 10px; background: white; top: -10px; left: 9px; opacity: 0.8;"></div>
        <div style="position: absolute; width: 2px; height: 10px; background: white; bottom: -10px; left: 9px; opacity: 0.8;"></div>
        <div style="position: absolute; width: 10px; height: 2px; background: white; left: -10px; top: 9px; opacity: 0.8;"></div>
        <div style="position: absolute; width: 10px; height: 2px; background: white; right: -10px; top: 9px; opacity: 0.8;"></div>
      </div>

      <div id="hitMarker" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); display: none; z-index: 1000;">
        <div style="position: absolute; width: 3px; height: 15px; background: red; transform: rotate(45deg); left: 8px; top: 0;"></div>
        <div style="position: absolute; width: 3px; height: 15px; background: red; transform: rotate(-45deg); left: 8px; top: 0;"></div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', weaponUI);
  }

  setupControls() {
    // Mouse click to shoot
    document.addEventListener('mousedown', (e) => {
      if (e.button === 0 && !this.game.dialogueSystem?.currentDialogue) {
        this.fire();
      }
    });

    // Weapon switch (1-4 keys)
    document.addEventListener('keydown', (e) => {
      const weaponKeys = { '1': 'pistol', '2': 'smg', '3': 'shotgun', '4': 'sniper' };
      if (weaponKeys[e.key]) {
        this.switchWeapon(weaponKeys[e.key]);
      } else if (e.key.toLowerCase() === 'r') {
        this.reload();
      } else if (e.key === ' ' && !this.game.dialogueSystem?.currentDialogue) {
        e.preventDefault();
        this.fire();
      }
    });
  }

  createMuzzleFlash() {
    const geometry = new THREE.SphereGeometry(0.3, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xFFFF00, transparent: true, opacity: 0 });
    this.muzzleFlash = new THREE.Mesh(geometry, material);
    this.game.scene.add(this.muzzleFlash);
  }

  fire() {
    if (this.isReloading) return;

    const weapon = this.weapons[this.currentWeapon];
    const now = Date.now();

    if (now - this.lastFireTime < weapon.fireRate) return;
    if (weapon.ammo <= 0) {
      this.reload();
      return;
    }

    this.lastFireTime = now;
    weapon.ammo--;
    this.updateUI();

    // Muzzle flash
    this.showMuzzleFlash();

    // Play sound
    this.playGunSound();

    // Raycast
    const player = this.game.player;
    const camera = this.game.camera;

    // Add spread
    const spread = weapon.spread;
    const spreadX = (Math.random() - 0.5) * spread;
    const spreadY = (Math.random() - 0.5) * spread;

    const direction = new THREE.Vector3(spreadX, spreadY, -1);
    direction.unproject(camera);
    direction.sub(camera.position).normalize();

    this.raycaster.set(camera.position, direction);
    this.raycaster.far = weapon.range;

    // Check hits
    const objects = [];

    // Add NPCs
    if (this.game.npcManager) {
      this.game.npcManager.npcs.forEach(npc => {
        if (npc.mesh) objects.push(npc.mesh);
      });
    }

    // Add buildings
    if (this.game.cityGenerator) {
      this.game.cityGenerator.buildings.forEach(b => objects.push(b));
    }

    const intersects = this.raycaster.intersectObjects(objects, true);

    if (intersects.length > 0) {
      const hit = intersects[0];

      // Show hit marker
      this.showHitMarker();

      // Check if hit NPC
      if (this.game.npcManager) {
        this.game.npcManager.npcs.forEach(npc => {
          if (npc.mesh && (hit.object === npc.mesh || hit.object.parent === npc.mesh)) {
            npc.health -= weapon.damage;

            if (npc.health <= 0 && !npc.isDead) {
              npc.isDead = true;
              npc.mesh.position.y = 0.5; // Fall down
              npc.mesh.rotation.x = Math.PI / 2;

              // Trigger wanted level
              if (this.game.policeSystem) {
                this.game.policeSystem.addCrime('assault');
              }
            }
          }
        });
      }

      // Create bullet impact effect
      this.createImpactEffect(hit.point);
    }
  }

  showMuzzleFlash() {
    const camera = this.game.camera;
    const offset = new THREE.Vector3(0.3, -0.2, -1);
    offset.applyQuaternion(camera.quaternion);
    this.muzzleFlash.position.copy(camera.position).add(offset);

    this.muzzleFlash.material.opacity = 1;
    setTimeout(() => {
      this.muzzleFlash.material.opacity = 0;
    }, 50);
  }

  showHitMarker() {
    const marker = document.getElementById('hitMarker');
    marker.style.display = 'block';
    setTimeout(() => {
      marker.style.display = 'none';
    }, 100);
  }

  createImpactEffect(position) {
    const geometry = new THREE.SphereGeometry(0.1, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
    const impact = new THREE.Mesh(geometry, material);
    impact.position.copy(position);
    this.game.scene.add(impact);

    setTimeout(() => {
      this.game.scene.remove(impact);
    }, 100);
  }

  playGunSound() {
    if (!this.game.audioManager || !this.game.audioManager.audioContext) return;

    const ctx = this.game.audioManager.audioContext;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(100, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(this.game.audioManager.sfxGain);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  }

  reload() {
    if (this.isReloading) return;

    const weapon = this.weapons[this.currentWeapon];
    if (weapon.ammo === weapon.maxAmmo) return;

    this.isReloading = true;

    setTimeout(() => {
      const needed = weapon.maxAmmo - weapon.ammo;
      weapon.ammo = Math.min(weapon.maxAmmo, weapon.ammo + needed);
      this.isReloading = false;
      this.updateUI();
    }, 1500);
  }

  switchWeapon(weaponType) {
    if (!this.weapons[weaponType]) return;
    this.currentWeapon = weaponType;
    this.updateUI();
  }

  updateUI() {
    const weapon = this.weapons[this.currentWeapon];
    document.getElementById('weaponName').textContent = weapon.name;
    document.getElementById('weaponAmmo').textContent = `${weapon.ammo}/${weapon.maxAmmo}`;
  }
}

export { WeaponManager };
