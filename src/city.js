import * as THREE from 'three';

export class ShanghaiCity {
  constructor() {
    this.buildings = new THREE.Group();
    this.districts = [
      {
        name: "外滩",
        nameEn: "The Bund",
        position: { x: -500, z: 0 },
        size: { width: 400, depth: 300 },
        buildingType: "colonial",
        colorScheme: [0x8B7355, 0xD2B48C, 0x808080, 0xFFD700]
      },
      {
        name: "陆家嘴",
        nameEn: "Lujiazui",
        position: { x: 500, z: 0 },
        size: { width: 450, depth: 450 },
        buildingType: "skyscraper",
        colorScheme: [0x2C3E50, 0x34495E, 0x00FFFF, 0xFFD700]
      },
      {
        name: "石库门",
        nameEn: "Shikumen",
        position: { x: -300, z: -400 },
        size: { width: 350, depth: 350 },
        buildingType: "traditional",
        colorScheme: [0xC8102E, 0x808080, 0x654321, 0x2F4F4F]
      },
      {
        name: "南京路",
        nameEn: "Nanjing Road",
        position: { x: 0, z: -200 },
        size: { width: 600, depth: 150 },
        buildingType: "commercial",
        colorScheme: [0xFF10F0, 0x00FFFF, 0xFFD700, 0xC8102E]
      },
      {
        name: "黄浦江",
        nameEn: "Huangpu River",
        position: { x: 0, z: 200 },
        size: { width: 1200, depth: 200 },
        buildingType: "water",
        colorScheme: [0x1E3A5F, 0x2E5266, 0x3A6EA5]
      }
    ];
  }

  generate() {
    this.districts.forEach(district => {
      switch (district.buildingType) {
        case 'colonial':
          this.generateColonialBuildings(district);
          break;
        case 'skyscraper':
          this.generateSkyscrapers(district);
          break;
        case 'traditional':
          this.generateShikumen(district);
          break;
        case 'commercial':
          this.generateCommercialStreet(district);
          break;
        case 'water':
          this.generateRiver(district);
          break;
      }
    });
    return this.buildings;
  }

