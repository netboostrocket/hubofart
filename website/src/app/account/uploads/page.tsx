'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface UpscaledVariant {
  id: string;
  variantType: 'ORIGINAL' | 'PORTRAIT' | 'LANDSCAPE' | 'SQUARE';
  imageUrl: string;
  width: number;
  height: number;
  printWidthInches: number;
  printHeightInches: number;
  fileSizeMb: number;
}

interface Upload {
  id: string;
  originalFileName: string;
  originalFileUrl: string;
  originalWidth: number;
  originalHeight: number;
  originalSizeMb: number;
  title: string | null;
  description: string | null;
  tags: string;
  upscaleJobId: string | null;
  upscaleStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  upscaleError: string | null;
  createdAt: string;
  updatedAt: string;
  upscaledVariants: UpscaledVariant[];
}

export default function UploadsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUpload, setSelectedUpload] = useState<Upload | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchUploads();
    }
  }, [status]);

  const fetchUploads = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/uploads');

      if (!response.ok) {
        throw new Error('Failed to fetch uploads');
      }

      const data = await response.json();
      setUploads(data.uploads || []);
    } catch (error) {
      console.error('Error fetching uploads:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadVariant = async (upload: Upload, variant: UpscaledVariant) => {
    try {
      const response = await fetch(variant.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${upload.title || 'upscaled'}-${variant.variantType.toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PROCESSING: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      FAILED: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-semibold ${
          badges[status as keyof typeof badges]
        }`}
      >
        {status}
      </span>
    );
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-warm-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-vibrant-orange border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-charcoal/70">Loading your uploads...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-secondary text-4xl font-bold text-charcoal mb-2">
              My Uploads
            </h1>
            <p className="text-charcoal/70">
              View and manage your upscaled artwork
            </p>
          </div>

          <Link
            href="/upscale"
            className="px-6 py-3 bg-vibrant-orange text-white font-semibold rounded-lg hover:bg-vibrant-orange/90 transition-colors"
          >
            Upload New Image
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg border border-charcoal/10 p-4">
            <div className="text-2xl font-bold text-charcoal">{uploads.length}</div>
            <div className="text-sm text-charcoal/60">Total Uploads</div>
          </div>
          <div className="bg-white rounded-lg border border-charcoal/10 p-4">
            <div className="text-2xl font-bold text-green-600">
              {uploads.filter((u) => u.upscaleStatus === 'COMPLETED').length}
            </div>
            <div className="text-sm text-charcoal/60">Completed</div>
          </div>
          <div className="bg-white rounded-lg border border-charcoal/10 p-4">
            <div className="text-2xl font-bold text-blue-600">
              {uploads.filter((u) => u.upscaleStatus === 'PROCESSING').length}
            </div>
            <div className="text-sm text-charcoal/60">Processing</div>
          </div>
          <div className="bg-white rounded-lg border border-charcoal/10 p-4">
            <div className="text-2xl font-bold text-vibrant-orange">
              {uploads
                .filter((u) => u.upscaleStatus === 'COMPLETED')
                .reduce((sum, u) => sum + u.upscaledVariants.length, 0)}
            </div>
            <div className="text-sm text-charcoal/60">Total Variants</div>
          </div>
        </div>

        {/* Uploads Grid */}
        {uploads.length === 0 ? (
          <div className="bg-white rounded-lg border border-charcoal/10 p-12 text-center">
            <svg
              className="w-16 h-16 text-charcoal/20 mx-auto mb-4"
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
            <h3 className="text-lg font-semibold text-charcoal mb-2">
              No uploads yet
            </h3>
            <p className="text-charcoal/60 mb-4">
              Upload your first image to get started with AI upscaling
            </p>
            <Link
              href="/upscale"
              className="inline-block px-6 py-3 bg-vibrant-orange text-white font-semibold rounded-lg hover:bg-vibrant-orange/90 transition-colors"
            >
              Upload Image
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {uploads.map((upload) => (
              <div
                key={upload.id}
                className="bg-white rounded-lg border border-charcoal/10 overflow-hidden hover:border-vibrant-orange transition-colors cursor-pointer"
                onClick={() => setSelectedUpload(upload)}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-charcoal/5">
                  {upload.upscaledVariants.length > 0 ? (
                    <Image
                      src={upload.upscaledVariants[0].imageUrl}
                      alt={upload.title || 'Upload'}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg
                        className="w-12 h-12 text-charcoal/20"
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

                {/* Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-charcoal truncate flex-1">
                      {upload.title || upload.originalFileName}
                    </h3>
                    {getStatusBadge(upload.upscaleStatus)}
                  </div>

                  <div className="text-xs text-charcoal/60 space-y-1">
                    <div>
                      Original: {upload.originalWidth} × {upload.originalHeight}px
                    </div>
                    <div>
                      Uploaded: {new Date(upload.createdAt).toLocaleDateString()}
                    </div>
                    {upload.upscaledVariants.length > 0 && (
                      <div className="text-vibrant-orange font-semibold">
                        {upload.upscaledVariants.length} variants ready
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        {selectedUpload && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedUpload(null)}
          >
            <div
              className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-charcoal/10 p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-charcoal">
                    {selectedUpload.title || selectedUpload.originalFileName}
                  </h2>
                  {getStatusBadge(selectedUpload.upscaleStatus)}
                </div>
                <button
                  onClick={() => setSelectedUpload(null)}
                  className="text-charcoal/60 hover:text-charcoal"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="p-6">
                {/* Upload Info */}
                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <span className="text-charcoal/60">Original Size:</span>
                    <span className="ml-2 font-semibold">
                      {selectedUpload.originalWidth} × {selectedUpload.originalHeight}px
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal/60">File Size:</span>
                    <span className="ml-2 font-semibold">
                      {selectedUpload.originalSizeMb.toFixed(2)} MB
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal/60">Uploaded:</span>
                    <span className="ml-2 font-semibold">
                      {new Date(selectedUpload.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal/60">Variants:</span>
                    <span className="ml-2 font-semibold">
                      {selectedUpload.upscaledVariants.length}
                    </span>
                  </div>
                </div>

                {/* Variants Grid */}
                {selectedUpload.upscaledVariants.length > 0 ? (
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal mb-4">
                      Upscaled Variants
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedUpload.upscaledVariants.map((variant) => (
                        <div
                          key={variant.id}
                          className="border border-charcoal/10 rounded-lg overflow-hidden"
                        >
                          <div className="relative aspect-video bg-charcoal/5">
                            <Image
                              src={variant.imageUrl}
                              alt={variant.variantType}
                              fill
                              className="object-contain"
                            />
                          </div>
                          <div className="p-3 bg-warm-gray/20">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold text-charcoal capitalize">
                                {variant.variantType.toLowerCase()}
                              </h4>
                              <button
                                onClick={() => downloadVariant(selectedUpload, variant)}
                                className="px-3 py-1 bg-vibrant-orange text-white text-sm font-semibold rounded hover:bg-vibrant-orange/90"
                              >
                                Download
                              </button>
                            </div>
                            <div className="text-xs text-charcoal/60">
                              <div>
                                {variant.width} × {variant.height}px
                              </div>
                              <div>
                                Print: {variant.printWidthInches.toFixed(1)}" ×{' '}
                                {variant.printHeightInches.toFixed(1)}" @ 300 DPI
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Create Product Button */}
                    <div className="mt-6">
                      <Link
                        href={`/account/create-product?uploadId=${selectedUpload.id}`}
                        className="w-full block text-center px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Create Product from Upload
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-charcoal/60">
                      {selectedUpload.upscaleStatus === 'PROCESSING'
                        ? 'Upscaling in progress...'
                        : selectedUpload.upscaleStatus === 'FAILED'
                        ? 'Upscaling failed'
                        : 'No variants available'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
