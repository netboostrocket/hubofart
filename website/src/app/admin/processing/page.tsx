import prisma from '@/lib/prisma';
import Link from 'next/link';

export default async function ProcessingQueuePage() {
  const jobs = await prisma.artworkProcessingJob.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const stats = {
    pending: jobs.filter(j => j.status === 'PENDING').length,
    processing: jobs.filter(j => ['ANALYZING', 'PROCESSING', 'ENHANCING', 'UPSCALING', 'GENERATING_VARIANTS'].includes(j.status)).length,
    completed: jobs.filter(j => j.status === 'COMPLETED').length,
    failed: jobs.filter(j => j.status === 'FAILED').length,
  };

  return (
    <div className="space-y-6 px-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">AI Processing Queue</h1>
          <p className="text-gray-600 mt-1">Monitor artwork processing jobs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-3xl font-bold text-gray-700 mt-2">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Processing</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.processing}</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Completed</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow">
          <p className="text-sm text-gray-600">Failed</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{stats.failed}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Recent Jobs</h2>
        {jobs.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No processing jobs yet</p>
        ) : (
          <div className="space-y-2">
            {jobs.map((job) => (
              <div key={job.id} className="border rounded p-4 hover:bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{job.id.slice(0, 12)}...</p>
                    <p className="text-sm text-gray-600">Status: {job.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{new Date(job.createdAt).toLocaleString()}</p>
                    {job.processingTimeMs && (
                      <p className="text-sm text-gray-600">{job.processingTimeMs}ms</p>
                    )}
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
