import * as THREE from 'three';

export class Enemy {
  constructor(scene, spawnPosition = new THREE.Vector3(16, 0, -12), options = {}) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.copy(spawnPosition);
    this.animationPhase = options.animationPhase ?? Math.random() * Math.PI * 2;
    this.scale = options.scale ?? 1;

    const skinTone = options.skinTone ?? 0x6f6f67;
    const coatTone = options.coatTone ?? 0x2a2f3d;
    const eyeTone = options.eyeTone ?? 0x7eff8d;

    const fleshMat = new THREE.MeshStandardMaterial({
      color: skinTone,
      roughness: 0.82,
      metalness: 0.06,
      emissive: 0x13170f,
      emissiveIntensity: 0.22,
    });

    const coatMat = new THREE.MeshStandardMaterial({
      color: coatTone,
      roughness: 0.92,
      metalness: 0.02,
      emissive: 0x080b12,
      emissiveIntensity: 0.18,
    });

    const boneMat = new THREE.MeshStandardMaterial({
      color: 0x898578,
      roughness: 0.92,
      metalness: 0.02,
    });

    const eyeMat = new THREE.MeshStandardMaterial({
      color: eyeTone,
      emissive: eyeTone,
      emissiveIntensity: 1.3,
      roughness: 0.4,
      metalness: 0,
    });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.0, 6, 12), fleshMat);
    torso.position.y = 0.94;

    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.66, 1.35, 9, 1, true), coatMat);
    coat.position.set(0, 0.7, 0.04);
    coat.rotation.y = 0.2;

    const tornFlap = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.68), coatMat);
    tornFlap.position.set(0.2, 0.2, 0.34);
    tornFlap.rotation.set(0.35, 0.45, 0.15);

    const tornFlap2 = tornFlap.clone();
    tornFlap2.position.x = -0.25;
    tornFlap2.rotation.y = -0.45;

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 10), fleshMat);
    shoulder.position.set(0, 1.42, 0.02);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.23, 8), fleshMat);
    neck.position.set(0, 1.72, 0);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), fleshMat);
    head.position.set(0, 1.98, 0.08);

    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 6), boneMat);
    hornL.position.set(-0.16, 2.22, 0.03);
    hornL.rotation.z = -0.35;

    const hornR = hornL.clone();
    hornR.position.x = 0.16;
    hornR.rotation.z = 0.35;

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.28), fleshMat);
    jaw.position.set(0, 1.77, 0.22);
    this.jaw = jaw;

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    leftEye.position.set(-0.11, 2.02, 0.32);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.11;

    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.24), fleshMat);
    this.leftArm.position.set(-0.5, 1.03, 0.06);
    this.leftArm.rotation.z = 0.08;

    this.rightArm = this.leftArm.clone();
    this.rightArm.position.x = 0.5;
    this.rightArm.rotation.z = -0.08;

    const leftForearm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.2), fleshMat);
    leftForearm.position.set(-0.52, 0.46, 0.22);
    leftForearm.rotation.x = -0.38;
    this.leftForearm = leftForearm;

    const rightForearm = leftForearm.clone();
    rightForearm.position.x = 0.52;
    this.rightForearm = rightForearm;

    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.32), fleshMat);
    hips.position.set(0, 0.37, 0.01);

    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.26), fleshMat);
    this.leftLeg.position.set(-0.18, -0.08, 0.02);

    this.rightLeg = this.leftLeg.clone();
    this.rightLeg.position.x = 0.18;

    const leftShin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), fleshMat);
    leftShin.position.set(-0.18, -0.78, 0.05);
    this.leftShin = leftShin;

    const rightShin = leftShin.clone();
    rightShin.position.x = 0.18;
    this.rightShin = rightShin;

    const spineSpikeGeo = new THREE.ConeGeometry(0.08, 0.34, 6);
    for (let i = 0; i < 4; i += 1) {
      const spike = new THREE.Mesh(spineSpikeGeo, boneMat);
      spike.position.set(0, 1.45 - i * 0.22, -0.23);
      spike.rotation.x = -Math.PI / 2;
      this.group.add(spike);
    }

    this.group.add(
      torso,
      coat,
      tornFlap,
      tornFlap2,
      shoulder,
      neck,
      head,
      hornL,
      hornR,
      jaw,
      leftEye,
      rightEye,
      this.leftArm,
      this.rightArm,
      this.leftForearm,
      this.rightForearm,
      hips,
      this.leftLeg,
      this.rightLeg,
      this.leftShin,
      this.rightShin,
    );
    this.group.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });

    this.group.scale.setScalar(this.scale);

    scene.add(this.group);
  }

  moveTowards(targetPosition, speed, delta, tempDir) {
    tempDir.subVectors(targetPosition, this.group.position);
    tempDir.y = 0;
    const distance = tempDir.length();

    if (distance > 0.001) {
      tempDir.normalize();
      this.group.position.addScaledVector(tempDir, speed * delta);
      this.group.lookAt(this.group.position.x + tempDir.x, this.group.position.y, this.group.position.z + tempDir.z);
    }
  }

  animate(time, movementIntensity) {
    const phaseTime = time + this.animationPhase;
    const stride = Math.sin(phaseTime * 8.5) * 0.38 * movementIntensity;
    const bob = Math.sin(phaseTime * 11.5) * 0.06 * movementIntensity;
    const jawSnap = (Math.sin(phaseTime * 14) * 0.03 + 0.03) * movementIntensity;

    this.leftArm.rotation.x = stride;
    this.rightArm.rotation.x = -stride;
    this.leftForearm.rotation.x = stride * 0.6 - 0.35;
    this.rightForearm.rotation.x = -stride * 0.6 - 0.35;

    this.leftLeg.rotation.x = -stride * 0.7;
    this.rightLeg.rotation.x = stride * 0.7;
    this.leftShin.rotation.x = Math.max(0, stride) * 0.35;
    this.rightShin.rotation.x = Math.max(0, -stride) * 0.35;

    this.jaw.position.z = 0.22 + jawSnap;
    this.group.position.y = Math.max(0, bob);
  }

  reset(position) {
    this.group.position.copy(position);
    this.group.position.y = 0;
  }
}
