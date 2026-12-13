// Emberfin Cove — species, upgrades and tuning. One sunset, one pier, one quota.
export const W = 1280;
export const H = 720;
export const WATER_Y = 318;
export const DAY_SECONDS = 180;
export const GOAL_COINS = 600;
export const GOAL_CATCHES = 10;

// depth: 0 = surface, 1 = deep. rarity drives colour, value and fight.
export const SPECIES = [
  { id: 'minnow', name: 'Ember Minnow', rarity: 'common', depth: 0.12, weight: [0.1, 0.5], value: 6, fight: 0.5, size: 26, body: '#ffb347', belly: '#ffe3ae', fin: '#ff7a3c', pattern: 'stripe' },
  { id: 'perch', name: 'Sunset Perch', rarity: 'common', depth: 0.3, weight: [0.4, 1.4], value: 14, fight: 0.8, size: 40, body: '#ff8a5c', belly: '#ffd9a0', fin: '#e4572e', pattern: 'bars' },
  { id: 'mackerel', name: 'Copper Mackerel', rarity: 'common', depth: 0.22, weight: [0.5, 1.8], value: 18, fight: 1.0, size: 48, body: '#4fb3a9', belly: '#d8f3dc', fin: '#1d7874', pattern: 'stripe' },
  { id: 'bass', name: 'Harbour Bass', rarity: 'uncommon', depth: 0.45, weight: [1.2, 3.6], value: 34, fight: 1.4, size: 58, body: '#5b8e7d', belly: '#e9f5db', fin: '#386150', pattern: 'spots' },
  { id: 'trout', name: 'Lantern Trout', rarity: 'uncommon', depth: 0.55, weight: [0.9, 2.8], value: 42, fight: 1.5, size: 54, body: '#7fb069', belly: '#fff3b0', fin: '#588157', pattern: 'spots' },
  { id: 'koi', name: 'Paper Koi', rarity: 'rare', depth: 0.35, weight: [1.5, 4.2], value: 85, fight: 1.7, size: 62, body: '#fff1d6', belly: '#ffffff', fin: '#ef476f', pattern: 'patch' },
  { id: 'eel', name: 'Velvet Eel', rarity: 'rare', depth: 0.82, weight: [1.8, 5.0], value: 96, fight: 2.0, size: 78, body: '#5a4a8a', belly: '#b8a9e8', fin: '#3d2f63', pattern: 'stripe' },
  { id: 'tuna', name: 'Bluefin Runner', rarity: 'rare', depth: 0.5, weight: [4, 11], value: 130, fight: 2.4, size: 84, body: '#2a6f97', belly: '#caf0f8', fin: '#123c5c', pattern: 'stripe' },
  { id: 'ray', name: 'Moon Ray', rarity: 'epic', depth: 0.78, weight: [5, 14], value: 210, fight: 2.6, size: 96, body: '#8e7cc3', belly: '#e6def7', fin: '#5f4b9e', pattern: 'spots' },
  { id: 'gold', name: 'Gilded Carp', rarity: 'epic', depth: 0.62, weight: [3, 8], value: 260, fight: 2.2, size: 70, body: '#ffd60a', belly: '#fff3b0', fin: '#f77f00', pattern: 'scales' },
  { id: 'ghost', name: 'Ghost Angler', rarity: 'legendary', depth: 0.92, weight: [6, 16], value: 480, fight: 3.2, size: 92, body: '#caf0f8', belly: '#ffffff', fin: '#48cae4', pattern: 'glow' },
  { id: 'ember', name: 'Emberfin', rarity: 'legendary', depth: 0.7, weight: [4, 10], value: 650, fight: 3.0, size: 80, body: '#ff5400', belly: '#ffcf56', fin: '#9e2b25', pattern: 'glow' },
];

export const RARITY_COLOR = {
  common: '#cfe8d8', uncommon: '#7bf1a8', rare: '#4cc9f0', epic: '#c77dff', legendary: '#ffd60a',
};

export const UPGRADES = [
  { id: 'rod', name: 'Cedar Rod', desc: 'Reel 25% faster', base: 60 },
  { id: 'bait', name: 'Glow Bait', desc: 'Bites sooner, rarer fish', base: 50 },
  { id: 'line', name: 'Silk Line', desc: 'Tension rises slower', base: 55 },
];

export function upgradeCost(level, base) {
  return Math.round(base * Math.pow(1.9, level));
}
