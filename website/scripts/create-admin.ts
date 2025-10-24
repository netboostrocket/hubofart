/**
 * Create Admin Users Script
 * Creates admin and super_admin users for the HubOfArt platform
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const password = 'Summer2018$';

async function main() {
  console.log('Creating admin users...\n');

  // Hash the password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hubofart.com' },
    update: {
      passwordHash,
      role: 'ADMIN',
    },
    create: {
      email: 'admin@hubofart.com',
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      emailVerified: new Date(),
    },
  });

  console.log('✓ Created ADMIN user:');
  console.log(`  Email: admin@hubofart.com`);
  console.log(`  Password: ${password}`);
  console.log(`  ID: ${admin.id}\n`);

  // Create super admin user
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@hubofart.com' },
    update: {
      passwordHash,
      role: 'SUPER_ADMIN',
    },
    create: {
      email: 'superadmin@hubofart.com',
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
      emailVerified: new Date(),
    },
  });

  console.log('✓ Created SUPER_ADMIN user:');
  console.log(`  Email: superadmin@hubofart.com`);
  console.log(`  Password: ${password}`);
  console.log(`  ID: ${superAdmin.id}\n`);

  console.log('Admin users created successfully!');
  console.log('\nYou can now log in to the admin dashboard at:');
  console.log('  http://localhost:3000/admin/login');
}

main()
  .catch((e) => {
    console.error('Error creating admin users:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
