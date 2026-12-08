import * as THREE from 'three';
import RAPIER from '@dimforge/rapier2d-compat';
import { createSprite } from '../Materials/sprite.js';
import { createBackground } from '../Prefabs/background.js';
import { createTilemap } from '../Prefabs/tilemap.js';
import { createCoin } from '../Prefabs/coin.js';
import { createBeacon } from '../Prefabs/beacon.js';
import { createEnemy } from '../Prefabs/enemy.js';
import { createCheckpoint } from '../Prefabs/checkpoint.js';
import { createBelt } from '../Prefabs/belt.js';
import { createGate } from '../Prefabs/gate.js';
import { createWeakPoint } from '../Prefabs/weakPoint.js';
import { createExitDoor } from '../Prefabs/exitDoor.js';
import { createArenaLock } from '../Prefabs/arenaLock.js';
import { addRigidbody, addBoxCollider, syncPhysics, savePreviousPositions, handleCollisions } from '../Scripts/Physics.js';
import { PhysicsDebug } from '../Scripts/PhysicsDebug.js';
import { Player } from '../Scripts/Player.js';
import { Animator } from '../Scripts/Animator.js';
import { playerController } from '../Animation/playerController.js';
import { MainCamera } from '../Scripts/MainCamera.js';
import { ScoreManager } from '../Scripts/ScoreManager.js';
import { Time } from '../Scripts/Time.js';
import { GameManager } from '../Scripts/GameManager.js';
import { SceneManager } from '../Scripts/SceneManager.js';
import { Sound } from '../Scripts/Sound.js';
import { Tutorial } from '../Scripts/Tutorial.js';
import './menu.css'; // pause menu style
import './hud.css';

