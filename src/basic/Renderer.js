import * as THREE from "three";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth*.8, window.innerHeight);
document.body.appendChild(renderer.domElement);

export default renderer;
