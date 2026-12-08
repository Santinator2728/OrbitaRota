import { createAnimation } from './animation.js';

// jump animation: only images 4-6 (the others are on the ground)
export const jump = await createAnimation('assets/Sprites/Player/Jump', 3, 10, 4);
jump.loop = false; // plays once