// Code shared by the two levels. level1.js / level2.js only pass what changes:
// map, tileset, background, boss, exit door, music, tutorial and name
export async function startLevel({ name, map, tileset, background: backgroundPath, createBoss, exit, music, tutorial = [] }) {
  // saved for the Game Over "Try Again"
  localStorage.setItem('level', name);
  localStorage.setItem('levelScore', localStorage.getItem('score') ?? 0);

  // ---------- Renderer: draws the scene on a <canvas> ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  document.body.appendChild(renderer.domElement);

  // ---------- Main Camera (orthographic = 2D) ----------
  // 6 = the whole map fits from ceiling to floor
  const CAMERA_SIZE = 6;
  const camera = new THREE.OrthographicCamera();
  camera.position.z = 10;

  function resizeScreen() {
    const aspect = window.innerWidth / window.innerHeight;
    camera.left = -CAMERA_SIZE * aspect;
    camera.right = CAMERA_SIZE * aspect;
    camera.top = CAMERA_SIZE;
    camera.bottom = -CAMERA_SIZE;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  resizeScreen();
  window.addEventListener('resize', resizeScreen);

  // ---------- Scene ----------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e1a); // space blue

  // reuse images that are already loaded
  THREE.Cache.enabled = true;

  await RAPIER.init();
  // stronger gravity, jumps feel better
  const physics = new RAPIER.World({ x: 0, y: -30 });

  const world = new THREE.Group();
  world.name = 'World';
  scene.add(world);

  const background = await createBackground(backgroundPath, 0, 0, 4);
  background.name = 'Background';
  world.add(background);

  // level from the text map
  const level = await createTilemap(physics, map, tileset);
  world.add(level.tilemap);

  // each letter of the map creates its Prefab
  const drones = [];
  const powerNodes = [];
  let boss = null;
  let exitDoor = null;
  let arenaLock = null;
  for (const { letter, x, y } of level.spawns) {
    if (letter === 'C') world.add(await createCoin(physics, x, y));
    if (letter === 'K') world.add(await createBeacon(physics, x, y));
    if (letter === 'G') world.add(await createBelt(physics, x, y));
    if (letter === 'X') world.add(await createGate(physics, x, y));
    if (letter === 'A') world.add(await createBelt(physics, x, y, false));
    // node on the ceiling (top half) or on the floor
    if ('123456789'.includes(letter)) powerNodes[Number(letter) - 1] = await createWeakPoint(physics, x, y, y > 0);
    if (letter === 'B') boss = await createBoss(physics, scene, x, y);
    if (letter === 'Z') exitDoor = await createExitDoor(physics, x, y, exit.scene, exit.image, exit.tint);
    if (letter === 'L') arenaLock = createArenaLock(physics, x, y);
    if (letter === 'D') {
      const drone = await createEnemy(physics, x, y);
      // the drone patrols 2.5 units each side
      drone.userData.script.checkpoint1 = createCheckpoint('DronePoint1', x - 2.5, y);
      drone.userData.script.checkpoint2 = createCheckpoint('DronePoint2', x + 2.5, y);
      drones.push(drone);
      world.add(drone);
    }
  }

  // boss arena
  const bossScript = boss.userData.script;
  world.add(boss, exitDoor, arenaLock, ...powerNodes);
  for (const node of powerNodes) node.userData.boss = bossScript;
  bossScript.nodes = powerNodes;
  bossScript.activationX = arenaLock.position.x + 1.5;
  bossScript.arena = { minX: arenaLock.position.x, maxX: level.width - 1, minY: -3.5, maxY: 6.5 };
  bossScript.arenaLock = arenaLock;
  bossScript.arenaCenterX = (arenaLock.position.x + level.width - 1) / 2;
  bossScript.arenaRespawn = { x: arenaLock.position.x + 2, y: -2.5 };
  bossScript.physics = physics;
  bossScript.world = world;
  bossScript.exitDoor = exitDoor;
  bossScript.healthBar = document.querySelector('#bossBar');
  bossScript.healthFill = document.querySelector('#bossFill');

  // invisible floor and ceiling: falling into a hole costs a tank
  for (const [name, y] of [['LimitBottom', -8], ['LimitTop', level.height - 2]]) {
    const limit = new THREE.Mesh(new THREE.PlaneGeometry(level.width + 20, 1));
    limit.visible = false;
    limit.name = name;
    limit.userData.tag = 'limit';
    limit.position.set(level.width / 2, y, 0);
    limit.updateMatrixWorld();
    world.add(limit);
    addBoxCollider(physics, limit);
  }

  // Nova
  const player = await createSprite('assets/Sprites/Player/Idle (1).png');
  player.name = 'Player';
  player.userData.tag = 'player';
  player.position.set(level.playerStart.x, level.playerStart.y + 0.5, 2);
  scene.add(player);

  addRigidbody(physics, player);
  player.userData.rigidBody.lockRotations(true, true); // the player never rotates
  // collider only covers her body
  const playerCollider = addBoxCollider(physics, player, 0.3, 0.66);
  // no friction, if not she gets stuck on walls
  playerCollider.setFriction(0);
  playerCollider.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min);

  // ---------- Game loop ----------
  const playerScript = new Player(player);
  playerScript.camera = camera;
  const playerAnimator = new Animator(player, playerController);

  // camera limits = the map
  const mainCamera = new MainCamera(camera, scene);
  mainCamera.minX = -0.5;
  mainCamera.maxX = level.width - 0.5;
  mainCamera.minY = -5;
  mainCamera.maxY = level.height - 5;
  mainCamera.background = background;

  const gameManager = new GameManager();
  gameManager.pauseMenu = document.querySelector('#pauseMenu');

  // Pause menu buttons
  document.querySelector('#btnResume').addEventListener('click', () => {
    gameManager.isPaused = false;
    gameManager.resumeGame();
  });
  document.querySelector('#btnMenu').addEventListener('click', () => SceneManager.loadScene('index'));

  // green colliders (true to see them)
  const physicsDebug = new PhysicsDebug(scene, physics);
  physicsDebug.lines.visible = false;

  const scripts = [
    physicsDebug,
    playerScript,
    playerAnimator,
    new ScoreManager(document.querySelector('#scoreValue')),
    mainCamera,
    gameManager,
  ];
  // each drone: Enemy + Animator
  for (const drone of drones) scripts.push(drone.userData.script, drone.userData.animator);
  scripts.push(bossScript, boss.userData.animator);
  bossScript.scripts = scripts;

  // tutorial messages (only level 1)
  const tutorialScript = new Tutorial(document.querySelector('#terminal'), scene);
  tutorialScript.messages = tutorial;
  scripts.push(tutorialScript);

  Sound.playMusic(music);
  bossScript.mainCamera = mainCamera;

  const FIXED_STEP = 1 / 50; // 50 times per second
  physics.timestep = FIXED_STEP;
  let accumulator = 0;
  let previousTime = performance.now();

  for (const script of scripts) script.start?.();

  const events = new RAPIER.EventQueue(true);

  renderer.setAnimationLoop((now) => {
    // seconds since the last frame (at most 0.1); while paused, time does not pass
    const dt = Math.min((now - previousTime) / 1000, 0.1) * Time.timeScale;
    previousTime = now;

    // once per frame
    for (const script of scripts) script.update?.(dt);

    // at fixed intervals
    accumulator += dt;
    while (accumulator >= FIXED_STEP) {
      for (const script of scripts) script.fixedUpdate?.(FIXED_STEP);
      savePreviousPositions(scene);
      physics.step(events);
      handleCollisions(physics, events);
      accumulator -= FIXED_STEP;
    }

    // smooth movement (interpolation)
    syncPhysics(scene, accumulator / FIXED_STEP);

    // after everything has been updated
    for (const script of scripts) script.lateUpdate?.(dt);

    renderer.render(scene, camera);
  });
}
