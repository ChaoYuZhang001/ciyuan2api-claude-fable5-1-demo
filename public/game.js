import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

/**
 * VICE CITY 3D - Complete Game
 * Full 3D open-world action-adventure game
 */

// ============================================================================
// CITY GENERATOR
// ============================================================================
class CityGenerator {
  constructor(scene) {
    this.scene = scene;
    this.buildings = [];
    this.streetLights = [];
    this.vehicles = [];

    // Art Deco Miami color palette
    this.colors = {
      pastelPink: 0xFF9ECD,
      pastelTurquoise: 0x7FCDCD,
      pastelYellow: 0xFFE66D,
      pastelCream: 0xFFF4E0,
      pastelCoral: 0xFFB5A7,
      pastelMint: 0xB5EAD7,
      white: 0xFFFFFF,
      darkAccent: 0x2C3E50,
      neonPink: 0xFF10F0,
      neonBlue: 0x00FFFF,
      neonPurple: 0xBF00FF
    };

    // City configuration
    this.config = {
      citySize: 200,
      blockSize: 40,
      roadWidth: 8,
      oceanSide: 'east',
      districts: {
        oceanDrive: { x: 160, z: 0, width: 40, depth: 200 },
        downtown: { x: 60, z: 60, width: 60, depth: 60 },
        residential: { x: 0, z: 0, width: 50, depth: 100 }
      }
    };

    this.initMaterials();
  }

  initMaterials() {
    // Building materials with Art Deco style
    this.materials = {
      pastelPink: new THREE.MeshLambertMaterial({
        color: this.colors.pastelPink,
      }),
      pastelTurquoise: new THREE.MeshLambertMaterial({
        color: this.colors.pastelTurquoise,
      }),
      pastelYellow: new THREE.MeshLambertMaterial({
        color: this.colors.pastelYellow,
      }),
      pastelCream: new THREE.MeshLambertMaterial({
        color: this.colors.pastelCream,
      }),
      pastelCoral: new THREE.MeshLambertMaterial({
        color: this.colors.pastelCoral,
      }),
      white: new THREE.MeshLambertMaterial({
        color: this.colors.white,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x88CCFF,
        transparent: true,
        opacity: 0.4,
        transmission: 0.9,
        thickness: 0.5
      }),
      road: new THREE.MeshLambertMaterial({
        color: 0x333333,
      }),
      sidewalk: new THREE.MeshLambertMaterial({
        color: 0xCCCCCC,
      }),
      ocean: new THREE.MeshLambertMaterial({
        color: 0x006994,
      })
    };
  }

  generate() {
    console.log('Generating Vice City...');

    // Create ocean
    this.createOcean();

    // Generate road grid
    this.generateRoads();

    // Generate districts
    this.generateOceanDrive();
    this.generateDowntown();
    this.generateResidential();

    // Add street furniture
    this.addStreetLights();
    this.addPalmTrees();

    console.log(`Generated ${this.buildings.length} buildings`);
  }

  createOcean() {
    const oceanGeometry = new THREE.PlaneGeometry(400, 400);
    const ocean = new THREE.Mesh(oceanGeometry, this.materials.ocean);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(300, -0.1, 0);
    ocean.receiveShadow = true;
    this.scene.add(ocean);
  }

  generateRoads() {
    const roadGroup = new THREE.Group();
    const { citySize, blockSize, roadWidth } = this.config;

    // Create road grid
    for (let x = 0; x <= citySize; x += blockSize) {
      // North-South roads
      const roadGeometry = new THREE.PlaneGeometry(roadWidth, citySize);
      const road = new THREE.Mesh(roadGeometry, this.materials.road);
      road.rotation.x = -Math.PI / 2;
      road.position.set(x, 0, citySize / 2);
      road.receiveShadow = true;
      roadGroup.add(road);

      // Sidewalks
      const sidewalkL = this.createSidewalk(roadWidth * 0.3, citySize);
      sidewalkL.position.set(x - roadWidth / 2 - roadWidth * 0.15, 0.05, citySize / 2);
      roadGroup.add(sidewalkL);

      const sidewalkR = this.createSidewalk(roadWidth * 0.3, citySize);
      sidewalkR.position.set(x + roadWidth / 2 + roadWidth * 0.15, 0.05, citySize / 2);
      roadGroup.add(sidewalkR);
    }

    for (let z = 0; z <= citySize; z += blockSize) {
      // East-West roads
      const roadGeometry = new THREE.PlaneGeometry(citySize, roadWidth);
      const road = new THREE.Mesh(roadGeometry, this.materials.road);
      road.rotation.x = -Math.PI / 2;
      road.position.set(citySize / 2, 0, z);
      road.receiveShadow = true;
      roadGroup.add(road);

      // Sidewalks
      const sidewalkF = this.createSidewalk(citySize, roadWidth * 0.3);
      sidewalkF.position.set(citySize / 2, 0.05, z - roadWidth / 2 - roadWidth * 0.15);
      roadGroup.add(sidewalkF);

      const sidewalkB = this.createSidewalk(citySize, roadWidth * 0.3);
      sidewalkB.position.set(citySize / 2, 0.05, z + roadWidth / 2 + roadWidth * 0.15);
      roadGroup.add(sidewalkB);
    }

    this.scene.add(roadGroup);
  }

  createSidewalk(width, depth) {
    const geometry = new THREE.PlaneGeometry(width, depth);
    const sidewalk = new THREE.Mesh(geometry, this.materials.sidewalk);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.receiveShadow = true;
    return sidewalk;
  }

  generateOceanDrive() {
    // Art Deco hotels and beachfront properties
    const district = this.config.districts.oceanDrive;
    const colors = [
      this.materials.pastelPink,
      this.materials.pastelTurquoise,
      this.materials.pastelCream,
      this.materials.pastelCoral
    ];

    for (let x = district.x; x < district.x + district.width; x += 15) {
      for (let z = 10; z < district.depth - 10; z += 25) {
        const building = this.createArtDecoHotel(
          x + Math.random() * 5,
          z + Math.random() * 5,
          colors[Math.floor(Math.random() * colors.length)]
        );
        this.buildings.push(building);
        this.scene.add(building);
      }
    }
  }

