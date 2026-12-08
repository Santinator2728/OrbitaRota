import * as THREE from 'three';
import { createSprite } from '../Materials/sprite.js';

// Level background: the same image repeated "count" times
export async function createBackground(path, x, y, count = 3) {
  const backgrounds = new THREE.Group();

  const bg = await createSprite(path);
  bg.scale.set(1.75, 1.75, 1);
  const width = bg.geometry.parameters.width * bg.scale.x;

  for (let i = 0; i < count; i++) {
    const copy = bg.clone();
    copy.name = 'BG_' + i;
    copy.position.x = i * width;
    backgrounds.add(copy);
  }

  backgrounds.position.set(x, y, 0);
  return backgrounds;
}
