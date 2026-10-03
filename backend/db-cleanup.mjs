// db-cleanup.mjs
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: 'postgresql://postgres:Rizwan123@localhost:5432/insta_clone?schema=public' });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const emails = ['testuser1@gmail.com', 'testuser2@gmail.com'];
const users = await prisma.user.findMany({ where: { email: { in: emails } } });
const ids = users.map(u => u.id);

if (ids.length > 0) {
    await prisma.follow.deleteMany({ where: { OR: [{ followerId: { in: ids } }, { followingId: { in: ids } }] } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    process.stdout.write(`Deleted ${ids.length} test users\n`);
} else {
    process.stdout.write('No test users found\n');
}
await prisma.$disconnect();
await pool.end();

