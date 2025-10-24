'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ReferralData {
  referralCode: string;
  referralLink: string;
  totalClicks: number;
  successfulReferrals: number;
  storeCredit: number;
  freeCanvasEarned: boolean;
  conversions: {
    id: string;
    referredUserName: string;
    commissionAmount: number;
    status: string;
    createdAt: string;
  }[];
}

export default function ReferralsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin?callbackUrl=/account/referrals');
    } else if (status === 'authenticated') {
      fetchReferralData();
    }
  }, [status, router]);

  const fetchReferralData = async () => {
    try {
      const response = await fetch('/api/account/referrals');
      const data = await response.json();

      if (response.ok) {
        setReferralData(data);
      }
    } catch (err) {
      console.error('Error fetching referral data:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyReferralLink = () => {
    if (referralData?.referralLink) {
      navigator.clipboard.writeText(referralData.referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getProgressPercentage = () => {
    if (!referralData) return 0;
    return Math.min((referralData.successfulReferrals / 10) * 100, 100);
  };

  const getRemainingReferrals = () => {
    if (!referralData) return 10;
    return Math.max(10 - referralData.successfulReferrals, 0);
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-warm-gray flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-charcoal/60">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Header */}
      <div className="bg-gradient-to-br from-charcoal via-charcoal to-deep-orange text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-vibrant-orange rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-deep-orange rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link href="/account" className="inline-flex items-center text-white/80 hover:text-white mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Account
          </Link>
          <h1 className="font-secondary text-4xl md:text-6xl font-bold mb-4">
            The $100 Challenge
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl">
            Refer friends, earn rewards, and get a <span className="text-vibrant-orange font-bold">FREE CANVAS</span> on your 10th referral!
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Stats & Progress */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Tracker */}
            <div className="bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-2xl p-8 text-white shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    {referralData?.successfulReferrals || 0}/10 Referrals
                  </h2>
                  <p className="text-white/90 text-lg">
                    {getRemainingReferrals() === 0 ? (
                      <span className="font-bold">🎉 You did it! Claim your FREE CANVAS!</span>
                    ) : getRemainingReferrals() === 1 ? (
                      <span>Just <span className="font-bold">1 MORE</span> for a FREE CANVAS!</span>
                    ) : (
                      <span>{getRemainingReferrals()} more to unlock your FREE CANVAS</span>
                    )}
                  </p>
                </div>
                {referralData?.freeCanvasEarned && (
                  <div className="text-6xl">🏆</div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="relative w-full h-8 bg-white/20 rounded-full overflow-hidden mb-4">
                <div
                  className="absolute top-0 left-0 h-full bg-white rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-3"
                  style={{ width: `${getProgressPercentage()}%` }}
                >
                  <span className="text-vibrant-orange font-bold text-sm">
                    {referralData?.successfulReferrals || 0}
                  </span>
                </div>
              </div>

              {/* Milestone Markers */}
              <div className="flex justify-between text-sm text-white/80 mb-2">
                <span>0</span>
                <span>5</span>
                <span className="font-bold">10 🎁</span>
              </div>
            </div>

            {/* Referral Link Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-charcoal mb-4">Your Referral Link</h3>
              <p className="text-charcoal/70 mb-4">
                Share this unique link with friends and family. They'll get <span className="font-bold text-vibrant-orange">$10 off</span> their first order!
              </p>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={referralData?.referralLink || ''}
                  readOnly
                  className="flex-1 px-4 py-3 border-2 border-charcoal/20 rounded-lg bg-warm-gray/50 text-charcoal"
                />
                <button
                  onClick={copyReferralLink}
                  className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-charcoal/60">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>{referralData?.totalClicks || 0} clicks</span>
              </div>
            </div>

            {/* Success Feed */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-charcoal mb-6">Success Feed</h3>
              {referralData?.conversions && referralData.conversions.length > 0 ? (
                <div className="space-y-4">
                  {referralData.conversions.map((conversion, index) => (
                    <div
                      key={conversion.id}
                      className="flex items-start gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-lg">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">🎉</span>
                          <h4 className="font-bold text-charcoal">SUCCESS!</h4>
                        </div>
                        <p className="text-charcoal/80">
                          <span className="font-semibold">{conversion.referredUserName}</span> just completed their order!
                        </p>
                        <p className="text-green-600 font-bold mt-1">
                          You earned ${conversion.commissionAmount} credit!
                        </p>
                        <p className="text-charcoal/50 text-sm mt-1">
                          {new Date(conversion.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                      {index === 9 && (
                        <div className="text-4xl">🏆</div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📢</div>
                  <p className="text-charcoal/60">
                    No successful referrals yet. Start sharing your link!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Rewards & Info */}
          <div className="space-y-6">
            {/* Store Credit Card */}
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-8 text-white shadow-xl">
              <div className="text-sm font-semibold mb-2 opacity-90">Your Store Credit</div>
              <div className="text-5xl font-bold mb-4">${referralData?.storeCredit || 0}</div>
              <p className="text-white/90 text-sm">
                Maximum: $90 from referrals 1-9
              </p>
            </div>

            {/* Free Canvas Status */}
            {referralData?.freeCanvasEarned ? (
              <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 text-white shadow-xl">
                <div className="text-6xl mb-4 text-center">🎁</div>
                <h3 className="text-2xl font-bold mb-2 text-center">FREE CANVAS UNLOCKED!</h3>
                <p className="text-white/90 text-center mb-4">
                  You've completed all 10 referrals!
                </p>
                <Link
                  href="/products?filter=canvas"
                  className="block w-full px-6 py-3 bg-white text-orange-600 rounded-lg font-bold text-center hover:bg-gray-100 transition-colors"
                >
                  Claim Your Canvas
                </Link>
                <p className="text-white/80 text-xs text-center mt-2">
                  *You only pay shipping & handling
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 border-2 border-vibrant-orange/20">
                <div className="text-center mb-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-vibrant-orange/10 rounded-full mb-3">
                    <span className="text-3xl">🎯</span>
                  </div>
                  <h3 className="text-xl font-bold text-charcoal">The Grand Prize</h3>
                </div>
                <p className="text-charcoal/70 text-center">
                  Complete all <span className="font-bold text-vibrant-orange">10 referrals</span> to unlock a FREE canvas! You'll only pay for shipping.
                </p>
              </div>
            )}

            {/* Reward Structure */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-charcoal mb-4">How It Works</h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-vibrant-orange/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-vibrant-orange font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-charcoal mb-1">Share Your Link</h4>
                    <p className="text-sm text-charcoal/70">
                      Send your unique referral link to friends
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-vibrant-orange/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-vibrant-orange font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-charcoal mb-1">They Get $10 Off</h4>
                    <p className="text-sm text-charcoal/70">
                      Your friend gets $10 off their first order
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-vibrant-orange/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-vibrant-orange font-bold">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-charcoal mb-1">You Earn Rewards</h4>
                    <p className="text-sm text-charcoal/70">
                      Get $10 credit per referral (1-9), then a FREE canvas on #10!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Reward Breakdown */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-charcoal mb-4">Reward Breakdown</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-charcoal/10">
                  <span className="text-charcoal/70">Referrals 1-9</span>
                  <span className="font-bold text-green-600">$10 each</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-charcoal/10">
                  <span className="text-charcoal/70">Referral #10</span>
                  <span className="font-bold text-vibrant-orange">FREE Canvas 🎁</span>
                </div>
                <div className="flex items-center justify-between py-2 pt-3 border-t-2 border-vibrant-orange/20">
                  <span className="font-bold text-charcoal">Max Value</span>
                  <span className="font-bold text-vibrant-orange text-lg">$100+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
