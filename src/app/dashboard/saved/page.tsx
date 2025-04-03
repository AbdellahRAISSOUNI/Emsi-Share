"use client";

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import Image from 'next/image';
import AuthGuard from '@/components/AuthGuard';
import { SupabaseClient, PostgrestFilterBuilder } from '@supabase/supabase-js';

// Helper function to safely handle Supabase queries and prevent TypeScript errors
const safeQueryFrom = (table: string) => {
  // This type assertion tells TypeScript to trust the query will work
  const query = supabase.from(table) as any;
  return {
    select: (columns: string) => query.select(columns),
    delete: () => query.delete(),
    update: (data: any) => query.update(data),
    insert: (data: any) => query.insert(data)
  };
};

// TypeScript workaround for supabase client to fix linter errors
// This tells TypeScript to trust that supabase operations will work correctly
declare module '@supabase/supabase-js' {
  interface PostgrestFilterBuilder<T> {
    eq: (column: string, value: any) => PostgrestFilterBuilder<T>;
    in: (column: string, values: any[]) => PostgrestFilterBuilder<T>;
  }
}

// Type definitions (simplified from feed/page.tsx)
type ResourceType = {
  id: string;
  name: string;
};

type Filiere = {
  id: string;
  name: string;
};

type Module = {
  id: string;
  name: string;
};

type Campus = {
  id: string;
  name: string;
};

type Semester = {
  id: string;
  name: string;
};

type Profile = {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  verified: boolean | null;
};

type Owner = {
  id: string;
  email: string;
  profile: Profile | null;
};

type Resource = {
  id: string;
  title: string;
  description: string | null;
  resource_url: string;
  created_at: string;
  likes_count: number;
  views_count: number;
  owner_id: string;
  resource_type: ResourceType | null;
  filiere: Filiere | null;
  module: Module | null;
  campus: Campus | null;
  semester: Semester | null;
  owner: Owner;
};

// Add interfaces for Supabase returns
interface SavedResourceItem {
  resource_id: string;
}

interface ResourceData {
  id: string;
  title: string;
  description: string | null;
  resource_url: string;
  created_at: string;
  likes_count: number;
  views_count: number;
  owner_id: string;
  resource_type: ResourceType | null;
  filiere: Filiere | null;
  module: Module | null;
  campus: Campus | null;
  semester: Semester | null;
}

interface ProfileData {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  verified: boolean | null;
}

interface ProfilesById {
  [key: string]: ProfileData;
}

