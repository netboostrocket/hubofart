import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminAnalyticsPage() {
  await requireAdmin();

  // Calculate date ranges
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Fetch analytics data
  const [
    totalRevenue,
    monthRevenue,
    lastMonthRevenue,
    totalOrders,
    monthOrders,
    avgOrderValue,
    topProducts,
    recentOrders,
    customerStats,
  ] = await Promise.all([
    // Total revenue
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: 'COMPLETED' },
    }),

    // This month revenue
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        status: 'COMPLETED',
        createdAt: { gte: startOfMonth },
      },
    }),

    // Last month revenue
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        status: 'COMPLETED',
        createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
    }),

    // Total orders
    prisma.order.count(),

    // This month orders
    prisma.order.count({
      where: { createdAt: { gte: startOfMonth } },
    }),

    // Average order value
    prisma.order.aggregate({
      _avg: { total: true },
      where: { status: 'COMPLETED' },
    }),

    // Top selling products (last 30 days)
    prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }).then(async (items) => {
      const productIds = items.map((item) => item.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: {
          id: true,
          title: true,
          basePrice: true,
          images: {
            where: { imageType: 'MAIN' },
            take: 1,
          },
        },
      });

      return items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return {
          product,
          quantity: item._sum.quantity || 0,
        };
      });
    }),

    // Recent orders
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        status: true,
        createdAt: true,
        customerEmail: true,
      },
    }),

    // Customer statistics
    Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({
        where: {
          role: 'CUSTOMER',
          createdAt: { gte: startOfMonth },
        },
      }),
      prisma.user.count({
        where: {
          role: 'CUSTOMER',
          orders: { some: {} },
        },
      }),
    ]),
  ]);

  const revenue = totalRevenue._sum.total ? parseFloat(totalRevenue._sum.total.toString()) : 0;
  const thisMonthRevenue = monthRevenue._sum.total
    ? parseFloat(monthRevenue._sum.total.toString())
    : 0;
  const lastMonth = lastMonthRevenue._sum.total
    ? parseFloat(lastMonthRevenue._sum.total.toString())
    : 0;
  const avgOrder = avgOrderValue._avg.total
    ? parseFloat(avgOrderValue._avg.total.toString())
    : 0;

  const revenueGrowth = lastMonth > 0 ? ((thisMonthRevenue - lastMonth) / lastMonth) * 100 : 0;

  const [totalCustomers, newCustomers, customersWithOrders] = customerStats;
  const conversionRate = totalCustomers > 0 ? (customersWithOrders / totalCustomers) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal">Analytics</h1>
        <p className="text-charcoal/70">Track your store performance and trends</p>
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-charcoal/60">Total Revenue</p>
            <svg
              className="w-5 h-5 text-green-500"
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
          <p className="text-3xl font-bold text-charcoal mb-1">
            ${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-charcoal/60">All time</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-charcoal/60">This Month</p>
            {revenueGrowth >= 0 ? (
              <span className="text-xs font-semibold text-green-600">
                +{revenueGrowth.toFixed(1)}%
              </span>
            ) : (
              <span className="text-xs font-semibold text-red-600">
                {revenueGrowth.toFixed(1)}%
              </span>
            )}
          </div>
          <p className="text-3xl font-bold text-charcoal mb-1">
            ${thisMonthRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-charcoal/60">vs ${lastMonth.toFixed(2)} last month</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-charcoal/60">Total Orders</p>
            <svg
              className="w-5 h-5 text-blue-500"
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
          <p className="text-3xl font-bold text-charcoal mb-1">{totalOrders}</p>
          <p className="text-xs text-charcoal/60">{monthOrders} this month</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-charcoal/60">Avg Order Value</p>
            <svg
              className="w-5 h-5 text-purple-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
          </div>
          <p className="text-3xl font-bold text-charcoal mb-1">
            ${avgOrder.toFixed(2)}
          </p>
          <p className="text-xs text-charcoal/60">Per order</p>
        </div>
      </div>

      {/* Customer Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-charcoal/60 mb-2">Total Customers</p>
          <p className="text-2xl font-bold text-charcoal">{totalCustomers}</p>
          <p className="text-xs text-green-600 mt-1">+{newCustomers} this month</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-charcoal/60 mb-2">Customers with Orders</p>
          <p className="text-2xl font-bold text-charcoal">{customersWithOrders}</p>
          <p className="text-xs text-charcoal/60 mt-1">
            {((customersWithOrders / Math.max(totalCustomers, 1)) * 100).toFixed(1)}% of total
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-charcoal/60 mb-2">Conversion Rate</p>
          <p className="text-2xl font-bold text-charcoal">{conversionRate.toFixed(1)}%</p>
          <p className="text-xs text-charcoal/60 mt-1">Customer to buyer</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-charcoal mb-4">Top Selling Products</h2>

          {topProducts.length === 0 ? (
            <p className="text-charcoal/60 text-center py-8">No sales data yet</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((item, index) => {
                if (!item.product) return null;

                return (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 p-3 border border-charcoal/10 rounded-lg"
                  >
                    <div className="w-8 h-8 rounded-full bg-vibrant-orange/10 flex items-center justify-center">
                      <span className="font-bold text-vibrant-orange text-sm">
                        #{index + 1}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-charcoal truncate">
                        {item.product.title}
                      </p>
                      <p className="text-sm text-charcoal/60">
                        ${parseFloat(item.product.basePrice.toString()).toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-charcoal">{item.quantity}</p>
                      <p className="text-xs text-charcoal/60">sold</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-charcoal mb-4">Recent Orders</h2>

          {recentOrders.length === 0 ? (
            <p className="text-charcoal/60 text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 border border-charcoal/10 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-charcoal">#{order.orderNumber}</p>
                    <p className="text-sm text-charcoal/60">{order.customerEmail}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-charcoal">
                      ${parseFloat(order.total.toString()).toFixed(2)}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        order.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
