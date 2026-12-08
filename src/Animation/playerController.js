import { idle } from './idle.js';
import { run } from './run.js';
import { jump } from './jump.js';
import { dead } from './dead.js';

// Player Controller
export const playerController = {
  // the first state in the list is the initial state
  states: { idle, run, jump, dead },

  // grounded: 1 on the floor (from the raycast). The gravity flip also uses "jump"
  parameters: { speed: 0, grounded: 1, isDead: 0 },

  transitions: [
    { from: 'idle', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'run', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'jump', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'dead', to: 'idle', parameter: 'isDead', condition: 'equals', value: 0 },
    { from: 'idle', to: 'jump', parameter: 'grounded', condition: 'equals', value: 0 },
    { from: 'run', to: 'jump', parameter: 'grounded', condition: 'equals', value: 0 },
    { from: 'jump', to: 'idle', parameter: 'grounded', condition: 'equals', value: 1 },
    { from: 'idle', to: 'run', parameter: 'speed', condition: 'greater', value: 0.01 },
    { from: 'run', to: 'idle', parameter: 'speed', condition: 'less', value: 0.01 },
  ],
};
