import { defineConfig } from 'prisma/config';

/**
 * Prisma v7 Configuration
 * Connection URL reads from DATABASE_URL environment variable
 */
export default defineConfig({
  schema: './schema.prisma',
  migrations: { path: './migrations' },
  datasource: {
    url: process.env.DATABASE_URL || '',
  },
});
