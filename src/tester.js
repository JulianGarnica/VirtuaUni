import * as THREE from "three";
import Stats from "three/addons/libs/stats.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Octree } from "three/addons/math/Octree.js";
import { OctreeHelper } from "three/addons/helpers/OctreeHelper.js";
import { Capsule } from "three/addons/math/Capsule.js";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import * as UBICACIONES from "./ubicaciones.js";
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const btnTp1 = document.getElementById("btnTp1");
const btnTp2 = document.getElementById("btnTp2");
const btnTp3 = document.getElementById("btnTp3");
const btnTp4 = document.getElementById("btnTp4");

const chatWindow = document.getElementById("chatWindow");
const virtuaUniChat = document.getElementById("virtuaUniChat");
const closeChatBox = document.getElementById("closeChatBox");
const chatInput = document.getElementById("chatInput");


const manager = new THREE.LoadingManager();
manager.onStart = function ( url, itemsLoaded, itemsTotal ) {
	console.log( 'Started loading file: ' + url + '.\nLoaded ' + itemsLoaded + ' of ' + itemsTotal + ' files.' );
};

manager.onLoad = function ( ) {
  const firstViewLoading = document.getElementById("firstViewLoading");
  firstViewLoading.style.display = 'none';
	console.log( 'Loading complete!');
};

manager.onProgress = function ( url, itemsLoaded, itemsTotal ) {
	console.log( 'Loading file: ' + url + '.\nLoaded ' + itemsLoaded + ' of ' + itemsTotal + ' files.' );
};

manager.onError = function ( url ) {
	console.log( 'There was an error loading ' + url );
};

let skyboxGeo, skybox;

let puedeEscribir = false;

const clock = new THREE.Clock();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88ccee);
//scene.fog = new THREE.Fog( 0x88ccee, 0, 50 );

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.rotation.order = "YXZ";
var dataX

const fillLight1 = new THREE.HemisphereLight(0x8dc1de, 0x00668d, 1.5);
fillLight1.position.set(2, 1, 1);
scene.add(fillLight1);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
directionalLight.position.set(-5, 25, -1);
directionalLight.castShadow = true;
directionalLight.shadow.camera.near = 0.01;
directionalLight.shadow.camera.far = 500;
directionalLight.shadow.camera.right = 30;
directionalLight.shadow.camera.left = -30;
directionalLight.shadow.camera.top = 30;
directionalLight.shadow.camera.bottom = -30;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
directionalLight.shadow.radius = 4;
directionalLight.shadow.bias = -0.00006;
scene.add(directionalLight);

const container = document.getElementById("container");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

const stats = new Stats();
stats.domElement.style.position = "absolute";
stats.domElement.style.top = "0px";
//container.appendChild(stats.domElement);

const GRAVITY = 30;

const NUM_SPHERES = 100;
const SPHERE_RADIUS = 0.2;

const STEPS_PER_FRAME = 5;

const sphereGeometry = new THREE.IcosahedronGeometry(SPHERE_RADIUS, 5);
const sphereMaterial = new THREE.MeshLambertMaterial({ color: 0xdede8d });

const spheres = [];
let sphereIdx = 0;

for (let i = 0; i < NUM_SPHERES; i++) {
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
  sphere.castShadow = true;
  sphere.receiveShadow = true;

  scene.add(sphere);

  spheres.push({
    mesh: sphere,
    collider: new THREE.Sphere(new THREE.Vector3(0, -100, 0), SPHERE_RADIUS),
    velocity: new THREE.Vector3(),
  });
}

const worldOctree = new Octree();

const playerCollider = new Capsule(
  new THREE.Vector3(0, 0.20, 0),
  new THREE.Vector3(0, 1.4, 0),
  0.35
);

const playerVelocity = new THREE.Vector3();
const playerDirection = new THREE.Vector3();

let playerOnFloor = false;
let mouseTime = 0;

const keyStates = {};

const vector1 = new THREE.Vector3();
const vector2 = new THREE.Vector3();
const vector3 = new THREE.Vector3();

document.addEventListener("keydown", (event) => {
  keyStates[event.code] = true;
});

document.addEventListener("keyup", (event) => {
  keyStates[event.code] = false;
});

container.addEventListener("mousedown", () => {
  document.body.requestPointerLock();

  mouseTime = performance.now();
});

document.addEventListener("mouseup", () => {
  if (document.pointerLockElement !== null) throwBall();
});

document.body.addEventListener("mousemove", (event) => {
  if (document.pointerLockElement === document.body) {
    camera.rotation.y -= event.movementX / 500;
    camera.rotation.x -= event.movementY / 500;
  }
});

window.addEventListener("resize", onWindowResize);

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
}

