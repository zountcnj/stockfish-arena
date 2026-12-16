# Vendored libraries

Stockfish Arena loads these from this folder instead of a CDN.

| Files | Library | Version | License | Source |
| --- | --- | --- | --- | --- |
| `chess.js` | chess.js by Jeff Hlywa | 0.10.3 (npm `chess.js`) | BSD-2-Clause, see `chess.js-LICENSE.txt` | https://github.com/jhlywa/chess.js |
| `stockfish-19-lite-single.js`, `stockfish-19-lite-single.wasm` | Stockfish.js 19 by Nathan Rugg and Chess.com: Stockfish 19 compiled to WebAssembly, the "lite, single-threaded" flavor with a small neural network | 19.0.2 (npm `stockfish`) | GPL-3.0, see `stockfish-COPYING.txt` | https://github.com/nmrugg/stockfish.js |

All files are unmodified copies of the files in the published npm packages.
The `.js` file loads the `.wasm` file from the same folder, so keep them together,
and serve `.wasm` as `application/wasm` (GitHub Pages and most static hosts do).
The complete corresponding source for the Stockfish build is in the stockfish.js
repository above, which builds it from https://github.com/official-stockfish/Stockfish.
