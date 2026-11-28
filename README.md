# CS3390-Project-3

PixelChef(Placeholder Name) is a browser-based cooking game starter. The client uses React, Vite,
and Phaser in JavaScript and JSX. The API uses Express. npm manages both
workspaces from the repository root.

## Get started

Use Node.js 26.11.1 as specified in `.nvmrc`. From the repository root:

```sh
npm ci
npm install-scripts ls
```

If npm lists Prisma or better-sqlite3 install scripts as unapproved, approve
them and check the list again. better-sqlite3 needs its native driver installed.

```sh
npm install-scripts approve prisma '@prisma/engines' better-sqlite3
npm install-scripts ls
```

Approval records the installed versions in the root `package.json`. To run
newly approved scripts on the current installation, run `npm ci` again.

Prepare the database, then launch the game and API servers together:

```sh
npm run db:setup
npm run dev
```

`npm run db:setup` generates Prisma Client and applies the SQLite migrations,
creating the database if needed. It does not add sample data or reset existing
records. The database defaults to `prisma/player.db`; `.env` can override
`DATABASE_URL`.

`npm run dev` starts both the Vite game server and the Express API server.
SQLite runs inside the API process, so no separate database server is needed.
Press Ctrl+C to stop both servers.

Open http://localhost:5173 and click the plate in the Phaser scene. The API
server listens at http://127.0.0.1:3001 by default. Vite forwards requests under
`/api` to Express during development.

| Command                   | What it does                                                      |
| ------------------------- | ----------------------------------------------------------------- |
| `npm run dev`             | Starts both the Vite game server and Express API server.          |
| `npm run dev:client`      | Starts the Vite development server.                               |
| `npm run dev:server`      | Starts Express and watches server files.                          |
| `npm run build`           | Builds the client into `client/dist`.                             |
| `npm run preview`         | Serves the built client locally.                                  |
| `npm start`               | Starts the Express API.                                           |
| `npm run prisma:validate` | Validates the active SQLite player schema.                        |
| `npm run prisma:generate` | Generates Prisma Client for the player models.                    |
| `npm run db:migrate`      | Applies committed SQLite player migrations.                      |
| `npm run db:setup`        | Generates Prisma Client and applies database migrations.          |

The default settings work without a local environment file. To change the
API port, copy `.env.example` to `.env`, edit `PORT`, and restart both
development servers. `DATABASE_URL=file:./prisma/player.db` stores player data
locally. Paths are resolved from the project root regardless of the server's
working directory. SQLite runs through the installed driver; no database service
or separate SQLite installation is required.

Phaser scenes live in `client/src/game/scenes`, and assets can go under
`client/public/assets`. API routes live in `server/src/routes`.
`shared/types` holds JavaScript modules with JSDoc types where useful.
The active Prisma schema is `prisma/player.prisma`, with SQLite migrations in
`prisma/player-migrations`. Commit those files, but not the live `player.db` file.

Game data lives in `client/src/game/data`:

- `recipes.json` contains recipes, ingredient quantities, and ordered steps.
- `ingredients.json` contains ingredient definitions.
- `stations.json` contains station definitions.

Player CRUD routes are mounted at `/api/players`, recipe attempt CRUD routes at
`/api/recipe-attempts`, and recipe progress CRUD routes at
`/api/player-recipe-progress`. Players and attempts use `/:id` for GET, PATCH,
and DELETE. Progress uses `/:playerId/:recipeId`, for example
`/api/player-recipe-progress/1/elf_potato_pancakes`, because its primary key
contains both values. Progress PATCH updates `unlockedAt`; its key stays fixed.
These controllers currently use the same basic validation and error handling as
the player controller. JSON recipe validation and server-calculated scoring are
not implemented by these CRUD endpoints yet.
