import Link from 'next/link';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: { search?: string; page?: string };
}) {
  await requireAdmin();

  const page = parseInt(searchParams.page || '1');
  const perPage = 30;
  const skip = (page - 1) * perPage;

  // Build where clause
  const where: any = {
    role: 'CUSTOMER',
  };

  if (searchParams.search) {
    where.OR = [
      { email: { contains: searchParams.search } },
      { firstName: { contains: searchParams.search } },
      { lastName: { contains: searchParams.search } },
    ];
  }

  // Fetch customers
  const [customers, totalCount] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        _count: {
          select: {
            orders: true,
            reviews: true,
            wishlists: true,
          },
        },
        orders: {
          select: {
            total: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / perPage);

  // Calculate total customers value
  const customersWithValue = customers.map((customer) => {
    const totalSpent = customer.orders.reduce((sum, order) => {
      return sum + parseFloat(order.total.toString());
    }, 0);

    return {
      ...customer,
      totalSpent,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal">Customers</h1>
        <p className="text-charcoal/70">Manage your customer base</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Customers</p>
          <p className="text-2xl font-bold text-charcoal">{totalCount}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">New This Month</p>
          <p className="text-2xl font-bold text-green-600">
            {await prisma.user.count({
              where: {
                role: 'CUSTOMER',
                createdAt: {
                  gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                },
              },
            })}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">With Orders</p>
          <p className="text-2xl font-bold text-blue-600">
            {await prisma.user.count({
              where: {
                role: 'CUSTOMER',
                orders: {
                  some: {},
                },
              },
            })}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">With Reviews</p>
          <p className="text-2xl font-bold text-purple-600">
            {await prisma.user.count({
              where: {
                role: 'CUSTOMER',
                reviews: {
                  some: {},
                },
              },
            })}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <form className="flex gap-4">
          <input
            type="text"
            name="search"
            placeholder="Search customers by name or email..."
            defaultValue={searchParams.search}
            className="flex-1 px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-charcoal text-white rounded-lg font-semibold hover:bg-charcoal/80 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-charcoal/5 border-b border-charcoal/10">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Customer
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Joined
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Orders
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Total Spent
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Reviews
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-charcoal">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {customersWithValue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-charcoal/60">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customersWithValue.map((customer) => {
                  const fullName =
                    `${customer.firstName || ''} ${customer.lastName || ''}`.trim() ||
                    'No name';

                  return (
                    <tr key={customer.id} className="hover:bg-charcoal/5 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-charcoal">{fullName}</p>
                          <p className="text-sm text-charcoal/60">{customer.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-charcoal/70">
                          {new Date(customer.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-charcoal">
                          {customer._count.orders}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-charcoal">
                          ${customer.totalSpent.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-charcoal/70">
                          {customer._count.reviews}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/customers/${customer.id}`}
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
              Showing {skip + 1} to {Math.min(skip + perPage, totalCount)} of {totalCount}{' '}
              customers
            </p>

            <div className="flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={`?page=${page - 1}${searchParams.search ? `&search=${searchParams.search}` : ''}`}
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
                  href={`?page=${page + 1}${searchParams.search ? `&search=${searchParams.search}` : ''}`}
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
