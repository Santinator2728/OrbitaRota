// All the sounds of the game (HTML Audio, like the coin of Ficha 4).
// Sound.play('jump'), Sound.playMusic('level1'), Sound.playLoop('alarm') / stopLoop()

const effects = {}; // loaded sounds
let music = null; // music playing now
let musicName = '';
let loop = null; // loop playing now (runner alarm)

// the browser doesn't play sound before the first click/key, so we try again then
function retryMusicOnFirstInput() {
  const retry = () => {
    if (music && music.paused) music.play().catch(() => {});
  };
  window.addEventListener('keydown', retry, { once: true });
  window.addEventListener('pointerdown', retry, { once: true });
}

export const Sound = {
  effectsVolume: 0.6,
  musicVolume: 0.35,

  play(name, volume = 1) {
    effects[name] ??= new Audio(`assets/Sounds/sfx/${name}.mp3`);
    // a copy, so the same sound can play twice at once
    const copy = effects[name].cloneNode();
    copy.volume = this.effectsVolume * volume;
    copy.play().catch(() => {});
  },

  // loop = false for the victory jingle
  playMusic(name, loop = true) {
    if (name === musicName) return;
    music?.pause();
    music = new Audio(`assets/Sounds/music/${name}.mp3`);
    music.loop = loop;
    music.volume = this.musicVolume;
    musicName = name;
    music.play().catch(retryMusicOnFirstInput);
  },

  // only one loop at a time
  playLoop(name, volume = 1) {
    this.stopLoop();
    loop = new Audio(`assets/Sounds/sfx/${name}.mp3`);
    loop.loop = true;
    loop.volume = this.effectsVolume * volume;
    loop.play().catch(() => {});
  },

  stopLoop() {
    loop?.pause();
    loop = null;
  },

  pauseMusic() {
    music?.pause();
    loop?.pause();
  },

  resumeMusic() {
    music?.play().catch(() => {});
    loop?.play().catch(() => {});
  },
};
