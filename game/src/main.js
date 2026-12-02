// Sprout Hollow — the game itself: the loop, the screens, the mouse and
// keyboard play, and the win and loss. Run by the browser from index.html;
// ?shot=garden|water|harvest|autumn stages a screenshot scene instead of
// the title screen.
import { SEED } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createGardener, stepGardener } from './entities.js';
import {
  drawMessage, drawOver, drawPause, drawSidebar, drawTitle, drawTopBar, drawWin,
  hitBuyBtn, hitEndDayBtn, hitSeedRow, hitSellBtn,
} from './hud.js';
import { renderScene } from './render.js';
import {
  buySeed, createWorld, endDay, hasLost, hasWon, harvestPlot, plantPlot,
  pullWeed, sellHarvest, stageOf, tickWorld, waterPlot,
} from './world.js';
import { stageShot } from './shots.js';
import {
  CROP_LIST, GARDEN_X, GARDEN_Y, PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_W,
} from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

/** A whole fresh year: a new garden, a new gardener, day 1 of Spring. */
function createGame() {
  return {
    world: createWorld(SEED),
    gardener: createGardener(),
    screen: 'title', // title | play | pause | win | over
    hoverPlot: null,
    time: 0,
    silent: false,
    reset() {
      this.world = createWorld(SEED);
      this.gardener = createGardener();
      this.screen = 'play';
      this.hoverPlot = null;
      this.time = 0;
    },
  };
}

const game = createGame();

/** The bed under a point, or null. */
function plotAt(x, y) {
  for (const plot of game.world.plots) {
    const px = GARDEN_X + plot.col * (PLOT_W + PLOT_GAP_X);
    const py = GARDEN_Y + plot.row * (PLOT_H + PLOT_GAP_Y);
    if (x >= px && x <= px + PLOT_W && y >= py && y <= py + PLOT_H) return plot;
  }
  return null;
}

/** The nearest bed to the gardener, for the Space key. */
function nearestPlot() {
  let best = null;
  let bestD = Infinity;
  for (const plot of game.world.plots) {
    const px = GARDEN_X + plot.col * (PLOT_W + PLOT_GAP_X) + PLOT_W / 2;
    const py = GARDEN_Y + plot.row * (PLOT_H + PLOT_GAP_Y) + PLOT_H / 2;
    const d = Math.hypot(px - game.gardener.x, py - game.gardener.y);
    if (d < bestD) { bestD = d; best = plot; }
  }
  return bestD < 170 ? best : null;
}

/** Use the tool in hand on a bed: pull a weed, harvest what is ripe,
// plant the selected seed, or water with the can. */
function useToolOn(plot) {
  const world = game.world;
  if (!plot) return;
  if (plot.weed) {
    pullWeed(world, plot);
    return;
  }
  if (plot.crop && stageOf(plot) === 3) {
    harvestPlot(world, plot);
    return;
  }
  if (game.gardener.tool === 'can') {
    if (waterPlot(world, plot)) game.gardener.watering = 0.7;
    return;
  }
  plantPlot(world, plot, game.gardener.tool);
}

/** Play the sounds for what happened this step. */
function playEvents(events) {
  if (game.silent) return;
  for (const event of events) {
    if (event.type === 'plant') audio.plant();
    else if (event.type === 'water') audio.water();
    else if (event.type === 'harvest') audio.harvest();
    else if (event.type === 'weed') audio.weed();
    else if (event.type === 'coin') audio.coin();
    else if (event.type === 'sell') audio.coin();
    else if (event.type === 'bell') audio.bell();
  }
}

/** One simulation step: the gardener, the clicks, the day's end. */
export function updateGame(game, input, dt) {
  const world = game.world;
  tickWorld(world, dt);
  stepGardener(game.gardener, input, dt);

  // Tool selection: digit keys pick a seed, C or 0 the watering can.
  for (let i = 0; i < CROP_LIST.length; i += 1) {
    if (input.wasPressed(`seed${i + 1}`)) game.gardener.tool = CROP_LIST[i];
  }
  if (input.wasPressed('can')) game.gardener.tool = 'can';

  // Mouse: shop, basket, buttons, then the beds.
  game.hoverPlot = plotAt(input.mouseX(), input.mouseY());
  if (input.mouseClicked()) {
    const mx = input.mouseX();
    const my = input.mouseY();
    const buy = hitBuyBtn(mx, my);
    if (buy >= 0) {
      buySeed(world, CROP_LIST[buy]);
    } else if (hitSeedRow(mx, my) >= 0) {
      game.gardener.tool = CROP_LIST[hitSeedRow(mx, my)];
    } else if (hitSellBtn(mx, my)) {
      sellHarvest(world);
    } else if (hitEndDayBtn(mx, my)) {
      endDay(world);
    } else if (game.hoverPlot) {
      useToolOn(game.hoverPlot);
    }
  }
  if (input.wasPressed('use')) {
    const plot = nearestPlot();
    if (plot) useToolOn(plot);
  }
  if (input.wasPressed('endDay')) endDay(world);
  if (input.wasPressed('sell')) sellHarvest(world);

  const events = world.events.splice(0, world.events.length);
  playEvents(events);
  if (hasWon(world)) {
    game.screen = 'win';
    if (!game.silent) audio.win();
  } else if (hasLost(world)) {
    game.screen = 'over';
    if (!game.silent) audio.lose();
  }
}

/** Draw the current screen. */
function draw() {
  renderScene(ctx, game.world, game.gardener, game.hoverPlot, game.time);
  drawTopBar(ctx, game.world);
  drawSidebar(ctx, game.world, game.gardener);
  drawMessage(ctx, game.world);
  if (game.screen === 'title') drawTitle(ctx, game.world);
  else if (game.screen === 'pause') drawPause(ctx);
  else if (game.screen === 'win') drawWin(ctx, game.world);
  else if (game.screen === 'over') drawOver(ctx, game.world);
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;

  if (game.screen === 'title') {
    if (input.wasPressed('confirm') || input.mouseClicked()) {
      audio.unlock();
      game.screen = 'play';
    }
  } else if (game.screen === 'play') {
    if (input.wasPressed('pause')) {
      game.screen = 'pause';
    } else {
      updateGame(game, input, dt);
    }
  } else if (game.screen === 'pause') {
    if (input.wasPressed('pause')) game.screen = 'play';
  } else if (game.screen === 'win' || game.screen === 'over') {
    if (input.wasPressed('restart')) game.reset();
  }
  if (input.wasPressed('mute')) audio.toggleMute();

  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

// A ?shot= URL stages one screenshot scene and holds its frame.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shot, game);
  // Staging plants and harvests through the real rules, which leaves
  // floating "+1" popups mid-flight; the still frame drops them.
  game.world.floaters = [];
  draw();
  document.title = `Sprout Hollow — shot ${shot}`;
} else {
  requestAnimationFrame(frame);
}
