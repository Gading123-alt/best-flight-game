// Terbang Nusantara — game loop, physics, missions and screenshot shots.
import { WORLD, PLANE, MISSIONS, SCORE } from './config.js';
import { buildWorld, buildRings } from './world.js';
import { createInput } from './input.js';
import { drawScene, STAGE_W, STAGE_H } from './render.js';
import { clamp } from './random.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = createInput();

function newState(missionIdx, seed) {
  const mission = MISSIONS[missionIdx];
  const world = buildWorld(seed, mission);
  return {
    mission, missionIdx, world, seed,
    rings: buildRings(mission),
    phase: 'title',           // title | flying | landed | crashed | complete
    x: 40, alt: WORLD.runwayHeight, speed: 0, pitch: 0,
    throttle: 0, fuel: 100, damage: 0, score: 0,
    heading: 90, cargoPicked: false, landedAt: null, airborne: false,
    crashNote: '', completeNote: '',
    message: '', messageUntil: 0,
  };
}

let state = newState(0, 20261127);
let lastTime = performance.now();

function announce(text) {
  if (statusEl) statusEl.textContent = text;
  state.message = text;
  state.messageUntil = performance.now() + 2600;
}

function startMission(idx) {
  state = newState(idx, 20261127 + idx * 7);
  state.phase = 'flying';
  announce(`Misi ${state.mission.id}: ${state.mission.name}. ${state.mission.goal}`);
}

function restart() {
  startMission(state.missionIdx);
}

function crash(note) {
  state.phase = 'crashed';
  state.crashNote = note;
  state.damage = 100;
  announce(`Pesawat jatuh. ${note}`);
}

function complete(note) {
  state.phase = 'complete';
  state.completeNote = note;
  announce(`Misi selesai! ${note}`);
}

