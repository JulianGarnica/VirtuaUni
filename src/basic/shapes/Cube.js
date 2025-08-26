import * as THREE from 'three';

const geometry = new THREE.BoxGeometry( 1, 1, 1 );
//const material = new THREE.MeshBasicMaterial( { color: 0x00ff00 } );
const material = new THREE.MeshStandardMaterial( { color: 0x00ff00 , transparent: true, opacity: 0} );
const cube = new THREE.Mesh( geometry, material );
cube.name = 'cube';
cube.translateY(1);

export default cube;