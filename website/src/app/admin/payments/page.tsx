import Link from 'next/link';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';
import PaymentSettings from '@/components/admin/PaymentSettings';
import CouponManager from '@/components/admin/CouponManager';

export default async function AdminPaymentsPage() {
  await requireAdmin();

  // Fetch coupons
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: 'desc' },
  });

  // Fetch payment stats
  const [totalOrders, completedOrders] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: 'PAID' } }),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal">Payment Management</h1>
        <p className="text-charcoal/70">Manage payment methods, coupons, and discounts</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Orders</p>
          <p className="text-2xl font-bold text-charcoal">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Completed Orders</p>
          <p className="text-2xl font-bold text-green-600">{completedOrders}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Active Coupons</p>
          <p className="text-2xl font-bold text-vibrant-orange">
            {coupons.filter((c) => c.isActive).length}
          </p>
        </div>
      </div>

      {/* Payment Settings */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-charcoal mb-4">Payment Settings</h2>
        <PaymentSettings />
      </div>

      {/* Coupon Manager */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-charcoal">Coupons & Discounts</h2>
            <p className="text-charcoal/70">Create and manage promotional codes</p>
          </div>
        </div>
        <CouponManager initialCoupons={coupons.map((c) => ({
          ...c,
          discountValue: parseFloat(c.discountValue.toString()),
          minPurchaseAmount: c.minPurchaseAmount ? parseFloat(c.minPurchaseAmount.toString()) : null,
          startDate: c.startDate?.toISOString() || null,
          expiryDate: c.expiryDate?.toISOString() || null,
          createdAt: c.createdAt.toISOString(),
          updatedAt: c.updatedAt.toISOString(),
        }))} />
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-bold text-charcoal mb-4">Quick Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/admin/api-settings"
            className="p-4 border-2 border-charcoal/10 rounded-lg hover:border-vibrant-orange transition-colors"
          >
            <h4 className="font-semibold text-charcoal mb-1">API Settings</h4>
            <p className="text-sm text-charcoal/60">Configure Stripe and PayPal API keys</p>
          </Link>
          <Link
            href="/admin/orders"
            className="p-4 border-2 border-charcoal/10 rounded-lg hover:border-vibrant-orange transition-colors"
          >
            <h4 className="font-semibold text-charcoal mb-1">View Orders</h4>
            <p className="text-sm text-charcoal/60">Manage customer orders and payments</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
