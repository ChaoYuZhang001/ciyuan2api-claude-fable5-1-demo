import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Vehicle {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;

    // Vehicle physics body
    const chassisShape = new CANNON.Box(new CANNON.Vec3(2, 0.5, 4));
    this.chassisBody = new CANNON.Body({ mass: 150 });
    this.chassisBody.addShape(chassisShape);
    this.physics.world.addBody(this.chassisBody);

    // Vehicle mesh
    const geometry = new THREE.BoxGeometry(4, 1, 8);
    const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.scene.add(this.mesh);

    // Track mesh with body
    this.physics.meshBodyMap.set(this.mesh, this.chassisBody);

    // Movement state
    this.accelerating = false;
    this.braking = false;
    this.steering = 0;
    this.maxSpeed = 50;
    this.acceleration = 20;
  }

  setPosition(x, y, z) {
    this.chassisBody.position.set(x, y, z);
    this.mesh.position.set(x, y, z);
  }

  update(deltaTime) {
    // Simple vehicle physics
    if (this.accelerating) {
      const forward = new CANNON.Vec3(-Math.sin(this.chassisBody.quaternion.toEuler().y), 0, -Math.cos(this.chassisBody.quaternion.toEuler().y));
      forward.scale(this.acceleration, forward);
      this.chassisBody.applyForce(forward, this.chassisBody.position);
    }

    if (this.braking) {
      this.chassisBody.velocity.scale(0.95, this.chassisBody.velocity);
    }

    if (this.steering !== 0) {
      this.chassisBody.angularVelocity.y = this.steering * 2;
    }
  }

  enter(player) {
    player.isInVehicle = true;
    player.currentVehicle = this;
  }

  exit(player) {
    player.isInVehicle = false;
    player.currentVehicle = null;
    // Teleport player next to vehicle
    player.setPosition(
      this.chassisBody.position.x + 3,
      this.chassisBody.position.y + 1,
      this.chassisBody.position.z
    );
  }
}
