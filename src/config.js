export const CONFIG = {
  version: '0.5.2-webxr-cache-overlay-fix',
  weapon: { magazine: 12, reserve: 72, fireDelay: 180, reloadMs: 1250, damage: { head: 100, torso: 45, limb: 24 } },
  player: { health: 100, attackDamage: 14, attackCooldown: 1.15 },
  types: {
    classic: { label: 'Classico', speed: 0.70, hp: 100, height: 1.78, scale: 1, score: 100, color: 0x7d8a70 },
    runner:  { label: 'Corridore', speed: 1.60, hp: 82, height: 1.70, scale: .96, score: 160, color: 0x8f6e63 },
    giant:   { label: 'Gigante', speed: 0.50, hp: 280, height: 2.08, scale: 1.18, score: 320, color: 0x69716b }
  },
  waves: [
    ['classic','classic','classic'],
    ['classic','classic','classic','classic','classic'],
    ['classic','runner','classic','classic','runner','classic','runner'],
    ['runner','classic','classic','runner','classic','runner','classic','runner','classic'],
    ['giant','classic','runner','classic','runner','classic','giant','runner','classic','classic','runner','classic']
  ],
  maxActive: { low: 4, medium: 6, high: 7 },
  spawn: { minRadius: 4.5, maxRadius: 8, interval: 1.45, behindChance: .25 },
  quality: {
    low: { pixelRatio: 1, shadows: false, segments: 8, maxLights: 0 },
    medium: { pixelRatio: 1.35, shadows: true, segments: 12, maxLights: 1 },
    high: { pixelRatio: 1.8, shadows: true, segments: 18, maxLights: 1 }
  }
};

export const loadSettings = () => {
  const defaults = { quality: 'medium', radius: 1.5, sound: true, horror: true };
  try { return { ...defaults, ...JSON.parse(localStorage.getItem('nightshot-settings') || '{}') }; }
  catch { return defaults; }
};

export const saveSettings = settings => {
  try { localStorage.setItem('nightshot-settings', JSON.stringify(settings)); } catch {}
};
