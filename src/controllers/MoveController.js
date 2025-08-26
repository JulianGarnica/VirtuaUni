class MoveController {
  constructor(peerId){  
    this.peerId = peerId;
    this.state = null
    this.character = null;
    this.controlsCamera = null;
    this.speed = .09;
    this.rotationSpeed = .02
  }
  init(characterController){
    this.state = characterController.state;
    this.character = characterController.character;
    this.controlsCamera = characterController.controlsCamera;
  }
  tick(){
    const position = this.character.position;
    const rotation = this.character.rotation;


    if (this.state.translation.y == 1){
      position.x  += Math.sin(rotation.y) * this.speed;
      position.z  += Math.cos(rotation.y) * this.speed;

    }
    if (this.state.translation.y == -1){
      position.x  -= Math.sin(rotation.y) * this.speed;
      position.z  -= Math.cos(rotation.y) * this.speed;
    }
    if (this.state.translation.x == 1){
      position.x  += Math.sin(rotation.y + Math.PI/2) * this.rotationSpeed;
      position.z  += Math.cos(rotation.y + Math.PI/2) * this.rotationSpeed;
      rotation.y  += 1 * this.rotationSpeed;
    }
    if (this.state.translation.x == -1){
      position.x  -= Math.sin(rotation.y*2 + Math.PI/2) * this.rotationSpeed;
      position.z  -= Math.cos(rotation.y*2 + Math.PI/2) * this.rotationSpeed;
      rotation.y  -= 1 * this.rotationSpeed;
    }

    if (this.state.angle.y == 1){
      rotation.y  += 1 * this.rotationSpeed;
    }
    if (this.state.angle.y == -1){
      rotation.y  -= 1 * this.rotationSpeed;
    }

    if (this.state.translation.z == 1){
      position.y  += .1;
    }
    if (this.state.translation.z == -1){
      position.y  -= .1;
    }

    if (this.state.jump){
      position.y += -Math.pow(position.x, 2)-(2*position.x)+1;
      position.x += .01
    }
  }
}

const moveController = new MoveController()
export default moveController
export { MoveController }