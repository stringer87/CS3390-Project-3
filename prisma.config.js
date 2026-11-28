import 'dotenv/config';
import { defineConfig } from 'prisma/config';
import { databaseUrl } from './prisma/database-url.js';

export default defineConfig({
  schema: 'prisma/player.prisma',
  migrations: { path: 'prisma/player-migrations' },
  datasource: { url: databaseUrl },
});
