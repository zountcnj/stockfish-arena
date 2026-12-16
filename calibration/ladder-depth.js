// Full strength at increasing depth: every book line with both colors, once per adjacent pair (the games are deterministic).
const { fork } = require('child_process'); const fs = require('fs');
const N = 4, CAP = 150, FROM = 4, TO = +process.env.TO || 16, BOOKS = 26;
const L = []; for (let d = FROM; d <= TO; d++) L.push({ name: 'full d' + d, elo: null, random: 0, depth: d });
const jobs = [];
for (let i = 0; i + 1 < L.length; i++) for (let b = 0; b < BOOKS; b++) for (const lowWhite of [true, false])
  jobs.push({ id: jobs.length, pair: i, lowWhite, book: b, white: lowWhite ? L[i] : L[i + 1], black: lowWhite ? L[i + 1] : L[i], depth: 4, maxMoves: CAP });
// deepest pairs first, so the slow games start early
jobs.sort((a, b) => b.pair - a.pair);
const res = L.slice(0, -1).map(() => ({ hi: 0, n: 0 }));
let next = 0, done = 0; const t0 = Date.now();
const save = () => fs.writeFileSync(__dirname + '/results-depth.json', JSON.stringify({ L, res, GAMES: BOOKS * 2, DEPTH: 'per rung' }, null, 1));
for (let k = 0; k < N; k++) {
  const w = fork(__dirname + '/worker.js');
  w.on('message', m => {
    if (!m.ready) {
      const j = jobs.find(x => x.id === m.id), hiScore = j.lowWhite ? 1 - m.whiteScore : m.whiteScore;
      res[j.pair].hi += hiScore; res[j.pair].n++;
      if (++done % 52 === 0) { console.log(done + '/' + jobs.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); save(); }
      if (done === jobs.length) { save(); console.log('DONE'); process.exit(0); }
    }
    if (next < jobs.length) w.send(jobs[next++]); else w.kill();
  });
}
