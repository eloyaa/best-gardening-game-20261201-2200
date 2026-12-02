// Sprout Hollow — screenshot scenes behind ?shot=garden|water|harvest|
// autumn. Each one plays the real rules forward from a fresh seeded world
// through the same plant/water/end-day functions real play uses, so the
// frame is what real play looks like and the same seed always gives the
// same frame. The cover shows beds at several growth stages, Pip with her
// watering can, the seed and harvest inventories, and the season calendar.
import { CROPS } from './config.js';
import { plotCenter, stageOf } from './world.js';
import { endDay, harvestPlot, plantPlot, waterPlot } from './world.js';
import { poseGardener } from './entities.js';

function stockForShot(world, coins) {
  world.coins = coins;
  world.seeds = { moonradish: 4, embercarrot: 3, starpea: 2, cloudberry: 2, gourd: 3 };
}

/** Harvest the first ripe bed of a crop, if any — weeds may have slowed
 * one bed, so never assume a fixed plot is ready. */
function harvestFirst(world, cropId) {
  const plot = world.plots.find((p) => p.crop && p.crop.id === cropId && stageOf(p) === 3);
  if (plot) harvestPlot(world, plot);
  return plot;
}

function plant(world, plotIndex, cropId) {
  plantPlot(world, world.plots[plotIndex], cropId);
}

function waterAll(world) {
  for (const plot of world.plots) {
    if (plot.crop) waterPlot(world, plot);
  }
}

function clearWeeds(world) {
  for (const plot of world.plots) plot.weed = false;
}

/** Advance `n` days, watering every planted bed each morning and pulling
 * any weed the night brought — the way a diligent player would. */
function passDays(world, n) {
  for (let i = 0; i < n; i += 1) {
    waterAll(world);
    endDay(world);
    clearWeeds(world);
  }
}

function poseBeside(game, plotIndex, dx) {
  const c = plotCenter(game.world.plots[plotIndex]);
  poseGardener(game.gardener, c.x + (dx || 130), c.y + 60, -1);
  game.gardener.watering = 0.7;
  game.world.plots[plotIndex].waterAnim = 0.9;
}

/**
 * Set `game` to the named scene and leave it on the play screen.
 * Scenes: garden (cover, day 4), water (day 2, mid-watering), harvest
 * (day 7, ripe beds and a full basket), autumn (day 17, Gourd Kings).
 */
export function stageShot(name, game) {
  const world = game.world;
  game.screen = 'play';
  game.silent = true;

  if (name === 'water') {
    stockForShot(world, 32);
    plant(world, 0, 'moonradish');
    plant(world, 1, 'embercarrot');
    plant(world, 4, 'starpea');
    plant(world, 5, 'cloudberry');
    waterAll(world);
    endDay(world); // Day 2.
    // Water only two beds: the other two stay dry and pale.
    waterPlot(world, world.plots[0]);
    waterPlot(world, world.plots[4]);
    poseBeside(game, 1, 130);
    world.message = 'Pip waters the beds — dry soil stays pale, wet soil turns dark.';
    return;
  }

  if (name === 'harvest') {
    stockForShot(world, 68);
    plant(world, 0, 'moonradish');
    plant(world, 1, 'moonradish');
    plant(world, 2, 'embercarrot');
    plant(world, 3, 'embercarrot');
    plant(world, 4, 'starpea');
    plant(world, 5, 'cloudberry');
    plant(world, 6, 'gourd');
    passDays(world, 6); // Day 7: everything ripe.
    clearWeeds(world);
    harvestFirst(world, 'moonradish');
    harvestFirst(world, 'embercarrot');
    // A fresh seedling for contrast against the ripe beds.
    plant(world, 10, 'moonradish');
    waterPlot(world, world.plots[10]);
    poseBeside(game, 6, 130);
    return;
  }

  if (name === 'autumn') {
    stockForShot(world, 112);
    plant(world, 0, 'moonradish');
    plant(world, 1, 'embercarrot');
    plant(world, 4, 'starpea');
    passDays(world, 11); // Day 12.
    clearWeeds(world);
    plant(world, 2, 'gourd');
    plant(world, 3, 'gourd');
    plant(world, 6, 'gourd');
    plant(world, 7, 'cloudberry');
    passDays(world, 5); // Day 17, Autumn day 1: Gourd Kings ripe.
    clearWeeds(world);
    plant(world, 10, 'moonradish');
    waterPlot(world, world.plots[10]);
    harvestFirst(world, 'gourd');
    poseBeside(game, 3, 130);
    return;
  }

  // Default: garden, the cover — day 4, beds at several stages.
  stockForShot(world, 47);
  plant(world, 0, 'moonradish');
  plant(world, 1, 'moonradish');
  plant(world, 2, 'embercarrot');
  plant(world, 3, 'embercarrot');
  plant(world, 4, 'starpea');
  plant(world, 5, 'cloudberry');
  plant(world, 6, 'gourd');
  passDays(world, 2); // Day 3.
  plant(world, 8, 'moonradish');
  plant(world, 9, 'embercarrot');
  passDays(world, 1); // Day 4.
  clearWeeds(world);
  harvestFirst(world, 'moonradish');
  poseBeside(game, 2, 130);
}
