// src/weapons.js
import * as THREE from 'three';

/**
 * 武器拾取物类 - 在地图上显示可拾取的武器
 */
export class WeaponPickup {
  constructor(weaponType, location, position, ammo, respawnTime, scene) {
    this.weaponType = weaponType;
    this.location = location;
    this.position = position;
    this.ammo = ammo;
    this.respawnTime = respawnTime;
    this.scene = scene;
    this.mesh = null;
    this.active = true;
    this.rotationSpeed = 0.02;
    
    this.createModel();
  }

  createModel() {
    // 根据武器类型创建不同的几何体
    let geometry;
    let color;
    
    switch(this.weaponType) {
      case '手枪':
        geometry = new THREE.BoxGeometry(0.3, 0.2, 0.6);
        color = 0x888888;
        break;
      case '冲锋枪':
      case '微型冲锋枪':
        geometry = new THREE.BoxGeometry(0.3, 0.3, 0.8);
        color = 0x444444;
        break;
      case '霰弹枪':
        geometry = new THREE.BoxGeometry(0.4, 0.3, 1.0);
        color = 0x8B4513;
        break;
      case '狙击步枪':
        geometry = new THREE.BoxGeometry(0.3, 0.3, 1.2);
        color = 0x2F4F4F;
        break;
      case '突击步枪':
        geometry = new THREE.BoxGeometry(0.4, 0.3, 0.9);
        color = 0x556B2F;
        break;
      case '火箭筒':
        geometry = new THREE.CylinderGeometry(0.2, 0.2, 1.0, 8);
        color = 0x8B0000;
        break;
      case '燃烧瓶':
        geometry = new THREE.SphereGeometry(0.3, 8, 8);
        color = 0xFF6347;
        break;
      case '手榴弹':
        geometry = new THREE.SphereGeometry(0.25, 8, 8);
        color = 0x228B22;
        break;
      case '棒球棍':
        geometry = new THREE.CylinderGeometry(0.1, 0.1, 1.0, 8);
        color = 0xA0522D;
        break;
      default:
        geometry = new THREE.BoxGeometry(0.5, 0.3, 0.8);
        color = 0xFFFFFF;
    }

    const material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.5,
      metalness: 0.3,
      roughness: 0.5
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.castShadow = true;
    this.mesh.userData = { weaponPickup: this };
    
    // 添加发光效果
    const glowGeometry = geometry.clone();
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.scale.multiplyScalar(1.2);
    this.mesh.add(glow);
    
    this.scene.add(this.mesh);
  }

  update() {
    if (this.active && this.mesh) {
      this.mesh.rotation.y += this.rotationSpeed;
      // 上下浮动效果
      this.mesh.position.y = this.position.y + Math.sin(Date.now() * 0.002) * 0.2;
    }
  }

  checkCollision(playerPosition, pickupRadius = 2.0) {
    if (!this.active) return false;
    
    const dx = playerPosition.x - this.position.x;
    const dy = playerPosition.y - this.position.y;
    const dz = playerPosition.z - this.position.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    return distance < pickupRadius;
  }

  pickup() {
    this.active = false;
    if (this.mesh) {
      this.mesh.visible = false;
    }
    
    // 设置重生定时器
    setTimeout(() => {
      this.respawn();
    }, this.respawnTime * 1000);
  }

  respawn() {
    this.active = true;
    if (this.mesh) {
      this.mesh.visible = true;
    }
  }

  destroy() {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
      if (this.mesh.children.length > 0) {
        this.mesh.children[0].geometry.dispose();
        this.mesh.children[0].material.dispose();
      }
    }
  }
}

/**
 * 武器管理器类 - 处理武器拾取、射击、弹药和重生
 */
export class WeaponManager {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.weaponPickups = [];
    this.currentWeapon = null;
    this.inventory = new Map();
    this.raycaster = new THREE.Raycaster();
    this.muzzleFlash = null;
    
