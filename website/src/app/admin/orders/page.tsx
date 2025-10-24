import Link from 'next/link';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: {
    search?: string;
    status?: string;
    paymentStatus?: string;
    page?: string;
  };
}) {
  await requireAdmin();

  const page = parseInt(searchParams.page || '1');
  const perPage = 25;
  const skip = (page - 1) * perPage;

  // Build where clause
  const where: any = {};

  if (searchParams.search) {
    where.OR = [
      { orderNumber: { contains: searchParams.search } },
      { customerEmail: { contains: searchParams.search } },
    ];
  }

  if (searchParams.status) {
    where.status = searchParams.status;
  }

  if (searchParams.paymentStatus) {
    where.paymentStatus = searchParams.paymentStatus;
  }

  // Fetch orders
  const [orders, totalCount] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                title: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
    }),
    prisma.order.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / perPage);

  // Calculate stats
  const [totalRevenue, pendingOrders, completedOrders] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: 'COMPLETED' },
    }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: 'COMPLETED' } }),
  ]);

  const revenue = totalRevenue._sum.total
    ? parseFloat(totalRevenue._sum.total.toString())
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal">Orders</h1>
        <p className="text-charcoal/70">Manage and fulfill customer orders</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Orders</p>
          <p className="text-2xl font-bold text-charcoal">{totalCount}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">
            ${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingOrders}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Completed</p>
          <p className="text-2xl font-bold text-green-600">{completedOrders}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <form className="flex flex-wrap gap-4">
          <input
            type="text"
            name="search"
            placeholder="Search orders..."
            defaultValue={searchParams.search}
            className="flex-1 min-w-[200px] px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />

          <select
            name="status"
            defaultValue={searchParams.status || ''}
            className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            name="paymentStatus"
            defaultValue={searchParams.paymentStatus || ''}
            className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          >
            <option value="">All Payment Status</option>
            <option value="PENDING">Payment Pending</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <button
            type="submit"
            className="px-6 py-2 bg-charcoal text-white rounded-lg font-semibold hover:bg-charcoal/80 transition-colors"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-charcoal/5 border-b border-charcoal/10">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Order
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Customer
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Date
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Items
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Total
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Payment
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Status
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-charcoal">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-charcoal/60">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const customer = order.user
                    ? `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || order.user.email
                    : order.customerEmail;

                  return (
                    <tr key={order.id} className="hover:bg-charcoal/5 transition-colors">
                      <td className="px-6 py-4">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-charcoal hover:text-vibrant-orange transition-colors"
                        >
                          #{order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-charcoal">{customer}</p>
                          <p className="text-sm text-charcoal/60">{order.customerEmail}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-charcoal/70">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="text-xs text-charcoal/50">
                          {new Date(order.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-charcoal/70">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-charcoal">
                          ${parseFloat(order.total.toString()).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                            order.paymentStatus === 'PAID'
                              ? 'bg-green-100 text-green-700'
                              : order.paymentStatus === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-700'
                              : order.paymentStatus === 'FAILED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-charcoal/10 text-charcoal/60'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-700'
                              : order.status === 'SHIPPED'
                              ? 'bg-blue-100 text-blue-700'
                              : order.status === 'PROCESSING'
                              ? 'bg-purple-100 text-purple-700'
                              : order.status === 'CONFIRMED'
                              ? 'bg-cyan-100 text-cyan-700'
                              : order.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-charcoal/10 flex items-center justify-between">
            <p className="text-sm text-charcoal/60">
              Showing {skip + 1} to {Math.min(skip + perPage, totalCount)} of {totalCount} orders
            </p>

            <div className="flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={`?page=${page - 1}${searchParams.search ? `&search=${searchParams.search}` : ''}${searchParams.status ? `&status=${searchParams.status}` : ''}`}
                  className="px-4 py-2 border-2 border-charcoal/20 rounded-lg hover:border-vibrant-orange transition-colors text-sm font-semibold"
                >
                  Previous
                </Link>
              )}

              <span className="px-4 py-2 text-sm font-semibold text-charcoal">
                Page {page} of {totalPages}
              </span>

              {page < totalPages && (
                <Link
                  href={`?page=${page + 1}${searchParams.search ? `&search=${searchParams.search}` : ''}${searchParams.status ? `&status=${searchParams.status}` : ''}`}
                  className="px-4 py-2 border-2 border-charcoal/20 rounded-lg hover:border-vibrant-orange transition-colors text-sm font-semibold"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
