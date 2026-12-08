import { Sound } from './Sound.js';

// Writes lines letter by letter (Game Over and Victory) and then calls onDone
export function typeLines(element, lines, onDone, speed = 40) {
  const text = lines.join('\n');
  let letters = 0;

  const timer = setInterval(() => {
    // beep at the start of each line
    if (letters === 0 || text[letters - 1] === '\n') Sound.play('terminal', 0.4);
    letters += 1;
    element.textContent = text.slice(0, letters);
    if (letters >= text.length) {
      clearInterval(timer);
      onDone();
    }
  }, 1000 / speed);
}
