import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

function generateReferralCode(userId: string): string {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `REF${random}`;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create referral code
    let referralCode = await prisma.referralCode.findFirst({
      where: { userId: session.user.id },
      include: {
        conversions: {
          where: {
            status: {
              in: ['APPROVED', 'PAID'],
            },
          },
          include: {
            referredUser: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    // Create referral code if it doesn't exist
    if (!referralCode) {
      const code = generateReferralCode(session.user.id);
      referralCode = await prisma.referralCode.create({
        data: {
          userId: session.user.id,
          code,
        },
        include: {
          conversions: {
            where: {
              status: {
                in: ['APPROVED', 'PAID'],
              },
            },
            include: {
              referredUser: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });
    }

    // Calculate successful referrals (capped at 10)
    const successfulReferrals = Math.min(referralCode.conversions.length, 10);

    // Calculate store credit ($10 per referral for first 9)
    const storeCredit = Math.min(successfulReferrals, 9) * 10;

    // Check if free canvas is earned (10th referral)
    const freeCanvasEarned = successfulReferrals >= 10;

    // Format conversions for frontend
    const conversions = referralCode.conversions.slice(0, 10).map((conversion) => ({
      id: conversion.id,
      referredUserName: conversion.referredUser
        ? `${conversion.referredUser.firstName} ${conversion.referredUser.lastName?.charAt(0)}.`
        : 'Anonymous',
      commissionAmount: parseFloat(conversion.commissionAmount.toString()),
      status: conversion.status,
      createdAt: conversion.createdAt.toISOString(),
    }));

    // Generate referral link
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const referralLink = `${baseUrl}?ref=${referralCode.code}`;

    return NextResponse.json({
      referralCode: referralCode.code,
      referralLink,
      totalClicks: referralCode.totalClicks,
      successfulReferrals,
      storeCredit,
      freeCanvasEarned,
      conversions,
    });
  } catch (error: any) {
    console.error('Error fetching referral data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch referral data', details: error.message },
      { status: 500 }
    );
  }
}
