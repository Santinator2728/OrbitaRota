import * as THREE from 'three';

const loader = new THREE.TextureLoader();

// Creates an animation from a sequence of numbered images:
// ("prefix (1).png", "prefix (2).png"...)
export async function createAnimation(prefix, numImages, imagesPerSecond = 12, first = 1) {
  const images = [];

  for (let i = first; i < first + numImages; i++) {
    const texture = await loader.loadAsync(`${prefix} (${i}).png`);
    texture.colorSpace = THREE.SRGBColorSpace; // correct colours
    texture.magFilter = THREE.NearestFilter; // pixel art
    images.push(texture);
  }

  return { images, imagesPerSecond, loop: true };
}
