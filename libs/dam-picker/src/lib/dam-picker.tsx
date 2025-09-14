import React, { useState, useEffect, useRef, useCallback } from 'react';
import clsx from 'clsx';
import { MediaPickerProps, AssetDto, ListAssetsResponse } from './types';

export function MediaPicker({
  damApiBaseUrl = process.env.NEXT_PUBLIC_DAM_API_BASE_URL || 'http://dam-api.velo.localhost',
  defaultLanguage = 'en',
  allowMultiple = false,
  onSelect,
}: MediaPickerProps) {
  const [assets, setAssets] = useState<AssetDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [language, setLanguage] = useState(defaultLanguage);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const limit = 20;

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: limit.toString(),
        ...(searchQuery && { q: searchQuery }),
        ...(language && { language }),
      });

      const response = await fetch(`${damApiBaseUrl}/assets?${params}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load assets: ${response.statusText}`);
      }

      const data = await response.json() as ListAssetsResponse;
      setAssets(data.items);
      setTotalPages(Math.ceil(data.total / limit));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, language, damApiBaseUrl, limit]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('language', language);

      const response = await fetch(`${damApiBaseUrl}/assets`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const newAsset = await response.json() as AssetDto;
      
      // Add the new asset to the beginning of the list
      setAssets(prev => [newAsset, ...prev]);
      
      // Auto-select the uploaded asset
      onSelect(newAsset);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleAssetSelect = (asset: AssetDto) => {
    onSelect(asset);
  };

  const triggerFileDialog = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage((e.target as HTMLSelectElement).value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
          </select>
          <button
            onClick={triggerFileDialog}
            disabled={uploading}
            className={clsx(
              'px-4 py-2 rounded-md font-medium transition-colors',
              uploading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
            )}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Assets grid */}
      {!loading && (
        <div className="flex-1 overflow-auto">
          {assets.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No assets found. Upload your first image to get started.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => handleAssetSelect(asset)}
                  className={clsx(
                    'cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200',
                    'hover:border-blue-500 hover:shadow-md',
                    'focus:outline-none focus:border-blue-500 focus:shadow-md'
                  )}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleAssetSelect(asset);
                    }
                  }}
                >
                  <div className="aspect-square bg-gray-100 relative">
                    <img
                      src={asset.urls.original}
                      alt={asset.originalName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-2">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {asset.originalName}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {(asset.sizeBytes / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-6 gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className={clsx(
              'px-3 py-1 rounded border',
              currentPage === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
            )}
          >
            Previous
          </button>
          
          <span className="px-4 py-1 text-sm text-gray-600">
            {currentPage} of {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className={clsx(
              'px-3 py-1 rounded border',
              currentPage === totalPages
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
            )}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default MediaPicker;
