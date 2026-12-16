const { L, res, GAMES, DEPTH } = require(process.argv[2] || './results-sf19-lite-depth4.json');
const FOUND = L.findIndex(x => x.name === 'UCI 1350');
// files without the UCI 1350 anchor chain from their first row, at the rating given as the second argument
const ANCHOR = FOUND >= 0 ? FOUND : 0, ANCHOR_RATING = FOUND >= 0 ? 1350 : +(process.argv[3] || 0);
const gap = r => { const p = Math.min(1 - 0.5 / r.n, Math.max(0.5 / r.n, r.hi / r.n)); return { p: r.hi / r.n, d: 400 * Math.log10(p / (1 - p)), se: 400 / Math.LN10 / (p * (1 - p)) * Math.sqrt(p * (1 - p) / r.n) }; };
const g = res.map(gap), rating = new Array(L.length), err = new Array(L.length);
rating[ANCHOR] = ANCHOR_RATING; err[ANCHOR] = 0;
for (let i = ANCHOR; i + 1 < L.length; i++) { rating[i + 1] = rating[i] + g[i].d; err[i + 1] = Math.hypot(err[i], g[i].se); }
for (let i = ANCHOR - 1; i >= 0; i--) { rating[i] = rating[i + 1] - g[i].d; err[i] = Math.hypot(err[i + 1], g[i].se); }
console.log('depth', DEPTH, '·', GAMES, 'games per step\n');
console.log('setting'.padEnd(15), 'rating'.padStart(7), '±'.padStart(5), '   step vs next: score of stronger, gap ± se');
L.forEach((x, i) => console.log(x.name.padEnd(15), String(Math.round(rating[i])).padStart(7), String(Math.round(err[i])).padStart(5),
  i < g.length && res[i].n ? '   ' + (100 * g[i].p).toFixed(1) + '% (' + res[i].n + ' g), +' + Math.round(g[i].d) + ' ± ' + Math.round(g[i].se) : ''));
module.exports = { rating, err, L };
