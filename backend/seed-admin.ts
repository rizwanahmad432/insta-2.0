import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

// Parse .env manually
try {
  const envPath = path.resolve(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [key, ...rest] = trimmed.split('=');
        const val = rest.join('=').replace(/^["']|["']$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    });
  }
} catch {}

async function main() {
  const connectionString =
    process.env.DATABASE_URL ||
    'postgresql://postgres:Rizwan123@localhost:5432/insta_clone?schema=public';

  console.log('Connecting to database...');
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$connect();

    const adminEmail = 'admin@instagram.com';
    const adminUsername = 'admin';
    const rawPassword = 'Admin123!';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        role: Role.ADMIN,
        isVerified: true,
        isVerifiedBadge: true,
        password: hashedPassword,
      },
      create: {
        email: adminEmail,
        username: adminUsername,
        fullName: 'Instagram Administrator',
        password: hashedPassword,
        role: Role.ADMIN,
        isVerified: true,
        isVerifiedBadge: true,
        bio: 'Official Instagram 2.0 Platform Administrator',
      },
    });

    console.log('\n====================================');
    console.log('✅ ADMIN USER SEEDED SUCCESSFULLY!');
    console.log('====================================');
    console.log(`Email:    ${admin.email}`);
    console.log(`Username: ${admin.username}`);
    console.log(`Password: ${rawPassword}`);
    console.log(`Role:     ${admin.role}`);
    console.log(`Verified: ${admin.isVerifiedBadge}`);
    console.log('====================================\n');

    // List all users in DB
    const allUsers = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true },
    });
    console.log(`Total users in database: ${allUsers.length}`);
    allUsers.forEach((u) => {
      console.log(`- @${u.username} (${u.email}) [Role: ${u.role}]`);
    });
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('❌ Error seeding admin:', err);
  process.exit(1);
});