    // 武器属性配置
    this.weaponStats = {
      '手枪': { damage: 15, fireRate: 300, range: 50, spread: 0.02, automatic: false },
      '冲锋枪': { damage: 12, fireRate: 100, range: 40, spread: 0.04, automatic: true },
      '微型冲锋枪': { damage: 10, fireRate: 80, range: 35, spread: 0.05, automatic: true },
      '霰弹枪': { damage: 60, fireRate: 800, range: 20, spread: 0.15, automatic: false, pellets: 8 },
      '狙击步枪': { damage: 100, fireRate: 1500, range: 200, spread: 0.001, automatic: false },
      '突击步枪': { damage: 18, fireRate: 120, range: 60, spread: 0.03, automatic: true },
      '火箭筒': { damage: 200, fireRate: 2000, range: 100, spread: 0.01, automatic: false, explosive: true },
      '燃烧瓶': { damage: 50, fireRate: 1000, range: 30, spread: 0.1, automatic: false, fire: true },
      '手榴弹': { damage: 150, fireRate: 1500, range: 40, spread: 0.05, automatic: false, explosive: true },
      '棒球棍': { damage: 25, fireRate: 500, range: 3, spread: 0, automatic: false, melee: true }
    };
    
    this.lastFireTime = 0;
    this.firing = false;
  }

  initializeWeapons(weaponLocations) {
    weaponLocations.forEach(weaponData => {
      const pickup = new WeaponPickup(
        weaponData.weaponType,
        weaponData.location,
        weaponData.position,
        weaponData.ammo,
        weaponData.respawnTime,
        this.scene
      );
      this.weaponPickups.push(pickup);
    });
  }

  update(playerPosition) {
    // 更新所有武器拾取物
    this.weaponPickups.forEach(pickup => {
      pickup.update();
      
      // 检测玩家是否靠近武器
      if (pickup.checkCollision(playerPosition)) {
        this.pickupWeapon(pickup);
      }
    });
  }

  pickupWeapon(pickup) {
    const weaponType = pickup.weaponType;
    const currentAmmo = this.inventory.get(weaponType) || 0;
    
    // 添加弹药到库存
    this.inventory.set(weaponType, currentAmmo + pickup.ammo);
    
    // 如果没有当前武器，自动装备
    if (!this.currentWeapon) {
      this.currentWeapon = weaponType;
    }
    
    pickup.pickup();
    
    return {
      weaponType: weaponType,
      ammo: pickup.ammo,
      totalAmmo: this.inventory.get(weaponType)
    };
  }

  switchWeapon(weaponType) {
    if (this.inventory.has(weaponType) && this.inventory.get(weaponType) > 0) {
      this.currentWeapon = weaponType;
      return true;
    }
    return false;
  }

  startFiring() {
    this.firing = true;
  }

  stopFiring() {
    this.firing = false;
  }

  fire(targets = []) {
    if (!this.currentWeapon) return null;
    
    const currentTime = Date.now();
    const weaponStats = this.weaponStats[this.currentWeapon];
    const ammo = this.inventory.get(this.currentWeapon) || 0;
    
    if (ammo <= 0) return null;
    
    // 检查射速限制
    if (currentTime - this.lastFireTime < weaponStats.fireRate) {
      return null;
    }
    
    // 自动武器检查
    if (!weaponStats.automatic && this.firing) {
      return null;
    }
    
    this.lastFireTime = currentTime;
    this.inventory.set(this.currentWeapon, ammo - 1);
    
    // 创建枪口闪光
    this.createMuzzleFlash();
    
    // 执行射击逻辑
    const hits = [];
    const pellets = weaponStats.pellets || 1;
    
    for (let i = 0; i < pellets; i++) {
      const hit = this.performRaycast(targets, weaponStats);
      if (hit) {
        hits.push(hit);
        this.createHitEffect(hit.point);
      }
    }
    
    return {
      weaponType: this.currentWeapon,
      hits: hits,
      remainingAmmo: this.inventory.get(this.currentWeapon)
    };
  }

  performRaycast(targets, weaponStats) {
    // 设置射线方向，加入散布
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(this.camera.quaternion);
    
    // 添加随机散布
    const spread = weaponStats.spread;
    direction.x += (Math.random() - 0.5) * spread;
    direction.y += (Math.random() - 0.5) * spread;
    direction.normalize();
    
    this.raycaster.set(this.camera.position, direction);
    this.raycaster.far = weaponStats.range;
    
    // 检测碰撞
    const intersects = this.raycaster.intersectObjects(targets, true);
    
    if (intersects.length > 0) {
      const hit = intersects[0];
      return {
        object: hit.object,
        point: hit.point,
        distance: hit.distance,
        damage: weaponStats.damage,
        weaponType: this.currentWeapon
      };
    }
    
    return null;
  }

  createMuzzleFlash() {
    // 移除旧的枪口闪光
    if (this.muzzleFlash) {
      this.scene.remove(this.muzzleFlash);
      this.muzzleFlash.geometry.dispose();
      this.muzzleFlash.material.dispose();
    }
    
    // 创建枪口闪光
    const geometry = new THREE.SphereGeometry(0.3, 8, 8);
    const material = new THREE.MeshBasicMaterial({
      color: 0xFFFF00,
      transparent: true,
      opacity: 0.8
    });
    
    this.muzzleFlash = new THREE.Mesh(geometry, material);
    
    // 定位在相机前方
    const flashPosition = new THREE.Vector3(0, -0.2, -1);
    flashPosition.applyQuaternion(this.camera.quaternion);
    flashPosition.add(this.camera.position);
    
    this.muzzleFlash.position.copy(flashPosition);
    this.scene.add(this.muzzleFlash);
    
    // 短暂延迟后移除
    setTimeout(() => {
      if (this.muzzleFlash) {
        this.scene.remove(this.muzzleFlash);
        this.muzzleFlash.geometry.dispose();
        this.muzzleFlash.material.dispose();
        this.muzzleFlash = null;
      }
    }, 50);
  }

  createHitEffect(position) {
    // 创建命中标记
    const geometry = new THREE.SphereGeometry(0.2, 8, 8);
    const material = new THREE.MeshBasicMaterial({
      color: 0xFF0000,
      transparent: true,
      opacity: 0.8
    });
    
    const hitMarker = new THREE.Mesh(geometry, material);
    hitMarker.position.copy(position);
    this.scene.add(hitMarker);
    
    // 创建粒子效果
    const particleCount = 10;
    const particles = new THREE.Group();
    
    for (let i = 0; i < particleCount; i++) {
      const particleGeometry = new THREE.SphereGeometry(0.05, 4, 4);
      const particleMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFAA00
      });
      const particle = new THREE.Mesh(particleGeometry, particleMaterial);
      
      particle.position.copy(position);
      particle.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      );
      
      particles.add(particle);
    }
    
    this.scene.add(particles);
    
    // 动画和清理
    let frame = 0;
    const animate = () => {
      frame++;
      
      if (frame < 20) {
        particles.children.forEach(particle => {
          particle.position.add(particle.velocity);
          particle.velocity.y -= 0.02; // 重力
        });
        requestAnimationFrame(animate);
      } else {
        // 清理
        this.scene.remove(hitMarker);
        this.scene.remove(particles);
        hitMarker.geometry.dispose();
        hitMarker.material.dispose();
        particles.children.forEach(particle => {
          particle.geometry.dispose();
          particle.material.dispose();
        });
      }
    };
    animate();
    
    // 移除命中标记
    setTimeout(() => {
      if (hitMarker.parent) {
        this.scene.remove(hitMarker);
        hitMarker.geometry.dispose();
        hitMarker.material.dispose();
      }
    }, 200);
  }

  getCurrentWeapon() {
    return this.currentWeapon;
  }

  getAmmo(weaponType = null) {
    const weapon = weaponType || this.currentWeapon;
    return this.inventory.get(weapon) || 0;
  }

  getInventory() {
    return Array.from(this.inventory.entries()).map(([weapon, ammo]) => ({
      weapon,
      ammo
    }));
  }

  destroy() {
    this.weaponPickups.forEach(pickup => pickup.destroy());
    this.weaponPickups = [];
    
    if (this.muzzleFlash) {
      this.scene.remove(this.muzzleFlash);
      this.muzzleFlash.geometry.dispose();
      this.muzzleFlash.material.dispose();
    }
  }
}