function throwBall() {
  const sphere = spheres[sphereIdx];

  camera.getWorldDirection(playerDirection);

  sphere.collider.center
    .copy(playerCollider.end)
    .addScaledVector(playerDirection, playerCollider.radius * 1.5);

  // throw the ball with more force if we hold the button longer, and if we move forward

  const impulse =
    15 + 30 * (1 - Math.exp((mouseTime - performance.now()) * 0.001));

  sphere.velocity.copy(playerDirection).multiplyScalar(impulse);
  sphere.velocity.addScaledVector(playerVelocity, 2);

  sphereIdx = (sphereIdx + 1) % spheres.length;
}

function playerCollisions() {
  const result = worldOctree.capsuleIntersect(playerCollider);

  playerOnFloor = false;

  if (result) {
    playerOnFloor = result.normal.y > 0;

    if (!playerOnFloor) {
      playerVelocity.addScaledVector(
        result.normal,
        -result.normal.dot(playerVelocity)
      );
    }

    if (result.depth >= 1e-10) {
      playerCollider.translate(result.normal.multiplyScalar(result.depth));
    }
  }
}

function updatePlayer(deltaTime) {
  let damping = Math.exp(-4 * deltaTime) - 1;

  if (!playerOnFloor) {
    playerVelocity.y -= GRAVITY * deltaTime;

    // small air resistance
    damping *= 0.1;
  }

  playerVelocity.addScaledVector(playerVelocity, damping);

  const deltaPosition = playerVelocity.clone().multiplyScalar(deltaTime);
  playerCollider.translate(deltaPosition);

  playerCollisions();

  camera.position.copy(playerCollider.end);
}

function playerSphereCollision(sphere) {
  const center = vector1
    .addVectors(playerCollider.start, playerCollider.end)
    .multiplyScalar(0.5);

  const sphere_center = sphere.collider.center;

  const r = playerCollider.radius + sphere.collider.radius;
  const r2 = r * r;

  // approximation: player = 3 spheres

  for (const point of [playerCollider.start, playerCollider.end, center]) {
    const d2 = point.distanceToSquared(sphere_center);

    if (d2 < r2) {
      const normal = vector1.subVectors(point, sphere_center).normalize();
      const v1 = vector2
        .copy(normal)
        .multiplyScalar(normal.dot(playerVelocity));
      const v2 = vector3
        .copy(normal)
        .multiplyScalar(normal.dot(sphere.velocity));

      playerVelocity.add(v2).sub(v1);
      sphere.velocity.add(v1).sub(v2);

      const d = (r - Math.sqrt(d2)) / 2;
      sphere_center.addScaledVector(normal, -d);
    }
  }
}

function spheresCollisions() {
  for (let i = 0, length = spheres.length; i < length; i++) {
    const s1 = spheres[i];

    for (let j = i + 1; j < length; j++) {
      const s2 = spheres[j];

      const d2 = s1.collider.center.distanceToSquared(s2.collider.center);
      const r = s1.collider.radius + s2.collider.radius;
      const r2 = r * r;

      if (d2 < r2) {
        const normal = vector1
          .subVectors(s1.collider.center, s2.collider.center)
          .normalize();
        const v1 = vector2.copy(normal).multiplyScalar(normal.dot(s1.velocity));
        const v2 = vector3.copy(normal).multiplyScalar(normal.dot(s2.velocity));

        s1.velocity.add(v2).sub(v1);
        s2.velocity.add(v1).sub(v2);

        const d = (r - Math.sqrt(d2)) / 2;

        s1.collider.center.addScaledVector(normal, d);
        s2.collider.center.addScaledVector(normal, -d);
      }
    }
  }
}

function updateSpheres(deltaTime) {
  spheres.forEach((sphere) => {
    sphere.collider.center.addScaledVector(sphere.velocity, deltaTime);

    const result = worldOctree.sphereIntersect(sphere.collider);

    if (result) {
      sphere.velocity.addScaledVector(
        result.normal,
        -result.normal.dot(sphere.velocity) * 1.5
      );
      sphere.collider.center.add(result.normal.multiplyScalar(result.depth));
    } else {
      sphere.velocity.y -= GRAVITY * deltaTime;
    }

    const damping = Math.exp(-1.5 * deltaTime) - 1;
    sphere.velocity.addScaledVector(sphere.velocity, damping);

    playerSphereCollision(sphere);
  });

  spheresCollisions();

  for (const sphere of spheres) {
    sphere.mesh.position.copy(sphere.collider.center);
  }
}

function getForwardVector() {
  camera.getWorldDirection(playerDirection);
  playerDirection.y = 0;
  playerDirection.normalize();

  return playerDirection;
}

