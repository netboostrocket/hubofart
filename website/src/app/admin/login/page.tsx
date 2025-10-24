'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password');
        setLoading(false);
        return;
      }

      // Check if user is admin (this will be verified server-side)
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  const errorParam = searchParams.get('error');
  const errorMessage =
    errorParam === 'unauthorized'
      ? 'You do not have admin access to this area.'
      : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-charcoal via-charcoal to-deep-orange flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="w-16 h-16 bg-vibrant-orange rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="font-bold text-white text-3xl">H</span>
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-white/70">Sign in to manage your store</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {(error || errorMessage) && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">{error || errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-charcoal mb-2"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                placeholder="admin@hubofart.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-charcoal mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-vibrant-orange text-white py-3 rounded-lg font-semibold hover:bg-deep-orange transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-charcoal/10">
            <p className="text-center text-sm text-charcoal/60">
              Forgot your password?{' '}
              <Link href="/admin/forgot-password" className="text-vibrant-orange hover:text-deep-orange font-semibold">
                Reset it
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Store */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-white/70 hover:text-white text-sm font-medium transition-colors"
          >
            ← Back to Store
          </Link>
        </div>

        {/* Security Note */}
        <div className="mt-8 p-4 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
          <p className="text-white/80 text-xs text-center">
            Admin access is restricted and monitored. All login attempts are logged.
          </p>
        </div>
      </div>
    </div>
  );
}
