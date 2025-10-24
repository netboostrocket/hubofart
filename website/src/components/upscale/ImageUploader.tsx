'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';

export interface UploadedImage {
  file: File;
  preview: string;
  dimensions?: { width: number; height: number };
}

interface ImageUploaderProps {
  onImageSelect: (image: UploadedImage) => void;
  maxSizeMB?: number;
  className?: string;
}

export default function ImageUploader({
  onImageSelect,
  maxSizeMB = 50,
  className = '',
}: ImageUploaderProps) {
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  const [error, setError] = useState<string>('');

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError('');

      if (acceptedFiles.length === 0) {
        setError('Please select a valid image file');
        return;
      }

      const file = acceptedFiles[0];

      // Check file size
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > maxSizeMB) {
        setError(`File size must be less than ${maxSizeMB}MB`);
        return;
      }

      // Create preview and get dimensions
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const uploadedImage: UploadedImage = {
            file,
            preview: e.target?.result as string,
            dimensions: {
              width: img.width,
              height: img.height,
            },
          };

          setSelectedImage(uploadedImage);
          onImageSelect(uploadedImage);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    },
    [maxSizeMB, onImageSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'],
    },
    multiple: false,
    maxSize: maxSizeMB * 1024 * 1024,
  });

  const removeImage = () => {
    setSelectedImage(null);
    setError('');
  };

  return (
    <div className={className}>
      {!selectedImage ? (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
            transition-all duration-200
            ${
              isDragActive
                ? 'border-vibrant-orange bg-vibrant-orange/10'
                : 'border-charcoal/30 hover:border-vibrant-orange/50 hover:bg-warm-gray/30'
            }
          `}
        >
          <input {...getInputProps()} />

          <div className="flex flex-col items-center gap-4">
            <svg
              className="w-16 h-16 text-charcoal/40"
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

            <div>
              <p className="text-lg font-semibold text-charcoal mb-1">
                {isDragActive ? 'Drop image here' : 'Upload your artwork'}
              </p>
              <p className="text-sm text-charcoal/60">
                Drag & drop or click to browse
              </p>
              <p className="text-xs text-charcoal/50 mt-2">
                Supports: JPG, PNG, WEBP, GIF (max {maxSizeMB}MB)
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-charcoal/20 rounded-lg overflow-hidden">
          <div className="relative aspect-video bg-charcoal/5">
            <Image
              src={selectedImage.preview}
              alt="Selected image"
              fill
              className="object-contain"
            />
          </div>

          <div className="p-4 bg-warm-gray/30">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold text-charcoal truncate">
                  {selectedImage.file.name}
                </p>
                {selectedImage.dimensions && (
                  <p className="text-sm text-charcoal/60 mt-1">
                    {selectedImage.dimensions.width} × {selectedImage.dimensions.height} px
                    {' • '}
                    {(selectedImage.file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                )}
              </div>

              <button
                onClick={removeImage}
                className="ml-4 px-4 py-2 text-sm font-semibold text-charcoal/70 hover:text-vibrant-orange transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  );
}
