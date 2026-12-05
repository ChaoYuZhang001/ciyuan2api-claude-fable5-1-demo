import * as CANNON from 'cannon-es';

export class PhysicsWorld {
  constructor(gravity = { x: 0, y: -9.82, z: 0 }) {
    this.world = new CANNON.World();
    this.world.gravity.set(gravity.x, gravity.y, gravity.z);
    
    // Broadphase makes collision detection more efficient
    this.world.broadphase = new CANNON.NaiveBroadphase();
    
    // Allow bodies to sleep when not moving
    this.world.allowSleep = true;
    
    // Map to sync Three.js meshes with Cannon.js bodies
    this.meshBodyMap = new Map();
    
    this._createGround();
  }

  _createGround() {
    const groundShape = new CANNON.Plane();
    const groundBody = new CANNON.Body({
      mass: 0, // Static body
      shape: groundShape,
      type: CANNON.Body.STATIC
    });
    
    // Rotate to be horizontal (plane normal points up in Y)
    groundBody.quaternion.setFromAxisAngle(
      new CANNON.Vec3(1, 0, 0),
      -Math.PI / 2
    );
    
    this.world.addBody(groundBody);
    this.groundBody = groundBody;
  }

  createBox(size = { x: 1, y: 1, z: 1 }, mass = 1, position = { x: 0, y: 0, z: 0 }) {
    const shape = new CANNON.Box(new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2));
    const body = new CANNON.Body({
      mass,
      shape,
      position: new CANNON.Vec3(position.x, position.y, position.z)
    });
    
    this.world.addBody(body);
    return body;
  }

  createSphere(radius = 1, mass = 1, position = { x: 0, y: 0, z: 0 }) {
    const shape = new CANNON.Sphere(radius);
    const body = new CANNON.Body({
      mass,
      shape,
      position: new CANNON.Vec3(position.x, position.y, position.z)
    });
    
    this.world.addBody(body);
    return body;
  }

  createCylinder(radiusTop = 1, radiusBottom = 1, height = 1, numSegments = 8, mass = 1, position = { x: 0, y: 0, z: 0 }) {
    const shape = new CANNON.Cylinder(radiusTop, radiusBottom, height, numSegments);
    const body = new CANNON.Body({
      mass,
      shape,
      position: new CANNON.Vec3(position.x, position.y, position.z)
    });
    
    this.world.addBody(body);
    return body;
  }

  addBody(body, mesh = null) {
    this.world.addBody(body);
    
    if (mesh) {
      this.meshBodyMap.set(mesh, body);
    }
    
    return body;
  }

  removeBody(body) {
    this.world.removeBody(body);
    
    // Remove from mesh map if present
    for (const [mesh, mappedBody] of this.meshBodyMap.entries()) {
      if (mappedBody === body) {
        this.meshBodyMap.delete(mesh);
        break;
      }
    }
  }

  raycast(from, to, options = {}) {
    const fromVec = new CANNON.Vec3(from.x, from.y, from.z);
    const toVec = new CANNON.Vec3(to.x, to.y, to.z);
    
    const result = new CANNON.RaycastResult();
    const hasHit = this.world.raycastClosest(fromVec, toVec, options, result);
    
    if (hasHit) {
      return {
        body: result.body,
        hitPoint: {
          x: result.hitPointWorld.x,
          y: result.hitPointWorld.y,
          z: result.hitPointWorld.z
        },
        hitNormal: {
          x: result.hitNormalWorld.x,
          y: result.hitNormalWorld.y,
          z: result.hitNormalWorld.z
        },
        distance: result.distance
      };
    }
    
    return null;
  }

  setGravity(x, y, z) {
    this.world.gravity.set(x, y, z);
  }

  update(deltaTime) {
    // Step the physics world
    this.world.step(deltaTime);
    
    // Sync Three.js meshes with Cannon.js bodies
    for (const [mesh, body] of this.meshBodyMap.entries()) {
      mesh.position.copy(body.position);
      mesh.quaternion.copy(body.quaternion);
    }
  }
}
