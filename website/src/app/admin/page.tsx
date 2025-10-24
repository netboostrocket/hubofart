import Link from 'next/link';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminDashboard() {
  await requireAdmin();

  // Fetch dashboard statistics
  const [
    totalProducts,
    totalOrders,
    totalCustomers,
    totalRevenue,
    recentOrders,
  ] = await Promise.all([
    prisma.product.count({ where: { status: 'ACTIVE' } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: 'COMPLETED' },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
  ]);

  const revenue = totalRevenue._sum.total
    ? parseFloat(totalRevenue._sum.total.toString())
    : 0;

  const statCards = [
    {
      title: 'Total Products',
      value: totalProducts.toLocaleString(),
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      color: 'bg-blue-500',
      href: '/admin/products',
    },
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString(),
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
      ),
      color: 'bg-green-500',
      href: '/admin/orders',
    },
    {
      title: 'Total Customers',
      value: totalCustomers.toLocaleString(),
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
      color: 'bg-purple-500',
      href: '/admin/customers',
    },
    {
      title: 'Total Revenue',
      value: `$${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      color: 'bg-vibrant-orange',
      href: '/admin/analytics',
    },
  ];

  const quickActions = [
    {
      title: 'AI Artwork Generator',
      description: 'Upload and process artwork with AI',
      icon: '🎨',
      href: '/admin/ai-generator',
      color: 'bg-vibrant-orange',
    },
    {
      title: 'Add Product',
      description: 'Create a new product manually',
      icon: '➕',
      href: '/admin/products/new',
      color: 'bg-blue-500',
    },
    {
      title: 'Manage Orders',
      description: 'Process and fulfill orders',
      icon: '📦',
      href: '/admin/orders',
      color: 'bg-green-500',
    },
    {
      title: 'View Analytics',
      description: 'See detailed reports',
      icon: '📊',
      href: '/admin/analytics',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal mb-2">Dashboard Overview</h1>
        <p className="text-charcoal/70">Monitor your store performance and manage operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            href={stat.href}
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-charcoal/60 text-sm font-medium mb-2">{stat.title}</p>
                <p className="text-3xl font-bold text-charcoal">{stat.value}</p>
              </div>
              <div className={`${stat.color} text-white p-3 rounded-lg`}>{stat.icon}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-charcoal mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all hover:scale-105"
            >
              <div className={`${action.color} text-white w-12 h-12 rounded-lg flex items-center justify-center text-2xl mb-4`}>
                {action.icon}
              </div>
              <h3 className="font-bold text-charcoal mb-1">{action.title}</h3>
              <p className="text-sm text-charcoal/60">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-charcoal">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-vibrant-orange hover:text-deep-orange text-sm font-semibold"
            >
              View All →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-charcoal/60 text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="block p-4 border border-charcoal/10 rounded-lg hover:border-vibrant-orange transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-charcoal">
                        {order.user.firstName} {order.user.lastName}
                      </p>
                      <p className="text-sm text-charcoal/60">{order.user.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-charcoal">
                        ${parseFloat(order.total.toString()).toFixed(2)}
                      </p>
                      <p className="text-sm text-charcoal/60">{order.status}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
