# Contributing to Hoosier Simulator

Fork the project and open a pull request against `main`. For a location correction, include the map name, a public reference or your own photo, and the angle that shows the issue. Please use only assets you have permission to share. Include source and license details for new materials.

Run `npm test` and `npm run build`. For visible changes, share a screenshot from the same position before and after, along with the browser and graphics mode. Use the map to check entrances, sidewalk clearance and the view from across the street.

- The map and saved camera views live in `src/map.ts` and `src/main.ts`.
- Building sites register in `src/housing.ts`. World coordinates are in metres, with X east and Z south.
- Run multiplayer checks in a separate test room with `npm run test:online`.
- Keep credentials, private invitations, captured chats and local photo folders out of commits.
