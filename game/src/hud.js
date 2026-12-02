// Sprout Hollow — the interface: the season calendar across the top, the
// seed shop and harvest basket down the side, the festival goal, and the
// title, pause, win and game-over screens.
import {
  CROP_LIST, CROPS, DAYS_PER_SEASON, GOAL_COINS, SEASONS, VIEW_W,
} from './config.js';
import { dayInSeason, harvestCount, seasonOf, sellPrice } from './world.js';

export const SEED_ROWS = CROP_LIST.map((_, i) => ({ x: 908, y: 116 + i * 46, w: 340, h: 42 }));
export const BUY_BTNS = CROP_LIST.map((_, i) => ({ x: 1210, y: 121 + i * 46, w: 34, h: 32 }));
export const SELL_BTN = { x: 908, y: 534, w: 340, h: 38 };
export const END_DAY_BTN = { x: 908, y: 582, w: 340, h: 44 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
export function hitSeedRow(x, y) {
  for (let i = 0; i < SEED_ROWS.length; i += 1) if (inRect(x, y, SEED_ROWS[i])) return i;
  return -1;
}
export function hitBuyBtn(x, y) {
  for (let i = 0; i < BUY_BTNS.length; i += 1) if (inRect(x, y, BUY_BTNS[i])) return i;
  return -1;
}
export function hitSellBtn(x, y) {
  return inRect(x, y, SELL_BTN);
}
export function hitEndDayBtn(x, y) {
  return inRect(x, y, END_DAY_BTN);
}

/** Top bar: title, the season calendar, weather and the coin purse. */
export function drawTopBar(ctx, world) {
  ctx.fillStyle = '#2f5d33';
  ctx.fillRect(0, 0, VIEW_W, 78);
  ctx.fillStyle = '#fff8d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPROUT HOLLOW', 24, 34);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#cfe8c0';
  ctx.fillText('a garden of your own', 24, 56);

  // The season calendar: four seasons, eight day-dots each; the current
  // day is gold, past days are filled, future days are hollow.
  const groupW = DAYS_PER_SEASON * 13;
  const gap = 26;
  const startX = 396;
  ctx.textAlign = 'center';
  for (let s = 0; s < SEASONS.length; s += 1) {
    const gx = startX + s * (groupW + gap);
    const current = seasonOf(world.day) === s;
    ctx.font = current ? 'bold 13px sans-serif' : '13px sans-serif';
    ctx.fillStyle = current ? '#ffe9a8' : '#b9d6ae';
    ctx.fillText(SEASONS[s].name.toUpperCase(), gx + groupW / 2, 20);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const dx = gx + d * 13 + 6;
      const dy = 40;
      ctx.beginPath();
      ctx.arc(dx, dy, 5, 0, Math.PI * 2);
      if (dayNum < world.day) {
        ctx.fillStyle = '#8fc97e';
        ctx.fill();
      } else if (dayNum === world.day) {
        ctx.fillStyle = '#ffd94d';
        ctx.fill();
        ctx.strokeStyle = '#fff8d6';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = '#fff8d6';
  ctx.fillText(`Day ${world.day} · ${SEASONS[seasonOf(world.day)].name} · Day ${dayInSeason(world.day)} of ${DAYS_PER_SEASON}`, startX + (4 * groupW + 3 * gap) / 2, 64);

  // Weather and coins, right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = world.weather === 'rainy' ? '#a9c4f5' : '#fff8d6';
  const weatherText = world.weather === 'rainy' ? 'Rainy — beds watered!' : world.weather === 'cloudy' ? 'Cloudy' : 'Sunny';
  ctx.fillText(weatherText, 1120, 34);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1140, 52, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a1e';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 1140, 56);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff8d6';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${world.coins}`, 1248, 58);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#cfe8c0';
  ctx.fillText('coins', 1248, 30);
}

/** Sidebar: seed shop, harvest basket, sell and end-day buttons, goal. */
export function drawSidebar(ctx, world, gardener) {
  ctx.fillStyle = 'rgba(47, 93, 51, 0.92)';
  roundRect(ctx, 900, 92, 356, 624, 12);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8d6';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SEED SHOP  —  click a row to plant', 916, 112);
  for (let i = 0; i < CROP_LIST.length; i += 1) {
    const id = CROP_LIST[i];
    const crop = CROPS[id];
    const row = SEED_ROWS[i];
    const selected = gardener.tool === id;
    ctx.fillStyle = selected ? 'rgba(255, 233, 168, 0.28)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    // Key badge.
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, row.x + 6, row.y + 8, 24, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#5b4632';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.key, row.x + 18, row.y + 25);
    // Name, seed count, price.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff8d6';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(crop.name, row.x + 38, row.y + 18);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText(`${crop.days}d · sells ${sellPrice(id, world.day)}c${SEASONS[seasonOf(world.day)].bonus === id ? ' ★' : ''}`, row.x + 38, row.y + 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff8d6';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`x${world.seeds[id]}`, row.x + 268, row.y + 25);
    // Buy button.
    const buy = BUY_BTNS[i];
    ctx.fillStyle = world.coins >= crop.seedPrice ? '#4e9e4a' : '#6b7a6b';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${crop.seedPrice}c`, buy.x + buy.w / 2, buy.y + 21);
  }

  // Harvest basket.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8d6';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('HARVEST BASKET', 916, 376);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#cfe8c0';
  ctx.fillText('ripe crops wait here until you sell them', 916, 394);
  let basketValue = 0;
  for (let i = 0; i < CROP_LIST.length; i += 1) {
    const id = CROP_LIST[i];
    const y = 410 + i * 24;
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath();
    ctx.arc(924, y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8d6';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(CROPS[id].name, 938, y);
    ctx.textAlign = 'right';
    ctx.fillText(`x${world.harvest[id]}`, 1180, y);
    const value = world.harvest[id] * sellPrice(id, world.day);
    basketValue += value;
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`${value}c`, 1248, y);
  }

  // Sell button.
  ctx.fillStyle = harvestCount(world) > 0 ? '#c98a2e' : '#6b7a6b';
  roundRect(ctx, SELL_BTN.x, SELL_BTN.y, SELL_BTN.w, SELL_BTN.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SELL HARVEST — ${basketValue}c  (S)`, SELL_BTN.x + SELL_BTN.w / 2, SELL_BTN.y + 24);

  // End day button.
  ctx.fillStyle = '#3f7d4a';
  roundRect(ctx, END_DAY_BTN.x, END_DAY_BTN.y, END_DAY_BTN.w, END_DAY_BTN.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('END DAY  (N)', END_DAY_BTN.x + END_DAY_BTN.w / 2, END_DAY_BTN.y + 28);

  // Festival goal.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8d6';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Harvest Festival goal: ${Math.min(world.coins, GOAL_COINS)} / ${GOAL_COINS} coins`, 916, 652);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, 916, 660, 340, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  const gw = 340 * Math.min(1, world.coins / GOAL_COINS);
  if (gw > 0) {
    roundRect(ctx, 916, 660, gw, 10, 5);
    ctx.fill();
  }

  // Tool in hand.
  ctx.fillStyle = '#cfe8c0';
  ctx.font = '13px sans-serif';
  const toolName = gardener.tool === 'can' ? 'Watering Can' : `${CROPS[gardener.tool].name} Seeds`;
  ctx.fillText(`In hand: ${toolName}`, 916, 690);
  ctx.fillText('WASD move · Space use · C can · N end day', 916, 708);
}

