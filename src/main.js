import * as THREE from "three";
import scene from "./basic/Scene";
import camera from "./basic/Camera";
import renderer from "./basic/Renderer";
import cube from "./basic/shapes/Cube";
import light from "./basic/Light";
import resize from "./basic/Resize";
import plane from "./basic/shapes/Plane";
import keyListener from "./basic/KeyListener";
import { KeyCode } from "./basic/helpers/KeyCode";
import characterController from "./controllers/CharacterController";
import keyController from "./controllers/KeyController";
import moveController from "./controllers/MoveController";
import loopMachine from "./basic/LoopMachine";
import { MMDPhysics } from "three/addons/animation/MMDPhysics.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { LoadGLTFByPath } from "./basic/Helpers/ModelHelper";
import { GLTFLoader } from "/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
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
//controls.target.y = 0.5
var goal;
var temp = new THREE.Vector3();
goal = new THREE.Object3D();
cube.add(goal);

console.log(light);
scene.add(cube);
scene.add(light);
//scene.add(plane);

goal.position.set(0, 2, -4);
var gridHelper = new THREE.GridHelper(4, 10);
scene.add(gridHelper);

//scene.add(new THREE.AxesHelper());

const cameraSafetyDistance = 4;

camera.position.set(0, 2, 5);
//camera.lookAt(cube.position);

characterController.addCharacter(cube);
characterController.addControlsCamera(camera);
characterController.addController(keyController);
characterController.addController(moveController);
//renderer.render( scene, camera ); //take a picture of the scene

let modelBoundingBox; // Caja delimitadora para el modelo GLTF (escenario)
let cubeBoundingBox; // Caja delimitadora para el cube (characterController)

cubeBoundingBox = new THREE.Box3().setFromObject(cube);
var vec3 = new THREE.Vector3();
let model;
let collidableObjects = [];
let skyboxGeo, skybox;

// Cargar el modelo GLTF y configurar la caja delimitadora
const scenePath = "/public/models/Torre.glb";

const loader = new GLTFLoader(manager);
loader.load(
  scenePath,
  (gltf) => {
    model = gltf.scene;
    scene.add(model);

    // Crear la caja delimitadora para el modelo (escenario)
    model.traverse((child) => {
      if (child.isMesh) {
        const childBoundingBox = new THREE.Box3().setFromObject(child);
        collidableObjects.push({
          mesh: child,
          boundingBox: childBoundingBox,
        });
      }
    });
  },
  undefined,
  (error) => {
    console.error("Error loading the model:", error);
  }
);
// Load the GLTF model
// LoadGLTFByPath(scene, characterController)
//   .then(({ model, checkCollision }) => {

//   })
//   .catch((error) => {
//     console.error('Error loading JSON scene:', error);
//   });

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
  console.log(skyboxImagepaths);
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

function animate() {
  requestAnimationFrame(animate);

  // Cambia esto según tu lógica de movimiento

  // Actualizar la caja delimitadora del cube
	/*
  cubeBoundingBox.setFromObject(cube);

  // Verificar colisiones con cada objeto en el escenario
  collidableObjects.forEach((object) => {
    object.boundingBox.setFromObject(object.mesh); // Actualiza la caja delimitadora del objeto

    // Verificar si el cube colisiona con este objeto
    if (cubeBoundingBox.intersectsBox(object.boundingBox)) {
      //cube.position.z -= 0.05;
      //console.log('¡Colisión detectada con', object.mesh.name, '!');
      // Aquí puedes manejar la lógica para detener el movimiento o revertir la posición del personaje
    }
  });
	*/

  //cube.rotation.x += 0.01;
  //camera.target.z = cube.position.z -6;
  //camera.position.x = cube.position.x;
  //camera.position.z = cube.position.z + cameraSafetyDistance;

  //camera.rotation.z = cube.rotation.z;
  //camera.position.set(cube.position.x, cube.position.y + 2, cube.position.z - 6);
  //vec3.subVectors(camera.position, cube.position);
  //controls.object.position.copy(cube.position).add(vec3);
  //controls.target.copy(cube.position);
  //controls.update()
  //console.log(controls)
  temp.setFromMatrixPosition(goal.matrixWorld);
  camera.position.lerp(temp, 0.04);
  camera.lookAt(cube.position);
  //if(keyListener.isPressed(KeyCode.ENTER)) camera.rotation.y += 0.01;

  renderer.render(scene, camera);
}
animate();
//renderer.setAnimationLoop(animate);
loopMachine.start();
resize.start(renderer);
keyListener.start();
characterController.start();
