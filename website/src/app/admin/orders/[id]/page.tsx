import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  await requireAdmin();

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              title: true,
              slug: true,
              images: {
                where: { imageType: 'MAIN' },
                take: 1,
              },
            },
          },
          size: true,
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const shippingAddress = order.shippingAddress as any;
  const billingAddress = order.billingAddress as any;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/orders"
            className="text-vibrant-orange hover:text-deep-orange text-sm font-semibold mb-2 inline-block"
          >
            ← Back to Orders
          </Link>
          <h1 className="text-3xl font-bold text-charcoal">Order #{order.orderNumber}</h1>
          <p className="text-charcoal/70">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-4 py-2 rounded-lg text-sm font-semibold ${
              order.paymentStatus === 'PAID'
                ? 'bg-green-100 text-green-700'
                : order.paymentStatus === 'PENDING'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            Payment: {order.paymentStatus}
          </span>
          <span
            className={`px-4 py-2 rounded-lg text-sm font-semibold ${
              order.status === 'DELIVERED'
                ? 'bg-green-100 text-green-700'
                : order.status === 'SHIPPED'
                ? 'bg-blue-100 text-blue-700'
                : order.status === 'PROCESSING'
                ? 'bg-purple-100 text-purple-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            Status: {order.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Order Items</h2>

            <div className="space-y-4">
              {order.items.map((item) => {
                const mainImage = item.product.images[0];

                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-4 border border-charcoal/10 rounded-lg"
                  >
                    <div className="relative w-20 h-20 bg-charcoal/5 rounded-lg overflow-hidden flex-shrink-0">
                      {mainImage ? (
                        <Image
                          src={mainImage.imageUrl}
                          alt={item.product.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-charcoal/40">
                          <svg
                            className="w-10 h-10"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        target="_blank"
                        className="font-semibold text-charcoal hover:text-vibrant-orange transition-colors"
                      >
                        {item.product.title}
                      </Link>
                      <p className="text-sm text-charcoal/60 mt-1">
                        Size: {item.size.name} • Frame: {item.frameType}
                      </p>
                      <p className="text-sm text-charcoal/60">Quantity: {item.quantity}</p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-charcoal">
                        ${parseFloat(item.subtotal.toString()).toFixed(2)}
                      </p>
                      <p className="text-sm text-charcoal/60">
                        ${parseFloat(item.unitPrice.toString()).toFixed(2)} each
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Totals */}
            <div className="mt-6 pt-6 border-t border-charcoal/10 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-charcoal/70">Subtotal</span>
                <span className="font-medium text-charcoal">
                  ${parseFloat(order.subtotal.toString()).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-charcoal/70">Shipping</span>
                <span className="font-medium text-charcoal">
                  ${parseFloat(order.shippingCost.toString()).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-charcoal/70">Tax</span>
                <span className="font-medium text-charcoal">
                  ${parseFloat(order.tax.toString()).toFixed(2)}
                </span>
              </div>
              {parseFloat(order.discountAmount.toString()) > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-charcoal/70">Discount</span>
                  <span className="font-medium text-green-600">
                    -${parseFloat(order.discountAmount.toString()).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-lg font-bold pt-2 border-t border-charcoal/10">
                <span className="text-charcoal">Total</span>
                <span className="text-charcoal">
                  ${parseFloat(order.total.toString()).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Shipping Address</h2>
            <div className="text-charcoal/70 space-y-1">
              <p className="font-semibold text-charcoal">
                {shippingAddress.firstName} {shippingAddress.lastName}
              </p>
              <p>{shippingAddress.addressLine1}</p>
              {shippingAddress.addressLine2 && <p>{shippingAddress.addressLine2}</p>}
              <p>
                {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}
              </p>
              <p>{shippingAddress.country}</p>
            </div>
          </div>

          {/* Billing Address */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Billing Address</h2>
            <div className="text-charcoal/70 space-y-1">
              <p className="font-semibold text-charcoal">
                {billingAddress.firstName} {billingAddress.lastName}
              </p>
              <p>{billingAddress.addressLine1}</p>
              {billingAddress.addressLine2 && <p>{billingAddress.addressLine2}</p>}
              <p>
                {billingAddress.city}, {billingAddress.state} {billingAddress.postalCode}
              </p>
              <p>{billingAddress.country}</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Customer</h2>
            <div className="space-y-3">
              {order.user ? (
                <>
                  <div>
                    <p className="text-sm text-charcoal/60">Name</p>
                    <Link
                      href={`/admin/customers/${order.user.id}`}
                      className="font-semibold text-charcoal hover:text-vibrant-orange"
                    >
                      {order.user.firstName} {order.user.lastName}
                    </Link>
                  </div>
                  <div>
                    <p className="text-sm text-charcoal/60">Email</p>
                    <a
                      href={`mailto:${order.user.email}`}
                      className="text-charcoal/70 hover:text-vibrant-orange"
                    >
                      {order.user.email}
                    </a>
                  </div>
                  {order.user.phone && (
                    <div>
                      <p className="text-sm text-charcoal/60">Phone</p>
                      <a
                        href={`tel:${order.user.phone}`}
                        className="text-charcoal/70 hover:text-vibrant-orange"
                      >
                        {order.user.phone}
                      </a>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <p className="text-sm text-charcoal/60">Email</p>
                    <a
                      href={`mailto:${order.customerEmail}`}
                      className="text-charcoal/70 hover:text-vibrant-orange"
                    >
                      {order.customerEmail}
                    </a>
                  </div>
                  {order.customerPhone && (
                    <div>
                      <p className="text-sm text-charcoal/60">Phone</p>
                      <a
                        href={`tel:${order.customerPhone}`}
                        className="text-charcoal/70 hover:text-vibrant-orange"
                      >
                        {order.customerPhone}
                      </a>
                    </div>
                  )}
                  <p className="text-sm text-yellow-700 bg-yellow-50 p-2 rounded">
                    Guest checkout
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Payment</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-charcoal/60">Method</p>
                <p className="font-semibold text-charcoal capitalize">
                  {order.paymentMethod || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-charcoal/60">Status</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    order.paymentStatus === 'PAID'
                      ? 'bg-green-100 text-green-700'
                      : order.paymentStatus === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </div>
              {order.stripePaymentId && (
                <div>
                  <p className="text-sm text-charcoal/60">Stripe Payment ID</p>
                  <p className="text-xs text-charcoal/70 font-mono break-all">
                    {order.stripePaymentId}
                  </p>
                </div>
              )}
              {order.paypalOrderId && (
                <div>
                  <p className="text-sm text-charcoal/60">PayPal Order ID</p>
                  <p className="text-xs text-charcoal/70 font-mono break-all">
                    {order.paypalOrderId}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Order Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Actions</h2>
            <div className="space-y-2">
              <button className="w-full px-4 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors">
                Update Status
              </button>
              <button className="w-full px-4 py-2 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-colors">
                Add Tracking
              </button>
              <button className="w-full px-4 py-2 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-colors">
                Send Email
              </button>
              <button className="w-full px-4 py-2 border-2 border-red-200 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors">
                Cancel Order
              </button>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-charcoal mb-4">Timeline</h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                <div className="flex-1">
                  <p className="font-semibold text-charcoal text-sm">Order Placed</p>
                  <p className="text-xs text-charcoal/60">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
