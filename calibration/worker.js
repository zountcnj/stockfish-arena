// One engine process: plays games on request, same rules as the page's runtime.
const { Chess } = require('../vendor/chess.js');
const SF = require('stockfish')('lite-single', null);
const BOOK = [
  ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5 a6'], ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4 Bc5'], ['Petrov Defence', 'e4 e5 Nf3 Nf6'],
  ['Scotch Game', 'e4 e5 Nf3 Nc6 d4 exd4'], ['Vienna Game', 'e4 e5 Nc3 Nf6'], ["King's Gambit", 'e4 e5 f4 exf4'],
  ['Open Sicilian', 'e4 c5 Nf3 d6 d4 cxd4'], ['Sicilian, Sveshnikov', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5'], ['Sicilian, Alapin', 'e4 c5 c3 d5'],
  ['French Defence', 'e4 e6 d4 d5'], ['Caro-Kann', 'e4 c6 d4 d5'], ['Scandinavian', 'e4 d5 exd5 Qxd5'],
  ['Pirc Defence', 'e4 d6 d4 Nf6'], ['Modern Defence', 'e4 g6 d4 Bg7'], ['Alekhine Defence', 'e4 Nf6 e5 Nd5'],
  ["Queen's Gambit Declined", 'd4 d5 c4 e6'], ['Slav Defence', 'd4 d5 c4 c6'], ["Queen's Gambit Accepted", 'd4 d5 c4 dxc4'],
  ['Nimzo-Indian', 'd4 Nf6 c4 e6 Nc3 Bb4'], ["King's Indian", 'd4 Nf6 c4 g6 Nc3 Bg7'], ["Queen's Indian", 'd4 Nf6 c4 e6 Nf3 b6'],
  ['London System', 'd4 d5 Nf3 Nf6 Bf4'], ['Dutch Defence', 'd4 f5 g3 Nf6'], ['Trompowsky', 'd4 Nf6 Bg5 Ne4'],
  ['English Opening', 'c4 e5 Nc3 Nf6'], ['Réti Opening', 'Nf3 d5 g3 Nf6']
];
let waiters = [];
SF.listener = l => { for (let i = 0; i < waiters.length; i++) if (waiters[i].t(l)) { waiters.splice(i, 1)[0].r(l); return; } };
const ask = (c, t) => new Promise(r => { waiters.push({ t, r }); SF.processCommand(c); });
const tell = c => SF.processCommand(c);
let last = null;
// side: { elo: number|null (null = no limit, full strength), random: 0..1 }
function setStrength(s) {
  const key = String(s.elo); if (key === last) return; last = key;
  if (s.elo == null) tell('setoption name UCI_LimitStrength value false');
  else { tell('setoption name UCI_LimitStrength value true'); tell('setoption name UCI_Elo value ' + s.elo); }
}
function randomMove(c) { const ms = c.moves(); return c.move(ms[Math.floor(Math.random() * ms.length)]); }
async function play(white, black, depth, maxMoves, bookIndex) {
  const c = new Chess(), moves = [];
  const line = BOOK[bookIndex != null ? bookIndex : Math.floor(Math.random() * BOOK.length)];
  line[1].split(' ').forEach(san => { const m = c.move(san); moves.push(m.from + m.to + (m.promotion || '')); });
  tell('ucinewgame'); await ask('isready', l => l === 'readyok');
  while (!c.game_over() && c.history().length < maxMoves * 2) {
    const side = c.turn() === 'w' ? white : black;
    let mv;
    if (side.random > 0 && Math.random() < side.random) mv = randomMove(c);
    else {
      setStrength(side); tell('position startpos moves ' + moves.join(' '));
      const l = await ask('go depth ' + (side.depth || depth), l => l.startsWith('bestmove'));
      const u = l.split(/\s+/)[1] || '';
      mv = u.length >= 4 ? c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }) : null;
      if (!mv) mv = randomMove(c);
    }
    moves.push(mv.from + mv.to + (mv.promotion || ''));
  }
  if (c.in_checkmate()) return c.turn() === 'w' ? 0 : 1;   // white's score
  return 0.5;
}
(async () => {
  await ask('uci', l => l === 'uciok'); await ask('isready', l => l === 'readyok');
  process.on('message', async job => {
    const s = await play(job.white, job.black, job.depth, job.maxMoves, job.book);
    process.send({ id: job.id, whiteScore: s });
  });
  process.send({ ready: true });
})();
