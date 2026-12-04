// Keyboard and mouse, with no drawing and no browser game in it: the caller
// reads axes() every step and consumes one-shot actions (scan, confirm,
// pause, mute) once each, so a held key never fires twice.
export const ACTION_CONFIRM = 1;
export const ACTION_SCAN = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

const KEYS = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export function createInput(canvas) {
  const held = { up: false, down: false, left: false, right: false };
  let queued = 0;
  let mouse = { x: 0, y: 0, clicked: false };

  function onKey(event, down) {
    const name = KEYS[event.code];
    if (name !== undefined) {
      held[name] = down;
      event.preventDefault();
      return;
    }
    if (!down) return;
    if (event.code === 'Space' || event.code === 'KeyE') {
      queued |= ACTION_SCAN;
      event.preventDefault();
    } else if (event.code === 'Enter') {
      queued |= ACTION_CONFIRM;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      queued |= ACTION_PAUSE;
    } else if (event.code === 'KeyM') {
      queued |= ACTION_MUTE;
    }
  }

  function onMouse(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
    mouse.clicked = true;
    queued |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));
  canvas.addEventListener('mousedown', onMouse);

  /** Thrust direction this step, each axis -1, 0 or 1. */
  function axes() {
    return {
      x: (held.right ? 1 : 0) - (held.left ? 1 : 0),
      y: (held.down ? 1 : 0) - (held.up ? 1 : 0),
    };
  }

  /** Take and clear the queued one-shot actions. */
  function takeActions() {
    const actions = queued;
    queued = 0;
    return actions;
  }

  /** Take and clear the last mouse click position, if any. */
  function takeClick() {
    if (!mouse.clicked) return null;
    mouse.clicked = false;
    return { x: mouse.x, y: mouse.y };
  }

  return { axes, takeActions, takeClick };
}
