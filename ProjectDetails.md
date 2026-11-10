# Tech Stack

## 1. Frontend

| Technology           | Version  | Purpose                                               | Documentation                                                |
| -------------------- | -------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| Node.js              | 26.11.1  | JavaScript runtime                                    | [Node.js](https://nodejs.org/)                               |
| TypeScript           | 5.9.x    | Type-safe development                                 | [TypeScript](https://www.typescriptlang.org/docs/)           |
| React                | 19.3.1   | Frontend components and UI                            | [React](https://react.dev/)                                  |
| Vite                 | 8.3.5    | Frontend development and build tool                   | [Vite](https://vite.dev/)                                    |
| Phaser               | 4.2.1    | 2D game engine, rendering, animations, and input      | [Phaser](https://phaser.io/)                                 |
| Phaser Sound Manager | Built-in | Sound effects, background music, and audio management | [Phaser Audio](https://docs.phaser.io/phaser/concepts/audio) |

## 2. Backend

| Technology | Version | Purpose                         | Documentation                                  |
| ---------- | ------- | ------------------------------- | ---------------------------------------------- |
| Node.js    | 26.11.1 | Backend runtime                 | [Node.js](https://nodejs.org/)                 |
| Express    | 5.3.0   | REST API framework              | [Express](https://expressjs.com/)              |
| Prisma ORM | 7.10.1  | Database access and migrations  | [Prisma](https://www.prisma.io/docs/orm)       |
| PostgreSQL | 18.6    | Persistent player and game data | [PostgreSQL](https://www.postgresql.org/docs/) |

## 3. Multiplayer (Optional)

| Technology | Version           | Purpose                                     | Documentation                                                                    |
| ---------- | ----------------- | ------------------------------------------- | -------------------------------------------------------------------------------- |
| Colyseus   | 0.18.10           | Multiplayer game server and WebSocket rooms | [Colyseus](https://docs.colyseus.io/)                                            |
| WebSocket  | Protocol RFC 6455 | Real-time communication                     | [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) |

## 4. Development Tools

| Technology | Version        | Purpose                          | Documentation                  |
| ---------- | -------------- | -------------------------------- | ------------------------------ |
| npm        | With Node.js   | Package and workspace management | [npm](https://docs.npmjs.com/) |
| Git        | Current stable | Source control                   | [Git](https://git-scm.com/doc) |

## 5. Planned Architecture

- **Frontend:** React + Vite + Phaser
- **Game Engine:** Phaser 4
- **Audio:** Phaser Sound Manager
- **Backend:** Node.js + Express
- **Database:** PostgreSQL + Prisma
- **Networking:** REST APIs and optional Colyseus WebSockets
- **Language:** TypeScript
- **Node.js Version:** 26.11.1
- **Project Organization:** Client/server monorepo

### Frontend Responsibilities

- **React:** Menus, settings, navigation, and UI components.
- **Phaser:** Game scenes, ingredient interactions, animations, and cooking mechanics.
- **Phaser Audio:** Cooking sound effects, background music, and audio controls.
- **Vite:** Development server and frontend build tooling.

### Backend Responsibilities

- REST API endpoints
- Player profiles and saved progress
- Recipe and game data
- Leaderboards and scoring
- Multiplayer sessions (future)

## 6. File Structure

```text
game/
├── client/
│   ├── public/
│   │   └── assets/
│   │       ├── audio/
│   │       ├── images/
│   │       └── sprites/
│   │
│   ├── package.json
│   └── src/
│       ├── game/
│       │   ├── scenes/
│       │   └── config.ts
│       │
│       ├── components/
│       ├── networking/
│       ├── App.tsx
│       └── main.tsx
│
├── server/
│   ├── package.json
│   └── src/
│       ├── index.ts
│       ├── routes/
│       ├── multiplayer/
│       ├── services/
│       └── db.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── shared/
│   └── types/
│
├── prisma.config.ts
├── .env
├── .nvmrc
├── package.json
└── package-lock.json
```

## 7. Node.js Version Configuration

The project will use **Node.js 26.11.1** for both frontend development and backend services.

### .nvmrc

```text
26.11.1
```

### package.json

```json
{
  "engines": {
    "node": "26.11.1"
  },
  "workspaces": ["client", "server"]
}
```

## 8. Initial Development Priorities

1. Set up React, Vite, TypeScript, and Phaser.
2. Create the initial Phaser game scene.
3. Implement ingredient interactions and drag-and-drop.
4. Add basic sprite animations.
5. Integrate cooking sound effects.
6. Build one playable cooking recipe.
7. Evaluate backend and database requirements.
8. Expand gameplay mechanics.
9. Consider multiplayer implementation.

---

**Project:** PixelChef

**Status:** Planning / Pre-development

**Primary Goal:** Build a flexible browser-based 2D cooking game with interactive cooking mechanics, animations, and audio while preserving the option to add multiplayer functionality later.
