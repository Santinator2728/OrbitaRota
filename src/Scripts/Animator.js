// "Animator" component: shows the animation of the controller's current state
// and changes state when the condition of a transition is met
export class Animator {
  currentState = '';
  parameters = {};
  #controller;
  #image = 0;
  #time = 0;

  constructor(object, controller) {
    this.object = object;
    this.object.userData.animator = this;
    this.#controller = controller;
    this.parameters = { ...controller.parameters };
    this.#changeState(Object.keys(controller.states)[0]);
  }

  // Changes the value of a parameter (e.g. setFloat('speed', 1))
  setFloat(name, value) {
    this.parameters[name] = value;
  }

  update(dt) {
    // 1) transitions: is there one that leaves the current state and whose condition is met?
    for (const transition of this.#controller.transitions ?? []) {
      if (transition.from === this.currentState && this.#check(transition)) {
        this.#changeState(transition.to);
        break;
      }
    }

    // 2) animation: moves on to the next image when the moment comes
    const animation = this.#controller.states[this.currentState];
    this.#time += dt;

    while (this.#time >= 1 / animation.imagesPerSecond) {
      this.#time -= 1 / animation.imagesPerSecond;
      this.#image++;

      if (this.#image >= animation.images.length) {
        // reached the end: starts again (loop) or stays on the last image
        this.#image = animation.loop ? 0 : animation.images.length - 1;
      }
    }

    this.object.material.map = animation.images[this.#image];
  }

  #check(transition) {
    const value = this.parameters[transition.parameter];
    if (transition.condition === 'greater') return value > transition.value;
    if (transition.condition === 'less') return value < transition.value;
    if (transition.condition === 'equals') return value === transition.value;
    return false; // without a condition, the transition never happens
  }

  #changeState(name) {
    this.currentState = name;
    this.#image = 0;
    this.#time = 0;
    this.object.material.map = this.#controller.states[name].images[0];
  }
}
