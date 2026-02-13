# Night Siege MVP (Three.js)

A minimal browser horror prototype built with pure Three.js and Vite.

## Features

- First-person camera (`WASD` + mouse look / pointer lock)
- First-person camera with jump (`Space`)
- Dark horror atmosphere (fog, low lighting, shadows)
- Visual post-FX style overlay (vignette + moving film grain)
- Floating dust particles for thicker air atmosphere
- Proximity fear response (screen pulse/red tint + intensified ambience)
- Multiple zombie-like enemies on map with state AI: `wander -> detect -> chase`
- Includes one elite zombie (larger, heavier hit)
- Damage camera shake when enemies hit the player
- Positional zombie moans/groans triggered during pursuit
- Elite zombie has deeper, heavier moan profile
- Player survival mechanics:
  - health system (100 HP)
  - damage when enemy is very close
- Minimal ambient horror audio (generated with WebAudio)
- Win/Lose flow:
  - clear 3 escalating levels (30s -> 40s -> 50s)
  - health reaches 0 to lose

## Project Structure

```text
.
├── index.html
├── package.json
├── src
│   ├── ai
│   │   └── EnemyStateMachine.js
│   ├── audio
│   │   └── Ambience.js
│   ├── core
│   │   ├── Renderer.js
│   │   └── SceneSetup.js
│   ├── entities
│   │   ├── Enemy.js
│   │   └── Player.js
│   ├── game
│   │   └── Game.js
│   ├── input
│   │   └── FirstPersonController.js
│   ├── systems
│   │   ├── GameStateSystem.js
│   │   └── HealthSystem.js
│   ├── ui
│   │   └── HUD.js
│   ├── main.js
│   └── styles.css
└── README.md
```

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start dev server:

   ```bash
   npm run dev
   ```

3. Open the local URL shown by Vite.
4. Click `Start`, then click inside the game to lock mouse and begin control.

Important: do not open `index.html` directly with `file://` in browser. Three.js module imports require a local server.

## Controls

- `W`, `A`, `S`, `D`: move (inverted forward/back by request: `W` = back, `S` = forward)
- `Space`: jump
- Mouse: look around
- Click on game canvas: lock pointer
- `Esc`: pause/resume

## Next Iteration Ideas

1. Add multiple enemy types and wave spawning.
2. Add flashlight mechanic with battery drain.
3. Introduce objectives (collect item, unlock exit).
4. Replace primitive enemy with animated GLB model.
5. Add spatial sound cues (enemy growl directionality).
