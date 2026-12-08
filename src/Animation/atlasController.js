import { createAnimation } from './animation.js';

// ATLAS animations
const idle = await createAnimation('assets/Sprites/Bosses/Atlas/Idle', 9, 8);
// only images 1-7 (8-9 have a laser that doesn't fit)
const attack = await createAnimation('assets/Sprites/Bosses/Atlas/Attack', 7, 14);
attack.loop = false;
const dead = await createAnimation('assets/Sprites/Bosses/Atlas/Dead', 9, 8);
dead.loop = false;

// ATLAS Controller
// (no hurt animation, it flashes red)
export const atlasController = {
  states: { idle, attack, dead },
  parameters: { shooting: 0, hurt: 0, isDead: 0 },
  transitions: [
    { from: 'idle', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'attack', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'idle', to: 'attack', parameter: 'shooting', condition: 'equals', value: 1 },
    { from: 'attack', to: 'idle', parameter: 'shooting', condition: 'equals', value: 0 },
  ],
};
