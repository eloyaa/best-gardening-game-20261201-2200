// Sprout Hollow — the garden's state and rules: beds, crops, water, weeds,
// seasons, weather, the shop and the harvest festival goal. Every random
// draw comes from the seeded rng, so the same seed always plays the same.
import {
  BONUS_MULT, CROP_LIST, CROPS, DAYS_PER_SEASON, GARDEN_X, GARDEN_Y, GOAL_COINS,
  MOISTURE_DRAIN, PLOT_COLS, PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_ROWS, PLOT_W,
  SEASONS, TOTAL_DAYS, WEED_CHANCE, WINTER_GROWTH,
} from './config.js';
import { chance, mulberry32 } from './random.js';

export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonName(day) {
  return SEASONS[seasonOf(day)].name;
}

/** Stage 0 seed, 1 sprout, 2 growing, 3 ready — from days of growth. */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop.id];
  if (plot.crop.growth >= crop.days) return 3;
  if (plot.crop.growth >= (crop.days * 2) / 3) return 2;
  if (plot.crop.growth >= crop.days / 3) return 1;
  return 0;
}

/** Sell price of one crop, with the season's bonus crop paying half again. */
export function sellPrice(cropId, day) {
  const crop = CROPS[cropId];
  const bonus = SEASONS[seasonOf(day)].bonus === cropId;
  return bonus ? Math.round(crop.sellPrice * BONUS_MULT) : crop.sellPrice;
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    for (let col = 0; col < PLOT_COLS; col += 1) {
      plots.push({ row, col, crop: null, moisture: 0, weed: false, waterAnim: 0, popAnim: 0 });
    }
  }
  return {
    seed,
    rng,
    day: 1,
    weather: 'sunny', // sunny | rainy | cloudy
    coins: 20,
    seeds: { moonradish: 2, embercarrot: 2, starpea: 1, cloudberry: 0, gourd: 0 },
    harvest: { moonradish: 0, embercarrot: 0, starpea: 0, cloudberry: 0, gourd: 0 },
    plots,
    message: 'Plant something! Pick a seed (1-5), click a bed.',
    floaters: [],
    events: [],
  };
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color: color || '#fff8d6', life: 1.2 });
}

export function plotCenter(plot) {
  return {
    x: GARDEN_X + plot.col * (PLOT_W + PLOT_GAP_X) + PLOT_W / 2,
    y: GARDEN_Y + plot.row * (PLOT_H + PLOT_GAP_Y) + PLOT_H / 2,
  };
}

/** Plant a seed in an empty bed. Returns true when it took. */
export function plantPlot(world, plot, cropId) {
  if (plot.crop || plot.weed) return false;
  if ((world.seeds[cropId] || 0) <= 0) {
    world.message = `No ${CROPS[cropId].name} seeds left — buy more in the shop.`;
    return false;
  }
  world.seeds[cropId] -= 1;
  plot.crop = { id: cropId, growth: 0, regrown: false };
  plot.moisture = Math.max(plot.moisture, 25);
  const c = plotCenter(plot);
  addFloater(world, c.x, c.y - 40, CROPS[cropId].name, '#dff5c0');
  world.events.push({ type: 'plant' });
  world.message = `${CROPS[cropId].name} planted — water it so it grows.`;
  return true;
}

/** Water a bed: moisture to full, growth resumes. */
export function waterPlot(world, plot) {
  if (!plot.crop && !plot.weed) {
    plot.moisture = 100;
    world.events.push({ type: 'water' });
    return true;
  }
  if (plot.moisture >= 100 && plot.crop) {
    world.message = 'That bed is already soaked.';
    return false;
  }
  plot.moisture = 100;
  plot.waterAnim = 0.9;
  world.events.push({ type: 'water' });
  return true;
}

/** Harvest a ready crop. Star Pea flowers again once; the rest clear. */
export function harvestPlot(world, plot) {
  if (!plot.crop || stageOf(plot) < 3) return false;
  const crop = CROPS[plot.crop.id];
  world.harvest[plot.crop.id] += 1;
  const c = plotCenter(plot);
  addFloater(world, c.x, c.y - 40, `+1 ${crop.name}`, '#ffe9a8');
  plot.popAnim = 0.6;
  world.events.push({ type: 'harvest' });
  if (crop.regrows && !plot.crop.regrown) {
    plot.crop.regrown = true;
    plot.crop.growth = crop.days / 2;
    plot.moisture = Math.max(plot.moisture, 30);
    world.message = `${crop.name} will flower again — keep watering it.`;
  } else {
    plot.crop = null;
    plot.moisture = 20;
    world.message = `${crop.name} harvested! Sell it with S or the Sell button.`;
  }
  return true;
}

