// Input handling - keyboard and touch
export const KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  Space: 'nitro',
  ShiftLeft: 'nitro',
  Enter: 'confirm',
  Escape: 'pause',
  KeyP: 'pause',
  Digit1: 'track1',
  Digit2: 'track2',
  Digit3: 'track3',
};

export function createInput(canvas) {
  const state = {
    up: false,
    down: false,
    left: false,
    right: false,
    nitro: false,
    confirm: false,
    pause: false,
    track1: false,
    track3: false,
    track2: false,
  };

  function handleKey(event, pressed) {
    const action = KEYS[event.code];
    if (action && state.hasOwnProperty(action)) {
      state[action] = pressed;
      event.preventDefault();
    }
  }

  window.addEventListener('keydown', (e) => handleKey(e, true));
  window.addEventListener('keyup', (e) => handleKey(e, false));

  window.addEventListener('blur', () => {
    for (const k in state) state[k] = false;
  });

  // Touch support for mobile testing
  let touchStartX = 0;
  let touchStartY = 0;

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
    e.preventDefault();
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      if (Math.abs(dx) > Math.abs(dy)) {
        state.left = dx < -30;
        state.right = dx > 30;
      } else {
        state.up = dy < -30;
        state.down = dy > 30;
      }
    }
    e.preventDefault();
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    state.up = state.down = state.left = state.right = false;
  });

  return {
    getState() { return { ...state }; },
    clearConfirm() { state.confirm = false; },
    clearPause() { state.pause = false; },
    clearTrackSelect() {
      state.track1 = state.track2 = state.track3 = false;
    },
  };
}