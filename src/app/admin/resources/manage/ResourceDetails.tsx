'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

interface Resource {
  id: string;
  title: string;
  description: string | null;
  resource_url: string;
  is_drive_link: boolean;
  likes_count: number;
  views_count: number;
  created_at: string;
  updated_at: string;
  resource_type: { id: string; name: string } | null;
  owner_id: string | null;
}

interface ResourceDetailsProps {
  resource: Resource;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export default function ResourceDetails({
  resource,
  onClose,
  onDelete,
}: ResourceDetailsProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  
  // Format date string to a readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  // Calculate time elapsed since creation
  const getTimeElapsed = (dateString: string) => {
    const created = new Date(dateString);
    const now = new Date();
    
    const seconds = Math.floor((now.getTime() - created.getTime()) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);
    
    if (years > 0) return `${years} ${years === 1 ? 'year' : 'years'} ago`;
    if (months > 0) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
    if (days > 0) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    if (hours > 0) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    if (minutes > 0) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    return `${seconds} ${seconds === 1 ? 'second' : 'seconds'} ago`;
  };
  
  // Check if the URL is an image
  const isImageUrl = (url: string) => {
    return /\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i.test(url);
  };
  
  // Check if the URL is a video
  const isVideoUrl = (url: string) => {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
  };
  
  // Check if the URL is a PDF
  const isPdfUrl = (url: string) => {
    return /\.pdf(\?.*)?$/i.test(url);
  };
  
  // Check if the URL is a Google Drive link
  const isGoogleDriveUrl = (url: string) => {
    return url.includes('drive.google.com') || url.includes('docs.google.com');
  };
  
  // Convert Google Drive link to embed URL if applicable
  const getEmbedUrl = (url: string) => {
    if (isGoogleDriveUrl(url)) {
      // Handle different types of Google Drive URLs
      if (url.includes('view?usp=sharing')) {
        // Convert view URL to embed URL
        return url.replace('view?usp=sharing', 'preview');
      } else if (url.includes('/file/d/')) {
        // Extract file ID and create embed URL
        const fileIdMatch = url.match(/\/file\/d\/([^\/\?]+)/);
        if (fileIdMatch && fileIdMatch[1]) {
          return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
        }
      }
    }
    return url;
  };
  
  // Render resource preview based on URL type
  const renderPreview = () => {
    const url = resource.resource_url;
    const embedUrl = getEmbedUrl(url);
    
    if (isImageUrl(url)) {
      return (
        <div className="flex justify-center items-center bg-gray-900 rounded-lg overflow-hidden max-h-96">
          <img 
            src={url} 
            alt={resource.title} 
            className="max-w-full max-h-full object-contain"
            onLoad={() => setIsPreviewLoading(false)}
            onError={() => {
              setIsPreviewLoading(false);
              setPreviewError('Failed to load image preview');
            }}
          />
        </div>
      );
    } else if (isVideoUrl(url)) {
      return (
        <div className="bg-gray-900 rounded-lg overflow-hidden aspect-video">
          <video 
            src={url} 
            controls 
            className="w-full h-full"
            onLoadedData={() => setIsPreviewLoading(false)}
            onError={() => {
              setIsPreviewLoading(false);
              setPreviewError('Failed to load video preview');
            }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    } else if (isPdfUrl(url) || isGoogleDriveUrl(url)) {
      return (
        <div className="bg-gray-900 rounded-lg overflow-hidden aspect-[4/3]">
          <iframe 
            src={embedUrl} 
            className="w-full h-full border-0"
            onLoad={() => setIsPreviewLoading(false)}
            onError={() => {
              setIsPreviewLoading(false);
              setPreviewError('Failed to load document preview');
            }}
            allowFullScreen
          ></iframe>
        </div>
      );
    } else {
      setIsPreviewLoading(false);
      return (
        <div className="flex flex-col items-center justify-center py-12 bg-gray-900 rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <p className="text-gray-400 text-center mb-4">Preview not available for this resource type</p>
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg className="mr-2 -ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Open Resource
          </a>
        </div>
      );
    }
  };
  
  // Determine resource icon based on URL
  const getResourceIcon = () => {
    const url = resource.resource_url;
    
    if (isImageUrl(url)) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
      );
    } else if (isVideoUrl(url)) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
        </svg>
      );
    } else if (isPdfUrl(url)) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
        </svg>
      );
    } else if (isGoogleDriveUrl(url)) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 11l8.571-5L7.429 1 5 4l7 7z" />
          <path d="M5 4l-5 9h7.143L12 4H5z" />
          <path d="M12 4h7l5 9h-7.143L12 4z" />
          <path d="M5 13l2.429 7 9.142-7H5z" />
          <path d="M12 20l7.571-7H24l-2.429 7H12z" />
          <path d="M12 20H9.571L0 13h7.143L12 20z" />
        </svg>
      );
    } else {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
        </svg>
      );
    }
  };
  
  // Load preview
  useEffect(() => {
    setIsPreviewLoading(true);
    setPreviewError(null);
  }, [resource.resource_url]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="flex items-center justify-center min-h-screen px-4 py-8">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="relative w-full max-w-5xl bg-gray-800 rounded-xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-blue-600 bg-opacity-20 rounded-lg mr-3">
                {getResourceIcon()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{resource.title}</h2>
                <div className="flex items-center text-sm text-gray-400">
                  <span>{formatDate(resource.created_at)}</span>
                  <span className="mx-2">•</span>
                  <span>{getTimeElapsed(resource.created_at)}</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex flex-col md:flex-row">
            {/* Preview Section */}
            <div className="md:w-2/3 p-6">
              {isPreviewLoading ? (
                <div className="flex flex-col items-center justify-center py-12 bg-gray-900 rounded-lg">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-400">Loading preview...</p>
                </div>
              ) : previewError ? (
                <div className="flex flex-col items-center justify-center py-12 bg-gray-900 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-gray-400 text-center mb-4">{previewError}</p>
                  <a 
                    href={resource.resource_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <svg className="mr-2 -ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Open Resource
                  </a>
                </div>
              ) : (
                renderPreview()
              )}
              
              {resource.description && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-white mb-2">Description</h3>
                  <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4 text-gray-300 whitespace-pre-wrap">
                    {resource.description}
                  </div>
                </div>
              )}
            </div>
            
            {/* Info Section */}
            <div className="md:w-1/3 border-t md:border-t-0 md:border-l border-gray-700 p-6">
              {/* Stats cards */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                  <div className="flex items-center mb-1">
                    <svg className="h-4 w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className="text-xs text-gray-400">Views</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{resource.views_count}</div>
                </div>
                
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                  <div className="flex items-center mb-1">
                    <svg className="h-4 w-4 text-red-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="text-xs text-gray-400">Likes</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{resource.likes_count}</div>
                </div>
              </div>
              
              {/* Resource Info */}
              <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4 mb-6">
                <h3 className="text-sm uppercase text-gray-400 mb-3">Resource Details</h3>
                <ul className="space-y-3">
                  {resource.resource_type && (
                    <li className="flex justify-between">
                      <span className="text-gray-400">Type:</span>
                      <span className="text-white font-medium px-2 py-1 rounded bg-blue-500 bg-opacity-20 text-blue-300 text-xs">
                        {resource.resource_type.name}
                      </span>
                    </li>
                  )}
                  <li className="flex justify-between">
                    <span className="text-gray-400">Link Type:</span>
                    <span className="text-white">{resource.is_drive_link ? 'Google Drive' : 'External Link'}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">Created:</span>
                    <span className="text-white">{formatDate(resource.created_at)}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">Last Updated:</span>
                    <span className="text-white">{formatDate(resource.updated_at)}</span>
                  </li>
                  {resource.owner_id && (
                    <li className="flex justify-between">
                      <span className="text-gray-400">Uploaded by:</span>
                      <span className="text-white truncate ml-4">{resource.owner_id}</span>
                    </li>
                  )}
                  <li className="flex justify-between">
                    <span className="text-gray-400">Resource ID:</span>
                    <span className="text-white text-xs truncate ml-4">{resource.id}</span>
                  </li>
                </ul>
              </div>
              
              {/* Actions */}
              <div className="space-y-3">
                <a 
                  href={resource.resource_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Open Resource
                </a>
                
                {confirmDelete ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      className="inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      onClick={() => onDelete(resource.id)}
                    >
                      <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="inline-flex justify-center items-center px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                      onClick={() => setConfirmDelete(false)}
                    >
                      <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Resource
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
} 