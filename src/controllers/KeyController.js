import { KeyCode } from "../basic/helpers/KeyCode";
import keyListener from "../basic/KeyListener";

class KeyController{
  constructor(peerId){
    this.peerId = peerId;
    this.state = null
    this.keyListener = keyListener;
  }
  setKeyListener(keyListener){  
    this.keyListener = keyListener;
  }
  init(characterController){
    this.state = characterController.state;
    this.state['translation'] = { x:0, y:0 }
    this.state['rotation'] = { y:0 }
    this.state['angle'] = { y:0 }
    this.state['jump'] = false
  }
  tick(){
    this.state.translation.x = 0;
    this.state.translation.y = 0;
    this.state.rotation.y = 0;
    this.state.angle.y = 0;
    this.state.translation.z = 0;
    this.state.jump = false;
    if (this.keyListener.isPressed(KeyCode.w)) this.state.translation.y = 1;
    if (this.keyListener.isPressed(KeyCode.s)) this.state.translation.y = -1;
    if (this.keyListener.isPressed(KeyCode.a)) this.state.translation.x = 1;
    if (this.keyListener.isPressed(KeyCode.d)) this.state.translation.x = -1;
    if (this.keyListener.isPressed(KeyCode.LEFT_ARROW)) this.state.angle.y = 1;
    if (this.keyListener.isPressed(KeyCode.RIGHT_ARROW)) this.state.angle.y = -1;

    //if (this.keyListener.isPressed(KeyCode.SPACE)) this.state.jump = true;
    if (this.keyListener.isPressed(KeyCode.SPACE)) this.state.translation.z = +1;
    if (this.keyListener.isPressed(KeyCode.SHIFT)) this.state.translation.z = -1;

  }
}
const keyController = new KeyController()
export default keyController
export { KeyController }