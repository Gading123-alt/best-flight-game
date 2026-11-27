// Terbang Nusantara — deterministic screenshot states (?shot=...&seed=1).
// Used only to take the entry's screenshots; the game plays normally otherwise.
//   ?shot=start  title screen, plane parked on the home runway
//   ?shot=play   mid-flight: rings and a runway ahead, HUD lit
//   ?shot=end    mission complete screen
export function applyShot(state) {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot) return;
  if (shot === 'start') {
    state.phase = 'title';
    state.x = 120;
    state.alt = 60;
    state.speed = 0;
    state.throttle = 0;
    state.fuel = 100;
  } else if (shot === 'play') {
    state.phase = 'flying';
    state.airborne = true;
    state.x = 1500;
    state.alt = 300;
    state.speed = 220;
    state.pitch = 6;
    state.throttle = 70;
    state.fuel = 68;
    state.score = 100;
    if (state.rings[0]) state.rings[0].taken = true;
  } else if (shot === 'land') {
    state.phase = 'flying';
    state.airborne = true;
    state.x = 180;
    state.alt = 95;
    state.speed = 150;
    state.pitch = -6;
    state.throttle = 28;
    state.fuel = 55;
    state.score = 0;
  } else if (shot === 'end') {
    state.phase = 'complete';
    state.airborne = true;
    state.x = 4100;
    state.alt = 300;
    state.speed = 180;
    state.throttle = 50;
    state.fuel = 41;
    state.score = 600;
    for (const r of state.rings) r.taken = true;
    state.completeNote = 'Semua 5 cincin emas dilewati. Hebat!';
  }
}
