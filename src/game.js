import * as THREE from 'three';
import { PhysicsWorld } from './physics.js';
import { ShanghaiCity } from './city.js';
import { Player } from './player.js';
import { Vehicle } from './vehicle.js';
import { WeaponPickup } from './weapons.js';

export default class Game {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.physics = null;
    this.city = null;
    this.player = null;
    this.vehicles = [];
    this.weaponPickups = [];
    this.clock = new THREE.Clock();
    this.lastTime = 0;
  }

  init() {
    // Initialize Three.js scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    this.scene.fog = new THREE.Fog(0x87CEEB, 100, 1000);

    // Initialize camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    this.camera.position.set(0, 50, 100);

    // Initialize renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(this.renderer.domElement);

    // Initialize lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(100, 200, 100);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -200;
    directionalLight.shadow.camera.right = 200;
    directionalLight.shadow.camera.top = 200;
    directionalLight.shadow.camera.bottom = -200;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);

    // Initialize physics world
    this.physics = new PhysicsWorld();

    // Initialize Shanghai city
    this.city = new ShanghaiCity(this.scene, this.physics);

    // Initialize player
    this.player = new Player(this.scene, this.physics, this.camera);
    this.player.setPosition(0, 2, 0);

    // Spawn vehicles
    this.spawnVehicles();

    // Create weapon pickups at all locations
    this.createWeaponPickups();

    // Handle window resize
    window.addEventListener('resize', () => this.handleResize());

    // Start clock
    this.clock.start();
    this.lastTime = this.clock.getElapsedTime();
  }

  spawnVehicles() {
    const vehicleSpawns = [
      { x: 50, z: 0 },
      { x: -50, z: 50 },
      { x: 0, z: -50 },
      { x: 100, z: 100 },
      { x: -80, z: -80 },
      { x: 150, z: -50 },
      { x: -100, z: 150 }
    ];

    vehicleSpawns.forEach(spawn => {
      const vehicle = new Vehicle(this.scene, this.physics);
      vehicle.setPosition(spawn.x, 1, spawn.z);
      this.vehicles.push(vehicle);
    });
  }

  createWeaponPickups() {
    const weaponLocations = [
      { x: 30, z: 30, type: 'pistol' },
      { x: -40, z: 20, type: 'rifle' },
      { x: 60, z: -30, type: 'shotgun' },
      { x: -70, z: -40, type: 'smg' },
      { x: 0, z: 80, type: 'pistol' },
      { x: 90, z: 50, type: 'rifle' },
      { x: -60, z: 90, type: 'shotgun' },
      { x: 120, z: -70, type: 'smg' },
      { x: -110, z: 60, type: 'pistol' },
      { x: 70, z: 120, type: 'rifle' }
    ];

    weaponLocations.forEach(location => {
      const pickup = new WeaponPickup(
        this.scene,
        this.physics,
        location.type,
        new THREE.Vector3(location.x, 1, location.z)
      );
      this.weaponPickups.push(pickup);
    });
  }

  handleInput() {
    if (this.player) {
      this.player.handleInput();
    }
  }

  update(deltaTime) {
    // Update physics world
    if (this.physics) {
      this.physics.step(deltaTime);
    }

    // Update player
    if (this.player) {
      this.player.update(deltaTime);
    }

    // Update vehicles
    this.vehicles.forEach(vehicle => {
      vehicle.update(deltaTime);
    });

    // Update weapon pickups
    this.weaponPickups.forEach(pickup => {
      pickup.update(deltaTime);
      
      // Check for pickup collision with player
      if (this.player && pickup.checkCollision(this.player.getPosition())) {
        this.player.addWeapon(pickup.weaponType);
      }
    });

    // Update city (if it has dynamic elements)
    if (this.city && this.city.update) {
      this.city.update(deltaTime);
    }
  }

  render() {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  handleResize() {
    if (this.camera && this.renderer) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  // Main game loop
  loop() {
    requestAnimationFrame(() => this.loop());

    // Calculate delta time
    const currentTime = this.clock.getElapsedTime();
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Handle input
    this.handleInput();

    // Update game state
    this.update(deltaTime);

    // Render scene
    this.render();
  }

  start() {
    this.init();
    this.loop();
  }

  dispose() {
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }
    
    if (this.physics) {
      this.physics.dispose();
    }

    window.removeEventListener('resize', () => this.handleResize());
  }
}
