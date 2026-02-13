import * as THREE from 'three';

const WORLD_RADIUS = 45;

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04060b);
  scene.fog = new THREE.Fog(0x070a10, 7, 72);

  const flickerLights = [];

  const hemi = new THREE.HemisphereLight(0x2d3c50, 0x08090e, 0.2);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight(0x2f3d55, 0.22);
  scene.add(ambient);

  const moonLight = new THREE.DirectionalLight(0x8fa6c5, 0.55);
  moonLight.position.set(8, 24, 10);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 80;
  moonLight.shadow.camera.left = -40;
  moonLight.shadow.camera.right = 40;
  moonLight.shadow.camera.top = 40;
  moonLight.shadow.camera.bottom = -40;
  scene.add(moonLight);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xcdd9ee }),
  );
  moon.position.set(-28, 30, -42);
  scene.add(moon);

  const rimLight = new THREE.PointLight(0x4d6786, 0.25, 30);
  rimLight.position.set(-12, 3.5, -10);
  scene.add(rimLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({
      color: 0x121723,
      roughness: 0.98,
      metalness: 0.05,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x141921,
    roughness: 0.88,
    metalness: 0.02,
  });

  const wallGeo = new THREE.BoxGeometry(96, 5, 2);
  const northWall = new THREE.Mesh(wallGeo, wallMaterial);
  northWall.position.set(0, 2.5, -WORLD_RADIUS - 2);
  northWall.receiveShadow = true;
  scene.add(northWall);

  const southWall = northWall.clone();
  southWall.position.z = WORLD_RADIUS + 2;
  scene.add(southWall);

  const sideGeo = new THREE.BoxGeometry(2, 5, 96);
  const eastWall = new THREE.Mesh(sideGeo, wallMaterial);
  eastWall.position.set(WORLD_RADIUS + 2, 2.5, 0);
  eastWall.receiveShadow = true;
  scene.add(eastWall);

  const westWall = eastWall.clone();
  westWall.position.x = -WORLD_RADIUS - 2;
  scene.add(westWall);

  addProps(scene);
  addLanterns(scene, flickerLights);
  addMist(scene);
  const dustField = addDustField(scene);

  return { scene, worldRadius: WORLD_RADIUS, flickerLights, dustField };
}

function addProps(scene) {
  const propMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a2129,
    roughness: 0.94,
    metalness: 0.02,
  });

  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x23201c,
    roughness: 1,
    metalness: 0,
  });

  const boxGeo = new THREE.BoxGeometry(2.2, 2.2, 2.2);
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.35, 2.4, 8);

  for (let i = 0; i < 18; i += 1) {
    const box = new THREE.Mesh(boxGeo, propMaterial);
    box.position.set(rand(-34, 34), 1.1, rand(-34, 34));
    box.rotation.y = rand(0, Math.PI * 2);
    box.castShadow = i < 8;
    box.receiveShadow = true;
    scene.add(box);
  }

  for (let i = 0; i < 14; i += 1) {
    const trunk = new THREE.Mesh(trunkGeo, trunkMaterial);
    trunk.position.set(rand(-38, 38), 1.2, rand(-38, 38));
    trunk.rotation.z = rand(-0.15, 0.15);
    trunk.castShadow = i < 6;
    trunk.receiveShadow = true;
    scene.add(trunk);
  }
}

function addLanterns(scene, flickerLights) {
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x26231f,
    roughness: 0.92,
    metalness: 0.06,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xa67f43,
    emissive: 0x5e3f15,
    emissiveIntensity: 0.9,
    roughness: 0.5,
  });

  const postGeo = new THREE.CylinderGeometry(0.08, 0.11, 2.6, 7);
  const glowGeo = new THREE.SphereGeometry(0.19, 10, 8);

  const points = [
    [20, -20],
    [-20, -17],
    [16, 22],
    [-17, 19],
  ];

  for (const [x, z] of points) {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x, 1.3, z);
    post.castShadow = true;
    post.receiveShadow = true;
    scene.add(post);

    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(x, 2.45, z);
    glow.castShadow = true;
    scene.add(glow);

    const light = new THREE.PointLight(0xf7a74f, 0.55, 16, 2);
    light.position.set(x, 2.45, z);
    light.castShadow = false;
    scene.add(light);
    flickerLights.push(light);
  }
}

function addMist(scene) {
  const mistMaterial = new THREE.MeshBasicMaterial({
    color: 0x3e4e68,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mistGeo = new THREE.PlaneGeometry(18, 7);
  for (let i = 0; i < 9; i += 1) {
    const mist = new THREE.Mesh(mistGeo, mistMaterial);
    mist.position.set(rand(-32, 32), rand(1.7, 3.2), rand(-32, 32));
    mist.rotation.y = rand(0, Math.PI * 2);
    scene.add(mist);
  }
}

function addDustField(scene) {
  const count = 220;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = rand(-38, 38);
    positions[i3 + 1] = rand(0.8, 6.4);
    positions[i3 + 2] = rand(-38, 38);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xb8c6dd,
    size: 0.08,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.position.y = 0;
  scene.add(points);
  return points;
}
