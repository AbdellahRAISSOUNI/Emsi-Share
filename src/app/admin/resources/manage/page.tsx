'use client';

import { useState, useEffect, useMemo } from 'react';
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
  owner: {
    id: string;
    first_name: string | null;
    last_name: string | null;
  } | null;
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
  const [sortField, setSortField] = useState<string>('title');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [resourceTypes, setResourceTypes] = useState<{id: string, name: string}[]>([]);
  const [showStats, setShowStats] = useState(true);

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
      
      // Ensure resource_count is a number for all users and include owner info
      const processedResources = (data.resources || []).map((resource: any) => ({
        ...resource,
        likes_count: typeof resource.likes_count === 'number' ? resource.likes_count : parseInt(resource.likes_count) || 0,
        views_count: typeof resource.views_count === 'number' ? resource.views_count : parseInt(resource.views_count) || 0,
        owner: resource.owner || {
          id: resource.owner_id,
          first_name: null,
          last_name: null
        }
      }));
      
      setResources(processedResources);
      
      // Extract unique resource types if available
      if (data.resource_types) {
        setResourceTypes(data.resource_types);
      } else if (data.resources.length > 0) {
        const uniqueTypesMap = new Map<string, {id: string, name: string}>();
        
        data.resources.forEach((resource: Resource) => {
          if (resource.resource_type) {
            uniqueTypesMap.set(resource.resource_type.id, resource.resource_type);
          }
        });
        
        const uniqueTypes = Array.from(uniqueTypesMap.values())
          .sort((a, b) => a.name.localeCompare(b.name));
        
        setResourceTypes(uniqueTypes);
      }
      
      setPagination({
        ...pagination,
        offset: resetPagination ? 0 : pagination.offset,
        total: data.total || data.count || processedResources.length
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
        const errorData = await response.json();
        
        // Handle different error types with better messages
        if (errorData.code === 'RESOURCE_IN_USE') {
          throw new Error('This resource is linked to courses or materials and cannot be deleted.');
        } else if (errorData.code === 'RESOURCE_NOT_FOUND') {
          throw new Error('The resource you are trying to delete no longer exists.');
        } else {
          throw new Error(errorData.message || 'Failed to delete resource');
        }
      }
      
      // Remove the deleted resource from the list
      setResources(resources.filter(r => r.id !== id));
      
      // Clear selected resource if it's the one that was deleted
      if (selectedResource && selectedResource.id === id) {
        setSelectedResource(null);
      }
      
      // Show a more detailed success message
      const deletedResource = resources.find(r => r.id === id);
      toast.success(`"${deletedResource?.title || 'Resource'}" was successfully deleted`);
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

  // Handle sort change
  const handleSortChange = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Sort indicator component
  const SortIndicator = ({ field }: { field: string }) => {
    if (sortField !== field) {
      return <span className="text-gray-400 ml-1">↕</span>;
    }
    return sortDirection === 'asc' 
      ? <span className="text-white ml-1">↑</span> 
      : <span className="text-white ml-1">↓</span>;
  };

  // Filtered and sorted resources
  const filteredResources = useMemo(() => {
    return resources.sort((a, b) => {
      // Sort based on the selected field and direction
      if (sortField === 'title') {
        const titleA = a.title || '';
        const titleB = b.title || '';
        return sortDirection === 'asc' 
          ? titleA.localeCompare(titleB)
          : titleB.localeCompare(titleA);
      }
      
      if (sortField === 'created_at') {
        return sortDirection === 'asc'
          ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      
      if (sortField === 'views_count') {
        const viewsA = a.views_count || 0;
        const viewsB = b.views_count || 0;
        return sortDirection === 'asc'
          ? viewsA - viewsB
          : viewsB - viewsA;
      }
      
      if (sortField === 'likes_count') {
        const likesA = a.likes_count || 0;
        const likesB = b.likes_count || 0;
        return sortDirection === 'asc'
          ? likesA - likesB
          : likesB - likesA;
      }
      
      return 0;
    });
  }, [resources, sortField, sortDirection]);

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
      <div className="max-w-7xl mx-auto py-4 md:py-6 px-4">
        {/* Page Header */}
        <div className="mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Resource Management</h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage all resources shared on the platform
            </p>
          </div>
          
          {/* Add New Resource Button */}
          <a
            href="/resources/create" 
            className="px-4 py-2 md:py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg md:rounded-xl text-sm font-medium shadow-sm hover:shadow-md transition-all flex items-center justify-center w-full sm:w-auto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Resource
          </a>
        </div>

        {/* Filters */}
        <ResourceFilters
          filters={filters}
          onFilterChange={setFilters}
          onSearch={setSearchTerm}
          searchTerm={searchTerm}
          setViewMode={setViewMode}
          viewMode={viewMode}
          resourceTypes={resourceTypes}
          sortField={sortField}
          sortDirection={sortDirection}
          onSortFieldChange={handleSortChange}
          onSortDirectionChange={setSortDirection}
          showStats={showStats}
          onToggleStats={() => setShowStats(!showStats)}
        />

        {/* Stats Summary */}
        {showStats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 border border-gray-700/50 hover:border-blue-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Total Resources</p>
                  <p className="text-xl md:text-2xl font-bold text-white mt-1">{pagination.total}</p>
                </div>
                <div className="p-2.5 md:p-3 bg-blue-500/10 rounded-lg md:rounded-xl group-hover:bg-blue-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
              <div className="mt-4">
                <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500" style={{ width: '100%' }}></div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 border border-gray-700/50 hover:border-purple-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Most Popular</p>
                  <p className="text-xl md:text-2xl font-bold text-white mt-1 line-clamp-1">
                    {resources.length > 0 ? 
                      (() => {
                        const mostViewed = [...resources].sort((a, b) => 
                          (b.views_count || 0) - (a.views_count || 0)
                        )[0];
                        return mostViewed.title;
                      })() 
                      : 'None'
                    }
                  </p>
                  <p className="text-xs md:text-sm text-gray-400 mt-1">
                    {resources.length > 0 ? 
                      `${[...resources].sort((a, b) => 
                        (b.views_count || 0) - (a.views_count || 0)
                      )[0].views_count || 0} views` 
                      : ''
                    }
                  </p>
                </div>
                <div className="p-2.5 md:p-3 bg-purple-500/10 rounded-lg md:rounded-xl group-hover:bg-purple-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 border border-gray-700/50 hover:border-green-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Most Liked</p>
                  <p className="text-xl md:text-2xl font-bold text-white mt-1 line-clamp-1">
                    {resources.length > 0 ? 
                      (() => {
                        const mostLiked = [...resources].sort((a, b) => 
                          (b.likes_count || 0) - (a.likes_count || 0)
                        )[0];
                        return mostLiked.title;
                      })() 
                      : 'None'
                    }
                  </p>
                  <p className="text-xs md:text-sm text-gray-400 mt-1">
                    {resources.length > 0 ? 
                      `${[...resources].sort((a, b) => 
                        (b.likes_count || 0) - (a.likes_count || 0)
                      )[0].likes_count || 0} likes` 
                      : ''
                    }
                  </p>
                </div>
                <div className="p-2.5 md:p-3 bg-green-500/10 rounded-lg md:rounded-xl group-hover:bg-green-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </div>
        )}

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
                <>
                  {/* Mobile Card View - Visible only on smaller screens (below md breakpoint) */}
                  <div className="block md:hidden w-full">
                    <div className="divide-y divide-gray-700/50">
                      {filteredResources.map((resource) => (
                        <motion.div
                          key={resource.id}
                          variants={item}
                          className="p-4 hover:bg-gray-700/50 transition-colors"
                        >
                          <div className="flex items-start mb-3">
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
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-white mb-1 truncate">
                                {resource.title}
                              </div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="px-2 py-1 text-xs rounded-full bg-blue-900/50 text-blue-300 border border-blue-700/50">
                                  {resource.resource_type?.name || 'N/A'}
                                </span>
                                <span className="text-xs text-gray-400">
                                  {formatDate(resource.created_at)}
                                </span>
                              </div>
                              <div className="text-xs text-gray-400 truncate" title={
                                resource.owner && (resource.owner.first_name || resource.owner.last_name) 
                                  ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                                  : 'Unknown'
                              }>
                                By: {resource.owner && (resource.owner.first_name || resource.owner.last_name) 
                                  ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                                  : 'Unknown'}
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center" title="Views">
                                <svg className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                <span className="text-xs text-gray-300">{resource.views_count || 0}</span>
                              </div>
                              <div className="flex items-center" title="Likes">
                                <svg className="h-3.5 w-3.5 text-red-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                                <span className="text-xs text-gray-300">{resource.likes_count || 0}</span>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setSelectedResource(resource)}
                                className="flex items-center justify-center p-1.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-all cursor-pointer shadow-sm"
                                title="View details"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                              <a
                                href={resource.resource_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center p-1.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg transition-all cursor-pointer shadow-sm"
                                title="Open resource"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </a>
                              <button
                                onClick={() => setConfirmDelete(resource.id)}
                                className="flex items-center justify-center p-1.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white rounded-lg transition-all cursor-pointer shadow-sm"
                                title="Delete"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Desktop Table View - Only visible on md screens and larger */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700/50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Resource <button onClick={() => handleSortChange('title')} className="ml-1 focus:outline-none"><SortIndicator field="title" /></button>
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Type
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Date <button onClick={() => handleSortChange('created_at')} className="ml-1 focus:outline-none"><SortIndicator field="created_at" /></button>
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Stats <button onClick={() => handleSortChange('views_count')} className="ml-1 focus:outline-none"><SortIndicator field="views_count" /></button>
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
                        className="bg-transparent divide-y divide-gray-700/50"
                      >
                        {filteredResources.map((resource) => (
                          <motion.tr 
                            key={resource.id} 
                            variants={item}
                            whileHover={{ backgroundColor: 'rgba(75, 85, 99, 0.4)' }}
                            className="bg-gray-800/50 backdrop-blur-sm hover:bg-gray-700/50 transition-colors"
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
                              <span className="px-2 py-1 text-xs rounded-full bg-blue-900/50 text-blue-300 border border-blue-700/50">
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
                              <div className="text-sm text-gray-300 truncate max-w-[150px]" title={
                                resource.owner && (resource.owner.first_name || resource.owner.last_name) 
                                  ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                                  : 'Unknown'
                              }>
                                {resource.owner && (resource.owner.first_name || resource.owner.last_name) 
                                  ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                                  : 'Unknown'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => setSelectedResource(resource)}
                                  className="flex items-center justify-center p-1.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-all cursor-pointer shadow-md shadow-blue-500/20"
                                  title="View details"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                </button>
                                <a
                                  href={resource.resource_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center p-1.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg transition-all cursor-pointer shadow-md shadow-green-500/20"
                                  title="Open resource"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                  </svg>
                                </a>
                                <button
                                  onClick={() => setConfirmDelete(resource.id)}
                                  className="flex items-center justify-center p-1.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white rounded-lg transition-all cursor-pointer shadow-md shadow-red-500/20"
                                  title="Delete"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
                </>
              ) : (
                // Enhanced Grid view with more details and better styling
                <motion.div
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 p-4 md:p-6"
                >
                  {filteredResources.map((resource) => (
                    <motion.div
                      key={resource.id}
                      variants={item}
                      whileHover={{ y: -5 }}
                      className="bg-gray-800/50 backdrop-blur-sm rounded-xl overflow-hidden shadow-lg border border-gray-700/50 hover:border-blue-400/50 transition-all duration-300"
                    >
                      <div className="relative h-32 md:h-40 bg-gray-700">
                        {resource.is_drive_link ? (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-16 w-16 md:h-20 md:w-20 bg-blue-500 bg-opacity-20 rounded-full flex items-center justify-center">
                              <svg className="h-8 w-8 md:h-10 md:w-10 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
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
                            <div className="h-16 w-16 md:h-20 md:w-20 bg-purple-500 bg-opacity-20 rounded-full flex items-center justify-center">
                              <svg className="h-8 w-8 md:h-10 md:w-10 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                            </div>
                          </div>
                        )}
                        <div className="absolute top-3 right-3 space-x-2 flex">
                          <span className="px-2 py-1 inline-flex text-xs leading-4 font-medium rounded-full bg-blue-900 text-blue-300 border border-blue-700/50">
                            {resource.resource_type?.name || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className="px-3 py-3 md:px-4 md:py-4">
                        <div className="font-semibold text-white text-base md:text-lg mb-1 truncate" title={resource.title}>
                          {resource.title}
                        </div>
                        <p className="text-gray-400 text-xs md:text-sm mb-3 line-clamp-2" title={resource.description || 'No description'}>
                          {resource.description || 'No description'}
                        </p>
                        <div className="flex justify-between items-center text-xs text-gray-400 mb-3">
                          <div>
                            Created: {formatDate(resource.created_at)}
                          </div>
                          <div className="truncate max-w-[100px]" title={
                            resource.owner && (resource.owner.first_name || resource.owner.last_name) 
                              ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                              : 'Unknown'
                          }>
                            By: {resource.owner && (resource.owner.first_name || resource.owner.last_name) 
                              ? `${resource.owner.first_name || ''} ${resource.owner.last_name || ''}`.trim() 
                              : 'Unknown'}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex space-x-3">
                            <div className="flex items-center" title="Views">
                              <svg className="h-3.5 w-3.5 md:h-4 md:w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              <span className="text-xs md:text-sm text-gray-300">{resource.views_count}</span>
                            </div>
                            <div className="flex items-center" title="Likes">
                              <svg className="h-3.5 w-3.5 md:h-4 md:w-4 text-red-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              <span className="text-xs md:text-sm text-gray-300">{resource.likes_count}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setSelectedResource(resource)}
                              className="flex items-center justify-center p-1.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-all cursor-pointer shadow-sm"
                              title="View details"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <a
                              href={resource.resource_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center p-1.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg transition-all cursor-pointer shadow-sm"
                              title="Open resource"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                            <button
                              onClick={() => setConfirmDelete(resource.id)}
                              className="flex items-center justify-center p-1.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white rounded-lg transition-all cursor-pointer shadow-sm"
                              title="Delete"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
          <div className="mt-6 md:mt-8 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 px-4 pb-4">
            <div className="text-xs md:text-sm text-gray-400">
              Showing <span className="font-medium text-white">{pagination.offset + 1}</span> to{" "}
              <span className="font-medium text-white">{Math.min(pagination.offset + resources.length, pagination.total)}</span> of{" "}
              <span className="font-medium text-white">{pagination.total}</span> resources
            </div>
            <div className="flex justify-center space-x-2">
              <button
                onClick={handlePrevPage}
                disabled={pagination.offset === 0}
                className={`inline-flex items-center px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm font-medium rounded-lg focus:outline-none transition-all ${
                  pagination.offset === 0
                    ? "bg-gray-800/70 text-gray-500 cursor-not-allowed border border-gray-700"
                    : "bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white border border-gray-600 shadow-sm hover:shadow-md"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              
              {/* Page number indicators - only show on tablet and up */}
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
                        className={`inline-flex items-center justify-center w-7 h-7 md:w-8 md:h-8 text-xs md:text-sm font-medium rounded-lg focus:outline-none transition-all ${
                          currentPage === pageNumber
                            ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-sm"
                            : "bg-gray-800/70 text-gray-300 border border-gray-700 hover:bg-gray-700"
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
                        className="inline-flex items-center justify-center w-7 h-7 md:w-8 md:h-8 text-gray-500"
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
                className={`inline-flex items-center px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm font-medium rounded-lg focus:outline-none transition-all ${
                  pagination.offset + pagination.limit >= pagination.total
                    ? "bg-gray-800/70 text-gray-500 cursor-not-allowed border border-gray-700"
                    : "bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white border border-gray-600 shadow-sm hover:shadow-md"
                }`}
              >
                Next
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
                <div className="bg-gray-800 px-4 py-4 sm:p-6">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-red-100 sm:mx-0">
                      <svg className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <h3 className="text-base sm:text-lg leading-6 font-medium text-white">Delete Resource</h3>
                      <div className="mt-2">
                        <p className="text-sm text-gray-400 mb-2">
                          Are you sure you want to delete this resource? This action cannot be undone.
                        </p>
                        {resources.find(r => r.id === confirmDelete)?.views_count > 0 && (
                          <div className="text-sm bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-3 mb-2">
                            <span className="font-medium text-yellow-400">Warning:</span> This resource has been viewed {resources.find(r => r.id === confirmDelete)?.views_count} times by users. Deleting it may impact their access to learning materials.
                          </div>
                        )}
                        {resources.find(r => r.id === confirmDelete)?.likes_count > 0 && (
                          <div className="text-sm bg-blue-900/30 border border-blue-700/50 rounded-lg p-3">
                            <span className="font-medium text-blue-400">Note:</span> This resource has {resources.find(r => r.id === confirmDelete)?.likes_count} likes from users. Deleting it will remove a popular resource from your platform.
                          </div>
                        )}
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
                    Yes, Delete Resource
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