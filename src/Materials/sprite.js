import * as THREE from 'three';

// 32 px = 1 unit (1 tile)
export const PIXELS_PER_UNIT = 32;

const loader = new THREE.TextureLoader();

// Loads an image and returns a "sprite": a plane with the image applied
export async function createSprite(path) {
  const texture = await loader.loadAsync(path);
  texture.colorSpace = THREE.SRGBColorSpace; // correct colours
  texture.magFilter = THREE.NearestFilter; // pixel art

  const width = texture.image.width / PIXELS_PER_UNIT;
  const height = texture.image.height / PIXELS_PER_UNIT;

  const geometry = new THREE.PlaneGeometry(width, height);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });

  return new THREE.Mesh(geometry, material);
}
