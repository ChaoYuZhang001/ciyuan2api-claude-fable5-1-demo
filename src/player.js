import * as CANNON from 'cannon-es';
import * as THREE from 'three';

export class Player {
  constructor(scene, world, camera, startPosition = { x: 0, y: 2, z: 0 }) {
    this.scene = scene;
    this.world = world;
    this.camera = camera;
    
    // Physics body
    const radius = 0.5;
    const height = 1.8;
    const shape = new CANNON.Cylinder(radius, radius, height, 8);
    this.body = new CANNON.Body({
      mass: 80,
      position: new CANNON.Vec3(startPosition.x, startPosition.y, startPosition.z),
      shape: shape,
      linearDamping: 0.9,
      angularDamping: 0.99,
      fixedRotation: true
    });
    
    // Keep player upright
    this.body.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), Math.PI / 2);
    this.world.addBody(this.body);
    
    // Visual mesh (optional, for debugging)
    const geometry = new THREE.CylinderGeometry(radius, radius, height, 8);
    const material = new THREE.MeshBasicMaterial({ 
      color: 0x00ff00, 
      wireframe: true,
      visible: false // Hidden by default, player is first-person
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.mesh);
    
    // Movement state
    this.moveState = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      jump: false
    };
    
    // Movement parameters
    this.walkSpeed = 150;
    this.sprintSpeed = 250;
    this.jumpForce = 400;
    this.isGrounded = false;
    
    // Camera settings
    this.cameraOffset = new THREE.Vector3(0, 1.6, 0); // Eye level
    this.cameraDistance = 5;
    this.cameraHeight = 2;
    this.currentCameraOffset = new THREE.Vector3();
    
    // Interaction
    this.interactionDistance = 3;
    this.nearbyInteractables = [];
    
    // Ground detection
    this.groundRaycast();
    
    // Bind input
    this.setupInput();
  }
  
  setupInput() {
    window.addEventListener('keydown', (e) => {
      switch(e.code) {
        case 'KeyW': this.moveState.forward = true; break;
        case 'KeyS': this.moveState.backward = true; break;
        case 'KeyA': this.moveState.left = true; break;
        case 'KeyD': this.moveState.right = true; break;
        case 'ShiftLeft': this.moveState.sprint = true; break;
        case 'Space': 
          if (this.isGrounded) {
            this.moveState.jump = true;
          }
          break;
        case 'KeyE':
          this.interact();
          break;
      }
    });
    
    window.addEventListener('keyup', (e) => {
      switch(e.code) {
        case 'KeyW': this.moveState.forward = false; break;
        case 'KeyS': this.moveState.backward = false; break;
        case 'KeyA': this.moveState.left = false; break;
        case 'KeyD': this.moveState.right = false; break;
        case 'ShiftLeft': this.moveState.sprint = false; break;
        case 'Space': this.moveState.jump = false; break;
      }
    });
  }
  
  groundRaycast() {
    const rayStart = this.body.position.clone();
    const rayEnd = rayStart.vadd(new CANNON.Vec3(0, -1.1, 0));
    
    const result = new CANNON.RaycastResult();
    this.world.raycastClosest(rayStart, rayEnd, {}, result);
    
    this.isGrounded = result.hasHit;
  }
  
  update(deltaTime) {
    // Ground detection
    this.groundRaycast();
    
    // Calculate movement direction relative to camera
    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();
    
    const cameraRight = new THREE.Vector3();
    cameraRight.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0)).normalize();
    
    // Build movement vector
    const moveDirection = new THREE.Vector3();
    
    if (this.moveState.forward) moveDirection.add(cameraDirection);
    if (this.moveState.backward) moveDirection.sub(cameraDirection);
    if (this.moveState.right) moveDirection.add(cameraRight);
    if (this.moveState.left) moveDirection.sub(cameraRight);
    
    moveDirection.normalize();
    
    // Apply movement force
    if (moveDirection.length() > 0) {
      const speed = this.moveState.sprint ? this.sprintSpeed : this.walkSpeed;
      const force = new CANNON.Vec3(
        moveDirection.x * speed,
        0,
        moveDirection.z * speed
      );
      this.body.applyForce(force, this.body.position);
    }
    
    // Jump
    if (this.moveState.jump && this.isGrounded) {
      this.body.applyImpulse(new CANNON.Vec3(0, this.jumpForce, 0), this.body.position);
      this.moveState.jump = false;
    }
    
    // Keep player upright (prevent tilting)
    this.body.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), Math.PI / 2);
    this.body.angularVelocity.set(0, 0, 0);
    
    // Update visual mesh
    this.mesh.position.copy(this.body.position);
    this.mesh.quaternion.copy(this.body.quaternion);
    
    // Smooth camera follow (third-person)
    const targetCameraPosition = new THREE.Vector3(
      this.body.position.x - cameraDirection.x * this.cameraDistance,
      this.body.position.y + this.cameraHeight,
      this.body.position.z - cameraDirection.z * this.cameraDistance
    );
    
    // Lerp for smooth camera movement
    this.camera.position.lerp(targetCameraPosition, 0.1);
    
    // Camera looks at player position + offset
    const lookAtTarget = new THREE.Vector3(
      this.body.position.x,
      this.body.position.y + 1.6,
      this.body.position.z
    );
    this.camera.lookAt(lookAtTarget);
    
    // Check for nearby interactables
    this.checkNearbyInteractables();
  }
  
  checkNearbyInteractables() {
    // Placeholder for interaction system
    // In a full implementation, this would query the scene for objects
    // tagged as interactable within this.interactionDistance
    this.nearbyInteractables = [];
    
    // Example: iterate through scene objects with userData.interactable
    this.scene.traverse((object) => {
      if (object.userData && object.userData.interactable) {
        const distance = this.getPosition().distanceTo(object.position);
        if (distance <= this.interactionDistance) {
          this.nearbyInteractables.push(object);
        }
      }
    });
  }
  
  interact() {
    if (this.nearbyInteractables.length === 0) return;
    
    // Get closest interactable
    let closest = null;
    let closestDistance = Infinity;
    
    const playerPos = this.getPosition();
    
    for (const obj of this.nearbyInteractables) {
      const dist = playerPos.distanceTo(obj.position);
      if (dist < closestDistance) {
        closestDistance = dist;
        closest = obj;
      }
    }
    
    if (closest && closest.userData.onInteract) {
      closest.userData.onInteract(this);
    }
  }
  
  getPosition() {
    return new THREE.Vector3(
      this.body.position.x,
      this.body.position.y,
      this.body.position.z
    );
  }
  
  getVelocity() {
    return new THREE.Vector3(
      this.body.velocity.x,
      this.body.velocity.y,
      this.body.velocity.z
    );
  }
  
  setPosition(x, y, z) {
    this.body.position.set(x, y, z);
    this.body.velocity.set(0, 0, 0);
  }
  
  dispose() {
    this.world.removeBody(this.body);
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
