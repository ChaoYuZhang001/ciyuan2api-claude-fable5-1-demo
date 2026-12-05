import * as THREE from 'three';

/**
 * Vice City Procedural Generator
 * Generates Miami-inspired Art Deco cityscape with districts
 */
export class CityGenerator {
  constructor(scene) {
    this.scene = scene;
    this.buildings = [];
    this.streetLights = [];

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

    // LOD distances
    this.lodDistances = {
      high: 100,
      medium: 200,
      low: 300
    };

    // Instanced mesh manager
    this.instancedMeshes = new Map();

    this.initMaterials();
  }

  initMaterials() {
    // Building materials with Art Deco style
    this.materials = {
      pastelPink: new THREE.MeshStandardMaterial({
        color: this.colors.pastelPink,
        roughness: 0.4,
        metalness: 0.1
      }),
      pastelTurquoise: new THREE.MeshStandardMaterial({
        color: this.colors.pastelTurquoise,
        roughness: 0.4,
        metalness: 0.1
      }),
      pastelYellow: new THREE.MeshStandardMaterial({
        color: this.colors.pastelYellow,
        roughness: 0.4,
        metalness: 0.1
      }),
      pastelCream: new THREE.MeshStandardMaterial({
        color: this.colors.pastelCream,
        roughness: 0.3,
        metalness: 0.1
      }),
      pastelCoral: new THREE.MeshStandardMaterial({
        color: this.colors.pastelCoral,
        roughness: 0.4,
        metalness: 0.1
      }),
      white: new THREE.MeshStandardMaterial({
        color: this.colors.white,
        roughness: 0.2,
        metalness: 0.3
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x88CCFF,
        metalness: 0.1,
        roughness: 0.1,
        transparent: true,
        opacity: 0.4,
        transmission: 0.9,
        thickness: 0.5
      }),
      road: new THREE.MeshStandardMaterial({
        color: 0x333333,
        roughness: 0.9
      }),
      sidewalk: new THREE.MeshStandardMaterial({
        color: 0xCCCCCC,
        roughness: 0.8
      }),
      ocean: new THREE.MeshStandardMaterial({
        color: 0x006994,
        roughness: 0.1,
        metalness: 0.8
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
      const signMaterial = new THREE.MeshStandardMaterial({
        color: Math.random() > 0.5 ? this.colors.neonPink : this.colors.neonBlue,
        emissive: Math.random() > 0.5 ? this.colors.neonPink : this.colors.neonBlue,
        emissiveIntensity: 2
      });
      const sign = new THREE.Mesh(signGeometry, signMaterial);
      sign.position.set(0, height + 4, depth / 2 + 0.2);
      group.add(sign);
    }

    group.position.set(x, 0, z);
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
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: this.colors.white,
      roughness: 0.3,
      metalness: 0.4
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
      const spireMaterial = new THREE.MeshStandardMaterial({
        color: 0xFF0000,
        emissive: 0xFF0000,
        emissiveIntensity: 0.5
      });
      const spire = new THREE.Mesh(spireGeometry, spireMaterial);
      spire.position.y = height + 7.5;
      group.add(spire);
    }

    group.position.set(x, 0, z);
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
    const awningMaterial = new THREE.MeshStandardMaterial({
      color: awningColors[Math.floor(Math.random() * awningColors.length)]
    });
    const awning = new THREE.Mesh(awningGeometry, awningMaterial);
    awning.position.set(0, height * 0.7, depth / 2 + 1);
    awning.rotation.x = -Math.PI / 12;
    group.add(awning);

    group.position.set(x, 0, z);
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
    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 4;
    pole.castShadow = true;
    group.add(pole);

    // Light fixture
    const fixtureGeometry = new THREE.SphereGeometry(0.5, 16, 16);
    const fixtureMaterial = new THREE.MeshStandardMaterial({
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
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B6F47 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 6;
    trunk.castShadow = true;
    group.add(trunk);

    // Palm fronds
    const frondMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });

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

  // LOD system for performance
  updateLOD(cameraPosition) {
    this.buildings.forEach(building => {
      const distance = building.position.distanceTo(cameraPosition);

      building.traverse(child => {
        if (child.isMesh) {
          if (distance < this.lodDistances.high) {
            child.visible = true;
            child.castShadow = true;
          } else if (distance < this.lodDistances.medium) {
            child.visible = true;
            child.castShadow = false;
          } else if (distance < this.lodDistances.low) {
            // Show only main building body
            child.visible = child.geometry.type === 'BoxGeometry';
            child.castShadow = false;
          } else {
            child.visible = false;
          }
        }
      });
    });
  }

  dispose() {
    // Clean up resources
    this.buildings.forEach(building => {
      building.traverse(child => {
        if (child.isMesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
      this.scene.remove(building);
    });

    this.streetLights.forEach(light => {
      this.scene.remove(light);
    });

    this.buildings = [];
    this.streetLights = [];
  }
}