function step(dt, now) {
  if (state.phase !== 'flying') return;

  // Throttle: keyboard left/right or on-screen buttons.
  if (input.throttleUp) state.throttle = clamp(state.throttle + 55 * dt, 0, 100);
  if (input.throttleDown) state.throttle = clamp(state.throttle - 55 * dt, 0, 100);
  if (state.fuel <= 0) state.throttle = 0; // engine out: glide only

  // Pitch: keyboard up/down or on-screen buttons.
  if (input.pitchUp) state.pitch += 26 * dt;
  if (input.pitchDown) state.pitch -= 26 * dt;
  state.pitch = clamp(state.pitch, PLANE.maxPitchDown, PLANE.maxPitchUp);
  if (state.speed < 90) state.pitch = Math.min(state.pitch, 6); // near stall, nose stays low

  // Speed chases the throttle setting.
  const targetSpeed = PLANE.minSpeed + (state.throttle / 100) * (PLANE.maxSpeed - PLANE.minSpeed);
  state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.7);

  // Vertical speed from pitch and speed; climb bleeds a little speed.
  const vs = (state.speed * 0.2778) * Math.sin((state.pitch * Math.PI) / 180);
  state.alt += vs * dt;
  state.x += state.speed * 0.2778 * dt;
  state.heading = 90 - state.pitch * 0.5;

  // Fuel drains with throttle; flying low and slow sips it.
  if (state.throttle > 0) {
    state.fuel = Math.max(0, state.fuel - (state.throttle / 100) * PLANE.fuelDrainPerSec * dt);
  }

  // Rings: fly through the gold circle to collect it.
  for (const ring of state.rings) {
    if (ring.taken) continue;
    if (Math.abs(state.x - ring.x) < 30 && Math.abs(state.alt - ring.alt) < 38) {
      ring.taken = true;
      state.score += SCORE.ring;
      announce(`Cincin dilewati! +${SCORE.ring} poin.`);
    }
  }

  // Cargo pickup ring (mission 3).
  if (state.mission.cargo && !state.cargoPicked) {
    const c = state.mission.cargo;
    if (Math.abs(state.x - c.x) < 30 && Math.abs(state.alt - c.alt) < 38) {
      state.cargoPicked = true;
      state.score += SCORE.pickup;
      announce(`Kargo diangkut! +${SCORE.pickup} poin. Antar ke ${state.mission.runway.name}.`);
    }
  }

  // Mission 1 complete: all rings collected.
  if (state.mission.id === 1 && state.rings.length > 0 && state.rings.every((r) => r.taken)) {
    complete('Semua 5 cincin emas dilewati. Hebat!');
    return;
  }

  // Ground contact. The plane only lands or crashes once it has actually
  // been airborne; before takeoff it just rolls along the runway.
  const ground = state.world.heightAt(state.x);
  if (state.alt > ground + 10) state.airborne = true;
  const runway = state.world.runwayAt(state.x);
  if (state.alt <= ground + 1) {
    // Taking off: climbing with speed — let the altitude build, don't clamp.
    // The plane only counts as airborne once it is 10 m above the ground.
    if (!state.airborne && vs > 0 && state.speed > 110) {
      return;
    }
    state.alt = ground;
    if (!state.airborne) return; // still rolling on the runway before takeoff
    const onRunway = runway && runway.from !== WORLD.startRunway.from;
    const soft = Math.abs(vs) <= PLANE.safeLandingVs && state.speed <= PLANE.safeLandingSpeed;
    if (runway && (soft || state.speed < 40)) {
      // A safe landing: refuel, and finish the mission if this is the destination.
      state.phase = 'landed';
      state.fuel = 100;
      state.landedAt = runway.name;
      if (onRunway) {
        if (state.mission.id === 3 && !state.cargoPicked) {
          announce(`Mendarat di ${runway.name}, tapi kargo belum diambil. Isi bahan bakar dan terbang lagi.`);
        } else {
          state.score += state.mission.id === 3 ? SCORE.delivery : SCORE.landing;
          complete(state.mission.id === 3
            ? `Kargo tiba dengan selamat di ${runway.name}! +${SCORE.delivery} poin.`
            : `Mendarat mulus di ${runway.name}! +${SCORE.landing} poin.`);
        }
      } else {
        announce(`Mendarat di ${runway.name}. Bahan bakar penuh.`);
      }
      return;
    }
    crash(vs < -PLANE.safeLandingVs
      ? `Mendarat terlalu keras (turun ${Math.abs(vs).toFixed(1)} m/detik).`
      : `Menabrak tanah di kecepatan ${Math.round(state.speed)} km/jam.`);
    return;
  }

  // Too high, or out of world: turn back with a warning, never a silent wall.
  if (state.alt > WORLD.maxAlt) {
    state.alt = WORLD.maxAlt;
    state.pitch = Math.min(state.pitch, 0);
  }
  if (state.x >= WORLD.length) {
    state.x = WORLD.length - 10;
    state.speed = Math.min(state.speed, 120);
    announce('Ujung peta. Putar balik: kurangi gas dan turun.');
  }
  // Stall: too slow in the air, the plane sinks.
  if (state.speed < PLANE.minSpeed && state.alt > ground + 5) {
    state.alt -= 12 * dt;
  }
}

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const scale = Math.min(canvas.width / STAGE_W, canvas.height / STAGE_H);
  const ox = (canvas.width - STAGE_W * scale) / 2;
  const oy = (canvas.height - STAGE_H * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.fillStyle = '#0b2a4a';
  ctx.fillRect(-ox / scale - 10, -oy / scale - 10, canvas.width / scale + 20, canvas.height / scale + 20);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  step(dt, now);
  ctx.save();
  drawScene(ctx, state, state.world, now / 1000);
  ctx.restore();
  // Toast message under the HUD.
  if (state.message && now < state.messageUntil) {
    ctx.fillStyle = 'rgba(8,30,52,0.85)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillRect(STAGE_W / 2 - w / 2, 92, w, 32);
    ctx.fillStyle = '#ffd34d';
    ctx.fillText(state.message, STAGE_W / 2 - w / 2 + 14, 113);
  }
  requestAnimationFrame(frame);
}

// Controls that need a key press, not a hold.
window.addEventListener('keydown', (e) => {
  if (e.code === 'Enter' || e.code === 'Space') {
    if (state.phase === 'title' || state.phase === 'landed') startMission(state.missionIdx);
    e.preventDefault();
  }
  if (e.code === 'KeyR') restart();
  if (e.code === 'Digit1') startMission(0);
  if (e.code === 'Digit2') startMission(1);
  if (e.code === 'Digit3') startMission(2);
});
canvas.addEventListener('pointerdown', () => {
  if (state.phase === 'title' || state.phase === 'landed') startMission(state.missionIdx);
});

// Deterministic screenshot states (?shot=start|play|end&seed=1), see shots.js.
applyShot(state);

requestAnimationFrame(frame);

// Test hook: the harness and play-tests read the live game state here.
window.TN = {
  get state() { return state; },
  startMission, restart,
  missions: MISSIONS,
};
