# Caro "Hell" level — engines, book and data

The hell level (`Địa ngục`) is played by engines that run in the browser. For each machine move
`src/services/caro-tengen/player.ts` tries, in this order:

1. a **lesson** from an earlier lost game, then the **opening book** (blocked-ends rule only);
2. **Rapfi** (WebAssembly, both rules): the engine that plays almost every move;
3. **Tengen** (WebAssembly) while Rapfi is still downloading, when Rapfi does not answer or
   fails, or where it cannot run;
4. the **hard search** (`search`), when Tengen has no answer either.

The offline tools here build and measure the opening book, measure the level, fetch the games
stored from the deployed site and check the phone behaviour. Their local data is in `ml-data/`
(gitignored).

An earlier fallback, a small network trained here, was removed with its training scripts; the
Tengen SPRT script and its balanced openings went with them. All are in git history up to
`4856d24`.

## Rapfi and Tengen: the engines the hell level plays

Both engines are compiled to WebAssembly. The site sends cross-origin isolation headers
(`next.config.ts`) so they can search on several threads.

- **[Rapfi](https://github.com/dhbloo/rapfi)** (GPL-3.0, `public/engines/rapfi/`, with its NOTICE,
  licence and our patch) plays both rules, thinking 2 s a move (`RAPFI_TURN_MS`). Our patch adds a
  caro rule (`INFO rule 8`) for the blocked-ends rule. The free rule uses Rapfi's own network. The
  blocked-ends rule plays the **classical evaluation**: the caro network of
  `public/models/caro-rapfi/` is switched off (`CARO_NETWORK_ENABLED` in
  `src/services/caro-rapfi/browser.ts`), because the shipped one loses to the classical evaluation
  since the rule fix. When Rapfi has not answered 6 s after its time, Tengen plays that move; Rapfi
  plays again once its late answer arrives.
