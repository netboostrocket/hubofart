'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminUpscalePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('upscale');
  const [apiConnected, setApiConnected] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
    checkApiConnection();
  }, [status, router]);

  const checkApiConnection = async () => {
    try {
      const response = await fetch('/api/admin/check-apis');
      const data = await response.json();
      setApiConnected(data.picsart?.connected || false);
    } catch (error) {
      console.error('Error checking API connection:', error);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleUpscale = async () => {
    if (!uploadedFile) return;
    
    setProcessing(true);
    const formData = new FormData();
    formData.append('file', uploadedFile);
    
    try {
      const response = await fetch('/api/admin/upscale', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        const data = await response.json();
        alert('Image upscaled successfully!');
      }
    } catch (error) {
      console.error('Error upscaling:', error);
    } finally {
      setProcessing(false);
    }
  };

  if (status === 'loading') {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (!session?.user) {
    return null;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-charcoal">AI Art Management</h1>
        <p className="text-charcoal/70 mt-2">Upload, upscale, and generate artwork with AI</p>
      </div>

      {!apiConnected && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800">
            ⚠️ PicsArt API not connected. 
            <a href="/admin/api-settings" className="ml-2 text-vibrant-orange hover:underline">
              Configure API Settings
            </a>
          </p>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('upscale')}
            className={`py-2 px-1 border-b-2 font-medium text-sm $\{
              activeTab === 'upscale'
                ? 'border-vibrant-orange text-vibrant-orange'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Upscale Images
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`py-2 px-1 border-b-2 font-medium text-sm $\{
              activeTab === 'generate'
                ? 'border-vibrant-orange text-vibrant-orange'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Generate New Art
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={`py-2 px-1 border-b-2 font-medium text-sm $\{
              activeTab === 'bulk'
                ? 'border-vibrant-orange text-vibrant-orange'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Bulk Operations
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm">
        {activeTab === 'upscale' && (
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Upload & Upscale Artwork</h2>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center mb-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer"
              >
                <div className="text-gray-600">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="mt-2">Click to upload or drag and drop</p>
                  <p className="text-sm text-gray-500">PNG, JPG up to 50MB</p>
                </div>
              </label>
            </div>

            {uploadedFile && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium">Selected: {uploadedFile.name}</p>
                <p className="text-xs text-gray-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            )}

            <button
              onClick={handleUpscale}
              disabled={!uploadedFile || processing}
              className="w-full px-6 py-3 bg-vibrant-orange text-white rounded-lg hover:bg-deep-orange disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : 'Upscale Image'}
            </button>
          </div>
        )}

        {activeTab === 'generate' && (
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Generate New Artwork</h2>
            <div className="space-y-4">
              <textarea
                placeholder="Enter your art generation prompt...\ne.g., 'Abstract watercolor painting with vibrant blues and oranges'"
                className="w-full px-4 py-3 border rounded-lg"
                rows={4}
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Style</label>
                  <select className="w-full px-3 py-2 border rounded-lg">
                    <option>Abstract</option>
                    <option>Realistic</option>
                    <option>Watercolor</option>
                    <option>Oil Painting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Size</label>
                  <select className="w-full px-3 py-2 border rounded-lg">
                    <option>1024x1024</option>
                    <option>1024x1792</option>
                    <option>1792x1024</option>
                  </select>
                </div>
              </div>
              <button className="w-full px-6 py-3 bg-vibrant-orange text-white rounded-lg hover:bg-deep-orange">
                Generate Artwork
              </button>
            </div>
          </div>
        )}

        {activeTab === 'bulk' && (
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Bulk Processing</h2>
            <div className="space-y-4">
              <button className="w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-vibrant-orange transition-colors text-left">
                <h3 className="font-medium text-lg mb-2">📦 Upload ZIP File</h3>
                <p className="text-gray-600 text-sm">Upload multiple images in a ZIP file for batch processing</p>
              </button>
              <button className="w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-vibrant-orange transition-colors text-left">
                <h3 className="font-medium text-lg mb-2">📁 Import from Midjourney</h3>
                <p className="text-gray-600 text-sm">Import images from Midjourney session folders</p>
              </button>
              <button className="w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-vibrant-orange transition-colors text-left">
                <h3 className="font-medium text-lg mb-2">🔄 Batch Upscale</h3>
                <p className="text-gray-600 text-sm">Select multiple existing products to upscale</p>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
