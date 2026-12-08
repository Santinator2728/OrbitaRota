import { createAnimation } from './animation.js';

// Centinela animations
const idle = await createAnimation('assets/Sprites/Bosses/Centinela/Idle', 4, 6);
const shoot = await createAnimation('assets/Sprites/Bosses/Centinela/Shoot', 9, 12);
shoot.loop = false;
const hurt = await createAnimation('assets/Sprites/Bosses/Centinela/Hurt', 5, 10);
hurt.loop = false;
const dead = await createAnimation('assets/Sprites/Bosses/Centinela/Dead', 9, 8);
dead.loop = false;

// Centinela Controller
export const centinelaController = {
  states: { idle, shoot, hurt, dead },
  parameters: { shooting: 0, hurt: 0, isDead: 0 },
  transitions: [
    { from: 'idle', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'shoot', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'hurt', to: 'dead', parameter: 'isDead', condition: 'equals', value: 1 },
    { from: 'idle', to: 'hurt', parameter: 'hurt', condition: 'equals', value: 1 },
    { from: 'shoot', to: 'hurt', parameter: 'hurt', condition: 'equals', value: 1 },
    { from: 'hurt', to: 'idle', parameter: 'hurt', condition: 'equals', value: 0 },
    { from: 'idle', to: 'shoot', parameter: 'shooting', condition: 'equals', value: 1 },
    { from: 'shoot', to: 'idle', parameter: 'shooting', condition: 'equals', value: 0 },
  ],
};
