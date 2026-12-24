# Experiment Web

Where I try out web ideas: a few games, a simulator and a blog. Built with **Next.js 16**
(App Router), **React 19**, **TypeScript**, **Tailwind CSS 4** and **shadcn/ui**; state is managed
with **Zustand** and **XState**. The UI is available in Vietnamese and English.

## What's inside

- **Caro**: play a friend on the same machine, play online over WebRTC, or take on the computer at
  four levels. The Hell level runs caro engines (Rapfi, Tengen) in WebAssembly right in the browser,
  and also supports the blocked-both-ends rule.
- **Pikachu**: the classic tile-connecting game, with a score and combos.
- **Sudoku**: four difficulties, a daily puzzle and hints that explain themselves.
- **Snake**: three speeds, solid or wrap-around walls, saved high scores.
- **Blocks**: stack falling blocks to clear lines, with a hold slot and a ghost piece showing where
  the block will land.
- **Process**: a process scheduling (MLFQ) simulator with CPU cores, logs and the process life cycle.
- **Mermaid**: a diagram editor where flowcharts are edited on the drawing itself.
- **Blog**: a master's thesis, documentation for the `@peter-present/format-number` library and a
  guide to solving the 3x3 Rubik's Cube.

For the directory layout and code conventions, see
[docs/project-context.md](docs/project-context.md) and [AGENTS.md](AGENTS.md).

## Running locally

Requires Node.js 20+ and pnpm (`corepack enable` to use the exact version in `packageManager`).

```bash
pnpm install
cp .env-example .env   # fill in the required variables
pnpm dev               # http://localhost:3007
```

To try online caro, also run the signaling server in another terminal, then open two tabs: in one,
click **Host** to get a room code; in the other, click **Guest** and enter the code. The host can
also copy an invite link (`/caro?room=CODE`) that offers to join the room.

```bash
pnpm signal            # http://localhost:4001
```

`NEXT_PUBLIC_GAME_SIGNAL_URL` (default `http://localhost:4001`) is embedded into the bundle at
build time, so it must be set before `pnpm build`. Details:
[docs/game-signaling.md](docs/game-signaling.md).

### With Docker

```bash
docker compose up --build   # web: http://localhost:4004, signal: http://localhost:4005
```

## Common commands

| Command                     | Description              |
| --------------------------- | ------------------------ |
| `pnpm dev`                  | Run the dev server       |
| `pnpm build` / `pnpm start` | Build / run production   |
| `pnpm signal`               | Run the signaling server |
| `pnpm test`                 | Run tests (Vitest)       |
| `pnpm eslint`               | Lint                     |
| `pnpm format`               | Format with Prettier     |

## License

[MIT](LICENSE), except the third-party engines in `public/engines/` (Rapfi and Tengen), which stay
under GPL-3.0: see the `LICENSE` and `NOTICE.md` in each folder.