- **[Tengen](https://github.com/SXKA/tengen)** (GPL-3.0, `public/engines/tengen/`) also plays
  the easy, medium and hard levels on boards above 3x3, with a depth cap per level
  (`src/services/caro-tengen/levels.ts`). For the hell level it is the
  fallback. It is small and ready in a moment, so it plays the first moves while Rapfi's files
  download, and it takes over when Rapfi fails or cannot run.
  `src/services/caro-tengen/engine.ts` picks its thread count and measures the device to set its
  time per move.

The `source` of each move in the stored games (below) tells which part played it: a game with
`tengen` moves is one where Rapfi was missing at that moment.

The tools below run the engines natively (built into `ml-data/engines/bin/`).

### Measuring the defence

Under the blocked-ends rule the side that moves first wins almost every engine game from a
near-empty board (80/80 in a test), so plain matches cannot tell two builds apart. Measure how
well the machine defends instead:

- **Defence when moving second** (the hell level's usual situation): the defender always moves
  second against Tengen with more time, whose first moves are random cells near the stones.

  ```bash
  node --import tsx scripts/caro-hell/defense-match.ts --defender tengen-book --defender-time 1000 --attacker-time 4000 --size 15 --games 40
  ```

`tengen-book` is Tengen behind the opening book. The blocked-ends hell level as the browser
plays it is `rapfi-classical-book`: the book, then Rapfi with its classical evaluation. The
variant `rapfi-caro-book` adds the caro network (`rapfi-caro` copies `public/models/caro-rapfi/`
next to the native Rapfi), which the browser has switched off. To compare two books, pass
`--book <file>`; lost games go to `ml-data/caro-hell/defense/` with the defender's last book move:

```bash
nice node --import tsx scripts/caro-hell/defense-match.ts --defender rapfi-classical-book --attacker rapfi-classical --size 20 --games 40 --workers 2
```

### The opening book

`opening-book.ts` builds `public/models/caro-book/opening-block.json` with a long native search of
Rapfi: by default with the caro network (`--engine rapfi-caro`), or with its classical evaluation
(`--engine rapfi-classical`, which is what the browser plays while the network is switched off)
or with Tengen (`--engine tengen`). The `meta` of the book file records the engine and settings
that built it. Each entry keeps the moves within `--margin` of the best (multi-PV), one of which
the machine picks at random, so a line that beat it once does not win again:

```bash
nice node --import tsx scripts/caro-hell/opening-book.ts --depth 3 --radius 2 --time 5000 --threads 2 --workers 3
```

When the machine moves second, a player who moves first and plays well wins, so its first two
replies decide how hard that win is to find. `book-deepen.ts` re-chooses them with longer
searches (30 s for the candidates, 15 s for the player's answer to each), preferring replies the
player has no forced win against; run `opening-book.ts` again afterwards to fill in the
positions they lead to. `book-check.ts` measures a book where it ends (matches cannot: moving
first wins almost every engine game here):

```bash
nice node --import tsx scripts/caro-hell/book-deepen.ts --stones 3
nice node --import tsx scripts/caro-hell/book-check.ts --player strong --samples 60
```

### Attacking the hell level

`hell-attack.ts` plays a stronger Rapfi (4 s a move) first against the hell level as the browser
plays it (`rapfi-classical-book`, 2 s, 1 thread), with random near-best choices for its first
moves; games are appended to `ml-data/caro-hell/attack/games.jsonl` and a rerun goes on until
`--games` are stored. `hell-attack-report.ts` prints the analysis and saves it next to the games
for later comparison:

- `analysis.json`: summary, opening tree and every game in cell names (latest run);
- `mistakes.jsonl`: per won game, the position before the hell move that let the attacker first
  see a forced win, that move, its source (`book` or `engine`) and the attacker's reply. Moves are
  turned so the machine's first reply is j10. These are the positions to give a longer search
  (new book entries) when making the level stronger;
- `history.jsonl`: one summary line per report, with the opening book's hash, to compare the
  attacker's win rate before and after a new book or engine setting.

```bash
nice -n 15 node --import tsx scripts/caro-hell/hell-attack.ts --games 150 --workers 3
node --import tsx scripts/caro-hell/hell-attack-report.ts --plies 5
```

The plan for further work is in `docs/plans/caro-tengen-roadmap.md`.

## Games from the deployed site

Finished hell-level games are posted anonymously (moves, rule, result only) to `/api/caro/games`
and stored in a Vercel Blob store, one file per game: `caro-games/<hash>.json`.

Each game also carries a `timing` record, to find what makes the machine slow on players'
devices:

- the device kind (`ios`, `android` or `desktop`; nothing else about it) and the thread count;
- when each engine finished loading (`loaded`, in ms after the level was picked; -1 means it
  failed);
- every machine move: its time as the player waited for it, which part chose it (`lesson`,
  `book`, `rapfi`, `tengen` (Rapfi was not there to answer) or `search` (the hard search, when
  Tengen had no answer)), and whether the previous game was still being analysed
  meanwhile.

A game the player left (page closed or hidden) after a machine move of 10 s or more is posted
too, unfinished. Such a game has `winner: null`, and `timing.waitingMs` holds how long the
unanswered move had waited.

1. Vercel dashboard → Storage → Create → Blob, **private**, connected to the project. Vercel sets
   `BLOB_STORE_ID` and signs in with OIDC (older stores set `BLOB_READ_WRITE_TOKEN`). With
   neither, the route answers 404 and stores nothing.
2. Download them: `vercel env pull .env.local`, then `pnpm caro:fetch-games` (into
   `ml-data/caro-games/prod/`; games already there are skipped). The OIDC token expires after a
   few hours: pull again.

## Checking the machine on phones

`docs/plans/caro-mobile-risks.md` lists what made the machine slow or stuck on phones and the
checks K0-K7 and K9 that prove each one gone. The browser checks (K1-K7, K9) drive Chrome with a phone's
screen and user agent against a production build:

```bash
pnpm build && pnpm exec next start -p 3007
taskpolicy -b pnpm caro:mobile-check --slow-cpu --baseline-url https://the-deployed-site   # all, ~30 min
pnpm caro:mobile-check --only K9      # the interface delay, on the normal cores
taskpolicy -b pnpm caro:mobile-check --slow-cpu --only K1,K3
```

`taskpolicy -b` keeps Chrome on the efficiency cores, nearer a phone, but there headless Chrome,
which draws pages on the CPU, shows long tasks on any page (even without the engines), so
`--slow-cpu` reports K9's interface delay without judging it. Each check prints ĐẠT
(passed), TRƯỢT (failed) or BỎ QUA (skipped) with its numbers; `--baseline-url` gives K5 the
build to compare memory with. Set `CHROME_PATH` when Chrome is not in `/Applications`.