/** Pull a weed out of a bed. */
export function pullWeed(world, plot) {
  if (!plot.weed) return false;
  plot.weed = false;
  const c = plotCenter(plot);
  addFloater(world, c.x, c.y - 40, 'Weed pulled!', '#cfe8ff');
  world.events.push({ type: 'weed' });
  world.message = 'Weed pulled — that bed can grow again.';
  return true;
}

/** Buy one seed of a crop with coins. */
export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedPrice) {
    world.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`;
    return false;
  }
  world.coins -= crop.seedPrice;
  world.seeds[cropId] += 1;
  world.events.push({ type: 'coin' });
  world.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice}c.`;
  return true;
}

/** Sell the whole harvest basket at the season's prices. */
export function sellHarvest(world) {
  let total = 0;
  let count = 0;
  for (const id of CROP_LIST) {
    const n = world.harvest[id];
    if (n > 0) {
      total += n * sellPrice(id, world.day);
      count += n;
      world.harvest[id] = 0;
    }
  }
  if (count === 0) {
    world.message = 'Nothing to sell — harvest a ripe crop first.';
    return 0;
  }
  world.coins += total;
  world.events.push({ type: 'sell' });
  world.message = `Sold ${count} crops for ${total} coins!`;
  return total;
}

export function harvestCount(world) {
  return CROP_LIST.reduce((sum, id) => sum + world.harvest[id], 0);
}

export function hasWon(world) {
  return world.coins >= GOAL_COINS;
}

export function hasLost(world) {
  return world.day > TOTAL_DAYS && !hasWon(world);
}

/**
 * End the day: crops grow where the soil is wet, moisture drains, the
 * weather rolls for tomorrow, a weed may sprout, and the season turns.
 * Returns the events of the night for sound and the dawn summary.
 */
export function endDay(world) {
  const season = SEASONS[seasonOf(world.day)];
  const growthRate = season.name === 'Winter' ? WINTER_GROWTH : 1;
  let grew = 0;
  let ripened = 0;
  for (const plot of world.plots) {
    if (plot.crop && !plot.weed && plot.moisture > 0) {
      const before = stageOf(plot);
      plot.crop.growth += growthRate;
      if (stageOf(plot) > before) grew += 1;
      if (stageOf(plot) === 3 && before < 3) ripened += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRAIN);
    plot.waterAnim = 0;
  }
  world.day += 1;
  if (world.day > TOTAL_DAYS) {
    world.events.push({ type: 'bell' });
    world.message = hasWon(world)
      ? 'The Harvest Festival is yours!'
      : 'The year is over — the festival passed by.';
    return { grew, ripened, rained: false };
  }
  // Tomorrow's weather from the seeded rng.
  const roll = world.rng();
  const nextSeason = SEASONS[seasonOf(world.day)];
  world.weather = roll < nextSeason.rain ? 'rainy' : roll < nextSeason.rain + 0.35 ? 'cloudy' : 'sunny';
  let rained = false;
  if (world.weather === 'rainy') {
    rained = true;
    for (const plot of world.plots) plot.moisture = 100;
  }
  // A weed may sprout on a planted bed.
  if (chance(world.rng, WEED_CHANCE)) {
    const planted = world.plots.filter((p) => p.crop && !p.weed);
    if (planted.length > 0) {
      const victim = planted[Math.floor(world.rng() * planted.length)];
      victim.weed = true;
      world.message = `A weed sprouted on a ${CROPS[victim.crop.id].name} bed!`;
      world.events.push({ type: 'weedIn' });
    }
  }
  world.events.push({ type: 'bell' });
  const bits = [];
  if (grew > 0) bits.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
  if (ripened > 0) bits.push(`${ripened} ripe for harvest`);
  if (rained) bits.push('rain watered every bed');
  world.message = bits.length > 0
    ? `Day ${world.day} — ${seasonName(world.day)}: ${bits.join(', ')}.`
    : `Day ${world.day} — ${seasonName(world.day)}. Water the dry beds!`;
  return { grew, ripened, rained };
}

/** One frame of housekeeping: floaters fade, water animation decays. */
export function tickWorld(world, dt) {
  for (let i = world.floaters.length - 1; i >= 0; i -= 1) {
    const f = world.floaters[i];
    f.life -= dt;
    f.y -= 18 * dt;
    if (f.life <= 0) world.floaters.splice(i, 1);
  }
  for (const plot of world.plots) {
    if (plot.waterAnim > 0) plot.waterAnim = Math.max(0, plot.waterAnim - dt);
    if (plot.popAnim > 0) plot.popAnim = Math.max(0, plot.popAnim - dt);
  }
}
