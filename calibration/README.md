# Rating calibration

The ratings on the Stockfish Arena sliders come from this measurement. It plays the
same games the page plays (chess.js rules, the 26-line opening book, colors alternating,
a 150-move cap, random moves mixed in by share) with Stockfish 19 lite at depth 4.

`ladder.js` plays 400 games between each pair of neighbouring settings, from a pure
random mover up to full strength, on 4 processes. `analyze.js` turns each pair's score
into a rating gap and chains the gaps from the anchor, UCI_Elo 1350 = 1350.

```
npm install
npm run ladder          # about 15 minutes on 4 cores; writes results.json
node analyze.js ./results.json
```

`results-sf19-lite-depth4.json` is the run behind the current table in `index.html`
(the `LADDER` array). Its result:

| Setting | Rating | ± |
| --- | ---: | ---: |
| random 100% | -27 (shown as 0 on the page) | 56 |
| UCI_Elo 1350, 80% random | 161 | 52 |
| UCI_Elo 1350, 60% random | 397 | 47 |
| UCI_Elo 1350, 45% random | 606 | 43 |
| UCI_Elo 1350, 30% random | 795 | 38 |
| UCI_Elo 1350, 20% random | 952 | 32 |
| UCI_Elo 1350, 10% random | 1109 | 26 |
| UCI_Elo 1350, 5% random | 1233 | 18 |
| UCI_Elo 1350 | 1350 | anchor |
| UCI_Elo 1500 | 1518 | 19 |
| UCI_Elo 1700 | 1695 | 28 |
| UCI_Elo 1900 | 1819 | 33 |
| UCI_Elo 2100 | 1841 | 38 |
| UCI_Elo 2300 | 1876 | 41 |
| UCI_Elo 2500 | 1928 | 45 |
| UCI_Elo 2700 | 1990 | 48 |
| UCI_Elo 2900 | 2089 | 52 |
| UCI_Elo 3190 | 2218 | 55 |
| full strength | 2302 | 58 |

Notes:

- The ± is one standard error, accumulated along the chain from the anchor.
- Ratings are relative to this arena. They hold at depth 4 only: a deeper search makes
  every engine setting stronger, by different amounts.
- Stockfish's UCI_Elo is calibrated for timed games. At a fixed depth of 4 its upper
  settings bunch together: UCI_Elo 1900 to 2500 span only about 110 points here.
- Rerun this after changing the engine build or the opening book.

## Deeper search at the top of the scale

Above full strength at depth 4, ratings raise the search depth. `ladder-depth.js` plays
full strength at depth N against depth N+1, for N from 4 to 15. With no strength limit
and a fixed depth, Stockfish plays the same game every time from the same position, so
each pair plays every opening line once with each color (52 games): exactly the games
the page would play. Results: `results-sf19-lite-full-by-depth.json`.

```
npm run ladder-depth    # about 10 minutes on 4 cores; writes results-depth.json
node analyze.js ./results-depth.json 2302   # chains from full strength at depth 4 = 2302 (add its ±58)
```

| Setting | Rating | ± | Step vs depth below |
| --- | ---: | ---: | --- |
| full strength, depth 4 | 2302 | 58 | |
| depth 5 | 2405 | 77 | 64.4%, +103 |
| depth 6 | 2579 | 94 | 73.1%, +173 |
| depth 7 | 2605 | 106 | 53.8%, +27 |
| depth 8 | 2746 | 118 | 69.2%, +141 |
| depth 9 | 2814 | 128 | 59.6%, +68 |
| depth 10 | 2841 | 137 | 53.8%, +27 |
| depth 11 | 2915 | 145 | 60.6%, +75 |
| depth 12 | 2976 | 153 | 58.7%, +61 |
| depth 13 | 2963 | 161 | 48.1%, -13 |
| depth 14 | 2996 | 168 | 54.8%, +34 |
| depth 15 | 2963 | 175 | 45.2%, -34 |
| depth 16 | 2969 | 181 | 51.0%, +7 |

Past depth 12 the steps are within noise of zero, so the page stops at depth 12.

