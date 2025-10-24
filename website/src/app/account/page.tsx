'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  ShoppingBagIcon,
  HeartIcon,
  GiftIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

export default function AccountDashboard() {
  const { data: session, status } = useSession();

  const stats = [
    {
      name: 'Total Orders',
      value: '0',
      icon: ShoppingBagIcon,
      href: '/account/orders',
      color: 'text-blue-600 bg-blue-50',
    },
    {
      name: 'Wishlist Items',
      value: '0',
      icon: HeartIcon,
      href: '/account/wishlist',
      color: 'text-pink-600 bg-pink-50',
    },
    {
      name: 'Gift Registries',
      value: '0',
      icon: GiftIcon,
      href: '/account/registries',
      color: 'text-green-600 bg-green-50',
    },
    {
      name: 'Referrals',
      value: '0',
      icon: UserGroupIcon,
      href: '/account/referrals',
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  const quickActions = [
    { name: 'Browse Artwork', href: '/products', description: 'Discover new pieces' },
    { name: 'Create Registry', href: '/account/registries/create', description: 'For special occasions' },
    { name: 'Design Gallery Wall', href: '/tools/room-designer', description: 'Visualize your space' },
    { name: 'Share Referral Link', href: '/account/referrals', description: 'Earn rewards' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h2 className="text-2xl font-bold text-primary-black font-secondary">
          Welcome, {session?.user?.name || 'Art Lover'}!
        </h2>
        <p className="mt-2 text-charcoal">
          Manage your orders, wishlist, and explore your art collection.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              href={stat.href}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-charcoal">{stat.name}</p>
                  <p className="text-2xl font-bold text-primary-black">{stat.value}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-primary-black">Recent Orders</h3>
          <Link href="/account/orders" className="text-sm text-vibrant-orange hover:text-deep-orange">
            View All →
          </Link>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <ShoppingBagIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-charcoal">No orders yet</p>
          <Link
            href="/products"
            className="inline-block mt-4 px-6 py-2 bg-vibrant-orange text-white rounded-lg hover:bg-deep-orange transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-primary-black mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className="border border-gray-200 rounded-lg p-4 hover:border-vibrant-orange hover:shadow-md transition-all"
            >
              <h4 className="font-medium text-primary-black">{action.name}</h4>
              <p className="text-sm text-charcoal mt-1">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Account Information */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-primary-black">Account Information</h3>
          <Link href="/account/settings" className="text-sm text-vibrant-orange hover:text-deep-orange">
            Edit Profile →
          </Link>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-charcoal">Email</dt>
              <dd className="mt-1 text-sm text-primary-black">{session?.user?.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-charcoal">Name</dt>
              <dd className="mt-1 text-sm text-primary-black">
                {session?.user?.name || 'Not set'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-charcoal">Member Since</dt>
              <dd className="mt-1 text-sm text-primary-black">
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-charcoal">Account Type</dt>
              <dd className="mt-1 text-sm text-primary-black">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {session?.user?.role || 'Customer'}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
