'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { motion } from 'framer-motion';
import ResourceDetails from './ResourceDetails';
import ResourceFilters from './ResourceFilters';

// Define interfaces for resources and related data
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

export default function ResourceManagement() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [filters, setFilters] = useState({
    resource_type_id: '',
  });
  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
    total: 0
  });

  // Fetch resources with specified filters
  const fetchResources = async (resetPagination = false) => {
    try {
      setLoading(true);
      
      const offset = resetPagination ? 0 : pagination.offset;
      
      let url = new URL('/api/admin/resources', window.location.origin);
      url.searchParams.append('limit', pagination.limit.toString());
      url.searchParams.append('offset', offset.toString());
      
      if (searchTerm) url.searchParams.append('search', searchTerm);
      
      // Add resource type filter if provided
      if (filters.resource_type_id) {
        url.searchParams.append('resource_type_id', filters.resource_type_id);
      }
      
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error('Failed to fetch resources');
      }
      
      const data = await response.json();
      setResources(data.resources);
      setPagination({
        ...pagination,
        offset: resetPagination ? 0 : pagination.offset,
        total: data.count || 0
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch resources');
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchResources(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refetch when filters or search term changes
  useEffect(() => {
    fetchResources(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, searchTerm]);

  // Handle deleting a resource
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/resources?id=${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete resource');
      }
      
      // Remove the deleted resource from the list
      setResources(resources.filter(r => r.id !== id));
      
      // Clear selected resource if it's the one that was deleted
      if (selectedResource && selectedResource.id === id) {
        setSelectedResource(null);
      }
      
      toast.success('Resource deleted successfully');
      setConfirmDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete resource');
    }
  };

  // Handle pagination
  const handleNextPage = () => {
    if (pagination.offset + pagination.limit < pagination.total) {
      setPagination({
        ...pagination,
        offset: pagination.offset + pagination.limit,
      });
      fetchResources(false);
    }
  };

  const handlePrevPage = () => {
    if (pagination.offset >= pagination.limit) {
      setPagination({
        ...pagination,
        offset: pagination.offset - pagination.limit,
      });
      fetchResources(false);
    }
  };

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };
  
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Resource Management</h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage all resources shared on the platform
            </p>
          </div>
        </div>

        {/* Filters */}
        <ResourceFilters
          filters={filters}
          onFilterChange={setFilters}
          onSearch={setSearchTerm}
          searchTerm={searchTerm}
          setViewMode={setViewMode}
          viewMode={viewMode}
        />

        {/* Content area */}
        <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : resources.length === 0 ? (
            <div className="flex flex-col justify-center items-center h-64 text-center p-4">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-12 w-12 text-gray-500 mb-4" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" 
                />
              </svg>
              <h3 className="text-lg font-medium text-gray-300">No resources found</h3>
              <p className="text-gray-500 mt-1">Try adjusting your filters or search criteria</p>
            </div>
          ) : (
            <>
              {viewMode === 'list' ? (
                // List view with enhanced styling and more data columns
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                          Resource
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                          Type
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                          Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                          Stats
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                          Owner
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <motion.tbody
                      variants={container}
                      initial="hidden"
                      animate="show"
                      className="bg-gray-800 divide-y divide-gray-700"
                    >
                      {resources.map((resource) => (
                        <motion.tr 
                          key={resource.id} 
                          variants={item}
                          whileHover={{ backgroundColor: 'rgba(75, 85, 99, 0.4)' }}
                          className="hover:bg-gray-700 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="mr-3 flex-shrink-0">
                                {resource.is_drive_link ? (
                                  <div className="w-10 h-10 rounded-full bg-blue-500 bg-opacity-20 flex items-center justify-center">
                                    <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                                      <path d="M12 11l8.571-5L7.429 1 5 4l7 7z" />
                                      <path d="M5 4l-5 9h7.143L12 4H5z" />
                                      <path d="M12 4h7l5 9h-7.143L12 4z" />
                                      <path d="M5 13l2.429 7 9.142-7H5z" />
                                      <path d="M12 20l7.571-7H24l-2.429 7H12z" />
                                      <path d="M12 20H9.571L0 13h7.143L12 20z" />
                                    </svg>
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-purple-500 bg-opacity-20 flex items-center justify-center">
                                    <svg className="h-5 w-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className="text-sm font-medium text-white truncate max-w-xs">
                                  {resource.title}
                                </div>
                                <div className="text-sm text-gray-400 truncate max-w-xs">
                                  {resource.description ? (
                                    resource.description.length > 50 
                                      ? `${resource.description.slice(0, 50)}...` 
                                      : resource.description
                                  ) : 'No description'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-900 text-blue-300">
                              {resource.resource_type?.name || 'N/A'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-300">
                              {formatDate(resource.created_at)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(resource.updated_at).getTime() > new Date(resource.created_at).getTime() && (
                                <span>Updated: {formatDate(resource.updated_at)}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center" title="Views">
                                <svg className="h-4 w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                <span className="text-sm text-gray-300">{resource.views_count}</span>
                              </div>
                              <div className="flex items-center" title="Likes">
                                <svg className="h-4 w-4 text-red-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                                <span className="text-sm text-gray-300">{resource.likes_count}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-300 truncate max-w-[150px]" title={resource.owner_id || 'Unknown'}>
                              {resource.owner_id || 'Unknown'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setSelectedResource(resource)}
                                className="text-blue-400 hover:text-blue-300 focus:outline-none p-1 hover:bg-blue-900 hover:bg-opacity-30 rounded-full transition-colors"
                                title="View details"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                              <a
                                href={resource.resource_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-400 hover:text-green-300 focus:outline-none p-1 hover:bg-green-900 hover:bg-opacity-30 rounded-full transition-colors"
                                title="Open resource"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </a>
                              <button
                                onClick={() => setConfirmDelete(resource.id)}
                                className="text-red-400 hover:text-red-300 focus:outline-none p-1 hover:bg-red-900 hover:bg-opacity-30 rounded-full transition-colors"
                                title="Delete"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </motion.tbody>
                  </table>
                </div>
              ) : (
                // Enhanced Grid view with more details and better styling
                <motion.div
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {resources.map((resource) => (
                    <motion.div
                      key={resource.id}
                      variants={item}
                      whileHover={{ y: -5 }}
                      className="bg-gray-800 rounded-lg overflow-hidden shadow-lg border border-gray-700 hover:border-blue-400 transition-all duration-300"
                    >
                      <div className="relative h-40 bg-gray-700">
                        {resource.is_drive_link ? (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-20 w-20 bg-blue-500 bg-opacity-20 rounded-full flex items-center justify-center">
                              <svg className="h-10 w-10 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 11l8.571-5L7.429 1 5 4l7 7z" />
                                <path d="M5 4l-5 9h7.143L12 4H5z" />
                                <path d="M12 4h7l5 9h-7.143L12 4z" />
                                <path d="M5 13l2.429 7 9.142-7H5z" />
                                <path d="M12 20l7.571-7H24l-2.429 7H12z" />
                                <path d="M12 20H9.571L0 13h7.143L12 20z" />
                              </svg>
                            </div>
                          </div>
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-20 w-20 bg-purple-500 bg-opacity-20 rounded-full flex items-center justify-center">
                              <svg className="h-10 w-10 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                            </div>
                          </div>
                        )}
                        <div className="absolute top-3 right-3 space-x-2 flex">
                          <span className="px-2 py-1 inline-flex text-xs leading-4 font-medium rounded-full bg-blue-900 text-blue-300">
                            {resource.resource_type?.name || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className="px-4 py-4">
                        <div className="font-semibold text-white text-lg mb-1 truncate" title={resource.title}>
                          {resource.title}
                        </div>
                        <p className="text-gray-400 text-sm mb-3 line-clamp-2" title={resource.description || 'No description'}>
                          {resource.description || 'No description'}
                        </p>
                        <div className="flex justify-between items-center text-xs text-gray-400 mb-3">
                          <div>
                            Created: {formatDate(resource.created_at)}
                          </div>
                          <div className="truncate max-w-[100px]" title={resource.owner_id || 'Unknown'}>
                            By: {resource.owner_id || 'Unknown'}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex space-x-3">
                            <div className="flex items-center" title="Views">
                              <svg className="h-4 w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              <span className="text-sm text-gray-300">{resource.views_count}</span>
                            </div>
                            <div className="flex items-center" title="Likes">
                              <svg className="h-4 w-4 text-red-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              <span className="text-sm text-gray-300">{resource.likes_count}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setSelectedResource(resource)}
                              className="text-blue-400 hover:text-blue-300 focus:outline-none p-1 hover:bg-blue-900 hover:bg-opacity-30 rounded-full transition-colors"
                              title="View details"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <a
                              href={resource.resource_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-400 hover:text-green-300 focus:outline-none p-1 hover:bg-green-900 hover:bg-opacity-30 rounded-full transition-colors"
                              title="Open resource"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                            <button
                              onClick={() => setConfirmDelete(resource.id)}
                              className="text-red-400 hover:text-red-300 focus:outline-none p-1 hover:bg-red-900 hover:bg-opacity-30 rounded-full transition-colors"
                              title="Delete"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* Enhanced Pagination controls */}
        {!loading && resources.length > 0 && (
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 px-4 pb-4">
            <div className="text-sm text-gray-400">
              Showing <span className="font-medium text-white">{pagination.offset + 1}</span> to{" "}
              <span className="font-medium text-white">{Math.min(pagination.offset + resources.length, pagination.total)}</span> of{" "}
              <span className="font-medium text-white">{pagination.total}</span> resources
            </div>
            <div className="flex justify-center space-x-2">
              <button
                onClick={handlePrevPage}
                disabled={pagination.offset === 0}
                className={`inline-flex items-center px-3 py-2 border border-gray-700 text-sm leading-4 font-medium rounded-md focus:outline-none transition-colors ${
                  pagination.offset === 0
                    ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                    : "bg-gray-800 text-gray-300 hover:bg-gray-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-900"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              
              {/* Page number indicators */}
              <div className="hidden sm:flex space-x-1">
                {Array.from({ length: Math.ceil(pagination.total / pagination.limit) }).map((_, i) => {
                  // Show first page, last page, current page, and pages adjacent to current
                  const pageNumber = i + 1;
                  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;
                  
                  if (
                    pageNumber === 1 ||
                    pageNumber === Math.ceil(pagination.total / pagination.limit) ||
                    (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={i}
                        onClick={() => {
                          setPagination({
                            ...pagination,
                            offset: i * pagination.limit
                          });
                          fetchResources(false);
                        }}
                        className={`inline-flex items-center justify-center w-8 h-8 border text-sm font-medium rounded-md focus:outline-none ${
                          currentPage === pageNumber
                            ? "bg-blue-600 text-white border-blue-500"
                            : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  } else if (
                    pageNumber === currentPage - 2 ||
                    pageNumber === currentPage + 2
                  ) {
                    return (
                      <span
                        key={i}
                        className="inline-flex items-center justify-center w-8 h-8 text-gray-500"
                      >
                        ...
                      </span>
                    );
                  }
                  return null;
                })}
              </div>
              
              <button
                onClick={handleNextPage}
                disabled={pagination.offset + pagination.limit >= pagination.total}
                className={`inline-flex items-center px-3 py-2 border border-gray-700 text-sm leading-4 font-medium rounded-md focus:outline-none transition-colors ${
                  pagination.offset + pagination.limit >= pagination.total
                    ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                    : "bg-gray-800 text-gray-300 hover:bg-gray-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-900"
                }`}
              >
                Next
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Resource Details Modal */}
        {selectedResource && (
          <ResourceDetails
            resource={selectedResource}
            onClose={() => setSelectedResource(null)}
            onDelete={handleDelete}
          />
        )}

        {/* Confirmation dialog for deletion */}
        {confirmDelete && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-900 opacity-75"></div>
              </div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              <div className="inline-block align-bottom bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                      <svg className="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <h3 className="text-lg leading-6 font-medium text-white">Delete Resource</h3>
                      <div className="mt-2">
                        <p className="text-sm text-gray-400">
                          Are you sure you want to delete this resource? This action cannot be undone.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => handleDelete(confirmDelete)}
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-500 shadow-sm px-4 py-2 bg-gray-800 text-base font-medium text-gray-300 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => setConfirmDelete(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
} 