/**
 * Admin Authentication Middleware
 * Protects admin routes and verifies admin role
 */

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';

export interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: 'ADMIN' | 'SUPER_ADMIN';
  image: string | null;
}

/**
 * Require admin authentication
 * Redirects to login if not authenticated or not an admin
 */
export async function requireAdmin(): Promise<AdminUser> {
  const session = await getServerSession(authOptions);

  // Check if user is logged in
  if (!session?.user?.id) {
    redirect('/admin/login');
  }

  // Fetch full user details including role
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      image: true,
    },
  });

  // Check if user exists and is an admin
  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
    redirect('/admin/login?error=unauthorized');
  }

  return user as AdminUser;
}

/**
 * Require super admin authentication
 * Redirects if not a super admin
 */
export async function requireSuperAdmin(): Promise<AdminUser> {
  const user = await requireAdmin();

  if (user.role !== 'SUPER_ADMIN') {
    redirect('/admin?error=forbidden');
  }

  return user;
}

/**
 * Check if user is admin (non-throwing)
 * Returns admin user or null
 */
export async function isAdmin(): Promise<AdminUser | null> {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        image: true,
      },
    });

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return null;
    }

    return user as AdminUser;
  } catch (error) {
    return null;
  }
}

/**
 * Get display name for admin user
 */
export function getAdminDisplayName(user: AdminUser): string {
  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }
  if (user.firstName) {
    return user.firstName;
  }
  return user.email;
}

/**
 * Check if user has super admin privileges
 */
export function isSuperAdmin(user: AdminUser): boolean {
  return user.role === 'SUPER_ADMIN';
}
