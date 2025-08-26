//import loopMachine
import loopMachine from '../basic/LoopMachine'

class CharacterController {
  constructor() {
    this.controller = {}
    this.character = null
    this.controlsCamera = null
    this.state = {}
  }

  addController(controller) {
    console.log("added controller", controller.constructor.name)
    this.controller[controller.constructor.name] = controller
  }

  removeController(){
    delete this.controller[controller.constructor.name]
  }

  addCharacter(character) {
    this.character = character
  }

  addControlsCamera(controlsCamera) {
    this.controlsCamera = controlsCamera
  }

  start(){
    Object.keys(this.controller).forEach(key => {
      this.controller[key].init(this)
    })
    loopMachine.addCallback(this.tick)
  }
  tick = () => {
    Object.keys(this.controller).forEach(key => {
      this.controller[key].tick()
    })
  }

  stop() {
    Object.keys(this.controller).forEach(key => {
      if(this.controller[key].hasOwnProperty('stop')) this.controller[key].stop()
    })
    loopMachine.removeCallback(this.tick)
    this.controller = {}
  }
}

const characterController = new CharacterController()
export default characterController
export { CharacterController }