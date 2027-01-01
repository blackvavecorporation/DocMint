import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Check connectivity, migrations and runtime grants without reading user rows.
    await prisma.$queryRaw`SELECT "passwordVersion" FROM "users" LIMIT 0`;
    await prisma.$queryRaw`SELECT "tokenIndex", "purpose" FROM "verification_tokens" LIMIT 0`;
    return new Response(null, {status: 204, headers: {'Cache-Control':'no-store'}});
  } catch {
    return new Response(null, {status: 503, headers: {'Cache-Control':'no-store'}});
  }
}