  generateColonialBuildings(district) {
    const { position, size, colorScheme } = district;
    const buildingCount = 15;
    const spacing = size.width / Math.sqrt(buildingCount);

    for (let i = 0; i < buildingCount; i++) {
      const x = position.x + (Math.random() - 0.5) * size.width;
      const z = position.z + (Math.random() - 0.5) * size.depth;
      
      const width = 20 + Math.random() * 15;
      const depth = 15 + Math.random() * 10;
      const height = 40 + Math.random() * 30;

      // Main building body - grey brick
      const geometry = new THREE.BoxGeometry(width, height, depth);
      const material = new THREE.MeshStandardMaterial({ 
        color: colorScheme[Math.floor(Math.random() * 2)],
        roughness: 0.8,
        metalness: 0.2
      });
      const building = new THREE.Mesh(geometry, material);
      building.position.set(x, height / 2, z);
      building.castShadow = true;
      building.receiveShadow = true;

      // Ornate details - columns
      for (let j = 0; j < 4; j++) {
        const columnGeo = new THREE.CylinderGeometry(0.8, 0.8, height * 0.7, 8);
        const columnMat = new THREE.MeshStandardMaterial({ 
          color: 0xD2B48C,
          roughness: 0.6 
        });
        const column = new THREE.Mesh(columnGeo, columnMat);
        const offsetX = (j % 2) * width * 0.4 - width * 0.2;
        const offsetZ = Math.floor(j / 2) * depth * 0.4 - depth * 0.2;
        column.position.set(x + offsetX, height * 0.35, z + offsetZ);
        this.buildings.add(column);
      }

      // Gold dome cap
      const domeGeo = new THREE.CylinderGeometry(width * 0.4, width * 0.5, 8, 8);
      const domeMat = new THREE.MeshStandardMaterial({ 
        color: 0xFFD700,
        metalness: 0.8,
        roughness: 0.2
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.set(x, height + 4, z);
      this.buildings.add(dome);

      this.buildings.add(building);
    }
  }

  generateSkyscrapers(district) {
    const { position, size, colorScheme } = district;
    
    // Oriental Pearl Tower (landmark)
    const towerGroup = new THREE.Group();
    
    // Lower sphere
    const lowerSphereGeo = new THREE.SphereGeometry(25, 32, 32);
    const sphereMat = new THREE.MeshStandardMaterial({ 
      color: 0xC8102E,
      metalness: 0.6,
      roughness: 0.3,
      emissive: 0xC8102E,
      emissiveIntensity: 0.2
    });
    const lowerSphere = new THREE.Mesh(lowerSphereGeo, sphereMat);
    lowerSphere.position.y = 80;
    towerGroup.add(lowerSphere);

    // Middle sphere
    const middleSphereGeo = new THREE.SphereGeometry(30, 32, 32);
    const middleSphere = new THREE.Mesh(middleSphereGeo, sphereMat);
    middleSphere.position.y = 180;
    towerGroup.add(middleSphere);

    // Top sphere
    const topSphereGeo = new THREE.SphereGeometry(20, 32, 32);
    const topSphere = new THREE.Mesh(topSphereGeo, sphereMat);
    topSphere.position.y = 300;
    towerGroup.add(topSphere);

    // Central pillar
    const pillarGeo = new THREE.CylinderGeometry(8, 10, 320, 8);
    const pillarMat = new THREE.MeshStandardMaterial({ 
      color: 0x808080,
      metalness: 0.8,
      roughness: 0.2
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.y = 160;
    towerGroup.add(pillar);

    // Spire
    const spireGeo = new THREE.ConeGeometry(6, 50, 8);
    const spire = new THREE.Mesh(spireGeo, pillarMat);
    spire.position.y = 345;
    towerGroup.add(spire);

    towerGroup.position.set(position.x, 0, position.z);
    this.buildings.add(towerGroup);

    // Other skyscrapers
    const buildingCount = 12;
    for (let i = 0; i < buildingCount; i++) {
      const x = position.x + (Math.random() - 0.5) * size.width * 0.8;
      const z = position.z + (Math.random() - 0.5) * size.depth * 0.8;
      
      if (Math.abs(x - position.x) < 50 && Math.abs(z - position.z) < 50) continue;

      const width = 30 + Math.random() * 25;
      const depth = 30 + Math.random() * 25;
      const height = 100 + Math.random() * 150;

      const geometry = new THREE.BoxGeometry(width, height, depth);
      const material = new THREE.MeshStandardMaterial({ 
        color: colorScheme[Math.floor(Math.random() * 2)],
        roughness: 0.3,
        metalness: 0.7
      });
      const building = new THREE.Mesh(geometry, material);
      building.position.set(x, height / 2, z);
      building.castShadow = true;
      building.receiveShadow = true;

      // Cyan accent lights
      const lightGeo = new THREE.PlaneGeometry(width * 0.8, height * 0.9);
      const lightMat = new THREE.MeshBasicMaterial({ 
        color: 0x00FFFF,
        transparent: true,
        opacity: 0.3
      });
      const lightPanel = new THREE.Mesh(lightGeo, lightMat);
      lightPanel.position.set(x + width / 2 + 0.1, height / 2, z);
      lightPanel.rotation.y = -Math.PI / 2;
      this.buildings.add(lightPanel);

      this.buildings.add(building);
    }
  }

  generateShikumen(district) {
    const { position, size, colorScheme } = district;
    const rows = 8;
    const cols = 10;
    const houseWidth = 12;
    const houseDepth = 20;
    const houseHeight = 15;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = position.x + (col - cols / 2) * (houseWidth + 2);
        const z = position.z + (row - rows / 2) * (houseDepth + 3);

        // Red brick house
        const geometry = new THREE.BoxGeometry(houseWidth, houseHeight, houseDepth);
        const material = new THREE.MeshStandardMaterial({ 
          color: 0xC8102E,
          roughness: 0.9,
          metalness: 0.1
        });
        const house = new THREE.Mesh(geometry, material);
        house.position.set(x, houseHeight / 2, z);
        house.castShadow = true;
        house.receiveShadow = true;

        // Grey tile roof
        const roofGeo = new THREE.ConeGeometry(houseWidth * 0.7, 4, 4);
        const roofMat = new THREE.MeshStandardMaterial({ 
          color: 0x2F4F4F,
          roughness: 0.8
        });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.set(x, houseHeight + 2, z);
        roof.rotation.y = Math.PI / 4;
        this.buildings.add(roof);

        // Stone gate frame
        const gateGeo = new THREE.BoxGeometry(houseWidth * 0.4, houseHeight * 0.6, 0.5);
        const gateMat = new THREE.MeshStandardMaterial({ 
          color: 0x654321,
          roughness: 0.7
        });
        const gate = new THREE.Mesh(gateGeo, gateMat);
        gate.position.set(x, houseHeight * 0.3, z + houseDepth / 2 + 0.3);
        this.buildings.add(gate);

        this.buildings.add(house);
      }
    }
  }

  generateCommercialStreet(district) {
    const { position, size, colorScheme } = district;
    const shopCount = 25;
    const shopWidth = 15;
    const shopDepth = 12;
    const shopHeight = 20;

    for (let i = 0; i < shopCount; i++) {
      const x = position.x - size.width / 2 + (i % 15) * (shopWidth + 2);
      const z = position.z + Math.floor(i / 15) * (shopDepth + 8) - size.depth / 2;

      // Shop building
      const geometry = new THREE.BoxGeometry(shopWidth, shopHeight, shopDepth);
      const material = new THREE.MeshStandardMaterial({ 
        color: 0x34495E,
        roughness: 0.6,
        metalness: 0.4
      });
      const shop = new THREE.Mesh(geometry, material);
      shop.position.set(x, shopHeight / 2, z);
      shop.castShadow = true;
      shop.receiveShadow = true;

      // Neon sign (magenta/cyan)
      const signColors = [0xFF10F0, 0x00FFFF, 0xFFD700];
      const signGeo = new THREE.BoxGeometry(shopWidth * 0.8, 3, 0.5);
      const signMat = new THREE.MeshBasicMaterial({ 
        color: signColors[i % signColors.length],
        emissive: signColors[i % signColors.length],
        emissiveIntensity: 0.8
      });
      const sign = new THREE.Mesh(signGeo, signMat);
      sign.position.set(x, shopHeight * 0.7, z + shopDepth / 2 + 0.3);
      this.buildings.add(sign);

      // Point light for neon glow
      const light = new THREE.PointLight(signColors[i % signColors.length], 2, 30);
      light.position.set(x, shopHeight * 0.7, z + shopDepth / 2 + 2);
      this.buildings.add(light);

      this.buildings.add(shop);
    }
  }

  generateRiver(district) {
    const { position, size, colorScheme } = district;
    
    // Water surface with animated shader
    const waterGeo = new THREE.PlaneGeometry(size.width, size.depth, 100, 50);
    const waterMat = new THREE.MeshStandardMaterial({ 
      color: colorScheme[0],
      roughness: 0.1,
      metalness: 0.8,
      transparent: true,
      opacity: 0.9
    });
    
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(position.x, 0.5, position.z);
    water.receiveShadow = true;

    // Add wave animation via vertex displacement
    const vertices = waterGeo.attributes.position.array;
    water.userData.originalVertices = new Float32Array(vertices);
    water.userData.animate = (time) => {
      const positions = water.geometry.attributes.position.array;
      const original = water.userData.originalVertices;
      
      for (let i = 0; i < positions.length; i += 3) {
        const x = original[i];
        const z = original[i + 1];
        positions[i + 2] = Math.sin(x * 0.05 + time * 2) * 1.5 + 
                           Math.cos(z * 0.03 + time * 1.5) * 1.2;
      }
      water.geometry.attributes.position.needsUpdate = true;
    };

    this.buildings.add(water);

    // River boats
    for (let i = 0; i < 8; i++) {
      const boatGeo = new THREE.BoxGeometry(15, 4, 8);
      const boatMat = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513,
        roughness: 0.7
      });
      const boat = new THREE.Mesh(boatGeo, boatMat);
      
      const x = position.x + (Math.random() - 0.5) * size.width * 0.9;
      const z = position.z + (Math.random() - 0.5) * size.depth * 0.8;
      boat.position.set(x, 2, z);
      boat.rotation.y = Math.random() * Math.PI;
      boat.castShadow = true;
      
      this.buildings.add(boat);
    }
  }

  update(time) {
    // Animate water
    this.buildings.children.forEach(child => {
      if (child.userData.animate) {
        child.userData.animate(time);
      }
    });
  }
}
