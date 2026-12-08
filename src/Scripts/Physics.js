import * as THREE from 'three';
import RAPIER from '@dimforge/rapier2d-compat';

// For each collider, stores the Three.js object it belongs to
const objectsByCollider = new Map();

function registerCollider(physics, object, collider) {
  object.userData.collider = collider;
  object.userData.physics = physics;
  objectsByCollider.set(collider.handle, object);
}

// Adds a Rigidbody (dynamic body) to the object
export function addRigidbody(physics, object, mass = 1) {
  const desc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(object.position.x, object.position.y)
    .setAdditionalMass(mass);

  const body = physics.createRigidBody(desc);
  object.userData.rigidBody = body; // we store the "component" in the object itself
  return body;
}

// Adds a kinematic Rigidbody to the object: it is not affected by gravity
// or by collisions; it is the object's script that moves it
export function addKinematicRigidbody(physics, object) {
  const desc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(object.position.x, object.position.y);

  const body = physics.createRigidBody(desc);
  object.userData.rigidBody = body;
  return body;
}

// Adds a Box Collider (collision box) to the object
// fitX / fitY: percentage of the image the box takes up (1 = 100%)
// offsetX / offsetY: how far the box moves from the centre of the image,
//                    as a percentage of width/height (e.g. -0.2 = 20% to the left)
export function addBoxCollider(physics, object, fitX = 1, fitY = 1, offsetX = 0, offsetY = 0) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const dx = size.x * offsetX;
  const dy = size.y * offsetY;

  const desc = RAPIER.ColliderDesc.cuboid(
    (size.x / 2) * fitX, // cuboid takes HALF the width
    (size.y / 2) * fitY, // and HALF the height
  ).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);

  const body = object.userData.rigidBody;
  let collider;
  if (body) {
    // has a Rigidbody: the collider follows the body (position relative to the body)
    desc.setTranslation(dx, dy);
    collider = physics.createCollider(desc, body);
  } else {
    // no Rigidbody: static (fixed) collider, at the object's centre
    desc.setTranslation(center.x + dx, center.y + dy);
    collider = physics.createCollider(desc);
  }
  registerCollider(physics, object, collider);
  return collider;
}

// Adds a fixed Circle Collider (collision circle) to the object
// isTrigger: true = sensor (detects the touch, but does not block movement)
export function addCircleCollider(physics, object, isTrigger = false) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  const desc = RAPIER.ColliderDesc.ball(size.x / 2) // radius = half the width
    .setTranslation(center.x, center.y)
    .setSensor(isTrigger)
    .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);

  const collider = physics.createCollider(desc);
  registerCollider(physics, object, collider);
  return collider;
}

// Reads the collision events and notifies the scripts of the objects involved
export function handleCollisions(physics, events) {
  events.drainCollisionEvents((handle1, handle2, started) => {
    if (!started) return; // we only care about the start of the touch

    const collider1 = physics.getCollider(handle1);
    const collider2 = physics.getCollider(handle2);
    const object1 = objectsByCollider.get(handle1);
    const object2 = objectsByCollider.get(handle2);
    if (!collider1 || !collider2 || !object1 || !object2) return;

    if (collider1.isSensor() || collider2.isSensor()) {
      object1.userData.script?.onTriggerEnter?.(object2);
      object2.userData.script?.onTriggerEnter?.(object1);
    } else {
      object1.userData.script?.onCollisionEnter?.(object2);
      object2.userData.script?.onCollisionEnter?.(object1);
    }
  });
}

// Destroys an object: removes the collider and the Rigidbody from physics and the object from the scene
export function destroyObject(object) {
  const collider = object.userData.collider;
  if (collider) {
    objectsByCollider.delete(collider.handle);
    object.userData.physics.removeCollider(collider, false);
    object.userData.collider = null;
  }
  const body = object.userData.rigidBody;
  if (body) {
    object.userData.physics.removeRigidBody(body);
    object.userData.rigidBody = null;
  }
  object.removeFromParent();
}

// Raycast: fires a ray from a position (origin), in a direction,
// up to a maximum distance. Returns the first object with a collider that the ray
// finds (or null, if it finds none)
export function raycast(physics, origin, direction, distance) {
  const ray = new RAPIER.Ray({ x: origin.x, y: origin.y }, { x: direction.x, y: direction.y });
  // ignores triggers
  const hit = physics.castRay(ray, distance, true, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS);
  if (!hit) return null;
  return objectsByCollider.get(hit.collider.handle) ?? null;
}

// Copies the position/rotation of the physics bodies to the graphic objects
// alpha: interpolation between the last 2 physics steps (smooth movement)
export function syncPhysics(scene, alpha = 1) {
  scene.traverse((object) => {
    const body = object.userData.rigidBody;
    if (body) {
      const pos = body.translation();
      const prev = object.userData.previousPosition ?? pos;
      object.position.x = prev.x + (pos.x - prev.x) * alpha;
      object.position.y = prev.y + (pos.y - prev.y) * alpha;
      object.rotation.z = body.rotation();
    }
  });
}

// saves the position before each physics step
export function savePreviousPositions(scene) {
  scene.traverse((object) => {
    const body = object.userData.rigidBody;
    if (body) {
      const pos = body.translation();
      object.userData.previousPosition = { x: pos.x, y: pos.y };
    }
  });
}
