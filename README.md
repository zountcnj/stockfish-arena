# Stockfish Arena

Pit two Stockfish engines of chosen strength, or a random mover, against each other
for up to 10,000 games in your browser, and watch the wins, draws and losses tally live.
Replay any game move by move, with sliding pieces and board sounds, and copy it as PGN.

Everything runs in the browser: Stockfish 19 as WebAssembly, one engine per CPU core
(up to 8), with nothing sent to a server.

## Ratings

Player strength is set on a rough chess.com-style scale from 100 to 3000. The gaps between
settings are measured: thousands of games between neighbouring settings, chained into one
scale (see [`calibration/`](calibration/)). The conversion to chess.com-like numbers is a
rough estimate, not a calibration against chess.com players. Above full strength at depth 4,
higher ratings search deeper, up to depth 12.

## Running it locally

The engine runs in web workers, so the page has to be served over HTTP; opening
`index.html` straight from disk falls back to a single, slower engine.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Credits and licenses

- [Stockfish](https://stockfishchess.org/), via the [Stockfish.js](https://github.com/nmrugg/stockfish.js)
  WebAssembly build: GPL v3 (`vendor/stockfish-COPYING.txt`)
- [chess.js](https://github.com/jhlywa/chess.js): BSD 2-clause (`vendor/chess.js-LICENSE.txt`)
- Piece artwork by Colin M.L. Burnett: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

See [`vendor/README.md`](vendor/README.md) for versions and sources.
