import * as THREE from 'three';
import { createRenderer, resizeRenderer } from '../core/Renderer.js';
import { createScene } from '../core/SceneSetup.js';
import { FirstPersonController } from '../input/FirstPersonController.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { EnemyStateMachine } from '../ai/EnemyStateMachine.js';
import { HealthSystem } from '../systems/HealthSystem.js';
import { GameStateSystem } from '../systems/GameStateSystem.js';
import { Ambience } from '../audio/Ambience.js';
import { HUD } from '../ui/HUD.js';

const PLAYER_HEIGHT = 1.7;
const PLAYER_START = new THREE.Vector3(0, PLAYER_HEIGHT, 16);
const FEAR_START_DISTANCE = 13;

const LEVELS = [
  { duration: 30, activeEnemies: 6, speedMultiplier: 1.0 },
  { duration: 40, activeEnemies: 8, speedMultiplier: 1.15 },
  { duration: 50, activeEnemies: 10, speedMultiplier: 1.28 },
];

const ENEMY_SPAWNS = [
  new THREE.Vector3(-18, 0, -10),
  new THREE.Vector3(20, 0, -18),
  new THREE.Vector3(-24, 0, 8),
  new THREE.Vector3(12, 0, 20),
  new THREE.Vector3(-7, 0, -27),
  new THREE.Vector3(29, 0, 6),
  new THREE.Vector3(-30, 0, -20),
  new THREE.Vector3(2, 0, 30),
  new THREE.Vector3(-33, 0, 20),
  new THREE.Vector3(32, 0, -4),
];

const ENEMY_LOOKS = [
  { skinTone: 0x748575, coatTone: 0x232936, eyeTone: 0x7eff8d, animationPhase: 0.2 },
  { skinTone: 0x8a8274, coatTone: 0x312626, eyeTone: 0xff896a, animationPhase: 1.8 },
  { skinTone: 0x657b84, coatTone: 0x1d2830, eyeTone: 0x74d5ff, animationPhase: 3.1 },
  { skinTone: 0x80706f, coatTone: 0x302d22, eyeTone: 0xff5a6b, animationPhase: 4.2 },
  { skinTone: 0x6f816c, coatTone: 0x23231e, eyeTone: 0xa0ffa0, animationPhase: 0.9 },
  { skinTone: 0x7c746d, coatTone: 0x2f2633, eyeTone: 0xff6fd2, animationPhase: 2.5 },
  { skinTone: 0x687580, coatTone: 0x202935, eyeTone: 0x74d5ff, animationPhase: 4.8 },
  { skinTone: 0x8b7c73, coatTone: 0x2f2e24, eyeTone: 0xff744e, animationPhase: 3.7 },
  { skinTone: 0x6f6d7c, coatTone: 0x2f1f29, eyeTone: 0xff5a6b, animationPhase: 5.6 },
  { skinTone: 0x80706f, coatTone: 0x302d22, eyeTone: 0xff5a6b, animationPhase: 6.3, scale: 1.35 },
];

export class Game {
  constructor(rootElement) {
    this.rootElement = rootElement;

    this.renderer = createRenderer();
    this.rootElement.appendChild(this.renderer.domElement);

    const { scene, worldRadius, flickerLights, dustField } = createScene();
    this.scene = scene;
    this.worldRadius = worldRadius;
    this.flickerLights = flickerLights;
    this.dustField = dustField;

    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 150);
    this.camera.position.copy(PLAYER_START);

    this.controller = new FirstPersonController(this.camera, this.renderer.domElement, this.worldRadius);
    this.player = new Player(100);

    this.enemies = [];
    this.enemyBrains = [];
    this.enemyDistances = [];
    this.enemyAttackDistances = [];
    this.enemyDamageScales = [];
    this.maxAttackDistance = 1.8;
    this.activeEnemyCount = 0;
    this.enemyPlayerDelta = new THREE.Vector3();
    this.tempLocalEnemyPos = new THREE.Vector3();
    this.tempInverseQuat = new THREE.Quaternion();
    this.spawnEnemies();

    this.healthSystem = new HealthSystem(this.player);
    this.gameState = new GameStateSystem(LEVELS[0].duration);
    this.ambience = new Ambience();
    this.hud = new HUD();

    this.clock = new THREE.Clock();
    this.fear = 0;
    this.cameraShake = 0;
    this.baseCameraPosition = new THREE.Vector3();
    this.nextMoanAt = 0;
    this.currentLevelIndex = 0;
    this.awaitingNextLevel = false;

