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

If npm lists the two Prisma packages and you want to allow their install
scripts, approve them and check the list again.

```sh
npm install-scripts approve prisma '@prisma/engines'
npm install-scripts ls
```

Approval records the installed versions in the root `package.json`. It is
optional for running the game and validating the starter schema. If you want
the approved scripts to run on the current installation, run `npm ci` again.

Start the development servers.

```sh
npm run dev
```

Open http://localhost:5173 and click the plate in the Phaser scene. The API
server listens at http://127.0.0.1:3001 by default. Vite forwards requests under
`/api` to Express during development.

| Command                   | What it does                                                      |
| ------------------------- | ----------------------------------------------------------------- |
| `npm run dev:client`      | Starts the Vite development server.                               |
| `npm run dev:server`      | Starts Express and watches server files.                          |
| `npm run build`           | Builds the client into `client/dist`.                             |
| `npm run preview`         | Serves the built client locally.                                  |
| `npm start`               | Starts the Express API.                                           |
| `npm run prisma:validate` | Validates the PostgreSQL schema without connecting to a database. |

The default settings work without a local environment file. To change the
API port, copy `.env.example` to `.env`, edit `PORT`, and restart both
development servers. Keep `DATABASE_URL` empty until PostgreSQL is configured.

Phaser scenes live in `client/src/game/scenes`, and assets can go under
`client/public/assets`. API routes live in `server/src/routes`.
`shared/types` holds JavaScript modules with JSDoc types where useful.
Prisma has a schema and a migrations directory ready for future models.
