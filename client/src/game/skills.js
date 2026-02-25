// XP table and level calculations for Veilmoor

// Level 100+ softcap: each level's XP increment grows ~10% per level above 99.
export function xpForLevel(level) {
  let xp = 0;
  for (let l = 1; l < level; l++) {
    let increment = Math.floor(l + 300 * Math.pow(2, l / 7));
    if (l >= 100) {
      increment = Math.floor(increment * Math.pow(1.1, l - 99));
    }
    xp += increment;
  }
  return Math.floor(xp / 4);
}

export function levelFromXp(xp) {
  for (let lvl = 1; lvl <= 500; lvl++) {
    if (xp < xpForLevel(lvl + 1)) return lvl;
  }
  return 500;
}

export function xpProgressPercent(xp) {
  const level = levelFromXp(xp);
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return ((xp - current) / (next - current)) * 100;
}

export function xpToNextLevel(xp) {
  const level = levelFromXp(xp);
  return xpForLevel(level + 1) - xp;
}

export const SKILL_DISPLAY = {
  mining:     { label: 'Mining',     icon: '⛏️' },
  woodcutting:{ label: 'Woodcut',    icon: '🪓' },
  smithing:   { label: 'Smithing',   icon: '🔨' },
  fishing:    { label: 'Fishing',    icon: '🎣' },
  cooking:    { label: 'Cooking',    icon: '🍳' },
  attack:     { label: 'Attack',     icon: '⚔️' },
  strength:   { label: 'Strength',   icon: '💪' },
  defence:    { label: 'Defence',    icon: '🛡️' },
  hitpoints:  { label: 'Hitpoints',  icon: '❤️' },
};