  createArtDecoHotel(x, z, material) {
    const group = new THREE.Group();

    const width = 8 + Math.random() * 4;
    const depth = 8 + Math.random() * 4;
    const height = 15 + Math.random() * 20;
    const floors = Math.floor(height / 3);

    // Main building body
    const bodyGeometry = new THREE.BoxGeometry(width, height, depth);
    const body = new THREE.Mesh(bodyGeometry, material);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Art Deco stepped crown
    for (let i = 0; i < 3; i++) {
      const stepWidth = width * (0.8 - i * 0.15);
      const stepDepth = depth * (0.8 - i * 0.15);
      const stepHeight = 2;
      const stepGeometry = new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth);
      const step = new THREE.Mesh(stepGeometry, this.materials.white);
      step.position.y = height + i * stepHeight + stepHeight / 2;
      step.castShadow = true;
      group.add(step);
    }

    // Horizontal stripe details (Art Deco feature)
    for (let i = 1; i <= floors; i++) {
      const stripeGeometry = new THREE.BoxGeometry(width + 0.2, 0.3, depth + 0.2);
      const stripe = new THREE.Mesh(stripeGeometry, this.materials.white);
      stripe.position.y = i * 3;
      group.add(stripe);
    }

    // Windows with Art Deco patterns
    this.addArtDecoWindows(group, width, height, depth, floors);

    // Neon sign
    if (Math.random() > 0.5) {
      const signGeometry = new THREE.BoxGeometry(width * 0.8, 2, 0.3);
      const signMaterial = new THREE.MeshLambertMaterial({
        color: Math.random() > 0.5 ? this.colors.neonPink : this.colors.neonBlue,
        emissive: Math.random() > 0.5 ? this.colors.neonPink : this.colors.neonBlue,
        emissiveIntensity: 2
      });
      const sign = new THREE.Mesh(signGeometry, signMaterial);
      sign.position.set(0, height + 4, depth / 2 + 0.2);
      group.add(sign);
    }

