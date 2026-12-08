import { startLevel } from './level.js';
import { level2Map } from './level2Map.js';
import { createAtlas } from '../Prefabs/atlas.js';

// Level 2: reactor core. Boss: ATLAS. Next: victory
await startLevel({
  name: 'level2',
  map: level2Map,
  tileset: 'assets/Sprites/Tiles/reactor_tileset.png',
  background: 'assets/Sprites/Backgrounds/bg_level2_reactor.png',
  createBoss: createAtlas,
  exit: { scene: 'victory', image: 'assets/Sprites/Objects/escape_pod.png', tint: null },
  music: 'level2',
});
