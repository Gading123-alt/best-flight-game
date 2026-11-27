// Terbang Nusantara — the archipelago: terrain, runways, rings and clouds.
import { WORLD } from './config.js';
import { mulberry32, smoothstep } from './random.js';

// Build one deterministic world for a mission. Control points every 400 m
// give sea (0), green islands (40–110 m) and the odd volcano (180–260 m).
export function buildWorld(seed, mission) {
  const rnd = mulberry32(seed);
  const step = 400;
  const points = [];
  for (let x = 0; x <= WORLD.length + step; x += step) {
    const r = rnd();
    let h;
    if (x < 400) h = WORLD.runwayHeight;            // home airfield island
    else if (r < 0.34) h = 0;                       // open sea
    else if (r < 0.44) h = 180 + rnd() * 80;        // volcano island
    else h = 40 + rnd() * 70;                       // green island
    points.push({ x, h });
  }

  const runways = [{ from: WORLD.startRunway.from, to: WORLD.startRunway.to, name: 'Bandara Soekarno' }];
  if (mission.runway) runways.push(mission.runway);

  const clouds = [];
  for (let i = 0; i < 26; i++) {
    clouds.push({ x: rnd() * WORLD.length, alt: 380 + rnd() * 260, s: 0.6 + rnd() * 1.1, drift: 2 + rnd() * 4 });
  }

  function rawHeightAt(x) {
    const i = Math.min(points.length - 2, Math.max(0, Math.floor(x / step)));
    const a = points[i], b = points[i + 1];
    return a.h + (b.h - a.h) * smoothstep(0, 1, (x - a.x) / step);
  }

  // Runways are flat: blend into the runway height over 60 m at each end.
  function heightAt(x) {
    let h = rawHeightAt(x);
    for (const r of runways) {
      if (x >= r.from - 60 && x <= r.to + 60) {
        const edge = Math.min(smoothstep(r.from - 60, r.from, x), 1 - smoothstep(r.to, r.to + 60, x));
        h = h + (WORLD.runwayHeight - h) * edge;
      }
    }
    return h;
  }

  function runwayAt(x) {
    return runways.find((r) => x >= r.from && x <= r.to) || null;
  }

  function isSea(x) {
    return rawHeightAt(x) < 6 && !runwayAt(x);
  }

  return { points, runways, clouds, heightAt, runwayAt, isSea, step };
}

// Ring (target) state for a mission, reset when the mission restarts.
export function buildRings(mission) {
  return (mission.rings || []).map((r) => ({ ...r, taken: false }));
}
