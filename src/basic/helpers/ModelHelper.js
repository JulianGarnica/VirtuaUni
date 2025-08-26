import * as THREE from 'three'
import { GLTFLoader } from '/node_modules/three/examples/jsm/loaders/GLTFLoader.js';

const scenePath = '/public/models/scene.gltf'

export const LoadGLTFByPath = (scene, characterController) => {
    return new Promise((resolve, reject) => {
      // Create a loader
      const loader = new GLTFLoader();
  
      // Load the GLTF file
      loader.load(scenePath, (gltf) => {
        const model = gltf.scene;
        scene.add(gltf.scene);

        // Create a bounding box for the model
        const modelBoundingBox = new THREE.Box3().setFromObject(model);

        // Create a bounding box for the character controller
        const characterBoundingBox = new THREE.Box3().setFromObject(characterController);

        // Check for collision and prevent the character from passing through the model
        function checkCollision() {
            // Update bounding boxes
            modelBoundingBox.setFromObject(model);
            characterBoundingBox.setFromObject(characterController);

            if (modelBoundingBox.intersectsBox(characterBoundingBox)) {
                console.log('Collision detected!');
                // Prevent character from moving further
                // You can adjust this logic to stop or bounce the character back
                // For example, move characterController back to its previous position
            }
        }

        resolve({ model, checkCollision });
      }, undefined, (error) => {
        reject(error);
      });
    });
};