    group.position.set(x, 0, z);
    group.userData.isBuilding = true;
    return group;
  }

  addArtDecoWindows(building, width, height, depth, floors) {
    const windowMaterial = this.materials.glass;

    for (let floor = 1; floor <= floors; floor++) {
      const y = floor * 3 - 1;

      // Front and back windows (vertical Art Deco strips)
      for (let i = -1; i <= 1; i++) {
        const windowGeometry = new THREE.BoxGeometry(1.2, 2, 0.1);

        // Front
        const windowFront = new THREE.Mesh(windowGeometry, windowMaterial);
        windowFront.position.set(i * (width / 3), y, depth / 2 + 0.05);
        building.add(windowFront);

        // Back
        const windowBack = new THREE.Mesh(windowGeometry, windowMaterial);
        windowBack.position.set(i * (width / 3), y, -depth / 2 - 0.05);
        building.add(windowBack);
      }

      // Side windows
      for (let i = -1; i <= 1; i++) {
        const windowGeometry = new THREE.BoxGeometry(0.1, 2, 1.2);

        // Left
        const windowLeft = new THREE.Mesh(windowGeometry, windowMaterial);
        windowLeft.position.set(-width / 2 - 0.05, y, i * (depth / 3));
        building.add(windowLeft);

        // Right
        const windowRight = new THREE.Mesh(windowGeometry, windowMaterial);
        windowRight.position.set(width / 2 + 0.05, y, i * (depth / 3));
        building.add(windowRight);
      }
    }
  }

  generateDowntown() {
    // High-rise modern skyscrapers
    const district = this.config.districts.downtown;

    for (let x = district.x; x < district.x + district.width; x += 20) {
      for (let z = district.z; z < district.z + district.depth; z += 20) {
        if (Math.random() > 0.3) {
          const building = this.createSkyscraper(
            x + Math.random() * 8,
            z + Math.random() * 8
          );
          this.buildings.push(building);
          this.scene.add(building);
        }
      }
    }
  }

  createSkyscraper(x, z) {
    const group = new THREE.Group();

    const width = 10 + Math.random() * 8;
    const depth = 10 + Math.random() * 8;
    const height = 40 + Math.random() * 60;

    // Main tower
    const bodyGeometry = new THREE.BoxGeometry(width, height, depth);
    const bodyMaterial = new THREE.MeshLambertMaterial({
      color: this.colors.white,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Glass facade
    const floors = Math.floor(height / 3);
    for (let floor = 0; floor < floors; floor++) {
      const y = floor * 3 + 1.5;

      // Window strips on all sides
      const windowStripGeometry = new THREE.PlaneGeometry(width * 0.9, 2);

      // Front
      const windowFront = new THREE.Mesh(windowStripGeometry, this.materials.glass);
      windowFront.position.set(0, y, depth / 2 + 0.05);
      group.add(windowFront);

      // Back
      const windowBack = new THREE.Mesh(windowStripGeometry, this.materials.glass);
      windowBack.position.set(0, y, -depth / 2 - 0.05);
      windowBack.rotation.y = Math.PI;
      group.add(windowBack);
    }

    // Rooftop antenna/spire
    if (Math.random() > 0.6) {
      const spireGeometry = new THREE.CylinderGeometry(0.3, 0.5, 15, 8);
      const spireMaterial = new THREE.MeshLambertMaterial({
        color: 0xFF0000,
        emissive: 0xFF0000,
        emissiveIntensity: 0.5
      });
      const spire = new THREE.Mesh(spireGeometry, spireMaterial);
      spire.position.y = height + 7.5;
      group.add(spire);
    }

    group.position.set(x, 0, z);
    group.userData.isBuilding = true;
    return group;
  }

  generateResidential() {
    // Low-rise apartments and shops
    const district = this.config.districts.residential;
    const colors = [
      this.materials.pastelYellow,
      this.materials.pastelCream,
      this.materials.pastelCoral,
      this.materials.white
    ];

    for (let x = district.x + 10; x < district.x + district.width - 10; x += 12) {
      for (let z = district.z + 10; z < district.z + district.depth - 10; z += 15) {
        const buildingType = Math.random();
        let building;

        if (buildingType > 0.7) {
          building = this.createShop(x, z, colors[Math.floor(Math.random() * colors.length)]);
        } else {
          building = this.createApartment(x, z, colors[Math.floor(Math.random() * colors.length)]);
        }

        this.buildings.push(building);
        this.scene.add(building);
      }
    }
  }

  createApartment(x, z, material) {
    const group = new THREE.Group();

    const width = 6 + Math.random() * 3;
    const depth = 6 + Math.random() * 3;
    const height = 8 + Math.random() * 12;

    const bodyGeometry = new THREE.BoxGeometry(width, height, depth);
    const body = new THREE.Mesh(bodyGeometry, material);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Balconies
    const floors = Math.floor(height / 3);
    for (let floor = 1; floor < floors; floor++) {
      const balconyGeometry = new THREE.BoxGeometry(width * 0.6, 0.2, 1.5);
      const balcony = new THREE.Mesh(balconyGeometry, this.materials.white);
      balcony.position.set(0, floor * 3, depth / 2 + 0.75);
      group.add(balcony);

      // Railing
      const railingGeometry = new THREE.BoxGeometry(width * 0.6, 1, 0.1);
      const railing = new THREE.Mesh(railingGeometry, this.materials.white);
      railing.position.set(0, floor * 3 + 0.5, depth / 2 + 1.5);
      group.add(railing);
    }

    // Simple windows
    for (let floor = 0; floor < floors; floor++) {
      for (let i = -1; i <= 1; i++) {
        const windowGeometry = new THREE.PlaneGeometry(1, 1.5);
        const window = new THREE.Mesh(windowGeometry, this.materials.glass);
        window.position.set(i * (width / 4), floor * 3 + 1.5, depth / 2 + 0.05);
        group.add(window);
      }
    }

    group.position.set(x, 0, z);
    group.userData.isBuilding = true;
    return group;
  }

  createShop(x, z, material) {
    const group = new THREE.Group();

    const width = 7 + Math.random() * 2;
    const depth = 5 + Math.random() * 2;
    const height = 5 + Math.random() * 3;

    const bodyGeometry = new THREE.BoxGeometry(width, height, depth);
    const body = new THREE.Mesh(bodyGeometry, material);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Storefront window
    const windowGeometry = new THREE.PlaneGeometry(width * 0.8, height * 0.6);
    const window = new THREE.Mesh(windowGeometry, this.materials.glass);
    window.position.set(0, height * 0.4, depth / 2 + 0.05);
    group.add(window);

    // Awning
    const awningGeometry = new THREE.BoxGeometry(width + 1, 0.3, 2);
    const awningColors = [
      this.colors.pastelPink,
      this.colors.pastelTurquoise,
      this.colors.neonPurple
    ];
    const awningMaterial = new THREE.MeshLambertMaterial({
      color: awningColors[Math.floor(Math.random() * awningColors.length)]
    });
    const awning = new THREE.Mesh(awningGeometry, awningMaterial);
    awning.position.set(0, height * 0.7, depth / 2 + 1);
    awning.rotation.x = -Math.PI / 12;
    group.add(awning);

    group.position.set(x, 0, z);
    group.userData.isBuilding = true;
    return group;
  }

  addStreetLights() {
    const { citySize, blockSize } = this.config;

    for (let x = 0; x <= citySize; x += blockSize) {
      for (let z = 0; z <= citySize; z += blockSize) {
        // Skip some intersections
        if (Math.random() > 0.3) {
          const light = this.createStreetLight(x + 4, z + 4);
          this.streetLights.push(light);
          this.scene.add(light);
        }
      }
    }
  }

  createStreetLight(x, z) {
    const group = new THREE.Group();

    // Pole
    const poleGeometry = new THREE.CylinderGeometry(0.15, 0.2, 8, 8);
    const poleMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 4;
    pole.castShadow = true;
    group.add(pole);

    // Light fixture
    const fixtureGeometry = new THREE.SphereGeometry(0.5, 16, 16);
    const fixtureMaterial = new THREE.MeshLambertMaterial({
      color: 0xFFFFAA,
      emissive: 0xFFFFAA,
      emissiveIntensity: 1
    });
    const fixture = new THREE.Mesh(fixtureGeometry, fixtureMaterial);
    fixture.position.y = 8;
    group.add(fixture);

    // Point light
    const pointLight = new THREE.PointLight(0xFFFFAA, 50, 20);
    pointLight.position.y = 8;
    pointLight.castShadow = true;
    pointLight.shadow.bias = -0.001;
    group.add(pointLight);

    group.position.set(x, 0, z);
    return group;
  }

  addPalmTrees() {
    // Palm trees along Ocean Drive
    const district = this.config.districts.oceanDrive;

    for (let z = 10; z < district.depth - 10; z += 8) {
      const palm = this.createPalmTree(district.x - 5, z + Math.random() * 3);
      this.scene.add(palm);

      // Beach side palms
      if (Math.random() > 0.5) {
        const beachPalm = this.createPalmTree(
          district.x + district.width + 3,
          z + Math.random() * 3
        );
        this.scene.add(beachPalm);
      }
    }
  }

  createPalmTree(x, z) {
    const group = new THREE.Group();

    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 12, 8);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B6F47 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 6;
    trunk.castShadow = true;
    group.add(trunk);

    // Palm fronds
    const frondMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const frondGeometry = new THREE.ConeGeometry(0.5, 6, 4);
      const frond = new THREE.Mesh(frondGeometry, frondMaterial);

      frond.position.set(
        Math.cos(angle) * 2,
        13,
        Math.sin(angle) * 2
      );
      frond.rotation.z = Math.cos(angle) * Math.PI / 3;
      frond.rotation.x = Math.sin(angle) * Math.PI / 3;
      frond.castShadow = true;

      group.add(frond);
    }

    group.position.set(x, 0, z);
    return group;
  }

  spawnVehicles() {
    // Spawn some parked vehicles around the city
    const vehiclePositions = [
      { x: 50, z: 50 },
      { x: 100, z: 80 },
      { x: 150, z: 120 },
      { x: 70, z: 150 },
      { x: 180, z: 60 }
    ];

    vehiclePositions.forEach(pos => {
      const vehicle = this.createVehicle(pos.x, pos.z);
      this.vehicles.push(vehicle);
      this.scene.add(vehicle);
    });
  }

  createVehicle(x, z) {
    const group = new THREE.Group();

    // Car body
    const bodyGeometry = new THREE.BoxGeometry(4, 1.5, 2);
    const bodyMaterial = new THREE.MeshLambertMaterial({
      color: Math.random() * 0xFFFFFF,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    group.add(body);

    // Car cabin
    const cabinGeometry = new THREE.BoxGeometry(2.5, 1, 1.8);
    const cabin = new THREE.Mesh(cabinGeometry, bodyMaterial);
    cabin.position.set(-0.3, 2, 0);
    cabin.castShadow = true;
    group.add(cabin);

    // Windows
    const windowMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x222222,
      transparent: true,
      opacity: 0.6
    });

    const windowGeometry = new THREE.BoxGeometry(2.4, 0.9, 1.75);
    const windows = new THREE.Mesh(windowGeometry, windowMaterial);
    windows.position.set(-0.3, 2, 0);
    group.add(windows);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
    const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });

    const wheelPositions = [
      { x: 1.2, z: 1 },
      { x: 1.2, z: -1 },
      { x: -1.2, z: 1 },
      { x: -1.2, z: -1 }
    ];

    wheelPositions.forEach(pos => {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(pos.x, 0.4, pos.z);
      wheel.castShadow = true;
      group.add(wheel);
    });

    group.position.set(x, 0, z);
    group.rotation.y = Math.random() * Math.PI * 2;
    group.userData.isVehicle = true;
    group.userData.canEnter = true;
    return group;
  }
}

