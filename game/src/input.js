// Terbang Nusantara — keyboard and on-screen mouse controls.
export function createInput() {
  const keys = { up: false, down: false, left: false, right: false };
  const held = { up: false, down: false, thrUp: false, thrDown: false };

  function onKey(e, down) {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') { keys.up = down; e.preventDefault(); }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { keys.down = down; e.preventDefault(); }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = down; e.preventDefault(); }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = down; e.preventDefault(); }
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));

  // On-screen buttons: press-and-hold works with mouse and touch.
  function bindButton(id, name) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = (e) => { e.preventDefault(); held[name] = true; };
    const end = (e) => { e.preventDefault(); held[name] = false; };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointerleave', end);
    el.addEventListener('pointercancel', end);
  }
  bindButton('btn-up', 'up');
  bindButton('btn-down', 'down');
  bindButton('btn-thr-up', 'thrUp');
  bindButton('btn-thr-down', 'thrDown');

  return {
    get pitchUp() { return keys.up || held.up; },
    get pitchDown() { return keys.down || held.down; },
    get throttleUp() { return keys.right || held.thrUp; },
    get throttleDown() { return keys.left || held.thrDown; },
  };
}
