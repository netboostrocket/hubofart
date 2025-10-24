import prisma from '@/lib/prisma';
import Link from 'next/link';

export default async function PODSyncPage() {
  const podProducts = await prisma.pODProduct.findMany({
    include: {
      product: {
        select: {
          title: true,
          slug: true,
        }
      }
    },
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });

  const stats = {
    pending: podProducts.filter(p => p.syncStatus === 'PENDING').length,
    syncing: podProducts.filter(p => p.syncStatus === 'SYNCING').length,
    synced: podProducts.filter(p => p.syncStatus === 'SYNCED').length,
    failed: podProducts.filter(p => p.syncStatus === 'FAILED').length,
  };

  return (
    <div className="space-y-6 px-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">POD Sync Management</h1>
          <p className="text-gray-600 mt-1">Manage Printify & Printful synchronization</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-3xl font-bold text-gray-700 mt-2">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Syncing</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.syncing}</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Synced</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.synced}</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Failed</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{stats.failed}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Sync Status</h2>
        {podProducts.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No POD products configured yet</p>
        ) : (
          <div className="space-y-2">
            {podProducts.map((pod) => (
              <div key={pod.id} className="border rounded p-4 hover:bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{pod.product.title}</p>
                    <p className="text-sm text-gray-600">
                      Printify: {pod.printifyProductId || 'Not synced'} | 
                      Printful: {pod.printfulProductId || 'Not synced'}
                    </p>
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      pod.syncStatus === 'SYNCED' ? 'bg-green-100 text-green-700' :
                      pod.syncStatus === 'FAILED' ? 'bg-red-100 text-red-700' :
                      pod.syncStatus === 'SYNCING' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {pod.syncStatus}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
