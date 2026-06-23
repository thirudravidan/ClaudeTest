# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A single-page Snake game built with plain HTML/CSS/JS — no build tools, package manager, or dependencies.

## Running

Open `index.html` directly in a browser (e.g. `Start-Process index.html` on Windows). There is no dev server, build step, or test suite.

## Architecture

- `index.html` — page shell: canvas, score/best HUD, and the start/game-over overlay.
- `style.css` — styling for the HUD, canvas, and overlay.
- `game.js` — all game logic, structured around a single `setInterval` tick loop:
  - State (`snake`, `direction`/`nextDirection`, `food`, `score`, `best`, `running`, `paused`) lives in module-level variables, reset by `init()`.
  - `direction` vs `nextDirection`: input handlers write to `nextDirection`; `tick()` applies it once per frame, which prevents reversing direction mid-move and avoids multiple direction changes within one tick.
  - Best score persists via `localStorage` (`snake-best`).
  - Grid is `GRID_SIZE` (20x20) cells of `CELL` pixels each, derived from the canvas size — keep canvas width/height divisible by `GRID_SIZE` if either changes.