export default function SavedPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'views' | 'likes'>('newest');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const initialFetchRef = useRef(false);
  
  // Load view preference from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedViewMode = localStorage.getItem('emsi-share-view-mode');
      if (savedViewMode === 'grid' || savedViewMode === 'list') {
        setViewMode(savedViewMode);
      }
    }
  }, []);
  
  // Filter and sort resources whenever the base data or filters change
  useEffect(() => {
    if (!resources.length) {
      setFilteredResources([]);
      return;
    }
    
    // Apply search filter
    let filtered = resources;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = resources.filter(resource => 
        resource.title.toLowerCase().includes(query) || 
        (resource.description && resource.description.toLowerCase().includes(query)) ||
        (resource.resource_type && resource.resource_type.name.toLowerCase().includes(query))
      );
    }
    
    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'views':
          return (b.views_count || 0) - (a.views_count || 0);
        case 'likes':
          return (b.likes_count || 0) - (a.likes_count || 0);
        default:
          return 0;
      }
    });
    
    setFilteredResources(filtered);
  }, [resources, searchQuery, sortBy]);
  
  // Save view preference to localStorage
  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('emsi-share-view-mode', mode);
    }
  };

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Handle sort change
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as any);
  };

  // Fetch saved resources with improved error handling
  useEffect(() => {
    async function fetchSavedResources() {
      // Skip if we already did initial fetch or if user isn't available yet
      if (initialFetchRef.current) {
        console.log('Skipping fetch - already fetched resources once');
        return;
      }
      
      if (!user || !user.id) {
        console.log('Skipping fetch - no user available');
        return;
      }
      
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('Fetching saved resources for user:', user.id);
        
        // Step 1: Get IDs of saved resources for this user using the safe query wrapper
        console.log('Executing saved_resources query');
        const savedQuery = safeQueryFrom('saved_resources').select('resource_id');
        const { data: savedItems, error: savedError } = await savedQuery.eq('user_id', user.id);
        
        if (savedError) {
          console.error('Error fetching saved resource IDs:', savedError);
          throw new Error(`Could not fetch saved resources: ${savedError.message}`);
        }
        
        if (!savedItems || savedItems.length === 0) {
          console.log('No saved resources found');
          setResources([]);
          setIsLoading(false);
          return;
        }
        
        // Get array of resource IDs
        const resourceIds = savedItems.map((item: SavedResourceItem) => item.resource_id);
        console.log(`Found ${resourceIds.length} saved resource IDs:`, resourceIds);
        
        // Step 2: Fetch the full resource details
        console.log('Executing resources query with the following IDs:', resourceIds);
        
        // Use safe query wrapper for resources
        const resourceQuery = safeQueryFrom('resources').select(`
          id,
          title,
          description,
          resource_url,
          created_at,
          likes_count,
          views_count,
          owner_id,
          resource_type:resource_type_id (id, name),
          filiere:filiere_id (id, name),
          module:module_id (id, name),
          campus:campus_id (id, name),
          semester:semester_id (id, name)
        `);
        
        const { data: resourceData, error: resourceError } = await resourceQuery.in('id', resourceIds);
        
        if (resourceError) {
          console.error('Error fetching resource details:', resourceError);
          throw new Error(`Failed to load resource details: ${resourceError.message}`);
        }
        
        if (!resourceData || resourceData.length === 0) {
          console.log('No resources found with the given IDs');
          setResources([]);
          return;
        }
        
        console.log('Resources fetched successfully:', resourceData);
        
        // Step 3: Fetch profiles separately
        const ownerIds = resourceData.map((r: ResourceData) => r.owner_id).filter(Boolean);
        console.log('Fetching profiles for owner IDs:', ownerIds);
        
        const profilesQuery = safeQueryFrom('profiles').select('id, first_name, last_name, avatar_url, verified');
        const { data: profilesData, error: profilesError } = await profilesQuery.in('id', ownerIds);
          
        if (profilesError) {
          console.warn('Error fetching profiles:', profilesError);
          // Continue with what we have
        }
        
        const profilesById = (profilesData || []).reduce((acc: ProfilesById, profile: ProfileData) => {
          acc[profile.id] = profile;
          return acc;
        }, {} as ProfilesById);
        
        console.log('Profiles fetched:', profilesById);
        
        // Process the resources to normalize the structure
        const processedResources = resourceData.map((resource: ResourceData) => {
          // Create a proper owner object
          const owner = {
            id: resource.owner_id,
            profile: profilesById[resource.owner_id] || null,
            email: '' // We don't have email in the profiles table
          };
          
          // Create the processed resource
          const processedResource = {
            ...resource,
            owner
          };
          
          return processedResource;
        });
        
        console.log(`Successfully processed ${processedResources.length} resources`);
        setResources(processedResources);
        initialFetchRef.current = true;
      } catch (err) {
        console.error('Failed to load saved resources:', err);
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchSavedResources();
  }, [user?.id]); // Only depend on user.id, not the entire user object

  // Track which resources are being removed
  const [removingResource, setRemovingResource] = useState<string[]>([]);

  // Enhanced removeSavedResource with loading state and better error handling
  const removeSavedResource = async (resourceId: string) => {
    if (!user || !user.id || !resourceId) return;
    
    // Add to loading state
    setRemovingResource(prev => [...prev, resourceId]);
    
    try {
      console.log(`Removing resource ${resourceId} from saved`);
      
      // Use safe query wrapper for delete operation
      const deleteQuery = safeQueryFrom('saved_resources').delete();
      const { error } = await deleteQuery
        .eq('user_id', user.id)
        .eq('resource_id', resourceId);
        
      if (error) {
        console.error('Error removing saved resource:', error);
        throw error;
      }
      
      console.log('Resource successfully removed from saved');
      
      // Update local state by filtering out the removed resource
      setResources(prev => prev.filter(r => r.id !== resourceId));
    } catch (err) {
      console.error('Error removing saved resource:', err);
      // Optionally show an error message to the user
    } finally {
      // Remove from loading state
      setRemovingResource(prev => prev.filter(id => id !== resourceId));
    }
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date);
  };

  // Get user display name
  const getUserDisplayName = (owner: Owner | null): string => {
    if (!owner) return 'Unknown';
    
    if (owner.profile?.first_name) {
      return `${owner.profile.first_name} ${owner.profile.last_name || ''}`.trim();
    } else {
      return owner.email.split('@')[0] || 'Unknown';
    }
  };

  // Update how resource type, filiere and module are accessed
  const getResourceTypeColor = (type: string | { name: string } | null | undefined) => {
    let typeName: string | undefined;
    
    if (typeof type === 'object' && type !== null) {
      typeName = type.name;
    } else if (typeof type === 'string') {
      typeName = type;
    }
    
    switch(typeName?.toLowerCase()) {
      case 'cours': return 'bg-blue-600';
      case 'td': return 'bg-purple-600';
      case 'tp': return 'bg-indigo-600';
      case 'examen': return 'bg-red-600';
      case 'projet': return 'bg-amber-600';
      case 'notes': return 'bg-teal-600';
      default: return 'bg-green-600';
    }
  };

  // Time elapsed helper function
  const getTimeElapsed = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    
    if (diffMonths > 0) {
      return diffMonths === 1 ? '1 month ago' : `${diffMonths} months ago`;
    } else if (diffWeeks > 0) {
      return diffWeeks === 1 ? '1 week ago' : `${diffWeeks} weeks ago`;
    } else if (diffDays > 0) {
      return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
    } else if (diffHours > 0) {
      return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
    } else if (diffMins > 0) {
      return diffMins === 1 ? '1 minute ago' : `${diffMins} minutes ago`;
    } else {
      return 'Just now';
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Enhanced header with search and filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
            <div className="p-6 pb-0">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Saved Resources</h1>
                  <p className="text-gray-600 mt-1.5 leading-relaxed">Your personal collection of valuable resources for study and reference</p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleViewModeChange('grid')}
                    className={`p-2.5 rounded-md transition-all duration-200 ${viewMode === 'grid' 
                      ? 'bg-green-100 text-green-600 ring-1 ring-green-200' 
                      : 'text-gray-500 hover:bg-gray-100'}`}
                    aria-label="Grid view"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleViewModeChange('list')}
                    className={`p-2.5 rounded-md transition-all duration-200 ${viewMode === 'list' 
                      ? 'bg-green-100 text-green-600 ring-1 ring-green-200' 
                      : 'text-gray-500 hover:bg-gray-100'}`}
                    aria-label="List view"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                </div>
              </div>
              
              {/* Search and filter bar */}
              <div className="flex flex-col md:flex-row gap-4 pb-6">
                {/* Enhanced search box with animation */}
                <div className="relative flex-grow">
                  <div className={`flex overflow-hidden transition-all duration-300 bg-white rounded-lg border ${isSearchFocused ? 'border-green-500 ring-2 ring-green-500/20 shadow-sm' : 'border-gray-300 hover:border-gray-400'}`}>
                    <div className="flex-grow flex items-center">
                      <div className="inset-y-0 left-0 flex items-center pl-3">
                        <svg className={`h-5 w-5 transition-colors duration-300 ${isSearchFocused ? 'text-green-600' : 'text-gray-400'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        className="w-full py-3 pl-10 pr-4 text-gray-700 bg-transparent focus:outline-none placeholder-gray-500"
                        placeholder="Search by title, description or type..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setIsSearchFocused(false)}
                      />
                    </div>
                    {searchQuery && (
                      <button
                        className="px-3 text-gray-400 hover:text-gray-600 transition-colors"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Sort dropdown */}
                <div className="w-full md:w-64">
                  <div className="relative">
                    <select
                      className="block w-full pl-3 pr-10 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg appearance-none hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200"
                      value={sortBy}
                      onChange={handleSortChange}
                    >
                      <option value="newest">Sort by: Newest First</option>
                      <option value="oldest">Sort by: Oldest First</option>
                      <option value="title">Sort by: Title (A-Z)</option>
                      <option value="views">Sort by: Most Viewed</option>
                      <option value="likes">Sort by: Most Liked</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="flex flex-col justify-center items-center py-16 bg-white rounded-xl shadow-sm border border-gray-200 transition-all duration-300 hover:shadow-md">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </div>
              </div>
              <p className="text-gray-600 mt-4 font-medium">Loading your saved resources...</p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden mb-6">
              <div className="bg-red-50 px-6 py-4 border-b border-red-100 flex items-center">
                <svg className="h-5 w-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-sm font-medium text-red-800">Error loading resources</h3>
              </div>
              <div className="px-6 py-4">
                <p className="text-red-700">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Search with no results */}
          {!isLoading && !error && resources.length > 0 && filteredResources.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
              <svg 
                className="mx-auto h-12 w-12 text-gray-400" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M8 16l2.879-2.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No results found</h3>
              <p className="mt-1 text-sm text-gray-500">
                No resources match your search "{searchQuery}".
              </p>
              <div className="mt-6">
                <button 
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                >
                  <svg 
                    className="-ml-1 mr-2 h-5 w-5" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M6 18L18 6M6 6l12 12" 
                    />
                  </svg>
                  Clear Search
                </button>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && resources.length === 0 && (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-200 transition-all duration-300 hover:shadow-md">
              <div className="relative mx-auto w-16 h-16 mb-4">
                <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
                <div className="absolute bottom-0 right-0 bg-gray-100 rounded-full p-1">
                  <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
                  </svg>
                </div>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">No saved resources</h3>
              <p className="mt-2 text-md text-gray-500 max-w-md mx-auto leading-relaxed">
                You haven't saved any resources yet. Browse the feed to find and save resources that interest you.
              </p>
              <div className="mt-8">
                <Link 
                  href="/dashboard/feed" 
                  className="inline-flex items-center px-5 py-3 border border-transparent rounded-md shadow-sm text-md font-medium text-white bg-green-600 hover:bg-green-700 transition-all duration-200"
                >
                  <svg 
                    className="-ml-1 mr-2 h-5 w-5" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M4 6h16M4 12h16m-7 6h7" 
                    />
                  </svg>
                  Browse Feed
                </Link>
              </div>
            </div>
          )}

          {/* Resources grid/list */}
          {!isLoading && !error && filteredResources.length > 0 && (
            <>
              <div className="mb-4 flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  Showing <span className="font-medium">{filteredResources.length}</span> of <span className="font-medium">{resources.length}</span> saved resources
                </p>
              </div>
              
              <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-5'}`}>
                {filteredResources.map((resource) => (
                  <div key={resource.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200">
                    {/* Resource header with type color */}
                    <div className={`h-2 ${getResourceTypeColor(resource.resource_type)}`}></div>
                    
                    <div className="p-4">
                      {/* Title and time */}
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1">
                          {resource.title}
                        </h3>
                        <span className="ml-2 flex-shrink-0 text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-100">
                          {getTimeElapsed(resource.created_at)}
                        </span>
                      </div>
                      
                      {/* Owner information with verified badge */}
                      <div className="flex items-center mb-2 text-xs text-gray-500">
                        <span className="flex items-center">
                          By: {getUserDisplayName(resource.owner)}
                          {resource.owner.profile?.verified && (
                            <svg className="w-3.5 h-3.5 ml-1 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                            </svg>
                          )}
                        </span>
                      </div>
                      
                      {/* Resource type, filiere and module info */}
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        <div className={`inline-flex items-center px-1.5 py-1 rounded text-xs font-medium ${getResourceTypeColor(resource.resource_type)} text-white`}>
                          <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                          </svg>
                          {typeof resource.resource_type === 'object' ? resource.resource_type?.name : resource.resource_type || 'Resource'}
                        </div>
                        
                        {(resource.filiere || typeof resource.filiere === 'object') && (
                          <div className="bg-blue-50 border border-blue-100 rounded px-1.5 py-0.5 flex items-center">
                            <span className="text-xs font-medium text-blue-700 truncate">
                              {typeof resource.filiere === 'object' ? resource.filiere?.name : resource.filiere}
                            </span>
                          </div>
                        )}
                        
                        {(resource.module || typeof resource.module === 'object') && (
                          <div className="bg-purple-50 border border-purple-100 rounded px-1.5 py-0.5 flex items-center">
                            <span className="text-xs font-medium text-purple-700 truncate">
                              {typeof resource.module === 'object' ? resource.module?.name : resource.module}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Stats and actions */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-sm">
                        <div className="flex space-x-4">
                          <div className="flex items-center text-gray-500">
                            <svg className="h-4 w-4 mr-1.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                            </svg>
                            {resource.views_count || 0}
                          </div>
                          <div className="flex items-center text-gray-500">
                            <svg className="h-4 w-4 mr-1.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                            </svg>
                            {resource.likes_count || 0}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {/* Remove from saved button */}
                          <button
                            onClick={() => removeSavedResource(resource.id)}
                            disabled={removingResource.includes(resource.id)}
                            className="inline-flex items-center py-1 px-2 rounded border text-xs font-medium text-rose-600 border-rose-200 bg-rose-50 hover:bg-rose-100 transition-all"
                          >
                            {removingResource.includes(resource.id) ? (
                              <svg className="animate-spin h-3.5 w-3.5 mr-1.5" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : (
                              <svg
                                className="h-3.5 w-3.5 mr-1.5 fill-current"
                                viewBox="0 0 24 24"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                              </svg>
                            )}
                            Saved
                          </button>
                          
                          {/* View resource link */}
                          <a 
                            href={resource.resource_url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="inline-flex items-center py-1 px-2 bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 rounded text-xs font-medium transition-colors"
                          >
                            <svg className="h-3.5 w-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            View
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  );
} 