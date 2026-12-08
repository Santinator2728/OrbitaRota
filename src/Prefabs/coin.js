import * as THREE from 'three';
import { createSprite } from '../Materials/sprite.js';
import { addCircleCollider } from '../Scripts/Physics.js';
import { CoinPickup } from '../Scripts/CoinPickup.js';

// Energy cell Prefab: Group + image + collider (trigger) + script
export async function createCoin(physics, x, y) {
  const coin = new THREE.Group();
  coin.name = 'EnergyCell';
  coin.position.set(x, y, 0);

  const image = await createSprite('assets/Sprites/Objects/energy_cell.png');
  image.name = 'EnergyCellImage';
  image.position.set(0, 0, 1.5); // in front of the background and the platforms
  coin.add(image);

  addCircleCollider(physics, coin, true); // true = Is Trigger

  new CoinPickup(coin);

  return coin;
}
