import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative paths: the game works in any folder/server
  build: {
    chunkSizeWarningLimit: 5000, // Rapier (physics) is large: avoids the warning
    rolldownOptions: {
      // scene list: all the pages included in the build
      input: {
        menu: 'index.html',
        level1: 'level1.html',
        level2: 'level2.html',
        victory: 'victory.html',
        credits: 'credits.html',
        gameover: 'gameover.html',
      },
    },
  },
});