function getSideVector() {
  camera.getWorldDirection(playerDirection);
  playerDirection.y = 0;
  playerDirection.normalize();
  playerDirection.cross(camera.up);

  return playerDirection;
}

function controls(deltaTime) {
  // gives a bit of air control
  const speedDelta = deltaTime * (playerOnFloor ? 25 : 8);

  if (keyStates["KeyW"]) {
    playerVelocity.add(getForwardVector().multiplyScalar(speedDelta));
  }

  if (keyStates["KeyS"]) {
    playerVelocity.add(getForwardVector().multiplyScalar(-speedDelta));
  }

  if (keyStates["KeyA"]) {
    playerVelocity.add(getSideVector().multiplyScalar(-speedDelta));
  }

  if (keyStates["KeyD"]) {
    playerVelocity.add(getSideVector().multiplyScalar(speedDelta));
  }

  if (playerOnFloor) {
    if (keyStates["Space"]) {
      playerVelocity.y = 15;
    }
  }
}

const loader = new GLTFLoader(manager);
const loaderDraco = new DRACOLoader(manager);

loader.load("/public/models/Torre.glb", (gltf) => {
  scene.add(gltf.scene);

  const loaderFont = new FontLoader();
  loaderFont.load('/public/fonts/Montserrat Thin_Regular.json', function (font) {
      const geometry = new TextGeometry('Torre A', {
          font: font,
          size: 2,
          height: 1,
          curveSegments: 10,
          bevelEnabled: false,
          bevelOffset: 0,
          bevelSegments: 1,
          bevelSize: 0.3,
          bevelThickness: .1
      });
      const materials = [
          new THREE.MeshPhongMaterial({ color: 0x220E00 }), // front
          new THREE.MeshPhongMaterial({ color: 0x220E00 }) // side
      ];
      const textMesh1 = new THREE.Mesh(geometry, materials);
      textMesh1.castShadow = true
      textMesh1.position.y += 4
      textMesh1.position.z = 3
      textMesh1.position.x = 40
      textMesh1.rotation.y = -30
      scene.add(textMesh1)
  });

  loaderFont.load('/public/fonts/Montserrat Thin_Regular.json', function (font) {
      const geometry = new TextGeometry('Torre B', {
          font: font,
          size: 2,
          height: 1,
          curveSegments: 10,
          bevelEnabled: false,
          bevelOffset: 0,
          bevelSegments: 1,
          bevelSize: 0.3,
          bevelThickness: .1
      });
      const materials = [
          new THREE.MeshPhongMaterial({ color: 0x220E00 }), // front
          new THREE.MeshPhongMaterial({ color: 0x220E00 }) // side
      ];
      const textMesh1 = new THREE.Mesh(geometry, materials);
      textMesh1.castShadow = true
      textMesh1.position.y += 4
      textMesh1.position.z = -5
      textMesh1.position.x = -40
      textMesh1.rotation.y = -30
      scene.add(textMesh1)
  });
});

loader.load("/public/models/onlyColisions.glb", (gltf) => {
  scene.add(gltf.scene);
  
  worldOctree.fromGraphNode(gltf.scene);

  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      child.material.transparent = true;
      child.material.opacity = 0; // 0 = invisible, 1 = visible

      child.transparent = true;
      child.opacity = 0;
      child.castShadow = true;
      child.receiveShadow = true;

      if (child.material.map) {
        child.material.map.anisotropy = 4;
      }
    }
  });

  const helper = new OctreeHelper(worldOctree);
  helper.visible = false;
  scene.add(helper);
  /*
  const gui = new GUI({ width: 200 });
  gui.add({ debug: false }, "debug").onChange(function (value) {
    helper.visible = value;
  });
  console.log(camera.position)
  dataX = {x: camera.position.x, y: camera.position.y, z: camera.position.z};
  gui.add( dataX, 'x' ).disable().listen();

  */
});

function createPathStrings(filename) {
  const basePath = `https://raw.githubusercontent.com/codypearce/some-skyboxes/master/skyboxes/${filename}/`;
  const baseFilename = basePath + filename;
  const fileType = filename == "purplenebula" ? ".png" : ".jpg";
  const sides = ["ft", "bk", "up", "dn", "rt", "lf"];
  const pathStings = sides.map((side) => {
    return baseFilename + "_" + side + fileType;
  });

  return pathStings;
}

function createMaterialArray(filename) {
  const skyboxImagepaths = createPathStrings(filename);
  const materialArray = skyboxImagepaths.map((image) => {
    let texture = new THREE.TextureLoader(manager).load(image);

    return new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide });
  });
  return materialArray;
}

