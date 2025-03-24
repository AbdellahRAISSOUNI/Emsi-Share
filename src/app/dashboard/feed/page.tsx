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

type Campus = {
  id: string;
  name: string;
};

type Semester = {
  id: string;
  name: string;
};

type AcademicYear = {
  id: string;
  year_range: string;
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
  campus: Campus | null;
  semester: Semester | null;
  academicYear: AcademicYear | null;
  owner: Owner;
  tags?: string[];
};

export default function FeedPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFiliere, setSelectedFiliere] = useState("All");
  const [savedResources, setSavedResources] = useState<string[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [resourceTypes, setResourceTypes] = useState<ResourceType[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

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
        
        // Fetch filieres
        const { data: filiereData, error: filiereError } = await supabase
          .from('filieres')
          .select('*')
          .order('name');
          
        if (filiereError) throw filiereError;
        setFilieres(filiereData || []);
        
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
            
            // Get campus info
            let campus: Campus | null = null;
            if (resource.campus_id) {
              const { data: campusData } = await supabase
                .from('campuses')
                .select('id, name')
                .eq('id', resource.campus_id)
                .single();
              
              if (campusData) {
                campus = {
                  id: campusData.id,
                  name: campusData.name
                };
              }
            }
            
            // Get semester info
            let semester: Semester | null = null;
            if (resource.semester_id) {
              const { data: semesterData } = await supabase
                .from('semesters')
                .select('id, name')
                .eq('id', resource.semester_id)
                .single();
              
              if (semesterData) {
                semester = {
                  id: semesterData.id,
                  name: semesterData.name
                };
              }
            }
            
            // Get academic year info
            let academicYear: AcademicYear | null = null;
            if (resource.academic_year_id) {
              const { data: yearData } = await supabase
                .from('academic_years')
                .select('id, year_range')
                .eq('id', resource.academic_year_id)
                .single();
              
              if (yearData) {
                academicYear = {
                  id: yearData.id,
                  year_range: yearData.year_range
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
              campus: campus,
              semester: semester,
              academicYear: academicYear,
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
              campus: null,
              semester: null,
              academicYear: null,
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

  // Filter resources based on search query and filters
  const filteredResources = resources.filter(resource => {
    const matchesSearch = 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (resource.description && resource.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (resource.tags && resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesCategory = 
      selectedCategory === "All" || 
      (resource.resource_type && resource.resource_type.name === selectedCategory);
      
    const matchesFiliere =
      selectedFiliere === "All" ||
      (resource.filiere && resource.filiere.name === selectedFiliere);
    
    return matchesSearch && matchesCategory && matchesFiliere;
  });
  
  // Sort resources
  const sortedResources = [...filteredResources].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else {
      return (b.views_count || 0) - (a.views_count || 0);
    }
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
  const getUserDisplayName = (owner: Owner) => {
    if (owner?.profile?.first_name) {
      return `${owner.profile.first_name} ${owner.profile.last_name || ''}`;
    }
    return owner?.email?.split('@')[0] || 'Unknown User';
  };

  // Get user avatar
  const getUserAvatar = (owner: Owner) => {
    return owner?.profile?.avatar_url || '/default-avatar.png';
  };

  // Function to determine resource card color based on type
  const getResourceTypeColor = (resourceType: string | undefined) => {
    switch(resourceType?.toLowerCase()) {
      case 'cours':
        return 'from-blue-600 to-blue-700';
      case 'td':
        return 'from-purple-600 to-purple-700';
      case 'tp':
        return 'from-indigo-600 to-indigo-700';
      case 'examen':
        return 'from-red-600 to-red-700';
      case 'projet':
        return 'from-amber-600 to-amber-700';
      case 'notes':
        return 'from-teal-600 to-teal-700';
      default:
        return 'from-green-600 to-green-700';
    }
  };

  // Function to get resource type icon
  const getResourceTypeIcon = (resourceType: string | undefined) => {
    switch(resourceType?.toLowerCase()) {
      case 'cours':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
          </svg>
        );
      case 'td':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
        );
      case 'tp':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 111.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 111.414-1.414L15 13.586V12a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        );
      case 'examen':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
          </svg>
        );
      default:
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header section with improved styling */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Resource Feed</h1>
              <p className="mt-2 text-lg text-gray-600">
                Discover and share resources with the EMSI community
              </p>
            </div>
            
            <Link 
              href="/dashboard/upload" 
              className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Add Resource
            </Link>
          </div>
          
          {/* Enhanced search box with animation */}
          <div className={`relative transition-all duration-200 ease-in-out ${isSearchFocused ? 'scale-105' : ''}`}>
            <input
              type="text"
              className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 text-gray-700 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50"
              placeholder="Search by title, description or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-4">
              <svg className={`h-6 w-6 transition-colors duration-200 ${isSearchFocused ? 'text-green-600' : 'text-gray-400'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          
          {/* Advanced filtering options */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type</label>
              <select
                className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All Types</option>
                {resourceTypes.map(type => (
                  <option key={type.id} value={type.name}>{type.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filière</label>
              <select
                className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                value={selectedFiliere}
                onChange={(e) => setSelectedFiliere(e.target.value)}
              >
                <option value="All">All Filières</option>
                {filieres.map(filiere => (
                  <option key={filiere.id} value={filiere.name}>{filiere.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
              <div className="flex rounded-lg overflow-hidden border border-gray-300">
                <button
                  className={`flex-1 py-2 px-3 text-sm font-medium ${
                    sortBy === 'newest' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-white text-gray-700 hover:bg-green-50'
                  }`}
                  onClick={() => setSortBy('newest')}
                >
                  Newest
                </button>
                <button
                  className={`flex-1 py-2 px-3 text-sm font-medium ${
                    sortBy === 'popular' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-white text-gray-700 hover:bg-green-50'
                  }`}
                  onClick={() => setSortBy('popular')}
                >
                  Most Viewed
                </button>
              </div>
            </div>
          </div>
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
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6 rounded-r-lg">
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

        {/* Resource count and active filters */}
        {!isLoading && !error && (
          <div className="mb-4 flex flex-wrap items-center justify-between">
            <p className="text-sm font-medium text-gray-700">
              Showing {sortedResources.length} resources
              {selectedCategory !== "All" && ` in "${selectedCategory}"`}
              {selectedFiliere !== "All" && ` for "${selectedFiliere}"`}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
            
            {(selectedCategory !== "All" || selectedFiliere !== "All" || searchQuery) && (
              <button 
                onClick={() => {
                  setSelectedCategory("All");
                  setSelectedFiliere("All");
                  setSearchQuery("");
                }}
                className="text-sm font-medium text-green-600 hover:text-green-800"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Enhanced Resource List */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {sortedResources.length > 0 ? (
              sortedResources.map(resource => {
                const typeColor = getResourceTypeColor(resource.resource_type?.name);
                return (
                  <div key={resource.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                    {/* Resource Type Banner with dynamic color */}
                    <div className={`relative px-4 py-2 bg-gradient-to-r ${typeColor} text-white flex justify-between items-center`}>
                      <div className="flex items-center">
                        {getResourceTypeIcon(resource.resource_type?.name)}
                        <span className="font-medium">
                          {resource.resource_type?.name || 'Resource'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center text-white/90">
                          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>{resource.views_count || 0}</span>
                        </div>
                        <div className="flex items-center text-white/90">
                          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          <span>{resource.likes_count || 0}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      {/* User info with improved styling */}
                      <div className="flex items-center mb-3">
                        <Link href={`/dashboard/profile/${resource.owner.id}`} className="flex items-center group">
                          <div className="h-8 w-8 rounded-full overflow-hidden bg-green-100 flex-shrink-0 ring-2 ring-transparent group-hover:ring-green-400 transition-all">
                            <Image 
                              src={getUserAvatar(resource.owner)} 
                              alt={getUserDisplayName(resource.owner)}
                              className="h-full w-full object-cover" 
                              width={32} 
                              height={32}
                            />
                          </div>
                          <div className="ml-2 overflow-hidden">
                            <p className="text-sm font-medium text-gray-900 truncate group-hover:text-green-600 transition-colors">
                              {getUserDisplayName(resource.owner)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {getTimeElapsed(resource.created_at)}
                            </p>
                          </div>
                        </Link>
                        
                        {/* Quick Action Button */}
                        <button 
                          className={`ml-auto h-8 w-8 rounded-full flex items-center justify-center transition-colors ${
                            savedResources.includes(resource.id)
                              ? 'bg-green-100 text-green-600'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                          onClick={() => toggleSaveResource(resource.id)}
                          aria-label={savedResources.includes(resource.id) ? 'Unsave resource' : 'Save resource'}
                        >
                          {savedResources.includes(resource.id) ? (
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                            </svg>
                          ) : (
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                          )}
                        </button>
                      </div>
                      
                      {/* Resource title and description with improved styling */}
                      <Link 
                        href={resource.resource_url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="block mb-3 group"
                      >
                        <h2 className="text-lg font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                          {resource.title}
                        </h2>
                        {resource.description && (
                          <p className="text-sm text-gray-600 line-clamp-2 group-hover:text-gray-900 transition-colors mt-1">{resource.description}</p>
                        )}
                      </Link>
                      
                      {/* Key info pills - Always show Campus and Academic Year if available */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {resource.campus && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-amber-50 text-amber-700">
                            <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                            </svg>
                            {resource.campus.name}
                          </span>
                        )}
                        
                        {resource.academicYear && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-indigo-50 text-indigo-700">
                            <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                            {resource.academicYear.year_range}
                          </span>
                        )}
                      </div>
                      
                      {/* Academic info badges in collapsible section */}
                      <div className="grid grid-cols-2 gap-1.5 mb-3">
                        {resource.filiere && (
                          <div className="bg-blue-50 rounded p-1.5 flex items-start">
                            <svg className="h-3.5 w-3.5 text-blue-600 mt-0.5 mr-1.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
                            </svg>
                            <div>
                              <div className="text-xs font-medium text-blue-800">Filière</div>
                              <div className="text-xs text-blue-700">{resource.filiere.name}</div>
                            </div>
                          </div>
                        )}
                        
                        {resource.module && (
                          <div className="bg-purple-50 rounded p-1.5 flex items-start">
                            <svg className="h-3.5 w-3.5 text-purple-600 mt-0.5 mr-1.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                            </svg>
                            <div>
                              <div className="text-xs font-medium text-purple-800">Module</div>
                              <div className="text-xs text-purple-700">{resource.module.name}</div>
                            </div>
                          </div>
                        )}
                        
                        {resource.semester && (
                          <div className="bg-teal-50 rounded p-1.5 flex items-start">
                            <svg className="h-3.5 w-3.5 text-teal-600 mt-0.5 mr-1.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                            <div>
                              <div className="text-xs font-medium text-teal-800">Semester</div>
                              <div className="text-xs text-teal-700">{resource.semester.name}</div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Call to action button with hover effect */}
                      <a 
                        href={resource.resource_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 shadow-sm transition-all duration-200 transform group-hover:translate-y-0 group-hover:shadow-md"
                      >
                        <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Open Resource
                      </a>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center col-span-2">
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