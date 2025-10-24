'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ReferralPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/referral');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warm-gray flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-vibrant-orange border-t-transparent"></div>
      </div>
    );
  }

  // Generate referral code (in production, this would come from the database)
  const referralCode = session?.user?.email
    ? `HUBOFART-${session.user.email.substring(0, 5).toUpperCase()}`
    : 'HUBOFART-XXXXX';
  const referralLink = `https://hubofart.com/shop?ref=${referralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-warm-gray py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-secondary text-4xl font-bold text-charcoal mb-4">
            Referral Program
          </h1>
          <p className="text-xl text-charcoal/70">
            Share the art you love and earn rewards
          </p>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
          <h2 className="text-2xl font-bold text-charcoal mb-6">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-charcoal mb-2">1. Share Your Link</h3>
              <p className="text-sm text-charcoal/70">
                Copy your unique referral link and share it with friends
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-charcoal mb-2">2. Friends Purchase</h3>
              <p className="text-sm text-charcoal/70">
                They get 10% off their first order, you earn credit
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-charcoal mb-2">3. Earn Rewards</h3>
              <p className="text-sm text-charcoal/70">
                Get 15% commission on every successful referral
              </p>
            </div>
          </div>
        </div>

        {/* Your Referral Link */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
          <h2 className="text-2xl font-bold text-charcoal mb-4">Your Referral Link</h2>
          <div className="flex gap-3">
            <div className="flex-1 px-4 py-3 bg-warm-gray rounded-lg font-mono text-sm text-charcoal overflow-x-auto">
              {referralLink}
            </div>
            <button
              onClick={handleCopyLink}
              className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
            >
              {copied ? '✓ Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-2xl shadow-md p-8 text-white mb-8">
          <h2 className="text-2xl font-bold mb-6">Your Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-white/80 mb-1">Total Referrals</p>
              <p className="text-4xl font-bold">0</p>
            </div>
            <div>
              <p className="text-white/80 mb-1">Pending Commission</p>
              <p className="text-4xl font-bold">$0.00</p>
            </div>
            <div>
              <p className="text-white/80 mb-1">Total Earned</p>
              <p className="text-4xl font-bold">$0.00</p>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
          <h2 className="text-2xl font-bold text-charcoal mb-6">Program Benefits</h2>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="font-semibold text-charcoal">15% Commission Rate</p>
                <p className="text-sm text-charcoal/70">
                  Earn 15% on every purchase made through your referral link
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="font-semibold text-charcoal">No Limits</p>
                <p className="text-sm text-charcoal/70">
                  Refer as many friends as you want - there's no cap on earnings
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="font-semibold text-charcoal">Monthly Payouts</p>
                <p className="text-sm text-charcoal/70">
                  Get paid on the 1st of every month via PayPal or bank transfer
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="font-semibold text-charcoal">Lifetime Cookies</p>
                <p className="text-sm text-charcoal/70">
                  Your referrals are tracked for 90 days after they click your link
                </p>
              </div>
            </li>
          </ul>
        </div>

        {/* CTA */}
        <div className="bg-charcoal rounded-2xl shadow-md p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Ready to Start Earning?</h2>
          <p className="text-white/80 mb-6">
            Share your referral link on social media, email, or anywhere you connect with art
            lovers
          </p>
          <div className="flex justify-center gap-4">
            <button className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all">
              Share on Facebook
            </button>
            <button className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all">
              Share on Twitter
            </button>
            <button className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all">
              Copy Link
            </button>
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-vibrant-orange hover:text-deep-orange font-semibold"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
