"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

// Type definitions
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

type Profile = {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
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
  owner: Owner;
  tags?: string[];
};

export default function FeedPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [savedResources, setSavedResources] = useState<string[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [resourceTypes, setResourceTypes] = useState<ResourceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch resources from the database
  useEffect(() => {
    async function fetchResources() {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch resource types for categories
        const { data: types, error: typesError } = await supabase
          .from('resource_types')
          .select('*')
          .order('name');
          
        if (typesError) throw typesError;
        setResourceTypes(types || []);
        
        // Fetch resources with their related data - use a simpler query first
        const { data, error: resourcesError } = await supabase
          .from('resources')
          .select(`
            id,
            title,
            description,
            resource_url,
            created_at,
            resource_type_id,
            filiere_id,
            module_id,
            owner_id,
            likes_count,
            views_count
          `)
          .order('created_at', { ascending: false });
          
        if (resourcesError) {
          console.error('Resource query error:', resourcesError);
          throw resourcesError;
        }
        
        // Get additional information for each resource
        const enhancedResources: Resource[] = await Promise.all((data || []).map(async (resource) => {
          try {
            // Get resource type info
            let resourceType: ResourceType | null = null;
            if (resource.resource_type_id) {
              const { data: typeData } = await supabase
                .from('resource_types')
                .select('id, name')
                .eq('id', resource.resource_type_id)
                .single();
              
              if (typeData) {
                resourceType = {
                  id: typeData.id,
                  name: typeData.name
                };
              }
            }
            
            // Get filiere info
            let filiere: Filiere | null = null;
            if (resource.filiere_id) {
              const { data: filiereData } = await supabase
                .from('filieres')
                .select('id, name')
                .eq('id', resource.filiere_id)
                .single();
              
              if (filiereData) {
                filiere = {
                  id: filiereData.id,
                  name: filiereData.name
                };
              }
            }
            
            // Get module info
            let module: Module | null = null;
            if (resource.module_id) {
              const { data: moduleData } = await supabase
                .from('modules')
                .select('id, name')
                .eq('id', resource.module_id)
                .single();
              
              if (moduleData) {
                module = {
                  id: moduleData.id,
                  name: moduleData.name
                };
              }
            }
            
            // Get owner info with profile
            let owner: Owner = { 
              id: resource.owner_id, 
              email: '', 
              profile: null 
            };
            
            if (resource.owner_id) {
              // Get user email - note: we can't query auth.users directly
              // So we'll use the email from profiles if possible
              
              // Get profile info
              const { data: profileData } = await supabase
                .from('profiles')
                .select('first_name, last_name, avatar_url')
                .eq('id', resource.owner_id)
                .single();
                
              if (profileData) {
                owner.profile = {
                  first_name: profileData.first_name,
                  last_name: profileData.last_name,
                  avatar_url: profileData.avatar_url
                };
              }
            }
            
            return {
              id: resource.id,
              title: resource.title,
              description: resource.description,
              resource_url: resource.resource_url,
              created_at: resource.created_at,
              likes_count: resource.likes_count || 0,
              views_count: resource.views_count || 0,
              owner_id: resource.owner_id,
              resource_type: resourceType,
              filiere: filiere,
              module: module,
              owner: owner
            };
          } catch (err) {
            // If there's an error with a specific resource, return a basic version
            console.warn('Error enhancing resource:', err);
            return {
              id: resource.id,
              title: resource.title,
              description: resource.description,
              resource_url: resource.resource_url,
              created_at: resource.created_at,
              likes_count: resource.likes_count || 0,
              views_count: resource.views_count || 0,
              owner_id: resource.owner_id,
              resource_type: null,
              filiere: null,
              module: null,
              owner: { 
                id: resource.owner_id, 
                email: '',
                profile: null
              }
            };
          }
        }));
        
        // Fetch user's saved resources
        if (user) {
          try {
            const { data: savedData, error: savedError } = await supabase
              .from('saved_resources')
              .select('resource_id')
              .eq('user_id', user.id);
              
            if (savedError) throw savedError;
            
            setSavedResources(savedData?.map(item => item.resource_id) || []);
          } catch (err) {
            console.warn('Error fetching saved resources:', err);
            // Don't fail the whole operation if saved resources fail
          }
        }
        
        setResources(enhancedResources);
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError('Failed to load resources. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchResources();
  }, [user]);

  // Filter resources based on search query and category
  const filteredResources = resources.filter(resource => {
    const matchesSearch = 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (resource.description && resource.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (resource.tags && resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesCategory = 
      selectedCategory === "All" || 
      (resource.resource_type && resource.resource_type.name === selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  // Toggle saving a resource
  const toggleSaveResource = async (resourceId: string) => {
    if (!user) return;
    
    try {
      if (savedResources.includes(resourceId)) {
        // Remove from saved
        await supabase
          .from('saved_resources')
          .delete()
          .eq('user_id', user.id)
          .eq('resource_id', resourceId);
          
        setSavedResources(prev => prev.filter(id => id !== resourceId));
      } else {
        // Add to saved
        await supabase
          .from('saved_resources')
          .insert([{ user_id: user.id, resource_id: resourceId }]);
          
        setSavedResources(prev => [...prev, resourceId]);
      }
    } catch (err) {
      console.error('Error toggling saved status:', err);
    }
  };

  // Calculate time elapsed since post
  const getTimeElapsed = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  // List of categories derived from resource types
  const categories = ["All", ...resourceTypes.map(type => type.name)];

  // Get user display name
  const getUserDisplayName = (resource: Resource) => {
    if (resource.owner?.profile?.first_name) {
      return `${resource.owner.profile.first_name} ${resource.owner.profile.last_name || ''}`;
    }
    return resource.owner?.email?.split('@')[0] || 'Unknown User';
  };

  // Get user avatar
  const getUserAvatar = (resource: Resource) => {
    return resource.owner?.profile?.avatar_url || '/default-avatar.png';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Resource Feed</h1>
            <p className="mt-1 text-lg text-gray-600">
              Discover and share resources with the EMSI community
            </p>
          </div>
          
          <div className="mt-4 md:mt-0 w-full md:w-auto flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <div className="relative flex-grow max-w-lg">
              <input
                type="text"
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <select
                className="rounded-lg border border-gray-300 bg-white py-2 px-4 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              
              <Link 
                href="/dashboard/upload" 
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add Resource
              </Link>
            </div>
          </div>
        </div>
        
        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(category => (
            <button
              key={category}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category 
                  ? 'bg-gradient-to-r from-green-600 to-green-700 text-white'
                  : 'bg-white text-gray-700 hover:bg-green-50'
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex justify-center py-12">
            <svg className="animate-spin h-10 w-10 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Resource List */}
        {!isLoading && !error && (
          <div className="space-y-6">
            {filteredResources.length > 0 ? (
              filteredResources.map(resource => (
                <div key={resource.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full overflow-hidden bg-green-100">
                          <Image 
                            src={getUserAvatar(resource)}
                            alt={getUserDisplayName(resource)}
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              // Fallback for missing avatar images
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/40';
                            }}
                          />
                        </div>
                        <div className="ml-3">
                          <Link href={`/dashboard/profile/${resource.owner_id}`} className="text-sm font-medium text-gray-900 hover:text-green-600">
                            {getUserDisplayName(resource)}
                          </Link>
                          <p className="text-xs text-gray-500">{getTimeElapsed(resource.created_at)}</p>
                        </div>
                      </div>
                      <div>
                        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {resource.resource_type?.name || 'Resource'}
                        </span>
                      </div>
                    </div>
                    
                    <Link href={resource.resource_url} target="_blank" rel="noopener noreferrer" className="mt-4 block">
                      <h2 className="text-xl font-semibold text-gray-900 hover:text-green-600">{resource.title}</h2>
                      {resource.description && (
                        <p className="mt-1 text-gray-600">{resource.description}</p>
                      )}
                    </Link>
                    
                    {resource.filiere && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          {resource.filiere.name}
                        </span>
                        {resource.module && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700">
                            {resource.module.name}
                          </span>
                        )}
                      </div>
                    )}
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex space-x-4">
                        <button className="flex items-center text-gray-500 hover:text-green-600">
                          <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          <span>{resource.likes_count || 0}</span>
                        </button>
                        <div className="flex items-center text-gray-500">
                          <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>{resource.views_count || 0}</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <a 
                          href={resource.resource_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center text-gray-500 hover:text-green-600"
                        >
                          <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          <span className="ml-1">Open</span>
                        </a>
                        
                        <button 
                          className="flex items-center text-gray-500 hover:text-green-600"
                          onClick={() => toggleSaveResource(resource.id)}
                        >
                          {savedResources.includes(resource.id) ? (
                            <svg className="h-5 w-5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                            </svg>
                          ) : (
                            <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                          )}
                          <span>{savedResources.includes(resource.id) ? 'Saved' : 'Save'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">No resources found</h3>
                <p className="mt-1 text-gray-600">Try adjusting your search or filter to find what you're looking for.</p>
                <div className="mt-6">
                  <Link 
                    href="/dashboard/upload" 
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Add the first resource
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 