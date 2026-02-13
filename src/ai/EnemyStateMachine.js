import * as THREE from 'three';

const WANDER_SPEED = 1.5;
const CHASE_SPEED = 3.1;
const DETECT_DISTANCE = 13;
const LOSE_TARGET_DISTANCE = 20;
const DETECT_PAUSE_SECONDS = 0.8;

function randomPoint(radius, out) {
  const angle = Math.random() * Math.PI * 2;
  const r = Math.random() * radius;
  out.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
}

export class EnemyStateMachine {
  constructor(enemy, worldRadius, options = {}) {
    this.enemy = enemy;
    this.worldRadius = worldRadius;
    this.state = 'wander';
    this.wanderSpeed = options.wanderSpeed ?? WANDER_SPEED;
    this.chaseSpeed = options.chaseSpeed ?? CHASE_SPEED;
    this.detectDistance = options.detectDistance ?? DETECT_DISTANCE;
    this.loseTargetDistance = options.loseTargetDistance ?? LOSE_TARGET_DISTANCE;
    this.detectPauseSeconds = options.detectPauseSeconds ?? DETECT_PAUSE_SECONDS;
    this.attackRadius = options.attackDistance ?? 1.75;
    this.speedMultiplier = 1;

    this.wanderTarget = new THREE.Vector3();
    this.tempDirection = new THREE.Vector3();
    this.tempPlayerPos = new THREE.Vector3();
    this.detectTimer = 0;

    this.pickNewWanderTarget();
  }

  reset() {
    this.state = 'wander';
    this.detectTimer = 0;
    this.pickNewWanderTarget();
  }

  setSpeedMultiplier(multiplier) {
    this.speedMultiplier = Math.max(0.1, multiplier);
  }

  pickNewWanderTarget() {
    randomPoint(this.worldRadius * 0.8, this.wanderTarget);
  }

  update(delta, elapsed, playerCamera) {
    this.tempPlayerPos.copy(playerCamera.position);
    this.tempPlayerPos.y = 0;
    const enemyPos = this.enemy.group.position;
    const distanceToPlayer = enemyPos.distanceTo(this.tempPlayerPos);

    if (this.state === 'wander' && distanceToPlayer < this.detectDistance) {
      this.state = 'detect';
      this.detectTimer = this.detectPauseSeconds;
    } else if (this.state === 'chase' && distanceToPlayer > this.loseTargetDistance) {
      this.state = 'wander';
      this.pickNewWanderTarget();
    }

    if (this.state === 'wander') {
      this.enemy.moveTowards(this.wanderTarget, this.wanderSpeed * this.speedMultiplier, delta, this.tempDirection);

      if (enemyPos.distanceToSquared(this.wanderTarget) < 1.2) {
        this.pickNewWanderTarget();
      }

      this.enemy.animate(elapsed, 0.45);
      return;
    }

    if (this.state === 'detect') {
      this.detectTimer -= delta;
      this.enemy.moveTowards(this.tempPlayerPos, 0.2, delta, this.tempDirection);
      this.enemy.animate(elapsed, 0.2);

      if (this.detectTimer <= 0) {
        this.state = 'chase';
      }
      return;
    }

    this.enemy.moveTowards(this.tempPlayerPos, this.chaseSpeed * this.speedMultiplier, delta, this.tempDirection);
    this.enemy.animate(elapsed, 1);
  }

  get attackDistance() {
    return this.attackRadius;
  }
}
