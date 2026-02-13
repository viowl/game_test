import * as THREE from 'three';

const MOVE_SPEED = 7.2;
const MOUSE_SENSITIVITY = 0.0021;
const MAX_PITCH = Math.PI / 2 - 0.05;
const GROUND_HEIGHT = 1.7;
const GRAVITY = 22;
const JUMP_VELOCITY = 7.8;

export class FirstPersonController {
  constructor(camera, domElement, worldRadius) {
    this.camera = camera;
    this.domElement = domElement;
    this.worldRadius = worldRadius;

    this.yaw = 0;
    this.pitch = 0;
    this.pointerLocked = false;

    this.keys = {
      KeyW: false,
      KeyA: false,
      KeyS: false,
      KeyD: false,
    };

    this.moveInput = new THREE.Vector3();
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.verticalVelocity = 0;
    this.jumpQueued = false;

    this.bindEvents();
  }

  bindEvents() {
    this.onMouseMove = (event) => {
      if (!this.pointerLocked) return;
      this.yaw -= event.movementX * MOUSE_SENSITIVITY;
      this.pitch -= event.movementY * MOUSE_SENSITIVITY;
      this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch));
      this.updateCameraRotation();
    };

    this.onPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === this.domElement;
    };

    this.onKeyDown = (event) => {
      if (Object.prototype.hasOwnProperty.call(this.keys, event.code)) {
        this.keys[event.code] = true;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        this.jumpQueued = true;
      }
    };

    this.onKeyUp = (event) => {
      if (Object.prototype.hasOwnProperty.call(this.keys, event.code)) {
        this.keys[event.code] = false;
      }
      if (event.code === 'Space') {
        event.preventDefault();
      }
    };

    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  requestPointerLock() {
    this.domElement.requestPointerLock();
  }

  resetMotion() {
    this.verticalVelocity = 0;
    this.jumpQueued = false;
    this.camera.position.y = GROUND_HEIGHT;
  }

  update(delta) {
    const onGround = this.camera.position.y <= GROUND_HEIGHT + 0.001;
    if (this.jumpQueued && onGround) {
      this.verticalVelocity = JUMP_VELOCITY;
      this.jumpQueued = false;
    }

    this.moveInput.set(0, 0, 0);
    if (this.keys.KeyW) this.moveInput.z += 1;
    if (this.keys.KeyS) this.moveInput.z -= 1;
    if (this.keys.KeyA) this.moveInput.x -= 1;
    if (this.keys.KeyD) this.moveInput.x += 1;

    if (this.moveInput.lengthSq() > 0) {
      this.moveInput.normalize();

      this.forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      this.right.set(this.forward.z, 0, -this.forward.x);

      this.camera.position.addScaledVector(this.forward, -this.moveInput.z * MOVE_SPEED * delta);
      this.camera.position.addScaledVector(this.right, this.moveInput.x * MOVE_SPEED * delta);

      this.camera.position.x = Math.max(-this.worldRadius, Math.min(this.worldRadius, this.camera.position.x));
      this.camera.position.z = Math.max(-this.worldRadius, Math.min(this.worldRadius, this.camera.position.z));
    }

    this.verticalVelocity -= GRAVITY * delta;
    this.camera.position.y += this.verticalVelocity * delta;

    if (this.camera.position.y < GROUND_HEIGHT) {
      this.camera.position.y = GROUND_HEIGHT;
      this.verticalVelocity = 0;
    }
  }

  updateCameraRotation() {
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }
}