// ============================================================================
// PLAYER CONTROLLER
// ============================================================================
class PlayerController {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Player properties
    this.position = new THREE.Vector3(50, 1.8, 50);
    this.velocity = new THREE.Vector3();
    this.rotation = 0;
    this.height = 1.8;
    this.radius = 0.5;

    // Movement
    this.moveSpeed = 10;
    this.sprintMultiplier = 2;
    this.jumpForce = 8;
    this.gravity = -20;

    // State
    this.isOnGround = false;
    this.isSprinting = false;
    this.isInVehicle = false;
    this.currentVehicle = null;

    // Health
    this.health = 100;
    this.maxHealth = 100;

    // Input
    this.keys = {};
    this.mouse = { x: 0, y: 0, dragging: false };

    // Create player representation
    this.createPlayerMesh();
    this.setupControls();
  }

  createPlayerMesh() {
    const group = new THREE.Group();
    const bodyGeometry = new THREE.CapsuleGeometry(0.4, 1.5, 8, 16);
    const bodyMaterial = new THREE.MeshLambertMaterial({
      color: 0xFF6B9D,
      emissive: 0xFF1744,
      emissiveIntensity: 0.3
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    group.add(body);

    // Add point light
    const light = new THREE.PointLight(0xFF6B9D, 2, 10);
    light.position.y = 1;
    group.add(light);

    this.mesh = group;
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  setupControls() {
    document.addEventListener('keydown', (e) => { this.keys[e.key.toLowerCase()] = true; });
    document.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
  }

  update(deltaTime) {
    // Basic update - detailed logic handled in Game class
  }
}

// ============================================================================
// NPC SYSTEM
// ============================================================================
class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
    this.npcCount = 25;
  }

  createNPCs() {
    const names = ['李明', '王芳', '张伟', '刘娜', '陈杰', '赵敏', '孙磊', '周静', '吴强', '郑丽',
                   'John', 'Maria', 'Carlos', 'Anna', 'Mike', 'Lisa', 'David', 'Sarah'];

    const colors = [
      0xFF6B9D, // Pink
      0x3498db, // Blue
      0xe74c3c, // Red
      0x2ecc71, // Green
      0xf39c12, // Orange
      0x9b59b6, // Purple
      0x1abc9c, // Turquoise
      0xf1c40f  // Yellow
    ];

    for (let i = 0; i < this.npcCount; i++) {
      const x = (Math.random() - 0.5) * 180;
      const z = (Math.random() - 0.5) * 180;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const name = names[Math.floor(Math.random() * names.length)];

      const npc = this.createNPC(x, z, color, name);
      this.npcs.push(npc);
    }
  }

  createNPC(x, z, color, name) {
    const group = new THREE.Group();

    // Body (larger and more visible) - use MeshLambertMaterial
    const bodyGeometry = new THREE.CapsuleGeometry(0.35, 1.2, 8, 16);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: color });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    group.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0xFFDBB0 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 0.9;
    head.castShadow = true;
    group.add(head);

    // Name tag above NPC
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(name, 128, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.y = 2;
    sprite.scale.set(2, 0.5, 1);
    group.add(sprite);

    group.position.set(x, 1, z);

    // AI properties
    group.userData.npc = {
      walkSpeed: 0.5 + Math.random() * 0.5,
      direction: Math.random() * Math.PI * 2,
      changeDirectionTimer: 0,
      changeDirectionInterval: 3 + Math.random() * 4
    };

    this.scene.add(group);
    return group;
  }

  update(deltaTime) {
    this.npcs.forEach(npc => {
      const data = npc.userData.npc;

      // Update direction timer
      data.changeDirectionTimer += deltaTime;
      if (data.changeDirectionTimer >= data.changeDirectionInterval) {
        data.direction = Math.random() * Math.PI * 2;
        data.changeDirectionTimer = 0;
      }

      // Move NPC
      const moveX = Math.cos(data.direction) * data.walkSpeed * deltaTime;
      const moveZ = Math.sin(data.direction) * data.walkSpeed * deltaTime;

      npc.position.x += moveX;
      npc.position.z += moveZ;

      // Keep NPCs in bounds
      const bounds = 90;
      if (Math.abs(npc.position.x) > bounds) {
        npc.position.x = Math.sign(npc.position.x) * bounds;
        data.direction = Math.PI - data.direction;
      }
      if (Math.abs(npc.position.z) > bounds) {
        npc.position.z = Math.sign(npc.position.z) * bounds;
        data.direction = -data.direction;
      }

      // Rotate to face movement direction
      npc.rotation.y = -data.direction + Math.PI / 2;
    });
  }
}
// Audio System - Background Music and Sound Effects

class AudioManager {
  constructor() {
    this.audioContext = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isPlaying = false;
    this.musicVolume = 0.3;
    this.sfxVolume = 0.5;
  }

  init() {
    // Create audio context
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Create gain nodes for volume control
    this.musicGain = this.audioContext.createGain();
    this.musicGain.gain.value = this.musicVolume;
    this.musicGain.connect(this.audioContext.destination);

    this.sfxGain = this.audioContext.createGain();
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.audioContext.destination);

    // Start background music
    this.playBackgroundMusic();

