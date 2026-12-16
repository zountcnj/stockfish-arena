// Plays every adjacent pair on the ladder, GAMES each, colors alternating, across N processes.
const { fork } = require('child_process');
const fs = require('fs');
const OUT = __dirname + '/results.json';
const GAMES = +process.env.GAMES || 400, N = 4, DEPTH = 4, CAP = 150;
const L = [
  { name: 'random 100%', elo: 1350, random: 1 },
  { name: 'random 80%', elo: 1350, random: 0.8 },
  { name: 'random 60%', elo: 1350, random: 0.6 },
  { name: 'random 45%', elo: 1350, random: 0.45 },
  { name: 'random 30%', elo: 1350, random: 0.3 },
  { name: 'random 20%', elo: 1350, random: 0.2 },
  { name: 'random 10%', elo: 1350, random: 0.1 },
  { name: 'random 5%', elo: 1350, random: 0.05 },
  { name: 'UCI 1350', elo: 1350, random: 0 },
  { name: 'UCI 1500', elo: 1500, random: 0 },
  { name: 'UCI 1700', elo: 1700, random: 0 },
  { name: 'UCI 1900', elo: 1900, random: 0 },
  { name: 'UCI 2100', elo: 2100, random: 0 },
  { name: 'UCI 2300', elo: 2300, random: 0 },
  { name: 'UCI 2500', elo: 2500, random: 0 },
  { name: 'UCI 2700', elo: 2700, random: 0 },
  { name: 'UCI 2900', elo: 2900, random: 0 },
  { name: 'UCI 3190', elo: 3190, random: 0 },
  { name: 'full strength', elo: null, random: 0 }
];
const jobs = [];
for (let i = 0; i + 1 < L.length; i++) for (let g = 0; g < GAMES; g++) {
  const lowWhite = g % 2 === 0;
  jobs.push({ id: jobs.length, pair: i, lowWhite, white: lowWhite ? L[i] : L[i + 1], black: lowWhite ? L[i + 1] : L[i], depth: DEPTH, maxMoves: CAP });
}
const res = L.slice(0, -1).map(() => ({ hi: 0, n: 0 }));   // score of the stronger (i+1) setting
let next = 0, done = 0; const t0 = Date.now();
for (let k = 0; k < N; k++) {
  const w = fork(__dirname + '/worker.js');
  w.on('message', m => {
    if (!m.ready) {
      const j = jobs[m.id], hiScore = j.lowWhite ? 1 - m.whiteScore : m.whiteScore;
      res[j.pair].hi += hiScore; res[j.pair].n++;
      if (++done % 200 === 0) { console.log(done + '/' + jobs.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); fs.writeFileSync(OUT, JSON.stringify({ L, res, GAMES, DEPTH }, null, 1)); }
      if (done === jobs.length) { fs.writeFileSync(OUT, JSON.stringify({ L, res, GAMES, DEPTH }, null, 1)); console.log('DONE'); process.exit(0); }
    }
    if (next < jobs.length) w.send(jobs[next++]); else w.kill();
  });
}
