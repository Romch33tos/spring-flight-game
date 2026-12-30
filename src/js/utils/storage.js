export const STORAGE_KEYS = {
  muted: 'forest_muted',
  bird: 'forest_bird',
  acc: 'forest_acc',
  stats: 'forest_stats_v2'
};

export function loadStats() {
  const def = { overall: 0, titmouse: 0, sparrow: 0, bullfinch: 0, nuthatch: 0, treats: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.stats));
    if (s) return { ...def, ...s };
  } catch (e) {}
  return def;
}

export function saveStats(stats) {
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
}