    // Add UI controls
    this.createAudioControls();
  }

  playBackgroundMusic() {
    if (!this.audioContext) return;

    // Create synthesized Vice City style music
    this.createSynthMusic();
    this.isPlaying = true;
  }

  createSynthMusic() {
    const now = this.audioContext.currentTime;

    // Bass line (80s synth style)
    const bassNotes = [
      { freq: 110, time: 0, duration: 0.5 },
      { freq: 110, time: 0.5, duration: 0.5 },
      { freq: 130.81, time: 1, duration: 0.5 },
      { freq: 98, time: 1.5, duration: 0.5 }
    ];

    bassNotes.forEach(note => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = note.freq;

      gain.gain.setValueAtTime(0, now + note.time);
      gain.gain.linearRampToValueAtTime(0.15, now + note.time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.duration);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now + note.time);
      osc.stop(now + note.time + note.duration);
    });

    // Synth lead
    const leadNotes = [
      { freq: 440, time: 0, duration: 0.3 },
      { freq: 494, time: 0.4, duration: 0.3 },
      { freq: 523, time: 0.8, duration: 0.4 },
      { freq: 587, time: 1.3, duration: 0.5 }
    ];

    leadNotes.forEach(note => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.type = 'sine';
      osc.frequency.value = note.freq;

      gain.gain.setValueAtTime(0, now + note.time);
      gain.gain.linearRampToValueAtTime(0.08, now + note.time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.duration);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now + note.time);
      osc.stop(now + note.time + note.duration);
    });

    // Loop the music
    setTimeout(() => {
      if (this.isPlaying) {
        this.createSynthMusic();
      }
    }, 2000);
  }

  playOceanAmbience() {
    if (!this.audioContext) return;

    const bufferSize = this.audioContext.sampleRate * 2;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate ocean wave sound
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1 * Math.sin(i / 1000);
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = this.audioContext.createGain();
    gain.gain.value = 0.15;

    source.connect(gain);
    gain.connect(this.sfxGain);
    source.start();
  }

  createAudioControls() {
    const controlsHTML = `
      <div id="audioControls" style="position: fixed; bottom: 20px; left: 20px; background: rgba(0,0,0,0.7); padding: 15px; border-radius: 10px; color: white; font-size: 14px; z-index: 100;">
        <div style="margin-bottom: 10px; font-weight: bold;">🎵 音频控制</div>
        <div style="margin: 5px 0;">
          <label>音乐: <input type="range" id="musicVolume" min="0" max="100" value="30" style="width: 100px;"></label>
        </div>
        <div style="margin: 5px 0;">
          <label>音效: <input type="range" id="sfxVolume" min="0" max="100" value="50" style="width: 100px;"></label>
        </div>
        <button id="toggleMusic" style="margin-top: 5px; padding: 5px 10px; cursor: pointer;">🔊 静音</button>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', controlsHTML);

    // Setup event listeners
    document.getElementById('musicVolume').addEventListener('input', (e) => {
      this.musicVolume = e.target.value / 100;
      if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
    });

    document.getElementById('sfxVolume').addEventListener('input', (e) => {
      this.sfxVolume = e.target.value / 100;
      if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
    });

    document.getElementById('toggleMusic').addEventListener('click', (e) => {
      this.isPlaying = !this.isPlaying;
      e.target.textContent = this.isPlaying ? '🔊 静音' : '🔇 播放';
      if (this.isPlaying) {
        this.playBackgroundMusic();
      }
    });
  }

  setVolume(type, value) {
    if (type === 'music' && this.musicGain) {
      this.musicGain.gain.value = value;
    } else if (type === 'sfx' && this.sfxGain) {
      this.sfxGain.gain.value = value;
    }
  }
}
    // Movement
    this.moveSpeed = 10;
    this.sprintMultiplier = 2;
    this.jumpForce = 8;
    this.gravity = -20;

    // State
    this.isOnGround = false;
    this.isSprinting = false;
    this.isInVehicle = false;
    this.currentVehicle = null;

    // Health
    this.health = 100;
    this.maxHealth = 100;

    // Input
    this.keys = {};
    this.mouse = { x: 0, y: 0, dragging: false };

    // Create player representation (for third-person)
    this.createPlayerMesh();

    // Setup controls
    this.setupControls();
  }

  createPlayerMesh() {
    const group = new THREE.Group();

    // Larger body for better visibility - use MeshLambertMaterial
    const bodyGeometry = new THREE.CapsuleGeometry(0.4, 1.5, 8, 16);
    const bodyMaterial = new THREE.MeshLambertMaterial({
      color: 0xFF6B9D,
      emissive: 0xFF1744,
      emissiveIntensity: 0.2
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    group.add(body);

    // Larger head
    const headGeometry = new THREE.SphereGeometry(0.35, 16, 16);
    const headMaterial = new THREE.MeshLambertMaterial({
      color: 0xFFDBB0
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.1;
    head.castShadow = true;
    group.add(head);

    // Hair
    const hairGeometry = new THREE.SphereGeometry(0.37, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.65);
    const hairMaterial = new THREE.MeshLambertMaterial({ color: 0x2C1810 });
    const hair = new THREE.Mesh(hairGeometry, hairMaterial);
    hair.position.y = 1.25;
    hair.castShadow = true;
    group.add(hair);

    // Large YOU marker above player
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    // Glowing background
    ctx.fillStyle = 'rgba(255, 107, 157, 0.9)';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillRect(0, 118, 512, 10);

    // Text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 10;
    ctx.fillText('你 (YOU)', 256, 75);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.y = 2.8;
    sprite.scale.set(4, 1, 1);
    group.add(sprite);

    // Add a light to make player more visible
    const playerLight = new THREE.PointLight(0xFF6B9D, 2, 5);
    playerLight.position.y = 1;
    group.add(playerLight);

    this.mesh = group;
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  setupControls() {
    document.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;

      // Enter/Exit vehicle
      if (e.key.toLowerCase() === 'e') {
        if (this.isInVehicle) {
          this.exitVehicle();
        } else {
          this.tryEnterVehicle();
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    document.addEventListener('mousedown', (e) => {
      this.mouse.dragging = true;
    });

    document.addEventListener('mouseup', (e) => {
      this.mouse.dragging = false;
    });

    document.addEventListener('mousemove', (e) => {
      if (this.mouse.dragging) {
        this.rotation -= e.movementX * 0.005;
      }
    });
  }

  tryEnterVehicle() {
    // Find nearby vehicle
    const nearbyVehicles = [];
    this.scene.traverse((obj) => {
      if (obj.userData && obj.userData.isVehicle && obj.userData.canEnter) {
        const distance = this.position.distanceTo(obj.position);
        if (distance < 5) {
          nearbyVehicles.push({ vehicle: obj, distance });
        }
      }
    });

    if (nearbyVehicles.length > 0) {
      // Sort by distance and enter the closest
      nearbyVehicles.sort((a, b) => a.distance - b.distance);
      const nearest = nearbyVehicles[0].vehicle;

      this.isInVehicle = true;
      this.currentVehicle = nearest;
      this.mesh.visible = false;

      // Show vehicle info
      document.getElementById('vehicleInfo').classList.add('active');
    }
  }

  exitVehicle() {
    if (this.currentVehicle) {
      // Position player next to vehicle
      this.position.copy(this.currentVehicle.position);
      this.position.x += 3;
      this.position.y = 1.8;
      this.velocity.set(0, 0, 0);

      this.isInVehicle = false;
      this.currentVehicle = null;
      this.mesh.visible = true;
      this.mesh.position.copy(this.position);

      // Hide vehicle info
      document.getElementById('vehicleInfo').classList.remove('active');
    }
  }

  update(deltaTime) {
    if (this.isInVehicle) {
      this.updateVehicle(deltaTime);
    } else {
      this.updateOnFoot(deltaTime);
    }

    // Update camera to follow player
    this.updateCamera();
  }

  updateOnFoot(deltaTime) {
    // Movement
    const moveDirection = new THREE.Vector3();

    if (this.keys['w']) moveDirection.z += 1;
    if (this.keys['s']) moveDirection.z -= 1;
    if (this.keys['a']) moveDirection.x += 1;
    if (this.keys['d']) moveDirection.x -= 1;

    if (moveDirection.length() > 0) {
      moveDirection.normalize();

      // Apply rotation
      const rotatedDirection = new THREE.Vector3();
      rotatedDirection.x = moveDirection.x * Math.cos(this.rotation) - moveDirection.z * Math.sin(this.rotation);
      rotatedDirection.z = moveDirection.x * Math.sin(this.rotation) + moveDirection.z * Math.cos(this.rotation);

      // Sprint
      this.isSprinting = this.keys['shift'] && this.isOnGround;
      const speed = this.moveSpeed * (this.isSprinting ? this.sprintMultiplier : 1);

      this.velocity.x = rotatedDirection.x * speed;
      this.velocity.z = rotatedDirection.z * speed;
    } else {
      this.velocity.x *= 0.9;
      this.velocity.z *= 0.9;
    }

    // Jump
    if (this.keys[' '] && this.isOnGround) {
      this.velocity.y = this.jumpForce;
      this.isOnGround = false;
    }

    // Apply gravity
    this.velocity.y += this.gravity * deltaTime;

    // Update position
    this.position.x += this.velocity.x * deltaTime;
    this.position.y += this.velocity.y * deltaTime;
    this.position.z += this.velocity.z * deltaTime;

    // Ground collision
    if (this.position.y <= this.height) {
      this.position.y = this.height;
      this.velocity.y = 0;
      this.isOnGround = true;
    }

    // Keep in bounds
    this.position.x = Math.max(0, Math.min(200, this.position.x));
    this.position.z = Math.max(0, Math.min(200, this.position.z));

    // Update mesh
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.rotation;
  }

  updateVehicle(deltaTime) {
    if (!this.currentVehicle) return;

    const acceleration = 20;
    const maxSpeed = 40;
    const turnSpeed = 2;
    const friction = 0.95;

    // Get vehicle's forward direction
    const forward = new THREE.Vector3(0, 0, 1);
    forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.currentVehicle.rotation.y);

    // Acceleration
    if (this.keys['w']) {
      this.velocity.x += forward.x * acceleration * deltaTime;
      this.velocity.z += forward.z * acceleration * deltaTime;
    }

    // Braking/Reverse
    if (this.keys['s']) {
      this.velocity.x -= forward.x * acceleration * 0.7 * deltaTime;
      this.velocity.z -= forward.z * acceleration * 0.7 * deltaTime;
    }

    // Steering
    const currentSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
    if (currentSpeed > 1) {
      if (this.keys['a']) {
        this.currentVehicle.rotation.y += turnSpeed * deltaTime;
      }
      if (this.keys['d']) {
        this.currentVehicle.rotation.y -= turnSpeed * deltaTime;
      }
    }

    // Handbrake
    if (this.keys[' ']) {
      this.velocity.x *= 0.9;
      this.velocity.z *= 0.9;
    }

    // Apply friction
    this.velocity.x *= friction;
    this.velocity.z *= friction;

    // Limit max speed
    if (currentSpeed > maxSpeed) {
      const scale = maxSpeed / currentSpeed;
      this.velocity.x *= scale;
      this.velocity.z *= scale;
    }

    // Update vehicle position
    this.currentVehicle.position.x += this.velocity.x * deltaTime;
    this.currentVehicle.position.z += this.velocity.z * deltaTime;

    // Ground level
    this.currentVehicle.position.y = 0.4;

    // Keep in bounds
    this.currentVehicle.position.x = Math.max(0, Math.min(200, this.currentVehicle.position.x));
    this.currentVehicle.position.z = Math.max(0, Math.min(200, this.currentVehicle.position.z));

    // Update player position to match vehicle
    this.position.copy(this.currentVehicle.position);
    this.position.y = 1.8;

    // Update speedometer
    const mph = Math.floor(currentSpeed * 2.237);
    document.getElementById('speedometer').textContent = `${mph} MPH`;
  }

  updateCamera() {
    // Third-person camera
    const cameraDistance = this.isInVehicle ? 15 : 10;
    const cameraHeight = this.isInVehicle ? 5 : 4;

    const targetPosition = this.position.clone();

    const cameraOffset = new THREE.Vector3(
      Math.sin(this.rotation) * cameraDistance,
      cameraHeight,
      Math.cos(this.rotation) * cameraDistance
    );

    this.camera.position.lerp(targetPosition.clone().add(cameraOffset), 0.1);
    this.camera.lookAt(targetPosition);
  }
}

// ============================================================================
// MINIMAP
// ============================================================================
class Minimap {
  constructor(canvas, player) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.player = player;
    this.scale = 1; // 1 pixel = 1 meter
    this.size = 200;
  }

  update() {
    // Clear
    this.ctx.fillStyle = 'rgba(0, 50, 100, 0.8)';
    this.ctx.fillRect(0, 0, this.size, this.size);

    // Grid
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.lineWidth = 1;

    for (let i = 0; i < this.size; i += 20) {
      this.ctx.beginPath();
      this.ctx.moveTo(i, 0);
      this.ctx.lineTo(i, this.size);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(0, i);
      this.ctx.lineTo(this.size, i);
      this.ctx.stroke();
    }

    // Player position (center of minimap)
    const playerX = this.size / 2;
    const playerY = this.size / 2;

    // Player marker
    this.ctx.fillStyle = '#FF10F0';
    this.ctx.beginPath();
    this.ctx.arc(playerX, playerY, 5, 0, Math.PI * 2);
    this.ctx.fill();

    // Player direction
    const dirLength = 10;
    const dirX = Math.sin(this.player.rotation) * dirLength;
    const dirY = Math.cos(this.player.rotation) * dirLength;

    this.ctx.strokeStyle = '#FF10F0';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(playerX, playerY);
    this.ctx.lineTo(playerX + dirX, playerY - dirY);
    this.ctx.stroke();
  }
}

// ============================================================================
// MISSION SYSTEM
// ============================================================================
class MissionManager {
  constructor(game) {
    this.game = game;
    this.missions = [];
    this.currentMission = null;
    this.completedMissions = [];
    this.initMissions();
    this.createUI();
  }

  initMissions() {
    this.missions = [
      {
        id: 'welcome',
        title: '欢迎来到Vice City',
        description: '探索这座城市',
        objectives: [
          { id: 'beach', text: '前往海滩', completed: false, checkFn: (player) => player.position.z < -80 },
          { id: 'car', text: '找到一辆车', completed: false, checkFn: (player) => player.isInVehicle },
          { id: 'drive', text: '开车兜风5秒', completed: false, timer: 0, duration: 5 }
        ],
        reward: { money: 100, message: '获得 $100' },
        dialogue: { start: '欢迎来到Vice City！让我带你熟悉这座城市...', complete: '干得好！你已经掌握了基本操作。' }
      },
      {
        id: 'city-tour',
        title: '城市巡游',
        description: '参观3个地标',
        objectives: [
          { id: 'north', text: '参观北部区域', completed: false, checkFn: (player) => player.position.z > 80 },
          { id: 'east', text: '参观东部区域', completed: false, checkFn: (player) => player.position.x > 80 },
          { id: 'center', text: '返回市中心', completed: false, checkFn: (player) => Math.abs(player.position.x) < 20 && Math.abs(player.position.z) < 20 }
        ],
        reward: { money: 200, message: '获得 $200' },
        dialogue: { start: '让我们参观一下整个城市吧！', complete: '你现在已经熟悉这座城市了！' }
      },
      {
        id: 'delivery',
        title: '紧急送货',
        description: '在3分钟内送达目的地',
        objectives: [
          { id: 'get-vehicle', text: '找一辆车', completed: false, checkFn: (player) => player.isInVehicle },
          { id: 'delivery', text: '开到指定地点', completed: false, checkFn: (player) => {
            const target = { x: -50, z: -50 };
            const dist = Math.sqrt(Math.pow(player.position.x - target.x, 2) + Math.pow(player.position.z - target.z, 2));
            return dist < 15;
          }, timeLimit: 180 }
        ],
        reward: { money: 500, message: '获得 $500！准时送达奖金！' },
        dialogue: { start: '紧急任务！请在3分钟内把这个包裹送到西南区域！', complete: '完美！你是最棒的快递员！', failed: '时间到了...任务失败。' }
      }
    ];
  }

  createUI() {
    const missionUI = `<div id="missionPanel" style="position: fixed; top: 20px; left: 20px; background: rgba(0,0,0,0.8); padding: 20px; border-radius: 10px; color: white; min-width: 300px; display: none; z-index: 1000; border: 2px solid #FF6B9D;"><h2 id="missionTitle" style="margin: 0 0 10px 0; color: #FF6B9D; font-size: 20px;">任务名称</h2><p id="missionDesc" style="margin: 0 0 15px 0; color: #aaa; font-size: 14px;">任务描述</p><div id="missionObjectives"></div><div id="missionTimer" style="margin-top: 15px; color: #f39c12; font-weight: bold; display: none;"></div></div>`;
    document.body.insertAdjacentHTML('beforeend', missionUI);
  }

  startMission(missionId) {
    const mission = this.missions.find(m => m.id === missionId);
    if (!mission) return;
    this.currentMission = { ...mission, startTime: Date.now(), objectives: mission.objectives.map(o => ({...o})) };
    if (mission.dialogue.start) this.game.dialogueSystem.show(mission.dialogue.start);
    this.updateUI();
    document.getElementById('missionPanel').style.display = 'block';
  }

  updateUI() {
    if (!this.currentMission) return;
    document.getElementById('missionTitle').textContent = this.currentMission.title;
    document.getElementById('missionDesc').textContent = this.currentMission.description;
    const objectivesHTML = this.currentMission.objectives.map(obj => {
      const icon = obj.completed ? '✓' : '○';
      const style = obj.completed ? 'color: #2ecc71; text-decoration: line-through;' : 'color: white;';
      return `<div style="${style} margin: 5px 0;"><span style="font-size: 20px; margin-right: 10px;">${icon}</span>${obj.text}</div>`;
    }).join('');
    document.getElementById('missionObjectives').innerHTML = objectivesHTML;
    const hasTimeLimit = this.currentMission.objectives.some(o => o.timeLimit);
    if (hasTimeLimit) document.getElementById('missionTimer').style.display = 'block';
  }

  update(deltaTime, player) {
    if (!this.currentMission) return;
    let allCompleted = true;
    this.currentMission.objectives.forEach(obj => {
      if (obj.completed) return;
      if (obj.timeLimit) {
        const elapsed = (Date.now() - this.currentMission.startTime) / 1000;
        const remaining = obj.timeLimit - elapsed;
        document.getElementById('missionTimer').textContent = `时间剩余: ${Math.ceil(remaining)}秒`;
        if (remaining <= 0) { this.failMission(); return; }
      }
      if (obj.checkFn && obj.checkFn(player)) {
        if (obj.duration) {
          if (!obj.timer) obj.timer = 0;
          obj.timer += deltaTime;
          if (obj.timer >= obj.duration) obj.completed = true;
        } else {
          obj.completed = true;
        }
      } else if (obj.duration) {
        obj.timer = 0;
      }
      if (!obj.completed) allCompleted = false;
    });
    this.updateUI();
    if (allCompleted) this.completeMission();
  }

  completeMission() {
    if (!this.currentMission) return;
    if (this.currentMission.dialogue.complete) this.game.dialogueSystem.show(this.currentMission.dialogue.complete);
    if (this.currentMission.reward.message) setTimeout(() => this.game.dialogueSystem.show(this.currentMission.reward.message), 2000);
    this.completedMissions.push(this.currentMission.id);
    document.getElementById('missionPanel').style.display = 'none';
    setTimeout(() => {
      const nextMission = this.missions.find(m => !this.completedMissions.includes(m.id));
      if (nextMission) this.startMission(nextMission.id);
    }, 5000);
    this.currentMission = null;
  }

  failMission() {
    if (!this.currentMission) return;
    if (this.currentMission.dialogue.failed) this.game.dialogueSystem.show(this.currentMission.dialogue.failed);
    document.getElementById('missionPanel').style.display = 'none';
    this.currentMission = null;
  }
}

// ============================================================================
// DIALOGUE SYSTEM
// ============================================================================
class DialogueSystem {
  constructor() {
    this.currentDialogue = null;
    this.isTyping = false;
    this.typewriterSpeed = 50;
    this.createUI();
  }

  createUI() {
    const dialogueUI = `<div id="dialogueBox" style="position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.9); padding: 25px 40px; border-radius: 15px; color: white; min-width: 600px; max-width: 800px; display: none; z-index: 1001; border: 3px solid #FF6B9D;"><div id="dialogueText" style="font-size: 18px; line-height: 1.6; min-height: 60px;"></div><div id="dialogueControls" style="margin-top: 15px; text-align: right;"><button id="dialogueSkip" style="background: #FF6B9D; border: none; padding: 10px 20px; border-radius: 5px; color: white; cursor: pointer; font-size: 14px;">继续 [Space]</button></div></div><div id="interactionPrompt" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); padding: 15px 30px; border-radius: 10px; color: white; font-size: 16px; display: none; z-index: 999; border: 2px solid #FFD700;">按 F 键交互</div>`;
    document.body.insertAdjacentHTML('beforeend', dialogueUI);
    document.getElementById('dialogueSkip').addEventListener('click', () => this.skip());
    document.addEventListener('keydown', (e) => { if (e.key === ' ' && this.currentDialogue) { e.preventDefault(); this.skip(); } });
  }

  show(text) {
    this.currentDialogue = text;
    document.getElementById('dialogueBox').style.display = 'block';
    document.getElementById('dialogueText').textContent = '';
    this.isTyping = true;
    this.typeText(text);
  }

  typeText(text) {
    const element = document.getElementById('dialogueText');
    let index = 0;
    const type = () => {
      if (!this.isTyping) { element.textContent = text; return; }
      if (index < text.length) { element.textContent += text[index]; index++; setTimeout(type, this.typewriterSpeed); }
      else { this.isTyping = false; }
    };
    type();
  }

  skip() {
    if (this.isTyping) { this.isTyping = false; }
    else { this.hide(); }
  }

  hide() {
    document.getElementById('dialogueBox').style.display = 'none';
    this.currentDialogue = null;
  }

  showInteractionPrompt(show = true) {
    document.getElementById('interactionPrompt').style.display = show ? 'block' : 'none';
  }
}

