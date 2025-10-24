'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export interface UpscaleJob {
  job_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  message: string;
  created_at: string;
  completed_at?: string;
  output_files?: Array<{
    type: string;
    filename: string;
    path: string;
    print_width_inches: number;
    print_height_inches: number;
    url: string;
  }>;
  error?: string;
}

interface UpscaleStatusProps {
  jobId: string;
  apiUrl?: string;
  onComplete?: (job: UpscaleJob) => void;
  className?: string;
}

export default function UpscaleStatus({
  jobId,
  apiUrl = 'http://localhost:8000',
  onComplete,
  className = '',
}: UpscaleStatusProps) {
  const [job, setJob] = useState<UpscaleJob | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const checkStatus = async () => {
      try {
        const response = await fetch(`${apiUrl}/status/${jobId}`);

        if (!response.ok) {
          throw new Error('Failed to fetch job status');
        }

        const data: UpscaleJob = await response.json();
        setJob(data);

        // Stop polling if job is completed or failed
        if (data.status === 'completed' || data.status === 'failed') {
          clearInterval(intervalId);

          if (data.status === 'completed' && onComplete) {
            onComplete(data);
          }

          if (data.status === 'failed') {
            setError(data.error || 'Upscaling failed');
          }
        }
      } catch (err: any) {
        console.error('Error checking status:', err);
        setError(err.message || 'Failed to check status');
        clearInterval(intervalId);
      }
    };

    // Check immediately
    checkStatus();

    // Poll every 2 seconds
    intervalId = setInterval(checkStatus, 2000);

    return () => {
      clearInterval(intervalId);
    };
  }, [jobId, apiUrl, onComplete]);

  const downloadFile = async (url: string, filename: string) => {
    try {
      const response = await fetch(`${apiUrl}${url}`);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download file');
    }
  };

  if (error) {
    return (
      <div className={className}>
        <div className="p-6 bg-red-50 border-2 border-red-200 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <h3 className="text-lg font-semibold text-red-800">Upscaling Failed</h3>
          </div>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className={className}>
        <div className="p-6 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-charcoal/70">Loading job status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Status Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold text-charcoal">
            {job.status === 'pending' && 'Queued for Processing'}
            {job.status === 'processing' && 'Upscaling in Progress'}
            {job.status === 'completed' && 'Upscaling Complete!'}
            {job.status === 'failed' && 'Upscaling Failed'}
          </h3>
          <span className="text-2xl font-bold text-vibrant-orange">
            {job.progress}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-warm-gray/50 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              job.status === 'completed'
                ? 'bg-green-500'
                : job.status === 'failed'
                ? 'bg-red-500'
                : 'bg-vibrant-orange'
            }`}
            style={{ width: `${job.progress}%` }}
          ></div>
        </div>

        <p className="text-sm text-charcoal/70 mt-2">{job.message}</p>
      </div>

      {/* Output Files */}
      {job.status === 'completed' && job.output_files && job.output_files.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-charcoal mb-4">
            Upscaled Images ({job.output_files.length})
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {job.output_files.map((file, index) => (
              <div
                key={index}
                className="border-2 border-charcoal/20 rounded-lg overflow-hidden hover:border-vibrant-orange transition-colors"
              >
                <div className="relative aspect-video bg-charcoal/5">
                  <Image
                    src={`${apiUrl}${file.url}`}
                    alt={file.type}
                    fill
                    className="object-contain"
                  />
                </div>

                <div className="p-4 bg-warm-gray/20">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h5 className="font-semibold text-charcoal capitalize">
                        {file.type}
                      </h5>
                      <p className="text-xs text-charcoal/60">
                        {file.print_width_inches}" × {file.print_height_inches}" @ 300 DPI
                      </p>
                    </div>

                    <button
                      onClick={() => downloadFile(file.url, file.filename)}
                      className="px-3 py-1.5 bg-vibrant-orange text-white text-sm font-semibold rounded hover:bg-vibrant-orange/90 transition-colors"
                    >
                      Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">
              ✓ Your images have been upscaled to print quality! Download them above or use them to create products in the store.
            </p>
          </div>
        </div>
      )}

      {/* Processing Animation */}
      {(job.status === 'pending' || job.status === 'processing') && (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-vibrant-orange border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-charcoal/70">
              {job.status === 'pending' ? 'Waiting for processing...' : 'AI is enhancing your image...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
