import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createWorld } from './world.js';
import { createCharacters } from './characters.js';
import { DialogueController } from './dialogue.js';
import { StoryController, START_X, boyName } from './story.js';

// -----------------------------------------------------------------------------
// Renderer, Scene & Camera
// -----------------------------------------------------------------------------
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#181129');
scene.fog = new THREE.FogExp2('#1c1430', 0.022);

const camera = new THREE.PerspectiveCamera(
  44,
  window.innerWidth / window.innerHeight,
  0.1,
  160
);
camera.position.set(START_X + 0.6, 2.75, 9.2);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// OrbitControls (disabled for dragging while Follow Mode drives camera; full control in Free Orbit)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4.2;
controls.maxDistance = 26;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.2;
controls.target.set(START_X + 0.5, 1.5, -0.6);
controls.enabled = false;
controls.update();

// -----------------------------------------------------------------------------
// Lighting (warm romantic carnival twilight)
// -----------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight('#7a82be', '#522f2c', 0.9);
scene.add(hemiLight);

const moonDirLight = new THREE.DirectionalLight('#b7c5f0', 0.95);
moonDirLight.position.set(16, 22, 14);
moonDirLight.castShadow = true;
moonDirLight.shadow.mapSize.set(2048, 2048);
moonDirLight.shadow.camera.near = 2;
moonDirLight.shadow.camera.far = 65;
moonDirLight.shadow.camera.left = -24;
moonDirLight.shadow.camera.right = 24;
moonDirLight.shadow.camera.top = 18;
moonDirLight.shadow.camera.bottom = -12;
moonDirLight.shadow.bias = -0.0005;
scene.add(moonDirLight);

// Soft warm fill light from the front-low midway so faces stay warmly readable
const warmAmbientFill = new THREE.DirectionalLight('#ffc994', 0.48);
warmAmbientFill.position.set(-8, 6, 16);
scene.add(warmAmbientFill);

// Gentle key light that softly follows the couple
const coupleKeyLight = new THREE.PointLight('#ffd49e', 8.5, 9, 1.6);
coupleKeyLight.position.set(START_X, 2.8, 3.2);
scene.add(coupleKeyLight);

// -----------------------------------------------------------------------------
// World, Characters, Dialogue & Story
// -----------------------------------------------------------------------------
const world = createWorld(scene);
const characters = createCharacters(scene);
const dialogue = new DialogueController();

// UI elements
const btnPlay = document.getElementById('btn-play');
const btnPlayLabel = document.getElementById('btn-play-label');
const btnReplay = document.getElementById('btn-replay');
const btnReset = document.getElementById('btn-reset');
const btnCamera = document.getElementById('btn-camera');
const btnCameraLabel = document.getElementById('btn-camera-label');
const cameraHint = document.getElementById('camera-hint');
const chapterDots = document.querySelectorAll('.chapter-dot');

// Initialize speaker label from configurable boyName
const speakerLabelEl = document.getElementById('boy-speaker-label');
if (speakerLabelEl) speakerLabelEl.textContent = boyName;

let isFreeCamera = false;

function updateChapterIndicator(stopEvent) {
  chapterDots.forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.stop === stopEvent);
  });
}

function updateButtonsForState(state) {
  if (state === 'idle') {
    btnPlay.disabled = false;
    btnPlayLabel.textContent = 'Play Story';
    btnReplay.disabled = true;
    btnReset.disabled = true;
  } else if (state === 'playing') {
    btnPlay.disabled = true;
    btnPlayLabel.textContent = 'Playing…';
    btnReplay.disabled = true;
    btnReset.disabled = false;
  } else if (state === 'finished') {
    btnPlay.disabled = true;
    btnPlayLabel.textContent = 'Story Complete';
    btnReplay.disabled = false;
    btnReset.disabled = false;
  }
}

const story = new StoryController({
  characters,
  dialogue,
  onStateChange: (state) => {
    updateButtonsForState(state);
  },
  onStopChange: (stopEvent) => {
    updateChapterIndicator(stopEvent);
  },
});

// UI bindings
btnPlay.addEventListener('click', () => story.play());
btnReplay.addEventListener('click', () => story.replay());
btnReset.addEventListener('click', () => {
  story.reset();
  if (isFreeCamera) setCameraMode(false);
});

function setCameraMode(free) {
  isFreeCamera = free;
  controls.enabled = free;
  btnCamera.classList.toggle('is-free', free);
  btnCamera.setAttribute('aria-pressed', String(free));
  btnCameraLabel.textContent = free ? 'Camera: Free Orbit' : 'Camera: Follow';
  cameraHint.classList.toggle('is-visible', free);
}

btnCamera.addEventListener('click', () => {
  setCameraMode(!isFreeCamera);
});

updateButtonsForState('idle');
updateChapterIndicator('entrance');

// -----------------------------------------------------------------------------
// Smooth Resize Handler
// -----------------------------------------------------------------------------
function onResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
window.addEventListener('resize', onResize);

// -----------------------------------------------------------------------------
// Main Animation Loop
// -----------------------------------------------------------------------------
const clock = new THREE.Clock();
const midpoint = new THREE.Vector3();
const boyHeadPos = new THREE.Vector3();
const desiredCamPos = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Update carnival world & characters
  world.updateWorld(elapsed, delta);
  characters.updateAnimation(elapsed, story.isWalking, delta);

  // Follow-cam tracking with gentle damping (tailors framing slightly wider at the Ferris wheel)
  characters.getMidpoint(midpoint);
  coupleKeyLight.position.set(midpoint.x + 0.5, 2.75, 3.0);

  if (!isFreeCamera) {
    // Smoothly widen framing as the couple approaches the tall Ferris wheel (x -> 12)
    const wheelFactor = THREE.MathUtils.clamp((midpoint.x - 4) / 8, 0, 1);
    const camOffsetX = THREE.MathUtils.lerp(0.25, -0.35, wheelFactor);
    const camOffsetY = THREE.MathUtils.lerp(2.68, 3.45, wheelFactor);
    const camOffsetZ = THREE.MathUtils.lerp(8.9, 13.6, wheelFactor);
    const targetY = THREE.MathUtils.lerp(1.6, 2.65, wheelFactor);
    const targetZ = THREE.MathUtils.lerp(-0.9, -1.7, wheelFactor);

    desiredCamPos.set(midpoint.x + camOffsetX, camOffsetY, camOffsetZ);
    desiredTarget.set(midpoint.x + 0.15, targetY, targetZ);

    const lerpRate = 1 - Math.exp(-delta * 2.8);
    camera.position.lerp(desiredCamPos, lerpRate);
    controls.target.lerp(desiredTarget, lerpRate);
    camera.lookAt(controls.target);
  } else {
    controls.update();
  }

  renderer.render(scene, camera);

  // Project boy character's 3D head position to 2D overlay coordinates every frame
  characters.getBoyHeadWorldPosition(boyHeadPos);
  dialogue.update(boyHeadPos, camera, window.innerWidth, window.innerHeight);
}

animate();
