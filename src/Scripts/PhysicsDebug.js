import * as THREE from 'three';

// Draws the collision boxes (colliders) in green
export class PhysicsDebug {
  static #rays = [];

  // Draws a ray from a position (origin), with the given direction and length
  static drawRay(origin, direction) {
    PhysicsDebug.#rays.push(origin.x, origin.y, origin.x + direction.x, origin.y + direction.y);
  }

  constructor(scene, physics) {
    this.physics = physics;
    this.lines = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0x00ff00 }),
    );
    this.lines.position.z = 5; // always in front of everything
    this.lines.frustumCulled = false;
    scene.add(this.lines);
  }

  fixedUpdate() {
    PhysicsDebug.#rays = []; // the rays are drawn again in each fixed step
  }

  update() {
    if (!this.lines.visible) return;
    // [x0, y0, x1, y1, ...]: colliders + rays
    const vertices = [...this.physics.debugRender().vertices, ...PhysicsDebug.#rays];
    const positions = new Float32Array((vertices.length / 2) * 3);
    for (let i = 0, j = 0; i < vertices.length; i += 2, j += 3) {
      positions[j] = vertices[i];
      positions[j + 1] = vertices[i + 1];
    }
    this.lines.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  }
}
