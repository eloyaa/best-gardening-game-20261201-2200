// Sprout Hollow — tuning and content: crops, seasons, layout, goal.
// Five original crops on different schedules, four seasons with their own
// weather and bonus crop, twelve beds, one watering can.
export const SEED = 20261201;
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GOAL_COINS = 150;
export const DAYS_PER_SEASON = 8;
export const TOTAL_DAYS = 32;

export const SEASONS = [
  { name: 'Spring', sky: '#cfe8b4', grass: '#8fc97e', path: '#d9c49a', rain: 0.35, bonus: 'starpea' },
  { name: 'Summer', sky: '#ffedb0', grass: '#79c468', path: '#e0c48f', rain: 0.15, bonus: 'cloudberry' },
  { name: 'Autumn', sky: '#f8cd92', grass: '#a9b060', path: '#cbb27e', rain: 0.30, bonus: 'gourd' },
  { name: 'Winter', sky: '#e2ecf4', grass: '#9db8a2', path: '#cfc4ae', rain: 0.20, bonus: 'moonradish' },
];

export const CROPS = {
  moonradish: {
    id: 'moonradish', name: 'Moonradish', key: '1', days: 2, seedPrice: 2, sellPrice: 6,
    leaf: '#6fae5f', fruit: '#ddd3f2', stem: '#7cbf6a',
    blurb: 'Fast and frost-hardy. Pays best in Winter.',
  },
  embercarrot: {
    id: 'embercarrot', name: 'Ember Carrot', key: '2', days: 3, seedPrice: 3, sellPrice: 10,
    leaf: '#4e9e4a', fruit: '#f08a2e', stem: '#5da864',
    blurb: 'A steady three-day root, bright as a coal.',
  },
  starpea: {
    id: 'starpea', name: 'Star Pea', key: '3', days: 3, seedPrice: 3, sellPrice: 9, regrows: true,
    leaf: '#58a854', fruit: '#8fd14f', stem: '#6fbf5a',
    blurb: 'Pods twice: it flowers again after the first pick.',
  },
  cloudberry: {
    id: 'cloudberry', name: 'Cloudberry', key: '4', days: 4, seedPrice: 5, sellPrice: 16,
    leaf: '#3f7d5a', fruit: '#6f9be8', stem: '#4c8a68',
    blurb: 'Slow blue berries. Pays best in Summer.',
  },
  gourd: {
    id: 'gourd', name: 'Gourd King', key: '5', days: 5, seedPrice: 8, sellPrice: 26,
    leaf: '#3e7d3a', fruit: '#e8862a', stem: '#4c8f3e',
    blurb: 'Five days of patience for the biggest prize. Pays best in Autumn.',
  },
};
export const CROP_LIST = ['moonradish', 'embercarrot', 'starpea', 'cloudberry', 'gourd'];

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_W = 200;
export const PLOT_H = 176;
export const PLOT_GAP_X = 16;
export const PLOT_GAP_Y = 12;
export const GARDEN_X = 24;
export const GARDEN_Y = 98;
export const SIDEBAR_X = 900;
export const SIDEBAR_W = 356;

export const MOISTURE_DRAIN = 40;
export const WEED_CHANCE = 0.28;
export const WINTER_GROWTH = 0.5;
export const BONUS_MULT = 1.5;