    this.setupInteractions();
    this.onResize = this.onResize.bind(this);
    window.addEventListener('resize', this.onResize);
  }

  spawnEnemies() {
    for (let i = 0; i < ENEMY_SPAWNS.length; i += 1) {
      const enemy = new Enemy(this.scene, ENEMY_SPAWNS[i].clone(), ENEMY_LOOKS[i % ENEMY_LOOKS.length]);
      const isElite = i === ENEMY_SPAWNS.length - 1;
      const brain = new EnemyStateMachine(enemy, this.worldRadius, {
        wanderSpeed: isElite ? 1.05 : 1.2 + i * 0.08,
        chaseSpeed: isElite ? 2.3 : 2.55 + i * 0.13,
        detectDistance: 11.5 + i * 0.4,
        loseTargetDistance: 18 + i * 0.8,
        detectPauseSeconds: isElite ? 0.35 : 0.5 + i * 0.05,
        attackDistance: isElite ? 2.35 : 1.45 + i * 0.09,
      });

      enemy.group.visible = false;
      this.enemies.push(enemy);
      this.enemyBrains.push(brain);
      this.enemyDistances.push(999);
      this.enemyAttackDistances.push(brain.attackDistance);
      this.enemyDamageScales.push(isElite ? 1.9 : 1);
      this.maxAttackDistance = Math.max(this.maxAttackDistance, brain.attackDistance);
    }
  }

  setupInteractions() {
    this.hud.onOverlayButton(() => {
      if (this.gameState.state === 'paused') {
        this.resumeGame();
      } else if (this.awaitingNextLevel) {
        this.awaitingNextLevel = false;
        this.startLevel(this.currentLevelIndex + 1);
      } else {
        this.beginRun();
      }
    });

    this.renderer.domElement.addEventListener('click', () => {
      if (this.gameState.state === 'running') {
        this.controller.requestPointerLock();
      }
    });

    window.addEventListener('keydown', (event) => {
      if (event.code !== 'Escape') {
        return;
      }

      if (this.gameState.state === 'running') {
        this.pauseGame();
      } else if (this.gameState.state === 'paused') {
        this.resumeGame();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      if (
        this.gameState.state === 'running' &&
        document.pointerLockElement !== this.renderer.domElement
      ) {
        this.pauseGame();
      }
    });
  }

  pauseGame() {
    this.gameState.pause();
    document.exitPointerLock();
    this.hud.showPause();
  }

  resumeGame() {
    this.gameState.resume();
    this.hud.hideOverlay();
    this.controller.requestPointerLock();
  }

  beginRun() {
    this.player.reset();
    this.healthSystem.reset();

    this.camera.position.copy(PLAYER_START);
    this.controller.yaw = Math.PI;
    this.controller.pitch = 0;
    this.controller.resetMotion();
    this.controller.updateCameraRotation();

    this.fear = 0;
    this.cameraShake = 0;
    this.setFearLevel(0);

    this.currentLevelIndex = 0;
    this.awaitingNextLevel = false;
    this.startLevel(this.currentLevelIndex);

    this.controller.requestPointerLock();
    this.ambience.start();
  }

  startLevel(levelIndex) {
    const level = LEVELS[levelIndex];
    this.currentLevelIndex = levelIndex;
    this.activeEnemyCount = Math.min(level.activeEnemies, this.enemies.length);
    this.gameState.setTotalTime(level.duration);
    this.gameState.start();

    for (let i = 0; i < this.enemies.length; i += 1) {
      const active = i < this.activeEnemyCount;
      this.enemies[i].group.visible = active;
      this.enemies[i].reset(ENEMY_SPAWNS[i]);
      this.enemyBrains[i].reset();
      this.enemyBrains[i].setSpeedMultiplier(level.speedMultiplier);
      this.enemyDistances[i] = 999;
    }

    this.hud.hideOverlay();
    this.hud.updateHealth(this.player.health, this.player.maxHealth);
    this.hud.updateTime(this.gameState.remainingTime);
    this.hud.updateLevel(this.currentLevelIndex + 1, LEVELS.length);

    this.nextMoanAt = this.clock.elapsedTime + 1.5;
  }

  start() {
    this.hud.updateLevel(1, LEVELS.length);
    this.hud.showStart();
    this.controller.updateCameraRotation();
    this.animate();
  }

  animate = () => {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    for (let i = 0; i < this.flickerLights.length; i += 1) {
      const light = this.flickerLights[i];
      light.intensity = 0.43 + Math.sin(elapsed * (4.5 + i) + i * 2.1) * 0.12;
    }

    if (this.dustField) {
      this.dustField.rotation.y += delta * 0.035;
      this.dustField.position.y = Math.sin(elapsed * 0.25) * 0.18;
    }

    if (this.gameState.state === 'running') {
      this.controller.update(delta);

      let nearestDistance = Number.POSITIVE_INFINITY;
      for (let i = 0; i < this.activeEnemyCount; i += 1) {
        this.enemyBrains[i].update(delta, elapsed, this.camera);

        this.enemyPlayerDelta.subVectors(this.enemies[i].group.position, this.camera.position);
        const enemyDistance = this.enemyPlayerDelta.length();
        this.enemyDistances[i] = enemyDistance;
        nearestDistance = Math.min(nearestDistance, enemyDistance);
      }

      const damage = this.healthSystem.update(
        delta,
        this.enemyDistances,
        this.enemyAttackDistances,
        this.enemyDamageScales,
        this.activeEnemyCount,
      );

      this.gameState.update(delta, this.player.isDead);

      const fearTarget = this.getFearFromDistance(nearestDistance);
      this.fear += (fearTarget - this.fear) * Math.min(1, delta * 6);
      this.setFearLevel(this.fear);
      this.ambience.updateThreat(this.fear, elapsed);
      this.maybePlayZombieMoan(elapsed);

      if (damage > 0) {
        this.cameraShake = Math.min(1, this.cameraShake + damage * 0.026 + this.fear * 0.09);
      } else {
        this.cameraShake = Math.max(0, this.cameraShake - delta * 1.65);
      }

      this.hud.updateHealth(this.player.health, this.player.maxHealth);
      this.hud.updateTime(this.gameState.remainingTime);

      if (this.gameState.state === 'dead') {
        document.exitPointerLock();
        this.setFearLevel(0);
        this.hud.showDeath();
      } else if (this.gameState.state === 'completed') {
        document.exitPointerLock();
        this.setFearLevel(0);

        if (this.currentLevelIndex < LEVELS.length - 1) {
          this.awaitingNextLevel = true;
          this.gameState.state = 'intermission';
          this.hud.showLevelComplete(this.currentLevelIndex + 1, this.currentLevelIndex + 2);
        } else {
          this.gameState.state = 'won';
          this.hud.showWin();
        }
      }
    } else {
      this.fear += (0 - this.fear) * Math.min(1, delta * 6);
      this.setFearLevel(this.fear);
      this.ambience.updateThreat(this.fear, elapsed);
      this.cameraShake = Math.max(0, this.cameraShake - delta * 2.2);
    }

    this.renderWithShake(elapsed);
  };

  maybePlayZombieMoan(elapsed) {
    if (elapsed < this.nextMoanAt || this.activeEnemyCount === 0) {
      return;
    }

    const enemyIndex = Math.floor(Math.random() * this.activeEnemyCount);
    const enemy = this.enemies[enemyIndex];
    const isElite = enemyIndex === this.enemies.length - 1;

    this.tempLocalEnemyPos.subVectors(enemy.group.position, this.camera.position);
    this.tempInverseQuat.copy(this.camera.quaternion).invert();
    this.tempLocalEnemyPos.applyQuaternion(this.tempInverseQuat);

    const pan = Math.max(-1, Math.min(1, this.tempLocalEnemyPos.x / 14));
    const intensity = 0.28 + this.fear * 0.72;
    this.ambience.playZombieMoan(intensity, pan, isElite ? 'elite' : 'normal');

    const baseInterval = (isElite ? 5.2 : 4.2) - this.fear * (isElite ? 1.8 : 2.3);
    this.nextMoanAt = elapsed + baseInterval + Math.random() * 1.4;
  }

  renderWithShake(elapsed) {
    this.baseCameraPosition.copy(this.camera.position);

    if (this.cameraShake > 0.001) {
      const amp = 0.006 + this.cameraShake * 0.055;
      const xNoise = Math.sin(elapsed * 44.0) + Math.sin(elapsed * 63.5 + 1.8);
      const yNoise = Math.sin(elapsed * 58.0 + 0.9) + Math.sin(elapsed * 91.0 + 0.2);
      const zNoise = Math.sin(elapsed * 49.0 + 0.4);

      this.camera.position.x += xNoise * amp * 0.34;
      this.camera.position.y += yNoise * amp * 0.24;
      this.camera.position.z += zNoise * amp * 0.2;
    }

    this.renderer.render(this.scene, this.camera);
    this.camera.position.copy(this.baseCameraPosition);
  }

  onResize() {
    resizeRenderer(this.renderer, this.camera);
  }

  getFearFromDistance(distance) {
    if (!Number.isFinite(distance) || distance >= FEAR_START_DISTANCE) {
      return 0;
    }

    const span = FEAR_START_DISTANCE - this.maxAttackDistance;
    const normalized = (FEAR_START_DISTANCE - distance) / Math.max(0.01, span);
    return Math.max(0, Math.min(1, normalized));
  }

  setFearLevel(value) {
    const fear = Math.max(0, Math.min(1, value));
    document.documentElement.style.setProperty('--fear', fear.toFixed(3));
    if (fear > 0.6) {
      document.body.classList.add('panic');
    } else {
      document.body.classList.remove('panic');
    }
  }
}
