# Dragonwood — A Game of Dice and Daring

Real-time multiplayer web clone (2–4 players, plus optional AI Woodland Bots) of Gamewright's card and dice game **Dragonwood**, built with React, TypeScript, Express, Socket.IO, and custom painterly storybook SVG card illustrations.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/eharvey123/dragonwood)

## Features

- **Full 106-card game**: 64-card Adventurer deck (5 suits × `1–12` + 4 Lucky Ladybugs) and 42-card Dragonwood deck (29 Creatures including Blue & Orange Dragons, 9 Enhancements, and 4 Events).
- **Custom Dragonwood Dice**: Weighted faces (`1, 2, 2, 3, 3, 4`), exact dynamic-programming Win Odds %, and Charmed Cloak single-die rerolls.
- **2–4 Player Multiplayer**: Shareable 6-character table codes (`?room=CODE`), private per-player hands, persistent reconnection, host transfer, and AI Woodland Bots.
- **Storybook UI**: Custom SVG illustrations for all Creatures, Enhancements, Events, card backs, and an animated firefly woodland clearing, plus synthesized Web Audio SFX.

## Local Development

```bash
npm install
npm run dev       # runs API/Socket.IO server + Vite dev server
```

## Production Build & Start

```bash
npm run build
npm start         # serves built frontend + Socket.IO server on PORT (default 3100)
```

## Tests & Typecheck

```bash
npm test
npm run typecheck
```
