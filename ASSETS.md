# Assets: sources and licenses

## Graphics

All the graphics (characters, enemies, bosses, objects, tilesets, backgrounds and the UI) were made with PixelLab (https://pixellab.ai), using my own account, for this project. After that I adjusted some of them by hand (same canvas size for all the animations of a character, choosing frames, etc).
PixelLab terms of use: https://pixellab.ai/termsofservice

### Characters (public/assets/Sprites)

| Folder | Character | Animations (images) |
|---|---|---|
| Player/ | Nova, the player (88x88) | Idle (4), Run (6), Jump (9), Flip (9), Hurt (6), Dead (7) |
| Enemies/Drone/ | Security drone (48x48) | Fly (9) |
| Bosses/Centinela/ | Boss 1, security robot (120x120) | Idle (4), Shoot (9), Hurt (5), Dead (9) |
| Bosses/Atlas/ | Final boss, the AI core (128x128) | Idle (9), Attack (9), Dead (9) |

### Objects (Objects/)

gravity_belt, energy_cell, oxygen_tank, plasma_bullet, gravity_gate, checkpoint_beacon, escape_pod, boss_weak_point

### Tiles (Tiles/), 32x32 px

station_tileset (level 1) and reactor_tileset (level 2)

### Backgrounds (Backgrounds/), 400x224 px

bg_menu, bg_level1_hangar, bg_level2_reactor, bg_victory, bg_gameover

### UI and game font

| File | What it is |
|---|---|
| Fonts/orbita_rota.ttf | Pixel font of the game (titles, buttons, HUD), made with PixelLab |
| UI/button.png | Steel plate used for the buttons |
| UI/panel.png | Steel frame used for the HUD and credits panels |
| UI/title.png, title_credits.png, title_paused.png | Titles made with the letters of the PixelLab font (I added the accent, outline and shadow) |

## Sound and music

All the sounds and music are free assets made by other people. I converted them to MP3, made the volume similar and cut some of them.

### Music: "Dark Sci-Fi Audio Pack" by SRG774 (CC0 1.0)

Source: https://opengameart.org/node/188336
License: https://creativecommons.org/publicdomain/zero/1.0/

| Game file (Sounds/music/) | Original file | Where it plays |
|---|---|---|
| menu.mp3 | Title.mp3 | Main menu and credits |
| level1.mp3 | Sector.mp3 | Level 1 |
| level2.mp3 | Pulse.mp3 | Level 2 |
| boss.mp3 | Urgent.mp3 | Boss fights |
| victory.mp3 | Victory.mp3 | Victory scene |
| gameover.mp3 | Transmission.mp3 | Game Over scene |
| sfx/uiClick.mp3 | Hover.mp3 | Mouse over the buttons |

### Sound effects: Little Robot Sound Factory (CC-BY 3.0)

Attribution: sounds by Little Robot Sound Factory, www.littlerobotsoundfactory.com
License: https://creativecommons.org/licenses/by/3.0/
Sci-Fi Sound Effects Library: https://opengameart.org/content/sci-fi-sound-effects-library
Electric Sound Effects Library: https://opengameart.org/content/electric-sound-effects-library

| Game file (Sounds/sfx/) | Original | Use |
|---|---|---|
| belt.mp3 | SpaceEngine_Start_00 | Taking the G-belt |
| checkpoint.mp3 | Menu_Select_01 | Activating a beacon |
| gate.mp3 | UI_Synth_00 | Gravity gate |
| hurt.mp3 | UI_Electric_01 | Losing an oxygen tank |
| shootCentinela.mp3 | Laser_09 | Centinela shot |
| shootAtlas.mp3 | Laser_01 (cut) | ATLAS shot |
| nodeBroken.mp3 | UI_Electric_00 | Breaking a boss node |
| arenaClose.mp3 | Alarm_Loop_01 | The arena closes |
| exitOpen.mp3 | Jingle_Achievement_00 | The exit opens |
| terminal.mp3 | UI_Electric_03 | Terminal messages |
| alarm.mp3 | Alarm_Loop_00 (softer and repeated) | Runner sections alarm |

### Air and gas sounds (CC0 1.0)

I edited them with ffmpeg to make them softer.

| Game file (Sounds/sfx/) | Original | Use |
|---|---|---|
| jump.mp3 | boost.mp3, "Boost or launch or thruster sound effect" (https://opengameart.org/content/boost-or-launch-or-thruster-sound-effect) | Jump |
| doubleJump.mp3 | the same one, a bit higher | Double jump |
| energyCell.mp3 | steam hisses Marker 1, "Steam release sounds" (https://opengameart.org/content/steam-release-sounds), played backwards | Energy cell |
| flip.mp3 | sfx100v2_air_02, "100 CC0 SFX #2" (https://opengameart.org/content/100-cc0-sfx-2), backwards and then forwards | Gravity flip |

### Sound effects: "Sci-Fi Sounds" by Kenney (CC0 1.0)

Source: https://opengameart.org/content/sci-fi-sounds (also https://kenney.nl/assets/sci-fi-sounds)
License: https://creativecommons.org/publicdomain/zero/1.0/

| Game file (Sounds/sfx/) | Original | Use |
|---|---|---|
| stomp.mp3 | explosionCrunch_000.ogg | Landing on a drone |
| bossHurt.mp3 | impactMetal_002.ogg | Boss hurt |
| bossDeath.mp3 | lowFrequency_explosion_000.ogg | Boss destroyed |

## Terminal font: VT323 by Peter Hull (SIL Open Font License)

Used for the terminal text (messages, Game Over, Victory, credits).
https://fonts.google.com/specimen/VT323
