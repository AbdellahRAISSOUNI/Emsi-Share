'use client';

import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Owner {
  id: string;
  first_name: string | null;
  last_name: string | null;
}

interface ResourceType {
  id: string;
  name: string;
}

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
  owner_id: string | null;
  owner: Owner | null;
  resource_type: ResourceType | null;
}

interface ResourceDetailsProps {
  resource: Resource;
  onClose: () => void;
  onResourceDeleted: () => void;
}

export default function ResourceDetails({
  resource,
  onClose,
  onResourceDeleted,
}: ResourceDetailsProps) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Format date to a readable string
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  // Calculate time elapsed since date
  const getTimeElapsed = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return `${diffInSeconds} seconds ago`;
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) {
      return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    }
    
    const diffInMonths = Math.floor(diffInDays / 30);
    return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
  };
  
  // Determine resource icon based on URL
  const getResourceIcon = (url: string) => {
    if (/\.(jpeg|jpg|gif|png|webp)$/i.test(url)) {
      return (
        <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    } else if (/\.(mp4|webm|ogg|mov)$/i.test(url) || url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com')) {
      return (
        <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    } else if (/\.pdf$/i.test(url)) {
      return (
        <svg className="h-6 w-6 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6" />
        </svg>
      );
    } else if (url.includes('drive.google.com')) {
      return (
        <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        </svg>
      );
    } else {
      return (
        <svg className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      );
    }
  };
  
  // Handle resource deletion
  const handleDelete = async () => {
    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/admin/resources/${resource.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete resource');
      }
      
      toast.success('Resource deleted successfully');
      onResourceDeleted();
      onClose();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete resource');
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="flex items-center justify-center min-h-screen px-4 py-8">
        <div className="relative w-full max-w-5xl bg-gradient-to-b from-gray-800/95 to-gray-900/95 rounded-2xl shadow-2xl overflow-hidden border border-gray-700/50" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="sticky top-0 border-b border-gray-700/50 bg-gradient-to-b from-gray-800 to-gray-800/95 backdrop-blur-sm z-10">
            <div className="p-4 md:p-6 flex justify-between items-center">
              <div className="flex items-center">
                <div className="p-3 bg-gradient-to-br from-blue-600/30 to-blue-800/30 rounded-xl mr-4 shadow-md shadow-blue-500/10 border border-blue-700/30">
                  {getResourceIcon(resource.resource_url)}
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-white mb-1 pr-10">{resource.title}</h2>
                  <div className="flex items-center text-sm text-gray-400">
                    <span className="truncate">
                      <span className="inline-block px-2 py-0.5 bg-blue-900/40 rounded-md text-xs text-blue-400 mr-2 border border-blue-800/50">
                        {resource.resource_type?.name || 'Resource'}
                      </span>
                      {resource.owner && 
                       (resource.owner.first_name || resource.owner.last_name) 
                        ? `Uploaded by ${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                        : 'Unknown uploader'}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="absolute right-4 top-4 p-2 text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="sr-only">Close</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row">
            {/* Info Section */}
            <div className="w-full p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resource.description && (
                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">Description</h3>
                    <div className="bg-gray-700/30 rounded-xl p-4 text-gray-300 whitespace-pre-wrap border border-gray-700/50">
                      {resource.description}
                    </div>
                  </div>
                )}
              
                {/* Stats cards */}
                <div className="grid grid-cols-2 gap-4 h-fit">
                  <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl p-4 border border-gray-700/50">
                    <div className="flex items-center mb-1">
                      <svg className="h-4 w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span className="text-xs text-gray-400">Views</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{resource.views_count}</div>
                  </div>
                  <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl p-4 border border-gray-700/50">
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
                <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl p-4 border border-gray-700/50">
                  <h3 className="text-sm uppercase text-gray-400 mb-3">Resource Details</h3>
                  <ul className="space-y-3">
                    {resource.resource_type && (
                      <li className="flex justify-between">
                        <span className="text-gray-400">Type:</span>
                        <span className="text-white font-medium px-2 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-xs border border-blue-700/50">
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
                    {resource.owner && (
                      <li className="flex justify-between">
                        <span className="text-gray-400">Uploaded by:</span>
                        <span className="text-white truncate ml-4">
                          {resource.owner && 
                           (resource.owner.first_name || resource.owner.last_name) 
                            ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                            : 'Unknown'}
                        </span>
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
                    className="w-full inline-flex justify-center items-center px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all cursor-pointer shadow-lg shadow-blue-500/20"
                  >
                    <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Open Resource
                  </a>
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="w-full inline-flex justify-center items-center px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl hover:from-red-700 hover:to-red-600 transition-all cursor-pointer shadow-lg shadow-red-500/20"
                  >
                    <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Resource
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-gradient-to-b from-gray-800/95 to-gray-900/95 rounded-xl shadow-xl max-w-md w-full p-6 border border-gray-700/50 transform transition-all">
            <div className="flex items-center mb-5">
              <div className="p-3 bg-red-600/20 rounded-xl mr-4 shadow-md border border-red-700/30">
                <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white">Confirm Deletion</h3>
            </div>
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete the resource "<span className="text-white font-medium">{resource.title}</span>"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl hover:from-red-700 hover:to-red-600 transition-all cursor-pointer shadow-lg shadow-red-500/20"
              >
                Delete Resource
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 