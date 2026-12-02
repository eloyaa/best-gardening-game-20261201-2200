// Sprout Hollow — keyboard and mouse. WASD/arrows move the gardener, digit
// keys pick a seed, W or 0 picks the watering can, Space uses the tool on
// the nearest bed, N ends the day, S sells the harvest.
const KEY_ACTIONS = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  Enter: 'confirm', Space: 'use',
  KeyN: 'endDay', KeyP: 'pause', Escape: 'pause',
  KeyM: 'mute', KeyR: 'restart',
  Digit0: 'can', KeyC: 'can',
  Digit1: 'seed1', Digit2: 'seed2', Digit3: 'seed3', Digit4: 'seed4', Digit5: 'seed5',
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, down: false };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }

  window.addEventListener('keydown', (event) => {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = KEY_ACTIONS[event.code];
    if (action) held.delete(action);
  });
  canvas.addEventListener('mousemove', toCanvas);
  canvas.addEventListener('mousedown', (event) => {
    toCanvas(event);
    mouse.down = true;
    mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  return {
    held(action) {
      return held.has(action);
    },
    wasPressed(action) {
      return pressed.has(action);
    },
    mouseX() {
      return mouse.x;
    },
    mouseY() {
      return mouse.y;
    },
    mouseClicked() {
      return mouse.clicked;
    },
    mouseDown() {
      return mouse.down;
    },
    moveVector() {
      let x = 0;
      let y = 0;
      if (held.has('left')) x -= 1;
      if (held.has('right')) x += 1;
      if (held.has('up')) y -= 1;
      if (held.has('down')) y += 1;
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x, y };
    },
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
