'use client';

import { useState } from 'react';

interface BulkArtGeneratorProps {
  onComplete?: (results: any[]) => void;
}

export default function BulkArtGenerator({ onComplete }: BulkArtGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const [results, setResults] = useState<any[]>([]);
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [folderPath, setFolderPath] = useState('');
  const [mode, setMode] = useState<'zip' | 'folder'>('zip');

  const handleZipUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith('.zip')) {
      setZipFile(file);
    }
  };

  const processBulkUpload = async () => {
    if (!zipFile && !folderPath) return;

    setLoading(true);
    setProgress(0);
    setResults([]);

    const formData = new FormData();

    if (mode === 'zip' && zipFile) {
      formData.append('file', zipFile);
      formData.append('type', 'zip');
    } else {
      formData.append('path', folderPath);
      formData.append('type', 'folder');
    }

    try {
      const response = await fetch('/api/admin/bulk-process', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setTotal(data.total);

        // Poll for progress
        const interval = setInterval(async () => {
          const statusResponse = await fetch(`/api/admin/bulk-process/status?jobId=${data.jobId}`);
          const status = await statusResponse.json();

          setProgress(status.processed);
          setResults(status.results);

          if (status.processed >= status.total) {
            clearInterval(interval);
            setLoading(false);
            onComplete?.(status.results);
          }
        }, 1000);
      }
    } catch (error) {
      console.error('Bulk processing error:', error);
      setLoading(false);
    }
  };

  const importMidjourneySession = async (sessionNumber: number) => {
    setLoading(true);
    setProgress(0);

    try {
      const response = await fetch('/api/admin/import-midjourney', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: sessionNumber }),
      });

      const data = await response.json();

      if (data.success) {
        setTotal(data.total);
        setResults(data.imported);
        setProgress(data.imported.length);
        setLoading(false);
        onComplete?.(data.imported);
      }
    } catch (error) {
      console.error('Midjourney import error:', error);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-4">
        <button
          onClick={() => setMode('zip')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            mode === 'zip'
              ? 'bg-vibrant-orange text-white'
              : 'bg-white/5 text-white/70 hover:bg-white/10'
          }`}
        >
          Upload ZIP
        </button>
        <button
          onClick={() => setMode('folder')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            mode === 'folder'
              ? 'bg-vibrant-orange text-white'
              : 'bg-white/5 text-white/70 hover:bg-white/10'
          }`}
        >
          Import Folder
        </button>
      </div>

      {/* ZIP Upload Mode */}
      {mode === 'zip' && (
        <div className="bg-white/5 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Upload ZIP Archive</h3>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center">
              <input
                type="file"
                accept=".zip"
                onChange={handleZipUpload}
                className="hidden"
                id="zip-upload"
              />
              <label
                htmlFor="zip-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <svg className="w-12 h-12 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-white/70">
                  {zipFile ? zipFile.name : 'Click to select ZIP file'}
                </span>
              </label>
            </div>

            {zipFile && (
              <button
                onClick={processBulkUpload}
                disabled={loading}
                className="w-full bg-vibrant-orange text-white py-3 rounded-lg font-medium hover:bg-vibrant-orange/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? 'Processing...' : 'Process ZIP Archive'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Folder Import Mode */}
      {mode === 'folder' && (
        <div className="bg-white/5 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Import from Folder</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Folder Path</label>
              <input
                type="text"
                value={folderPath}
                onChange={(e) => setFolderPath(e.target.value)}
                placeholder="/path/to/images"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-vibrant-orange"
              />
            </div>

            <button
              onClick={processBulkUpload}
              disabled={loading || !folderPath}
              className="w-full bg-vibrant-orange text-white py-3 rounded-lg font-medium hover:bg-vibrant-orange/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Processing...' : 'Import from Folder'}
            </button>
          </div>
        </div>
      )}

      {/* Midjourney Quick Import */}
      <div className="bg-white/5 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Import Midjourney Sessions</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => importMidjourneySession(1)}
            disabled={loading}
            className="bg-purple-500/20 border border-purple-500/30 text-purple-300 py-3 rounded-lg font-medium hover:bg-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Import Session 1
          </button>
          <button
            onClick={() => importMidjourneySession(2)}
            disabled={loading}
            className="bg-purple-500/20 border border-purple-500/30 text-purple-300 py-3 rounded-lg font-medium hover:bg-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Import Session 2
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {loading && (
        <div className="bg-white/5 rounded-lg p-6">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium">Processing Images</span>
            <span className="text-sm text-white/70">
              {progress} / {total}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-vibrant-orange h-2 rounded-full transition-all duration-300"
              style={{ width: `${total > 0 ? (progress / total) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="bg-white/5 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">
            Processing Results ({results.length})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {results.map((result, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  result.status === 'success'
                    ? 'bg-green-500/10 border border-green-500/20'
                    : 'bg-red-500/10 border border-red-500/20'
                }`}
              >
                <span className="text-sm font-medium">{result.filename}</span>
                <span
                  className={`text-xs ${
                    result.status === 'success' ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {result.status === 'success' ? '✓ Processed' : '✗ Failed'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