// ============================================================================
// GAME MANAGER
// ============================================================================
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.loadingScreen = document.getElementById('loadingScreen');
    this.loadingProgress = document.getElementById('loadingProgress');
    this.loadingText = document.getElementById('loadingText');

    this.clock = new THREE.Clock();
    this.isLoaded = false;

    this.init();
  }

  async init() {
    // Setup renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // Setup scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x87CEEB, 50, 300);

    // Setup camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(50, 10, 60);

    // Setup post-processing
    this.setupPostProcessing();

    // Setup lighting
    this.setupLighting();

    // Setup sky
    this.setupSky();

    // Load world
    await this.loadWorld();

    // Setup player
    this.player = new PlayerController(this.scene, this.camera);

    // Setup minimap
    this.minimap = new Minimap(document.getElementById('minimap'), this.player);

    // Setup mission and dialogue systems
    this.dialogueSystem = new DialogueSystem();
    this.missionManager = new MissionManager(this);

    // Start first mission after a short delay
    setTimeout(() => {
      this.missionManager.startMission('welcome');
    }, 3000);

    // Handle window resize
    window.addEventListener('resize', () => this.onWindowResize());

    // Hide loading screen
    this.hideLoadingScreen();

    // Start game loop
    this.animate();
  }

  setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.5,
      0.4,
      0.85
    );
    this.composer.addPass(bloomPass);
  }

  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6);
    this.scene.add(ambientLight);

    // Sun (directional light)
    this.sun = new THREE.DirectionalLight(0xFFFFAA, 1.5);
    this.sun.position.set(50, 100, 50);
    this.sun.castShadow = true;
    this.sun.shadow.camera.left = -100;
    this.sun.shadow.camera.right = 100;
    this.sun.shadow.camera.top = 100;
    this.sun.shadow.camera.bottom = -100;
    this.sun.shadow.camera.near = 0.1;
    this.sun.shadow.camera.far = 300;
    this.sun.shadow.mapSize.width = 2048;
    this.sun.shadow.mapSize.height = 2048;
    this.scene.add(this.sun);
  }

  setupSky() {
    // Sky gradient
    const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
    const skyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(0x0077BE) },
        bottomColor: { value: new THREE.Color(0x89CFF0) },
        offset: { value: 50 },
        exponent: { value: 0.6 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide
    });

    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    this.scene.add(sky);
  }

  async loadWorld() {
    this.updateLoading(10, 'Generating Vice City...');

    // Create city generator
    this.cityGenerator = new CityGenerator(this.scene);

    this.updateLoading(30, 'Building Ocean Drive...');
    this.cityGenerator.generate();

    this.updateLoading(70, 'Adding vehicles...');
    this.cityGenerator.spawnVehicles();

    this.updateLoading(85, 'Adding NPCs...');
    // Create NPCs
    this.npcManager = new NPCManager(this.scene);
    this.npcManager.createNPCs();

    this.updateLoading(90, 'Initializing audio...');
    // Create audio system
    this.audioManager = new AudioManager();
    this.audioManager.init();
    this.audioManager.playOceanAmbience();

    this.updateLoading(95, 'Finalizing...');
    await this.delay(500);

    this.updateLoading(100, 'Complete!');
  }

  updateLoading(percent, text) {
    this.loadingProgress.style.width = `${percent}%`;
    this.loadingText.textContent = text;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  hideLoadingScreen() {
    setTimeout(() => {
      this.loadingScreen.classList.add('hidden');
      document.getElementById('hud').style.display = 'block';
      this.isLoaded = true;
    }, 500);
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    if (this.isLoaded) {
      const deltaTime = this.clock.getDelta();

      // Update player
      this.player.update(deltaTime);

      // Update NPCs
      if (this.npcManager) {
        this.npcManager.update(deltaTime);
      }

      // Update mission system
      if (this.missionManager) {
        this.missionManager.update(deltaTime, this.player);
      }

      // Update minimap
      this.minimap.update();

      // Update health display
      const healthPercent = (this.player.health / this.player.maxHealth) * 100;
      document.getElementById('healthFill').style.width = `${healthPercent}%`;
    }

    // Render
    this.composer.render();
  }
}

// ============================================================================
// START GAME
// ============================================================================
window.addEventListener('load', () => {
  new Game();
});
