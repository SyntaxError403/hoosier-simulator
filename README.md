# Hoosier Simulator

[![Hoosier Simulator](public/hoosier-simulator.jpg)](https://iu-sim.vercel.app/)

[Play in the browser](https://iu-sim.vercel.app/) · [Contribute](CONTRIBUTING.md) · [Credits](public/credits.txt)

Start at Sample Gates in Bloomington, Indiana. Take a cart tour, head down Kirkwood, or cross campus to catch the Little 500. The map lets you search by building, residence hall, chapter or street.

| Action | Controls |
| --- | --- |
| Walk and look | WASD and drag, or the touch controls |
| Search the map | M |
| Take the cart at Sample Gates | E |
| Try a bike race | L, then E |
| Shoot baskets | 9, then B |
| Kick field goals | 8, then F |
| Find the tailgate | T |
| Throw at a beer pong table | Hold C or press and hold the on-screen button. Release in the gold zone. |
| Enable game audio | Select Sound off. A two-note chime confirms sound is on. |
| Open world chat and change your name | Enter or World |

The live site connects you automatically. Your display name, avatar location and world messages are public. Names are unverified. Choose **World → Play solo** to disconnect. **Group** creates a separate chat for people with the invitation link. Keep the link private. Scores and races are individual.

### Around campus

Visit [Luddy Hall](https://iu-sim.vercel.app/?place=BL404), join [Dance Marathon](https://iu-sim.vercel.app/?place=IUDM) at the Tennis Center or try [beer pong](https://iu-sim.vercel.app/?place=PONG). Search the map for “beer pong” to find all four tables. Each game gives you ten throws to clear six cups.

Sound starts off on each page load. Listen for footsteps, birds, wind, traffic near Sample Gates and crowd noise at the sports venues. Music loads when you approach a party or enter Dance Marathon with sound on.

### Visiting Ballantine Hall

[Walk up the west steps](https://iu-sim.vercel.app/?view=70), [start in the stairwell](https://iu-sim.vercel.app/?view=73) or [see the spinning globe](https://iu-sim.vercel.app/?view=72). From the lobby, take the left flight, cross the landing, and return on the right. The third floor has an open classroom. The interior layout is an interpretation.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

The game runs in solo mode without credentials. To test multiplayer with your own Supabase Realtime project, copy `.env.example` to `.env.local` and fill in the project URL and browser publishable key. Restart Vite. Use the same hostname and port for both clients. No database tables are required.

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4190
```

For browser checks, install Chromium with `npx playwright install chromium`. With preview running, use `npm run test:ambient`, `npm run test:ballantine`, `npm run test:alumni`, `npm run test:tour` or `npm run test:online`. The last check requires Realtime configuration at build time. The browser tests need hardware acceleration or a compatible WebGL 2 backend.

## About the reconstruction

This unofficial project combines local map data, elevation samples, original 3D models and real-time lighting. Façades, interiors, scenery and events include visual estimates. Some buildings depict earlier uses. The simulation is for exploration and play. See [credits and data sources](public/credits.txt) for attribution and third-party terms.
