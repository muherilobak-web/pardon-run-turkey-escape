// Keyboard and mouse input for Pardon Run: held keys, pressed edges, and
// clickable canvas buttons for the menus.

export function makeInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  let mouseX = 0;
  let mouseY = 0;

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  function onKeyDown(event) {
    const name = keyName(event);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!held.has(name)) pressed.add(name);
    held.add(name);
  }

  function onKeyUp(event) {
    held.delete(keyName(event));
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }

  function onMouseDown(event) {
    onMouseMove(event);
    clicks.push({ x: mouseX, y: mouseY });
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    isHeld(name) {
      return held.has(name);
    },
    wasPressed(name) {
      return pressed.has(name);
    },
    left() {
      return held.has('ArrowLeft') || held.has('a');
    },
    right() {
      return held.has('ArrowRight') || held.has('d');
    },
    jumpPressed() {
      return pressed.has(' ') || pressed.has('ArrowUp') || pressed.has('w');
    },
    sprintHeld() {
      return held.has('Shift');
    },
    hideHeld() {
      return held.has('ArrowDown') || held.has('s');
    },
    confirmPressed() {
      return pressed.has('Enter') || pressed.has(' ');
    },
    consumeClicks() {
      const taken = clicks.splice(0, clicks.length);
      return taken;
    },
    mouse() {
      return { x: mouseX, y: mouseY };
    },
    endFrame() {
      pressed.clear();
    },
  };
}
