// Sprout Hollow — the garden on canvas: seasonal sky and grass, twelve
// beds, crops drawn recognisably at every stage, weeds, rain, and Pip
// the gardener with her watering can always in hand.
import {
  CROPS, GARDEN_X, GARDEN_Y, PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_W,
  SEASONS, SIDEBAR_X, VIEW_H, VIEW_W,
} from './config.js';
import { plotCenter, seasonOf, stageOf } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop at one growth stage, rooted at (x, y) on the bed. */
export function drawCrop(ctx, cropId, stage, x, y, time) {
  const crop = CROPS[cropId];
  const sway = Math.sin(time * 1.6 + x * 0.02) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  if (stage === 0) {
    // A fresh seed: two tiny leaves over a little mound.
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, -5, -2, 12, -0.7, crop.leaf);
    leaf(ctx, 5, -2, 12, 0.7, crop.leaf);
    ctx.restore();
    return;
  }
  if (stage === 1) {
    // Sprout: three small leaves reaching up.
    leaf(ctx, 0, -4, 22, 0, crop.leaf);
    leaf(ctx, -9, -2, 18, -0.8, crop.leaf);
    leaf(ctx, 9, -2, 18, 0.8, crop.leaf);
    ctx.fillStyle = crop.stem;
    ctx.fillRect(-2, -8, 4, 10);
    ctx.restore();
    return;
  }
  if (stage === 2) {
    // Growing: a bushy plant with the crop just showing.
    leaf(ctx, 0, -8, 34, 0, crop.leaf);
    leaf(ctx, -16, -4, 28, -0.9, crop.leaf);
    leaf(ctx, 16, -4, 28, 0.9, crop.leaf);
    leaf(ctx, -8, -14, 24, -0.4, crop.leaf);
    leaf(ctx, 8, -14, 24, 0.4, crop.leaf);
    drawFruit(ctx, cropId, 0, -6, 0.55);
    ctx.restore();
    return;
  }
  // Stage 3, ripe: the full plant with its fruit or vegetable on show.
  leaf(ctx, 0, -12, 44, 0, crop.leaf);
  leaf(ctx, -22, -6, 36, -0.9, crop.leaf);
  leaf(ctx, 22, -6, 36, 0.9, crop.leaf);
  leaf(ctx, -12, -22, 32, -0.4, crop.leaf);
  leaf(ctx, 12, -22, 32, 0.4, crop.leaf);
  drawFruit(ctx, cropId, 0, -8, 1);
  // A ripe sparkle so ready beds read at a glance.
  const tw = 0.6 + 0.4 * Math.sin(time * 3 + x);
  ctx.fillStyle = `rgba(255, 248, 190, ${0.5 + 0.5 * tw})`;
  ctx.beginPath();
  ctx.arc(-26, -34, 3, 0, Math.PI * 2);
  ctx.arc(26, -40, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, cropId, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const crop = CROPS[cropId];
  if (cropId === 'moonradish') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b7a6dd';
    ctx.beginPath();
    ctx.arc(-4, -2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'embercarrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(-10, -4);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d96f1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(6, 2);
    ctx.moveTo(-4, 8);
    ctx.lineTo(4, 8);
    ctx.stroke();
  } else if (cropId === 'starpea') {
    ctx.fillStyle = crop.fruit;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(dx, 4, 6, 12, dx * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe066';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(dx, -10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'cloudberry') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-11, 2], [0, -6], [11, 2], [-5, 8], [6, 8]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a9c4f5';
    ctx.beginPath();
    ctx.arc(-13, 0, 2.5, 0, Math.PI * 2);
    ctx.arc(-2, -8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'gourd') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 2.5;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(dx, 4, 7, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a4a1e';
    ctx.fillRect(-2, -18, 5, 8);
  }
  ctx.restore();
}

function drawWeed(ctx, x, y, time) {
  const sway = Math.sin(time * 2 + y) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.strokeStyle = '#3d6b2f';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.sin(a) * 14, -18, Math.sin(a) * 26, -34 - Math.abs(a) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGardener(ctx, gardener, time) {
  const { x, y, facing, walkPhase, watering } = gardener;
  const bob = gardener.walking ? Math.abs(Math.sin(walkPhase)) * 3 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  // Legs.
  ctx.fillStyle = '#5b4632';
  ctx.fillRect(-9, -16, 7, 16);
  ctx.fillRect(2, -16, 7, 16);
  // Overalls.
  ctx.fillStyle = '#3f7d4a';
  roundRect(ctx, -13, -38, 26, 24, 7);
  ctx.fill();
  ctx.fillStyle = '#35703f';
  ctx.fillRect(-13, -38, 26, 8);
  // Arms: one holds the can out front.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(facing * 13, -30, 5, 0, Math.PI * 2);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -48, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -54, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -58, 11, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(-11, -60, 22, 3);
  // The watering can, always in hand.
  const canX = facing * 20;
  ctx.save();
  ctx.translate(canX, -28);
  ctx.fillStyle = '#8a97a3';
  roundRect(ctx, -11, -9, 22, 15, 4);
  ctx.fill();
  ctx.fillStyle = '#6e7a86';
  ctx.beginPath();
  ctx.moveTo(facing * 10, -4);
  ctx.lineTo(facing * 24, 2);
  ctx.lineTo(facing * 24, 6);
  ctx.lineTo(facing * 10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(facing * 25, 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Water arc while watering.
  if (watering > 0) {
    const drops = 7;
    for (let i = 0; i < drops; i += 1) {
      const t = ((time * 2.2 + i / drops) % 1);
      const dx = facing * (26 + t * 34);
      const dy = 2 + t * t * 46;
      ctx.fillStyle = `rgba(120, 190, 255, ${0.95 - t * 0.6})`;
      ctx.beginPath();
      ctx.arc(canX + dx, -24 + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** The whole play screen: sky, garden, beds, gardener, floaters. */
export function renderScene(ctx, world, gardener, hoverPlot, time) {
  const season = SEASONS[seasonOf(world.day)];
  // Sky and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 78, VIEW_W, VIEW_H - 78);
  // A pale sun or a grey cloud, and rain streaks when it rains.
  if (world.weather === 'sunny') {
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.arc(1180, 40, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 223, 107, 0.35)';
    ctx.beginPath();
    ctx.arc(1180, 40, 30, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy] of [[1120, 34], [1160, 28], [1200, 36]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (world.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(140, 180, 230, 0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const rx = ((i * 53 + time * 160) % 1280);
      const ry = ((i * 97 + time * 320) % 720);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
  // Wooden fence along the top of the garden.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(GARDEN_X - 8, 84, 4 * PLOT_W + 3 * PLOT_GAP_X + 16, 6);
  for (let i = 0; i <= 8; i += 1) {
    const fx = GARDEN_X - 8 + i * ((4 * PLOT_W + 3 * PLOT_GAP_X + 16) / 8);
    ctx.fillRect(fx - 3, 74, 6, 22);
  }
  // Beds.
  for (const plot of world.plots) {
    const px = GARDEN_X + plot.col * (PLOT_W + PLOT_GAP_X);
    const py = GARDEN_Y + plot.row * (PLOT_H + PLOT_GAP_Y);
    const wet = plot.moisture / 100;
    const r = Math.round(139 - 54 * wet);
    const g = Math.round(94 - 22 * wet);
    const b = Math.round(47 - 8 * wet);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    roundRect(ctx, px, py, PLOT_W, PLOT_H, 12);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 3;
    for (let f = 1; f < 4; f += 1) {
      ctx.beginPath();
      ctx.moveTo(px + 14, py + (PLOT_H * f) / 4);
      ctx.lineTo(px + PLOT_W - 14, py + (PLOT_H * f) / 4);
      ctx.stroke();
    }
    const c = plotCenter(plot);
    // Moisture glints on wet soil.
    if (wet > 0.5) {
      ctx.fillStyle = 'rgba(140, 190, 255, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px + 30, py + 22, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (plot.crop) {
      const scale = plot.popAnim > 0 ? 1 + plot.popAnim * 0.25 : 1;
      ctx.save();
      ctx.translate(c.x, c.y + 30);
      ctx.scale(scale, scale);
      ctx.translate(-c.x, -(c.y + 30));
      drawCrop(ctx, plot.crop.id, stageOf(plot), c.x, c.y + 30, time);
      ctx.restore();
      if (stageOf(plot) === 3) {
        ctx.fillStyle = '#ffd94d';
        roundRect(ctx, c.x - 34, py + PLOT_H - 26, 68, 18, 9);
        ctx.fill();
        ctx.fillStyle = '#5b4632';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('READY', c.x, py + PLOT_H - 13);
      }
    }
    if (plot.weed) {
      drawWeed(ctx, c.x + 52, c.y + 34, time);
      drawWeed(ctx, c.x - 56, c.y + 40, time);
    }
    // Watering splash on the bed.
    if (plot.waterAnim > 0) {
      ctx.fillStyle = `rgba(120, 190, 255, ${plot.waterAnim * 0.8})`;
      for (let i = 0; i < 6; i += 1) {
        const dx = -50 + i * 20;
        ctx.beginPath();
        ctx.arc(c.x + dx, c.y + 10 + Math.sin(time * 6 + i) * 4, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Hover ring on the bed under the mouse.
    if (hoverPlot === plot) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      roundRect(ctx, px + 2, py + 2, PLOT_W - 4, PLOT_H - 4, 10);
      ctx.stroke();
    }
  }
  // Pip, the gardener.
  drawGardener(ctx, gardener, time);
  // Floating +1 / message popups.
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  }
}
