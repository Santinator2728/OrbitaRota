import * as THREE from 'three';
import { addBoxCollider } from '../Scripts/Physics.js';

const loader = new THREE.TextureLoader();

// Tile (column, row) in the 4x4 tileset for each Wang number
// (which corners are empty: NW = 8, NE = 4, SW = 2, SE = 1)
const TILE_POSITIONS = [
  [2, 1], [3, 1], [2, 2], [1, 2],
  [2, 0], [3, 2], [0, 1], [3, 3],
  [1, 1], [2, 3], [1, 0], [0, 2],
  [3, 0], [0, 0], [1, 3], [0, 3],
];

// Builds the level from the text map ('#' metal, 'P' start, '.' empty, other letters = objects)
export async function createTilemap(physics, map, tilesetPath, bottomY = -4.5) {
  const height = map.length;
  const width = map[0].length;
  const cellY = (row) => height - 1 - row + bottomY;
  const isSolid = (col, row) => map[row]?.[col] === '#';

  const tilemap = new THREE.Group();
  tilemap.name = 'Tilemap';

  // 1) one material per tile
  const tileset = await loader.loadAsync(tilesetPath);
  tileset.colorSpace = THREE.SRGBColorSpace;
  tileset.magFilter = THREE.NearestFilter;
  tileset.minFilter = THREE.NearestFilter;
  const materials = TILE_POSITIONS.map(([column, row]) => {
    const texture = tileset.clone();
    texture.repeat.set(0.25, 0.25);
    texture.offset.set(column * 0.25, 1 - (row + 1) * 0.25);
    return new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  });
  const geometry = new THREE.PlaneGeometry(1, 1);

  // 2) dual grid: a tile on each corner between 4 cells
  const positions = TILE_POSITIONS.map(() => []);
  for (let row = -1; row < height; row++) {
    for (let col = -1; col < width; col++) {
      const wang =
        (isSolid(col, row) ? 0 : 8) +
        (isSolid(col + 1, row) ? 0 : 4) +
        (isSolid(col, row + 1) ? 0 : 2) +
        (isSolid(col + 1, row + 1) ? 0 : 1);
      if (wang === 15) continue; // empty
      positions[wang].push({ x: col + 0.5, y: cellY(row) - 0.5 });
    }
  }

  // one InstancedMesh per tile type (fewer draw calls, before it was very slow)
  const matrix = new THREE.Matrix4();
  positions.forEach((list, wang) => {
    if (list.length === 0) return;
    const tiles = new THREE.InstancedMesh(geometry, materials[wang], list.length);
    tiles.name = 'Tiles_' + wang;
    list.forEach((p, i) => tiles.setMatrixAt(i, matrix.makeTranslation(p.x, p.y, 1)));
    tiles.computeBoundingSphere();
    tilemap.add(tiles);
  });

  // 3) colliders: one box per row of '#'
  let playerStart = { x: 0, y: 0 };
  const spawns = [];
  for (let row = 0; row < height; row++) {
    let start = -1;
    for (let col = 0; col <= width; col++) {
      const letter = map[row][col];
      if (letter === 'P') playerStart = { x: col, y: cellY(row) };
      else if (letter && letter !== '#' && letter !== '.') spawns.push({ letter, x: col, y: cellY(row) });

      if (isSolid(col, row) && start === -1) start = col;
      if (!isSolid(col, row) && start !== -1) {
        // invisible box for the collider
        const length = col - start;
        const box = new THREE.Mesh(new THREE.PlaneGeometry(length, 1));
        box.visible = false;
        box.name = 'Ground';
        box.userData.tag = 'platform';
        box.position.set(start + (length - 1) / 2, cellY(row), 0);
        tilemap.add(box);
        box.updateMatrixWorld();
        addBoxCollider(physics, box);
        start = -1;
      }
    }
  }

  return { tilemap, playerStart, spawns, width, height };
}
