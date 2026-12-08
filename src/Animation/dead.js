import { createAnimation } from './animation.js';

// dead animation
export const dead = await createAnimation('assets/Sprites/Player/Dead', 7, 8);
dead.loop = false; // does not repeat: stays on the last image
