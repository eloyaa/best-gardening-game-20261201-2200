// Sprout Hollow — the gardener: Pip, a small gardener with a straw hat and
// a watering can always in hand. Walks the beds, faces where she goes.
import { GARDEN_X, GARDEN_Y, PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_W } from './config.js';
import { clamp } from './random.js';

const SPEED = 260;
const MIN_X = GARDEN_X + 20;
const MAX_X = GARDEN_X + 4 * PLOT_W + 3 * PLOT_GAP_X - 20;
const MIN_Y = GARDEN_Y + 16;
const MAX_Y = GARDEN_Y + 3 * PLOT_H + 2 * PLOT_GAP_Y - 10;

export function createGardener() {
  return {
    x: GARDEN_X + PLOT_W / 2,
    y: GARDEN_Y + PLOT_H + PLOT_GAP_Y + PLOT_H / 2,
    facing: 1, // 1 right, -1 left
    walking: false,
    walkPhase: 0,
    watering: 0, // seconds left of the watering pose
    tool: 'can', // 'can' or a crop id
  };
}

/** Move with the input vector; face the way she walks. */
export function stepGardener(gardener, input, dt) {
  const v = input.moveVector();
  gardener.walking = v.x !== 0 || v.y !== 0;
  if (v.x !== 0) gardener.facing = v.x > 0 ? 1 : -1;
  gardener.x = clamp(gardener.x + v.x * SPEED * dt, MIN_X, MAX_X);
  gardener.y = clamp(gardener.y + v.y * SPEED * dt, MIN_Y, MAX_Y);
  if (gardener.walking) gardener.walkPhase += dt * 10;
  if (gardener.watering > 0) gardener.watering = Math.max(0, gardener.watering - dt);
}

/** Snap the gardener beside a bed, facing it, can in hand. */
export function poseGardener(gardener, x, y, facing) {
  gardener.x = clamp(x, MIN_X, MAX_X);
  gardener.y = clamp(y, MIN_Y, MAX_Y);
  gardener.facing = facing || 1;
  gardener.walking = false;
  gardener.walkPhase = 0;
  gardener.tool = 'can';
}