/** The running message, in a strip under the garden. */
export function drawMessage(ctx, world) {
  ctx.fillStyle = 'rgba(47, 93, 51, 0.92)';
  roundRect(ctx, 24, 672, 848, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8d6';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.message, 40, 697);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 22, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 720);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255, 250, 230, 0.97)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#2f5d33';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, world) {
  dim(ctx);
  panel(ctx, 340, 130, 600, 420);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f5d33';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('SPROUT HOLLOW', 640, 200);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#4a6b4a';
  ctx.fillText('A garden of your own — plant, water, harvest,', 640, 236);
  ctx.fillText('and earn 150 coins before the Harvest Festival.', 640, 260);
  ctx.textAlign = 'left';
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#333333';
  const lines = [
    '1–5  pick a seed ·  C / 0  watering can ·  click a bed to use it',
    'WASD / arrows  walk the garden ·  Space  use the tool nearby',
    'N  end the day ·  S  sell the harvest ·  P  pause ·  M  mute',
    '',
    'Crops grow only in wet soil — rain waters every bed for free.',
    'Each season pays half again for its favourite crop.',
    'Pull weeds or they choke the bed. Star Pea flowers twice!',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 400, 300 + i * 26));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f5d33';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Press Enter or click to start', 640, 510);
}

export function drawPause(ctx) {
  dim(ctx);
  panel(ctx, 440, 260, 400, 160);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f5d33';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Paused', 640, 320);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#4a6b4a';
  ctx.fillText('Press P to keep gardening', 640, 360);
}

export function drawWin(ctx, world) {
  dim(ctx);
  panel(ctx, 340, 150, 600, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f5d33';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('Harvest Festival!', 640, 220);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#4a6b4a';
  ctx.fillText(`You earned ${world.coins} coins — the festival is yours,`, 640, 262);
  ctx.fillText('and the garden of Sprout Hollow blooms all year.', 640, 290);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#2f5d33';
  ctx.fillText('Press R to plant a new year', 640, 340);
}

export function drawOver(ctx, world) {
  dim(ctx);
  panel(ctx, 340, 150, 600, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a3a2e';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('The year is over', 640, 220);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#4a6b4a';
  ctx.fillText(`You finished with ${world.coins} of ${GOAL_COINS} coins —`, 640, 262);
  ctx.fillText('the festival stall stayed empty this year.', 640, 290);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#2f5d33';
  ctx.fillText('Press R to try another year', 640, 340);
}