let skyboxImage = "afterrain";
const materialArray = createMaterialArray(skyboxImage);
skyboxGeo = new THREE.BoxGeometry(600, 600, 600);
skybox = new THREE.Mesh(skyboxGeo, materialArray);

scene.add(skybox);

function teleportPlayerIfOob() {
  if (camera.position.y <= -25) {
    playerCollider.start.set(0, 0.35, 0);
    playerCollider.end.set(0, 1.4, 0);
    playerCollider.radius = 0.35;
    camera.position.copy(playerCollider.end);
    camera.rotation.set(0, 0, 0);
  }
}

function isCursorInTextField() {
  const activeElement = document.activeElement; // Elemento activo actualmente
  // Verifica si el elemento activo es un input o un textarea
  return activeElement.tagName === "INPUT" || activeElement.tagName === "TEXTAREA";
}

btnTp1.addEventListener("click", function () {
  const ubicacion = UBICACIONES.centroProgresa
  playerCollider.start.set(ubicacion.position.x, ubicacion.position.y, ubicacion.position.z);
  playerCollider.end.set(ubicacion.position.x, ubicacion.position.y+1.4, ubicacion.position.z);
  playerCollider.radius = 0.35;
  camera.position.copy(playerCollider.end);
  camera.rotation.set(ubicacion.rotation.x, ubicacion.rotation.y, ubicacion.rotation.z);
});

btnTp2.addEventListener("click", function () {
  const ubicacion = UBICACIONES.centroOficinaIngSistemas
  playerCollider.start.set(ubicacion.position.x, ubicacion.position.y, ubicacion.position.z);
  playerCollider.end.set(ubicacion.position.x, ubicacion.position.y+1.4, ubicacion.position.z);
  playerCollider.radius = 0.35;
  camera.position.copy(playerCollider.end);
  camera.rotation.set(ubicacion.rotation.x, ubicacion.rotation.y, ubicacion.rotation.z);
});
btnTp3.addEventListener("click", function () {
  const ubicacion = UBICACIONES.laboratorioInformatica
  playerCollider.start.set(ubicacion.position.x, ubicacion.position.y, ubicacion.position.z);
  playerCollider.end.set(ubicacion.position.x, ubicacion.position.y+1.4, ubicacion.position.z);
  playerCollider.radius = 0.35;
  camera.position.copy(playerCollider.end);
  camera.rotation.set(ubicacion.rotation.x, ubicacion.rotation.y, ubicacion.rotation.z);
});
btnTp4.addEventListener("click", function () {
  const ubicacion = UBICACIONES.recepcion
  playerCollider.start.set(ubicacion.position.x, ubicacion.position.y, ubicacion.position.z);
  playerCollider.end.set(ubicacion.position.x, ubicacion.position.y+1.4, ubicacion.position.z);
  playerCollider.radius = 0.35;
  camera.position.copy(playerCollider.end);
  camera.rotation.set(ubicacion.rotation.x, ubicacion.rotation.y, ubicacion.rotation.z);
});


virtuaUniChat.addEventListener("click", function () { 
  chatWindow.style.display = "block";
});

closeChatBox.addEventListener("click", function () {
  chatWindow.style.display = "none";
});


// Escucha eventos para verificar
document.addEventListener("keydown", () => {
  if (isCursorInTextField()) {
      console.log("El cursor está en un campo de texto.");
      puedeEscribir = true;
  } else {
      console.log("El cursor no está en un campo de texto.");
      puedeEscribir = false;
  }
});

// Ejemplo adicional: al dar clic, verifica si el cursor está en un campo de texto
document.addEventListener("click", () => {
  if (isCursorInTextField()) {
      console.log("El cursor está en un campo de texto.");
      puedeEscribir = true;
  } else {
      console.log("El cursor no está en un campo de texto.");
      puedeEscribir = false;
  }
});


function animate() {
  const deltaTime = Math.min(0.05, clock.getDelta()) / STEPS_PER_FRAME;

  // we look for collisions in substeps to mitigate the risk of
  // an object traversing another too quickly for detection.

  for (let i = 0; i < STEPS_PER_FRAME; i++) {
    
    if(!puedeEscribir){
      controls(deltaTime);
    }

    updatePlayer(deltaTime);

    updateSpheres(deltaTime);

    teleportPlayerIfOob();
  }

  var dataPosition = {x: camera.position.x, y: camera.position.y, z: camera.position.z};
  //console.log("dataPosition: ")
  //console.log(dataPosition)
  var dataRotation = {x: camera.rotation.x, y: camera.rotation.y, z: camera.rotation.z};
  //console.log("dataRotation: ")
  //console.log(dataRotation)

  renderer.render(scene, camera);

  stats.update();
}
