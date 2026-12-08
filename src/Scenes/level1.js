import { startLevel } from './level.js';
import { level1Map } from './level1Map.js';
import { createCentinela } from '../Prefabs/centinela.js';

// Level 1: cargo hangar. Boss: Centinela. Next: level 2
await startLevel({
  name: 'level1',
  map: level1Map,
  tileset: 'assets/Sprites/Tiles/station_tileset.png',
  background: 'assets/Sprites/Backgrounds/bg_level1_hangar.png',
  createBoss: createCentinela,
  exit: { scene: 'level2' }, // default door
  music: 'level1',

  // terminal messages (they appear when Nova passes x)
  tutorial: [
    {
      x: 0,
      text: [
        '> ATLAS has taken the station. Escape, Nova.',
        '> [A] [D] move   [SPACE] jump x2',
      ].join('\n'),
    },
    {
      x: 31, // first drone
      text: [
        '> WARNING: security drone.',
        '> Weak spot: the top. Land on it.',
      ].join('\n'),
    },
    {
      x: 70, // G-belt
      text: [
        '> G-BELT: you cannot control your speed...',
        '> ...only your gravity. [SPACE] flip.',
      ].join('\n'),
    },
    {
      x: 171, // arena
      text: [
        '> CENTINELA ONLINE. Its armour is invulnerable.',
        '> Break the energy nodes that feed it.',
      ].join('\n'),
    },
  ],
});
