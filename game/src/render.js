// Terbang Nusantara — all drawing: sky, terrain, plane, HUD and screens.
// One virtual stage of 1280x800, letterboxed to fit any window.
import { WORLD } from './config.js';

export const STAGE_W = 1280;
export const STAGE_H = 800;
const GROUND_Y = 700;      // screen y of altitude 0
const PX_PER_M = 0.9;      // screen pixels per metre of altitude
export const PLANE_X = 360;

function altToY(alt) { return GROUND_Y - alt * PX_PER_M; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#2f7fc9');
  g.addColorStop(0.55, '#7ec3e8');
  g.addColorStop(0.8, '#ffe9b0');
  g.addColorStop(1, '#ffd98a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Sun with soft rays, top right.
  const sx = 1120, sy = 110;
  const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 120);
  sg.addColorStop(0, 'rgba(255,244,180,0.95)');
  sg.addColorStop(1, 'rgba(255,244,180,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(sx - 130, sy - 130, 260, 260);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(sx, sy, 42, 0, Math.PI * 2); ctx.fill();
}

function drawCloud(ctx, x, y, s, alpha) {
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 55 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 35 * s, y + 6 * s, 34 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 38 * s, y + 5 * s, 36 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDistantVolcanoes(ctx, camX) {
  ctx.fillStyle = 'rgba(70,110,140,0.55)';
  for (let i = 0; i < 6; i++) {
    const bx = ((i * 520 - camX * 0.15) % 1600 + 1600) % 1600 - 160;
    const h = 150 + ((i * 67) % 90);
    ctx.beginPath();
    ctx.moveTo(bx - 130, 560);
    ctx.lineTo(bx, 560 - h);
    ctx.lineTo(bx + 130, 560);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(bx - 26, 560 - h + 34);
    ctx.lineTo(bx, 560 - h);
    ctx.lineTo(bx + 26, 560 - h + 34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(70,110,140,0.55)';
  }
}

function drawTerrain(ctx, world, camX) {
  const viewM = 1600; // metres of world visible across the stage
  const x0 = Math.max(0, camX - 200);
  const x1 = camX + viewM + 200;
  // Sea base.
  ctx.fillStyle = '#1f7fb8';
  ctx.fillRect(0, GROUND_Y, STAGE_W, STAGE_H - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 24; i++) {
    const wx = ((i * 173 - camX * 2) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(wx, GROUND_Y + 34 + (i % 3) * 18, 46, 3);
  }
  // Land silhouette: green islands, brown volcanoes, terraced rice fields.
  ctx.beginPath();
  ctx.moveTo(-10, STAGE_H + 10);
  for (let sx = -10; sx <= STAGE_W + 10; sx += 8) {
    const wx = camX + (sx - PLANE_X) * (viewM / STAGE_W);
    const h = world.heightAt(Math.max(0, wx));
    ctx.lineTo(sx, altToY(h));
  }
  ctx.lineTo(STAGE_W + 10, STAGE_H + 10);
  ctx.closePath();
  const tg = ctx.createLinearGradient(0, 380, 0, STAGE_H);
  tg.addColorStop(0, '#3f9e4d');
  tg.addColorStop(0.6, '#2c7a38');
  tg.addColorStop(1, '#1d5c2a');
  ctx.fillStyle = tg;
  ctx.fill();
  // Volcano rock is shown by the distant cones; the near hills stay clean green.
  // Rice-field terraces: pale stripes on gentle land.
  ctx.strokeStyle = 'rgba(255,240,170,0.5)';
  ctx.lineWidth = 2;
  for (let sx = -10; sx <= STAGE_W + 10; sx += 26) {
    const wx = camX + (sx - PLANE_X) * (viewM / STAGE_W);
    const h = world.heightAt(Math.max(0, wx));
    if (h > 20 && h < 120) {
      ctx.beginPath();
      ctx.moveTo(sx, altToY(h) + 6);
      ctx.lineTo(sx + 18, altToY(h) + 6);
      ctx.stroke();
    }
  }
  // Palm trees on low land.
  for (let sx = 0; sx <= STAGE_W; sx += 97) {
    const wx = camX + (sx - PLANE_X) * (viewM / STAGE_W);
    const h = world.heightAt(Math.max(0, wx));
    if (h > 20 && h < 110) {
      const y = altToY(h);
      ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx, y - 16); ctx.stroke();
      ctx.fillStyle = '#2f8f3a';
      ctx.beginPath(); ctx.ellipse(sx, y - 20, 12, 5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(sx, y - 20, 12, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Runways: grey strips with white dashes and a windsock.
  for (const r of world.runways) {
    const rx0 = PLANE_X + (r.from - camX) * (STAGE_W / viewM);
    const rx1 = PLANE_X + (r.to - camX) * (STAGE_W / viewM);
    if (rx1 < -20 || rx0 > STAGE_W + 20) continue;
    const ry = altToY(60);
    ctx.fillStyle = '#5b6068';
    ctx.fillRect(rx0, ry - 6, rx1 - rx0, 10);
    ctx.fillStyle = '#f5f5f5';
    for (let dx = rx0 + 14; dx < rx1 - 10; dx += 34) ctx.fillRect(dx, ry - 2, 18, 3);
    ctx.fillStyle = '#ffb000';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(r.name, rx0 + 6, ry - 14);
    // Windsock pole at the runway start.
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rx0 + 8, ry - 6); ctx.lineTo(rx0 + 8, ry - 34); ctx.stroke();
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath(); ctx.moveTo(rx0 + 8, ry - 34); ctx.lineTo(rx0 + 30, ry - 30); ctx.lineTo(rx0 + 8, ry - 26); ctx.closePath(); ctx.fill();
  }
}

function drawRings(ctx, state, world, camX) {
  const viewM = 1600;
  const px = (wx) => PLANE_X + (wx - camX) * (STAGE_W / viewM);
  for (const ring of state.rings) {
    if (ring.taken) continue;
    const x = px(ring.x), y = altToY(ring.alt);
    if (x < -80 || x > STAGE_W + 80) continue;
    ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7a4d00';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('+100', x - 16, y + 62);
  }
  if (state.mission.cargo && !state.cargoPicked) {
    const c = state.mission.cargo;
    const x = px(c.x), y = altToY(c.alt);
    if (x > -80 && x < STAGE_W + 80) {
      ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#7a2d00';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('KARGO', x - 22, y + 62);
    }
  }
}

function drawPlane(ctx, state, t) {
  const x = PLANE_X, y = altToY(state.alt);
  const pitch = (state.pitch * Math.PI) / 180;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-pitch * 0.6);
  // Tail.
  ctx.fillStyle = '#c8102e';
  ctx.beginPath();
  ctx.moveTo(-46, -4); ctx.lineTo(-62, -26); ctx.lineTo(-50, -26); ctx.lineTo(-36, -6);
  ctx.closePath(); ctx.fill();
  // Fuselage: white body, red stripe, "NUSANTARA" on the side.
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(-52, 2, 104, 5);
  ctx.fillStyle = '#0b2a4a';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText('NUSANTARA', -30, -4);
  // Cockpit window, lit.
  ctx.fillStyle = '#9fd8ff';
  ctx.beginPath(); ctx.ellipse(26, -6, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(24, -8, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  // Wing.
  ctx.fillStyle = '#dfe6ec';
  ctx.beginPath();
  ctx.moveTo(-6, 4); ctx.lineTo(14, 4); ctx.lineTo(4, 26); ctx.lineTo(-16, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(-16, 22, 20, 4);
  // Landing gear when low.
  if (state.alt < 120) {
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(-18, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 12); ctx.lineTo(22, 22); ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(-18, 25, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, 25, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Spinning propeller.
  const a = t * 0.9;
  ctx.strokeStyle = 'rgba(40,40,40,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(52 + Math.cos(a) * 26, Math.sin(a) * 26);
  ctx.lineTo(52 - Math.cos(a) * 26, -Math.sin(a) * 26);
  ctx.stroke();
  ctx.fillStyle = '#ffb000';
  ctx.beginPath(); ctx.arc(52, 0, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, bg) {
  ctx.fillStyle = bg || 'rgba(0,0,0,0.45)';
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 0) { roundRect(ctx, x + 2, y + 2, fw, h - 4, 3); ctx.fill(); }
}

function drawHUD(ctx, state) {
  // Top instrument bar.
  ctx.fillStyle = 'rgba(8,30,52,0.78)';
  roundRect(ctx, 12, 12, STAGE_W - 24, 64, 12); ctx.fill();
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('ALT', 30, 32); ctx.fillText('SPD', 190, 32); ctx.fillText('HDG', 350, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`${Math.round(state.alt)} m`, 30, 60);
  ctx.fillText(`${Math.round(state.speed)} km/h`, 190, 60);
  ctx.fillText(`${String(Math.round(state.heading)).padStart(3, '0')}°`, 350, 60);
  // Fuel and damage bars.
  ctx.fillStyle = '#9fd8ff'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('BAHAN BAKAR', 520, 32);
  bar(ctx, 520, 40, 180, 16, state.fuel / 100, state.fuel < 25 ? '#ff5a3c' : '#37c978');
  ctx.fillText('KERUSAKAN', 730, 32);
  bar(ctx, 730, 40, 140, 16, state.damage / 100, '#ff5a3c');
  ctx.fillText('SKOR', 900, 32);
  ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(String(state.score), 900, 60);
  // Mission objective, top right.
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui, sans-serif';
  const obj = state.mission.goal;
  ctx.fillText(`MISI ${state.mission.id}: ${state.mission.name}`, 1010, 32);
  ctx.fillStyle = '#cfe8ff'; ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(obj.length > 46 ? obj.slice(0, 46) + '…' : obj, 1010, 54);
  // Attitude indicator, bottom centre-left (clear of the on-screen buttons).
  const cx = 215, cy = STAGE_H - 100, r = 46;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#2f7fc9'; ctx.fillRect(cx - r, cy - r, r * 2, r);
  ctx.fillStyle = '#8a6a3b';
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate((-state.pitch * Math.PI) / 180 * 0.5);
  ctx.fillRect(-r, state.pitch * 0.8, r * 2, r);
  ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.lineTo(cx, cy + 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('SIKAP', cx - 20, cy + r + 16);
  // Throttle gauge, bottom right above the on-screen buttons: vertical fill.
  const gx = STAGE_W - 96, gy = STAGE_H - 236, gw = 84, gh = 132;
  ctx.fillStyle = 'rgba(8,30,52,0.78)';
  roundRect(ctx, gx, gy, gw, gh, 10); ctx.fill();
  ctx.fillStyle = '#9fd8ff'; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('GAS', gx + 28, gy + 20);
  const th = Math.max(0, Math.min(1, state.throttle / 100)) * (gh - 44);
  ctx.fillStyle = '#ffb000';
  roundRect(ctx, gx + 22, gy + gh - 16 - th, 40, th, 3); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`${Math.round(state.throttle)}%`, gx + 24, gy + gh + 18);
  // Cargo badge.
  if (state.cargoPicked) {
    ctx.fillStyle = '#ff7a1a';
    roundRect(ctx, STAGE_W / 2 - 90, 92, 180, 30, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('📦 KARGO DIBAWA', STAGE_W / 2 - 74, 112);
  }
}

function overlay(ctx, title, lines, hint) {
  ctx.fillStyle = 'rgba(6,24,44,0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = 'rgba(8,30,52,0.92)';
  roundRect(ctx, STAGE_W / 2 - 330, 190, 660, 340, 18); ctx.fill();
  ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 3;
  roundRect(ctx, STAGE_W / 2 - 330, 190, 660, 340, 18); ctx.stroke();
  ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, STAGE_W / 2, 258);
  ctx.fillStyle = '#ffffff'; ctx.font = '18px system-ui, sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, STAGE_W / 2, 308 + i * 30));
  ctx.fillStyle = '#9fd8ff'; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(hint, STAGE_W / 2, 492);
  ctx.textAlign = 'left';
}

export function drawScene(ctx, state, world, t) {
  const camX = Math.max(0, state.x - 0);
  drawSky(ctx, t);
  drawDistantVolcanoes(ctx, camX);
  for (const c of world.clouds) {
    const sx = ((c.x - camX * 0.4) % 1600 + 1600) % 1600 - 160;
    drawCloud(ctx, sx, 700 - c.alt * 0.9, c.s, 0.85);
  }
  drawTerrain(ctx, world, camX);
  drawRings(ctx, state, world, camX);
  drawPlane(ctx, state, t);
  drawHUD(ctx, state);

  if (state.phase === 'title') {
    overlay(ctx, 'TERBANG NUSANTARA', [
      'Terbangkan pesawat kecil melintasi kepulauan Indonesia.',
      'Lepas landas, lewati cincin, antar kargo, dan mendarat di pulau.',
      'Kontrol: ↑↓ naik/turun · ←→ gas · tombol di layar juga bisa.',
    ], 'Tekan ENTER atau klik untuk mulai — pilih misi 1, 2, atau 3');
  } else if (state.phase === 'complete') {
    overlay(ctx, 'MISI SELESAI! ✈', [
      `${state.mission.name} — selesai!`,
      `Skor akhir: ${state.score} poin`,
      state.completeNote || '',
    ], 'Tekan R untuk main lagi · tekan 1/2/3 untuk misi lain');
  } else if (state.phase === 'crashed') {
    overlay(ctx, 'PESAWAT JATUH!', [
      state.crashNote || 'Pesawat menabrak tanah.',
      `Skor: ${state.score} poin`,
      'Terbang lebih pelan saat mendarat, dan jaga ketinggian.',
    ], 'Tekan R untuk coba lagi');
  } else if (state.phase === 'landed') {
    overlay(ctx, 'MENDARAT DENGAN SELAMAT', [
      'Bahan bakar diisi penuh. Pesawat siap terbang lagi.',
      `Skor: ${state.score} poin`,
    ], 'Tekan ENTER untuk lepas landas lagi');
  }
}
