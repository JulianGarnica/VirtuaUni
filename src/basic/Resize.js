import camera from "./Camera";

class Resize {
  constructor(renderer) {
    this.renderer = renderer;
  }

  start(render){
    this.render = render;
    window.addEventListener("resize", this.resize.bind(this));
  }

  stop(){
    window.removeEventListener("resize", this.resize.bind(this));   
  }

  resize(){
    camera.aspect = window.innerWidth*.8 / window.innerHeight;
    camera.updateProjectionMatrix();
    this.render.setSize(window.innerWidth*.8, window.innerHeight);
  }

}

const resize = new Resize();

export default resize;