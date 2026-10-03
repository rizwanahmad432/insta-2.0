// db-query.mjs - node db-query.mjs <email> <field>
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: 'postgresql://postgres:Rizwan123@localhost:5432/insta_clone?schema=public' });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const email = process.argv[2];
const field  = process.argv[3];

const user = await prisma.user.findUnique({ where: { email } });
if (!user || user[field] === undefined || user[field] === null) {
    process.stdout.write('null\n');
} else {
    process.stdout.write(String(user[field]) + '\n');
}
await prisma.$disconnect();
await pool.end();

