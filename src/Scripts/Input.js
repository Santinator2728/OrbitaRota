// Provided file: reads the keyboard
const keys = new Set();

window.addEventListener('keydown', (event) => keys.add(event.code));
window.addEventListener('keyup', (event) => keys.delete(event.code));
window.addEventListener('blur', () => keys.clear()); // window loses focus

function pressed(...codes) {
  return codes.some((code) => keys.has(code));
}

export const Input = {
  // returns -1, 0 or 1
  getAxis(axis) {
    let value = 0;
    if (axis === 'Horizontal') {
      if (pressed('KeyA', 'ArrowLeft')) value -= 1;
      if (pressed('KeyD', 'ArrowRight')) value += 1;
    } else if (axis === 'Vertical') {
      if (pressed('KeyS', 'ArrowDown')) value -= 1;
      if (pressed('KeyW', 'ArrowUp')) value += 1;
    }
    return value;
  },

  // returns true while the button is held down
  getButton(button) {
    if (button === 'Jump') return pressed('Space');
    if (button === 'Pause') return pressed('Escape');
    return false;
  },
};
