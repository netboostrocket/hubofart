'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface UploadedFile {
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  progress: number;
  result?: {
    title: string;
    description: string;
    collection: string;
    productId: string;
  };
  error?: string;
}

export default function AIGeneratorPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);

    const newFiles: UploadedFile[] = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      status: 'pending',
      progress: 0,
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);

    // Process each file sequentially
    for (let i = 0; i < files.length; i++) {
      if (files[i].status !== 'pending') continue;

      try {
        // Update status to processing
        setFiles((prev) => {
          const newFiles = [...prev];
          newFiles[i] = { ...newFiles[i], status: 'processing', progress: 10 };
          return newFiles;
        });

        // Create form data
        const formData = new FormData();
        formData.append('image', files[i].file);

        // Upload and process
        const response = await fetch('/api/admin/ai-generator', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        const result = await response.json();

        // Update with success
        setFiles((prev) => {
          const newFiles = [...prev];
          newFiles[i] = {
            ...newFiles[i],
            status: 'success',
            progress: 100,
            result: result.product,
          };
          return newFiles;
        });
      } catch (error: any) {
        // Update with error
        setFiles((prev) => {
          const newFiles = [...prev];
          newFiles[i] = {
            ...newFiles[i],
            status: 'error',
            progress: 0,
            error: error.message,
          };
          return newFiles;
        });
      }
    }

    setIsProcessing(false);
  };

  const clearAll = () => {
    files.forEach((file) => URL.revokeObjectURL(file.preview));
    setFiles([]);
  };

  const successfulCount = files.filter((f) => f.status === 'success').length;
  const failedCount = files.filter((f) => f.status === 'error').length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal mb-2">AI Artwork Generator</h1>
        <p className="text-charcoal/70">
          Upload artwork images and let AI automatically generate names, descriptions, and create
          products
        </p>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-xl p-8 shadow-sm">
        <div
          className="border-2 border-dashed border-charcoal/30 rounded-xl p-12 text-center hover:border-vibrant-orange transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-vibrant-orange"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-charcoal mb-2">Upload Artwork Images</h3>
          <p className="text-charcoal/60 mb-4">
            Drop files here or click to browse
            <br />
            Supports: JPG, PNG, WebP (max 10MB each)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {files.length > 0 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-charcoal/70">
              {files.length} file{files.length !== 1 ? 's' : ''} selected
              {successfulCount > 0 && (
                <span className="text-green-600 ml-2">
                  • {successfulCount} processed
                </span>
              )}
              {failedCount > 0 && (
                <span className="text-red-600 ml-2">• {failedCount} failed</span>
              )}
            </p>
            <div className="flex gap-3">
              <button
                onClick={clearAll}
                disabled={isProcessing}
                className="px-4 py-2 text-charcoal/70 hover:text-charcoal font-semibold transition-colors disabled:opacity-50"
              >
                Clear All
              </button>
              <button
                onClick={processFiles}
                disabled={isProcessing || files.every((f) => f.status !== 'pending')}
                className="px-6 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing...' : 'Generate Products'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Files Grid */}
      {files.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {files.map((file, index) => (
            <div
              key={index}
              className="bg-white rounded-xl overflow-hidden shadow-sm border-2 border-charcoal/10"
            >
              {/* Image Preview */}
              <div className="relative aspect-square bg-charcoal/5">
                <img
                  src={file.preview}
                  alt={file.file.name}
                  className="w-full h-full object-cover"
                />

                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                  {file.status === 'pending' && (
                    <span className="px-3 py-1 bg-charcoal/80 text-white text-xs font-semibold rounded-full">
                      Pending
                    </span>
                  )}
                  {file.status === 'processing' && (
                    <span className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full animate-pulse">
                      Processing
                    </span>
                  )}
                  {file.status === 'success' && (
                    <span className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                      ✓ Success
                    </span>
                  )}
                  {file.status === 'error' && (
                    <span className="px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
                      ✗ Failed
                    </span>
                  )}
                </div>

                {/* Remove Button */}
                {file.status === 'pending' && (
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute top-3 left-3 w-8 h-8 bg-charcoal/80 hover:bg-charcoal text-white rounded-full flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* File Info */}
              <div className="p-4">
                <p className="text-sm font-semibold text-charcoal truncate mb-1">
                  {file.file.name}
                </p>
                <p className="text-xs text-charcoal/60">
                  {(file.file.size / 1024 / 1024).toFixed(2)} MB
                </p>

                {/* Progress Bar */}
                {file.status === 'processing' && (
                  <div className="mt-3">
                    <div className="h-2 bg-charcoal/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Success Result */}
                {file.status === 'success' && file.result && (
                  <div className="mt-3 p-3 bg-green-50 rounded-lg">
                    <p className="font-bold text-sm text-green-900 mb-1">{file.result.title}</p>
                    <p className="text-xs text-green-700 mb-2 line-clamp-2">
                      {file.result.description}
                    </p>
                    <p className="text-xs text-green-600">
                      Collection: {file.result.collection}
                    </p>
                    <button
                      onClick={() => router.push(`/admin/products/${file.result?.productId}`)}
                      className="mt-2 text-xs text-green-700 hover:text-green-900 font-semibold"
                    >
                      View Product →
                    </button>
                  </div>
                )}

                {/* Error Message */}
                {file.status === 'error' && (
                  <div className="mt-3 p-3 bg-red-50 rounded-lg">
                    <p className="text-xs text-red-700">{file.error || 'Upload failed'}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Features Info */}
      <div className="bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-8 text-white">
        <h3 className="text-2xl font-bold mb-4">How AI Generation Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-3xl mb-2">🎨</div>
            <h4 className="font-bold mb-1">AI Naming</h4>
            <p className="text-sm text-white/90">
              GPT-4 Vision analyzes artwork and creates unique, artistic titles
            </p>
          </div>
          <div>
            <div className="text-3xl mb-2">✍️</div>
            <h4 className="font-bold mb-1">Smart Descriptions</h4>
            <p className="text-sm text-white/90">
              Compelling descriptions highlighting style, mood, and visual elements
            </p>
          </div>
          <div>
            <div className="text-3xl mb-2">📁</div>
            <h4 className="font-bold mb-1">Auto-Collections</h4>
            <p className="text-sm text-white/90">
              Automatically assigns to appropriate collection based on style
            </p>
          </div>
          <div>
            <div className="text-3xl mb-2">🏠</div>
            <h4 className="font-bold mb-1">Mockup Generation</h4>
            <p className="text-sm text-white/90">
              Creates realistic room mockups showing artwork in context
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
