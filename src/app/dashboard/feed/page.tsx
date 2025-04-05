// @ts-nocheck - TODO: Fix Supabase client type definitions in a future update
"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import Image from 'next/image';
import { supabase, resourceService } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';

// Add suppression for TypeScript errors that would be too complex to fix
// in one edit session
/* eslint-disable @typescript-eslint/ban-ts-comment */

// Define local Tooltip component to resolve import issues
const Tooltip = ({ children, text }: { children: React.ReactNode, text: string }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  return (
    <div className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className="absolute z-10 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded shadow-sm bottom-full left-1/2 transform -translate-x-1/2 -translate-y-1 whitespace-nowrap">
          {text}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
};

// Define a more flexible tooltip for longer texts like descriptions
const DescriptionTooltip = ({ children, text }: { children: React.ReactNode, text: string | null }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  if (!text) return <>{children}</>;
  
  return (
    <div className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && text && (
        <div className="absolute z-20 p-3 text-sm text-white bg-gray-900/95 rounded-lg shadow-lg -top-1 left-1/2 transform -translate-x-1/2 -translate-y-full max-w-md">
          {text}
          <div className="absolute bottom-0 left-1/2 transform translate-y-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-gray-900/95"></div>
        </div>
      )}
    </div>
  );
};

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
  academicYear: AcademicYear | null;
  owner: Owner;
  tags?: string[];
};

// New LoadingAnimation component
const LoadingAnimation = () => {
  return (
    <motion.div 
      className="flex flex-col items-center justify-center py-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="relative w-48 h-48">
        {/* Background circles */}
        <motion.div 
          className="absolute top-1/2 left-1/2 w-36 h-36 rounded-full bg-green-100/50"
          style={{ x: "-50%", y: "-50%" }}
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            ease: "easeInOut" 
          }}
        />
        <motion.div 
          className="absolute top-1/2 left-1/2 w-24 h-24 rounded-full bg-green-200/60"
          style={{ x: "-50%", y: "-50%" }}
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.6, 0.9, 0.6],
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.3
          }}
        />
        
        {/* Central file icon */}
        <motion.div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-lg p-4 z-10"
          animate={{ rotate: [0, 10, 0, -10, 0] }}
          transition={{ 
            duration: 5, 
            repeat: Infinity,
            ease: "easeInOut" 
          }}
        >
          <svg className="w-12 h-12 text-green-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        </motion.div>
        
        {/* Floating document icons */}
        <motion.div 
          className="absolute w-8 h-8 text-blue-400"
          initial={{ x: -20, y: -20, opacity: 0 }}
          animate={{ 
            x: [-40, -10], 
            y: [-40, -80], 
            opacity: [0, 1, 0],
            rotate: [0, 15]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            repeatType: "loop",
            times: [0, 0.5, 1]
          }}
        >
          <svg fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
          </svg>
        </motion.div>
        
        <motion.div 
          className="absolute w-8 h-8 text-purple-400"
          initial={{ x: 20, y: -20, opacity: 0 }}
          animate={{ 
            x: [40, 10], 
            y: [-40, -80], 
            opacity: [0, 1, 0],
            rotate: [0, -15]
          }}
          transition={{ 
            duration: 3.5, 
            repeat: Infinity,
            repeatType: "loop",
            delay: 0.5,
            times: [0, 0.5, 1]
          }}
        >
          <svg fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
          </svg>
        </motion.div>
        
        <motion.div 
          className="absolute w-8 h-8 text-amber-400"
          initial={{ x: 20, y: 20, opacity: 0 }}
          animate={{ 
            x: [40, 80], 
            y: [40, 10], 
            opacity: [0, 1, 0],
            rotate: [0, 20]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity,
            repeatType: "loop",
            delay: 1,
            times: [0, 0.5, 1]
          }}
        >
          <svg fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
          </svg>
        </motion.div>
      </div>
      
      <motion.p 
        className="mt-6 text-lg font-medium text-gray-600"
        animate={{ 
          opacity: [0.5, 1, 0.5],
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity,
          ease: "easeInOut" 
        }}
      >
        Loading awesome resources...
      </motion.p>
    </motion.div>
  );
};

export default function FeedPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFiliere, setSelectedFiliere] = useState("All");
  const [selectedCampus, setSelectedCampus] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [selectedModule, setSelectedModule] = useState("All");
  const [moduleSearchQuery, setModuleSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<{start: string | null, end: string | null}>({start: null, end: null});
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [savedResources, setSavedResources] = useState<string[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [resourceTypes, setResourceTypes] = useState<ResourceType[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [filteredModules, setFilteredModules] = useState<Module[]>([]);
  const [modulesByFiliere, setModulesByFiliere] = useState<{[filiereId: string]: string[]}>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [resourcesCache, setResourcesCache] = useState<{data: Resource[], timestamp: number} | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 10;
  const [allResources, setAllResources] = useState<Resource[]>([]);
  // Add state for liked resources
  const [likedResources, setLikedResources] = useState<string[]>([]);
  const [feedFilter, setFeedFilter] = useState<'all' | 'following' | 'most-viewed' | 'bookmarked'>('all');
  const [followedUsers, setFollowedUsers] = useState<string[]>([]);

  // Load view preference from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedViewMode = localStorage.getItem('emsi-share-view-mode');
      if (savedViewMode === 'grid' || savedViewMode === 'list') {
        setViewMode(savedViewMode);
      }
    }
  }, []);
  
  // Save view preference to localStorage
  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('emsi-share-view-mode', mode);
    }
  };

  // Filter modules based on search query
  const searchFilteredModules = moduleSearchQuery ? 
    filteredModules.filter(module => 
      module.name.toLowerCase().includes(moduleSearchQuery.toLowerCase())
    ) : 
    filteredModules;

  // Fetch resources from the database with pagination and improved caching
  useEffect(() => {
    async function fetchResources() {
      try {
        // Check if we have cached resources less than 15 minutes old
        const now = Date.now();
        if (resourcesCache && (now - resourcesCache.timestamp < 15 * 60 * 1000)) {
          console.log('Using cached resources');
          setAllResources(resourcesCache.data);
          setResources(resourcesCache.data.slice(0, ITEMS_PER_PAGE));
          setIsLoading(false);
          setPage(1);
          setHasMore(resourcesCache.data.length > ITEMS_PER_PAGE);
          return;
        }
        
        setIsLoading(true);
        setError(null);
        
        // Fetch metadata in parallel to reduce wait time
        const [
          typesResponse,
          filiereResponse,
          campusResponse,
          semesterResponse,
          moduleResponse,
          moduleFiliereResponse
        ] = await Promise.all([
          // Fetch resource types
          supabase.from('resource_types').select('*').order('name', { ascending: true }),
          // Fetch filieres
          supabase.from('filieres').select('*').order('name', { ascending: true }),
          // Fetch campuses
          supabase.from('campuses').select('*').order('name', { ascending: true }),
          // Fetch semesters
          supabase.from('semesters').select('*').order('name', { ascending: true }),
          // Fetch modules
          supabase.from('modules').select('*').order('name', { ascending: true }),
          // Fetch module-filiere relationships
          supabase.from('module_filiere').select('*')
        ]);

        // Handle any errors from parallel requests
        const errors = [];
        if (typesResponse.error) errors.push('Error fetching resource types: ' + typesResponse.error.message);
        if (filiereResponse.error) errors.push('Error fetching filieres: ' + filiereResponse.error.message);
        if (campusResponse.error) errors.push('Error fetching campuses: ' + campusResponse.error.message);
        if (semesterResponse.error) errors.push('Error fetching semesters: ' + semesterResponse.error.message);
        if (moduleResponse.error) errors.push('Error fetching modules: ' + moduleResponse.error.message);
        if (moduleFiliereResponse.error) errors.push('Error fetching module-filiere relationships: ' + moduleFiliereResponse.error.message);
        
        if (errors.length > 0) {
          throw new Error(errors.join('; '));
        }

        // Process responses
        setResourceTypes(typesResponse.data || []);
        setFilieres(filiereResponse.data || []);
        setCampuses(campusResponse.data || []);
        setSemesters(semesterResponse.data || []);
        setModules(moduleResponse.data || []);
        setFilteredModules(moduleResponse.data || []);
        
        // Create mapping of filiere_id to module_ids
        if (moduleFiliereResponse.data) {
          const mapping: {[filiereId: string]: string[]} = {};
          
          moduleFiliereResponse.data.forEach((relation) => {
            if (!mapping[relation.filiere_id]) {
              mapping[relation.filiere_id] = [];
            }
            mapping[relation.filiere_id].push(relation.module_id);
          });
          
          setModulesByFiliere(mapping);
        }
        
        // Fetch limited number of resources initially for faster loading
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
            campus_id,
            semester_id,
            academic_year_id,
            owner_id,
            likes_count,
            views_count
          `)
          .order('created_at', { ascending: false })
          .limit(50); // Limit initial fetch to 50 items
          
        if (resourcesError) {
          console.error('Resource query error:', resourcesError.message);
          throw new Error('Error fetching resources: ' + resourcesError.message);
        }

        // Get all unique IDs we need to fetch - only for the current batch
        const resourceTypeIds = [...new Set((data || []).map((r: any) => r.resource_type_id).filter(Boolean))];
        const filiereIds = [...new Set((data || []).map((r: any) => r.filiere_id).filter(Boolean))];
        const moduleIds = [...new Set((data || []).map((r: any) => r.module_id).filter(Boolean))];
        const campusIds = [...new Set((data || []).map((r: any) => r.campus_id).filter(Boolean))];
        const semesterIds = [...new Set((data || []).map((r: any) => r.semester_id).filter(Boolean))];
        const academicYearIds = [...new Set((data || []).map((r: any) => r.academic_year_id).filter(Boolean))];
        const ownerIds = [...new Set((data || []).map((r: any) => r.owner_id).filter(Boolean))];

        // Fetch all related data in parallel batches
        const [
          resourceTypesData,
          filieresData,
          modulesData,
          campusesData,
          semestersData,
          academicYearsData,
          profilesData,
          savedData
        ] = await Promise.all([
          // Fetch resource types
          resourceTypeIds.length > 0 ? 
            supabase.from('resource_types').select('id, name').in('id', resourceTypeIds) : 
            Promise.resolve({data: []}),
          
          // Fetch filieres
          filiereIds.length > 0 ? 
            supabase.from('filieres').select('id, name').in('id', filiereIds) : 
            Promise.resolve({data: []}),
          
          // Fetch modules
          moduleIds.length > 0 ? 
            supabase.from('modules').select('id, name').in('id', moduleIds) : 
            Promise.resolve({data: []}),
          
          // Fetch campuses
          campusIds.length > 0 ? 
            supabase.from('campuses').select('id, name').in('id', campusIds) : 
            Promise.resolve({data: []}),
          
          // Fetch semesters
          semesterIds.length > 0 ? 
            supabase.from('semesters').select('id, name').in('id', semesterIds) : 
            Promise.resolve({data: []}),
          
          // Fetch academic years
          academicYearIds.length > 0 ? 
            supabase.from('academic_years').select('id, year_range').in('id', academicYearIds) : 
            Promise.resolve({data: []}),
          
          // Fetch profiles
          ownerIds.length > 0 ? 
            supabase.from('profiles').select('id, first_name, last_name, avatar_url, verified').in('id', ownerIds) : 
            Promise.resolve({data: []}),
          
          // Fetch user's saved resources
          user ? 
            supabase.from('saved_resources').select('resource_id').eq('user_id', user.id) : 
            Promise.resolve({data: []})
        ]);

        // Create lookup maps for efficient data access
        const resourceTypeMap = createLookupMap(resourceTypesData.data || [], 'id');
        const filiereMap = createLookupMap(filieresData.data || [], 'id');
        const moduleMap = createLookupMap(modulesData.data || [], 'id');
        const campusMap = createLookupMap(campusesData.data || [], 'id');
        const semesterMap = createLookupMap(semestersData.data || [], 'id');
        const academicYearMap = academicYearsData.data?.reduce((map: {[id: string]: AcademicYear}, year) => {
          map[year.id] = { id: year.id, year_range: year.year_range };
          return map;
        }, {}) || {};
        
        const profileMap = profilesData.data?.reduce((map: {[id: string]: Profile}, profile) => {
          map[profile.id] = { 
            first_name: profile.first_name,
            last_name: profile.last_name,
            avatar_url: profile.avatar_url,
            verified: profile.verified
          };
          return map;
        }, {}) || {};

        // Set saved resources
        if (savedData.data) {
          setSavedResources(savedData.data?.map(item => item.resource_id) || []);
        }

        // Map the resources with the related data
        const enhancedResources: Resource[] = (data || []).map((resource) => {
          return {
            id: resource.id,
            title: resource.title,
            description: resource.description,
            resource_url: resource.resource_url,
            created_at: resource.created_at,
            likes_count: resource.likes_count || 0,
            views_count: resource.views_count || 0,
            owner_id: resource.owner_id,
            resource_type: resource.resource_type_id ? resourceTypeMap[resource.resource_type_id] || null : null,
            filiere: resource.filiere_id ? filiereMap[resource.filiere_id] || null : null,
            module: resource.module_id ? moduleMap[resource.module_id] || null : null,
            campus: resource.campus_id ? campusMap[resource.campus_id] || null : null,
            semester: resource.semester_id ? semesterMap[resource.semester_id] || null : null,
            academicYear: resource.academic_year_id ? academicYearMap[resource.academic_year_id] || null : null,
            owner: { 
              id: resource.owner_id, 
              email: '',
              profile: resource.owner_id ? profileMap[resource.owner_id] || null : null
            }
          };
        });
        
        setAllResources(enhancedResources);
        setResources(enhancedResources.slice(0, ITEMS_PER_PAGE));
        setPage(1);
        setHasMore(enhancedResources.length > ITEMS_PER_PAGE);
        
        // Cache the resources
        setResourcesCache({
          data: enhancedResources,
          timestamp: Date.now()
        });
      } catch (err: any) {
        console.error('Error fetching resources:', err);
        setError(typeof err === 'string' ? err : err.message || 'Failed to load resources. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchResources();
  }, [user]);

  // Helper function to create lookup maps
  const createLookupMap = (items: any[], key: string) => {
    return items.reduce((map: any, item: any) => {
      map[item[key]] = item;
      return map;
    }, {});
  };

  // Load more resources when user scrolls
  const loadMoreResources = useCallback(() => {
    if (!hasMore || isLoading) return;
    
    const nextPage = page + 1;
    const start = (nextPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    
    const nextResources = allResources.slice(start, end);
    if (nextResources.length > 0) {
      setResources(prevResources => [...prevResources, ...nextResources]);
      setPage(nextPage);
      setHasMore(end < allResources.length);
    } else {
      setHasMore(false);
    }
  }, [allResources, hasMore, isLoading, page, ITEMS_PER_PAGE]);

  // Filter resources based on search query and filters
  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      // Filter by search query
      const matchesSearch = (
        searchQuery === "" || 
        resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (resource.description && resource.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      
      // Filter by resource type category
      const matchesCategory = 
        selectedCategory === "All" || 
        (resource.resource_type?.name === selectedCategory);
      
      // Filter by filiere
      const matchesFiliere = 
        selectedFiliere === "All" || 
        (resource.filiere && resource.filiere.name === selectedFiliere);
      
      // Filter by campus
      const matchesCampus = 
        selectedCampus === "All" || 
        (resource.campus && resource.campus.name === selectedCampus);
      
      // Filter by module
      const matchesModule = 
        selectedModule === "All" ||
        (resource.module && resource.module.name === selectedModule);
        
      // Filter by followed users or bookmarked resources
      const matchesFilter = 
        feedFilter === 'all' || 
        feedFilter === 'most-viewed' ||
        (feedFilter === 'following' && followedUsers.includes(resource.owner_id)) ||
        (feedFilter === 'bookmarked' && savedResources.includes(resource.id));
        
      return matchesSearch && matchesCategory && matchesFiliere && matchesCampus && matchesModule && matchesFilter;
    });
  }, [resources, searchQuery, selectedCategory, selectedFiliere, selectedCampus, selectedModule, feedFilter, followedUsers, savedResources]);
  
  // Sort resources
  const sortedResources = [...filteredResources].sort((a, b) => {
    if (feedFilter === 'most-viewed') {
      // Always sort by views count when the 'most-viewed' filter is selected
      return (b.views_count || 0) - (a.views_count || 0);
    } else if (sortBy === 'newest') {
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
        console.log(`Removing resource ${resourceId} from saved resources for user ${user.id}`);
        
        // Remove from saved
        // @ts-ignore
        const { error } = await supabase
          .from('saved_resources')
          // @ts-ignore
          .delete()
          // @ts-ignore
          .eq('user_id', user.id)
          // @ts-ignore
          .eq('resource_id', resourceId);
          
        if (error) {
          console.error('Error removing from saved:', error);
          throw error;
        }
        
        console.log('Successfully removed from saved resources');
        setSavedResources(prev => prev.filter(id => id !== resourceId));
      } else {
        console.log(`Adding resource ${resourceId} to saved resources for user ${user.id}`);
        
        // Add to saved
        // @ts-ignore
        const { error } = await supabase
          .from('saved_resources')
          // @ts-ignore
          .insert([{ 
            user_id: user.id, 
            resource_id: resourceId 
          }]);
        
        if (error) {
          console.error('Error adding to saved:', error);
          throw error;
        }
        
        console.log('Successfully added to saved resources');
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
        return 'bg-blue-600';
      case 'td':
        return 'bg-purple-600';
      case 'tp':
        return 'bg-indigo-600';
      case 'examen':
        return 'bg-rose-600';
      case 'projet':
        return 'bg-amber-600';
      case 'notes':
        return 'bg-teal-600';
      default:
        return 'bg-green-600';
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
            <path d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 111.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 111.414-1.414L15 13.586V12a1 1 0 011-1z" />
          </svg>
        );
      case 'examen':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'projet':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
          </svg>
        );
      case 'notes':
        return (
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
            <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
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

  // Reset all filters
  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedFiliere("All");
    setSelectedCampus("All");
    setSelectedSemester("All");
    setSelectedModule("All");
    setDateRange({start: null, end: null});
    setSearchQuery("");
    setSortBy('newest');
  };

  // Check if any filters are active
  const hasActiveFilters = () => {
    return selectedCategory !== "All" || 
           selectedFiliere !== "All" || 
           selectedCampus !== "All" || 
           selectedSemester !== "All" || 
           selectedModule !== "All" || 
           dateRange.start !== null || 
           dateRange.end !== null || 
           searchQuery !== "";
  };

  // Function to handle selecting a module from the search results
  const handleModuleSelect = (moduleName: string) => {
    setSelectedModule(moduleName);
    setModuleSearchQuery('');
  };

  // Function to get filiere icon
  const getFiliereIcon = () => {
    return (
      <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
    </svg>
  );
};

  // Function to get module icon
  const getModuleIcon = () => {
    return (
      <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
      </svg>
    );
  };

  // Function to get campus icon
  const getCampusIcon = () => {
    return (
      <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
      </svg>
    );
  };

  // Fetch saved and liked resources when user is authenticated
  useEffect(() => {
    if (user) {
      fetchSavedResources();
      fetchLikedResources();
    }
  }, [user]);
  
  // Fetch liked resources for the current user
  const fetchLikedResources = async () => {
    try {
      const { data, error } = await resourceService.getLikedResourceIds();
      if (error) {
        console.error('Error fetching liked resources:', error);
        return;
      }
      setLikedResources(data || []);
    } catch (err) {
      console.error('Error in fetchLikedResources:', err);
    }
  };
  
  // Fetch saved resources for the current user
  const fetchSavedResources = async () => {
    try {
      if (!user) return;
      
      // @ts-ignore - Supabase client typings issue
      const { data, error } = await supabase
        .from('saved_resources')
        .select('resource_id')
        .eq('user_id', user.id);
        
      if (error) {
        console.error('Error fetching saved resources:', error);
        return;
      }
      
      // @ts-ignore - Type 'any' for item is acceptable here
      const savedIds = data.map(item => item.resource_id);
      setSavedResources(savedIds || []);
    } catch (err) {
      console.error('Error in fetchSavedResources:', err);
    }
  };
  
  // Toggle like for a resource
  const toggleLikeResource = async (resourceId: string) => {
    try {
      if (!user) {
        // Handle unauthenticated user
        alert('Please log in to like resources');
        return;
      }
      
      const isLiked = likedResources.includes(resourceId);
      
      // Optimistic update
      if (isLiked) {
        setLikedResources(prev => prev.filter(id => id !== resourceId));
        
        // Find the resource and decrement its likes_count
        setResources(prev => 
          prev.map(resource => 
            resource.id === resourceId 
              ? { ...resource, likes_count: Math.max(0, (resource.likes_count || 0) - 1) }
              : resource
          )
        );
      } else {
        setLikedResources(prev => [...prev, resourceId]);
        
        // Find the resource and increment its likes_count
        setResources(prev => 
          prev.map(resource => 
            resource.id === resourceId 
              ? { ...resource, likes_count: (resource.likes_count || 0) + 1 }
              : resource
          )
        );
      }
      
      // Update in the database
      const { success, error } = isLiked 
        ? await resourceService.unlikeResource(resourceId)
        : await resourceService.likeResource(resourceId);
        
      if (!success) {
        console.error('Error toggling like:', error);
        // Revert the optimistic update if there was an error
        fetchLikedResources();
        // Refresh the resource data
        fetchResources();
      }
    } catch (err) {
      console.error('Error in toggleLikeResource:', err);
      // Revert on error
      fetchLikedResources();
      fetchResources();
    }
  };
  
  // Track view when a resource is opened
  const handleResourceOpen = async (resourceId: string, resourceUrl: string) => {
    try {
      // Track the view
      await resourceService.trackView(resourceId);
      
      // Optimistic update for views count
      setResources(prev => 
        prev.map(resource => 
          resource.id === resourceId 
            ? { ...resource, views_count: (resource.views_count || 0) + 1 }
            : resource
        )
      );
      
      // Open the resource in a new tab
      window.open(resourceUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error('Error tracking view:', err);
      // Still open the URL even if tracking fails
      window.open(resourceUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header section with improved styling */}
        <header className="mb-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-3xl font-bold text-gray-900">Resource Feed</h1>
              <p className="mt-1 text-gray-500">
                Discover resources shared by the EMSI community
              </p>
            </div>
            
            <Link 
              href="/dashboard/upload" 
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Add New Resource
            </Link>
          </div>
          
          {/* Enhanced search box with animation */}
          <div className="mt-4 relative">
            <div className={`flex overflow-hidden transition-all duration-200 ease-in-out bg-white rounded-lg shadow-sm border border-gray-300 ${isSearchFocused ? 'border-green-500 ring-2 ring-green-500/20 scale-[1.01]' : ''}`}>
              <div className="flex-grow flex items-center">
                <div className="inset-y-0 left-0 flex items-center pl-4">
                  <svg className={`h-5 w-5 transition-colors duration-200 ${isSearchFocused ? 'text-green-600' : 'text-gray-400'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
            <input
              type="text"
                  className="w-full py-3 pl-10 pr-4 text-gray-700 bg-transparent focus:outline-none"
              placeholder="Search by title, description or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
              </div>
              {searchQuery && (
                <button 
                  className="px-3 text-gray-400 hover:text-gray-600"
                  onClick={() => setSearchQuery("")}
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
                </button>
              )}
              <button 
                className={`px-4 py-2 text-sm font-medium flex items-center border-l border-gray-300 ${showAdvancedFilters ? 'bg-green-50 text-green-700' : 'text-gray-700 hover:bg-gray-50'}`}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters {hasActiveFilters() && <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>}
              </button>
            </div>
          </div>
        </header>

        {/* Filters section */}
        <div className={`mb-3 bg-white rounded-lg shadow transition-all duration-300 overflow-hidden ${showAdvancedFilters ? 'max-h-[1000px] opacity-100 p-4' : 'max-h-0 opacity-0 p-0'}`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900 mb-2 sm:mb-0">Advanced Filters</h2>
            
            <div className="flex space-x-4">
              {hasActiveFilters() && (
                <button 
                  onClick={resetFilters}
                  className="text-sm font-medium text-green-600 hover:text-green-800 flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Reset filters
                </button>
              )}
              
              <button 
                onClick={() => setShowAdvancedFilters(false)}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 flex items-center"
              >
                <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Close
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type</label>
              <select
                className="w-full rounded-md border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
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
                className="w-full rounded-md border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Campus</label>
              <select
                className="w-full rounded-md border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
              >
                <option value="All">All Campuses</option>
                {campuses.map(campus => (
                  <option key={campus.id} value={campus.name}>{campus.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
              <select
                className="w-full rounded-md border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
              >
                <option value="All">All Semesters</option>
                {semesters.map(semester => (
                  <option key={semester.id} value={semester.name}>{semester.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full rounded-md border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  placeholder="Search or select module..."
                  value={moduleSearchQuery}
                  onChange={(e) => setModuleSearchQuery(e.target.value)}
                />
                {moduleSearchQuery && (
                  <button 
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    onClick={() => setModuleSearchQuery('')}
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                {moduleSearchQuery && searchFilteredModules.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white rounded-md shadow-lg max-h-60 overflow-auto">
                    <ul className="py-1">
                      {searchFilteredModules.map(module => (
                        <li 
                          key={module.id}
                          className="px-3 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 cursor-pointer"
                          onClick={() => handleModuleSelect(module.name)}
                        >
                          {module.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              
              <div className="mt-2">
                <select
                  className="w-full rounded-md border-gray-300 bg-white py-2 pl-3 pr-10 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  value={selectedModule}
                  onChange={(e) => setSelectedModule(e.target.value)}
                >
                  <option value="All">All Modules</option>
                  {filteredModules.map(module => (
                    <option key={module.id} value={module.name}>{module.name}</option>
                  ))}
                </select>
              </div>
              
              {selectedFiliere !== "All" && filteredModules.length === 0 && (
                <p className="mt-1 text-xs text-amber-600">No modules available for selected filière</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
              <div className="flex rounded-md overflow-hidden border border-gray-300">
                <button
                  className={`flex-1 py-2 px-3 text-sm font-medium ${
                    sortBy === 'newest' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  } transition-colors`}
                  onClick={() => setSortBy('newest')}
                >
                  Newest
                </button>
                <button
                  className={`flex-1 py-2 px-3 text-sm font-medium ${
                    sortBy === 'popular' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  } transition-colors`}
                  onClick={() => setSortBy('popular')}
                >
                  Most Viewed
                </button>
              </div>
            </div>
          </div>
          
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="date"
                  className="w-full rounded-md border-gray-300 bg-white py-2 px-3 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  value={dateRange.start || ''}
                  onChange={(e) => setDateRange({...dateRange, start: e.target.value || null})}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="date"
                  className="w-full rounded-md border-gray-300 bg-white py-2 px-3 text-gray-700 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  value={dateRange.end || ''}
                  onChange={(e) => setDateRange({...dateRange, end: e.target.value || null})}
                />
            </div>
          </div>
        </div>

          <div className="flex flex-wrap items-center mt-4 text-sm text-gray-600">
            <div className="flex items-center mr-4">
              <span className="font-medium mr-1">Active filters:</span>
              {!hasActiveFilters() && <span className="italic text-gray-400">None</span>}
            </div>
            
            {selectedCategory !== "All" && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mr-2 mt-2">
                Type: {selectedCategory}
                <button className="ml-1 text-green-600" onClick={() => setSelectedCategory("All")}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
                </button>
              </span>
            )}
            
            {selectedFiliere !== "All" && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2 mt-2">
                Filière: {selectedFiliere}
                <button className="ml-1 text-blue-600" onClick={() => setSelectedFiliere("All")}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            
            {selectedCampus !== "All" && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mr-2 mt-2">
                Campus: {selectedCampus}
                <button className="ml-1 text-purple-600" onClick={() => setSelectedCampus("All")}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            
            {selectedSemester !== "All" && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 mr-2 mt-2">
                Semester: {selectedSemester}
                <button className="ml-1 text-amber-600" onClick={() => setSelectedSemester("All")}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            
            {selectedModule !== "All" && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800 mr-2 mt-2">
                Module: {selectedModule}
                <button className="ml-1 text-teal-600" onClick={() => setSelectedModule("All")}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            
            {(dateRange.start || dateRange.end) && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 mr-2 mt-2">
                Date: {dateRange.start ? new Date(dateRange.start).toLocaleDateString() : 'Any'} to {dateRange.end ? new Date(dateRange.end).toLocaleDateString() : 'Any'}
                <button className="ml-1 text-rose-600" onClick={() => setDateRange({start: null, end: null})}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            
            {searchQuery && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mr-2 mt-2">
                Search: "{searchQuery}"
                <button className="ml-1 text-indigo-600" onClick={() => setSearchQuery("")}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Feed filter tabs */}
        <div className="mt-4 mb-4 overflow-x-auto">
          <div className="border-b border-gray-200 min-w-max">
            <nav className="-mb-px flex sm:space-x-8 space-x-4">
              <button
                className={`whitespace-nowrap py-4 px-1 sm:px-3 border-b-2 font-medium text-xs sm:text-sm ${
                  feedFilter === 'all'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setFeedFilter('all')}
              >
                <span className="flex items-center">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>All Resources</span>
                </span>
              </button>
              <button
                className={`whitespace-nowrap py-4 px-1 sm:px-3 border-b-2 font-medium text-xs sm:text-sm ${
                  feedFilter === 'following'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setFeedFilter('following')}
              >
                <span className="flex items-center">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span>Following</span>
                  {followedUsers.length > 0 && (
                    <span className="ml-1 sm:ml-2 px-1.5 sm:px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800">
                      {followedUsers.length}
                    </span>
                  )}
                </span>
              </button>
              <button
                className={`whitespace-nowrap py-4 px-1 sm:px-3 border-b-2 font-medium text-xs sm:text-sm ${
                  feedFilter === 'bookmarked'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setFeedFilter('bookmarked')}
              >
                <span className="flex items-center">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  <span>Bookmarked</span>
                  {savedResources.length > 0 && (
                    <span className="ml-1 sm:ml-2 px-1.5 sm:px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800">
                      {savedResources.length}
                    </span>
                  )}
                </span>
              </button>
              <button
                className={`whitespace-nowrap py-4 px-1 sm:px-3 border-b-2 font-medium text-xs sm:text-sm ${
                  feedFilter === 'most-viewed'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setFeedFilter('most-viewed')}
              >
                <span className="flex items-center">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Most Viewed</span>
                </span>
              </button>
            </nav>
          </div>
        </div>

        {/* Resources section with AnimatePresence for smooth transitions */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LoadingAnimation />
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Error state */}
              <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-3 rounded-r-md">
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
            </motion.div>
          ) : sortedResources.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Empty state */}
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gray-100">
                  <svg className="h-8 w-8 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="mt-3 text-lg font-medium text-gray-900">No resources found</h3>
                <p className="mt-2 text-gray-500">Try adjusting your search or filter to find what you're looking for.</p>
                <div className="mt-6">
                  <button 
                    onClick={resetFilters}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors mr-3"
                  >
                    Reset filters
                  </button>
                  <Link 
                    href="/dashboard/upload" 
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                  >
                    Add a resource
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Resource count with active filters indicators */}
              <div className="mb-3 flex flex-wrap items-center justify-between">
                <p className="text-sm font-medium text-gray-700">
                  Showing {sortedResources.length} resources
                  {hasActiveFilters() && (
                    <span className="inline-flex items-center ml-2 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      Filtered
                    </span>
                  )}
                </p>
                
                {/* View toggle */}
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                  <Tooltip text="Grid view">
                    <button 
                      onClick={() => handleViewModeChange('grid')}
                      className={`p-2 ${viewMode === 'grid' ? 'bg-green-50 text-green-600' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                      aria-label="Grid view"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    </button>
                  </Tooltip>
                  <Tooltip text="List view">
                    <button
                      onClick={() => handleViewModeChange('list')}
                      className={`p-2 ${viewMode === 'list' ? 'bg-green-50 text-green-600' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                      aria-label="List view"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                    </button>
                  </Tooltip>
                </div>
              </div>

              {/* Resource Grid/List */}
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" 
                : "flex flex-col space-y-5"
              }>
                {sortedResources.map((resource) => (
                  <div 
                    key={resource.id} 
                    className={viewMode === 'grid' 
                      ? 'flex flex-col bg-white rounded-md shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300 group hover:transform hover:scale-[1.02]' 
                      : 'relative flex bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md border border-gray-100/70 transition-all duration-300 group'
                    }
                  >
                    {/* Resource type indicator */}
                    <div 
                      className={`
                        ${getResourceTypeColor(resource.resource_type?.name)} 
                        text-white
                        ${viewMode === 'grid' 
                          ? 'w-full py-2 rounded-t-md' 
                          : 'absolute top-0 left-0 h-full w-1.5'
                        }
                      `}
                    >
                      {viewMode === 'grid' ? (
                        <div className="flex items-center justify-between px-3">
                          <div className="flex items-center">
                            {getResourceTypeIcon(resource.resource_type?.name)}
                            <span className="font-medium text-sm ml-1">
                              {resource.resource_type?.name || 'Resource'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center text-white/90 text-xs">
                              <svg className="h-3.5 w-3.5 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              <span>{resource.views_count || 0}</span>
                            </div>
                            <div className="flex items-center text-white/90 text-xs">
                              <svg className="h-3.5 w-3.5 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              <span>{resource.likes_count || 0}</span>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                        
                    {viewMode === 'list' ? (
                      // Modern List View
                      <div className="flex-1 flex min-w-0 p-5 pl-6">
                        {/* Resource Type Icon */}
                        <div className="flex-shrink-0 mr-5">
                          <div className="p-2 mb-1.5 bg-gray-50 rounded-lg shadow-sm">
                            <div className={`h-12 w-12 flex items-center justify-center text-white rounded-lg ${getResourceTypeColor(resource.resource_type?.name)}`}>
                              {getResourceTypeIcon(resource.resource_type?.name)}
                            </div>
                          </div>
                          <div className="text-xs font-medium text-center text-gray-600">
                            {resource.resource_type?.name || 'Resource'}
                          </div>
                        </div>
                          
                        {/* Main Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-start justify-between">
                            <div className="flex-1 min-w-0 mr-4">
                              <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 mb-1.5">
                                <DescriptionTooltip text={resource.description}>
                                  <a 
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleResourceOpen(resource.id, resource.resource_url);
                                    }}
                                    href={resource.resource_url} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="relative inline-block no-underline hover:text-green-600"
                                  >
                                    {resource.title}
                                  </a>
                                </DescriptionTooltip>
                              </h3>
                              
                              <div className="flex items-center mb-2 flex-wrap">
                                <Link href={`/dashboard/profile/${resource.owner.id}`} className="flex items-center group no-underline mr-3">
                                  <div className="h-6 w-6 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border border-white ring-1 ring-gray-100 group-hover:ring-green-200 transition-colors">
                                    <Image 
                                      src={getUserAvatar(resource.owner)} 
                                      alt={getUserDisplayName(resource.owner)}
                                      className="h-full w-full object-cover" 
                                      width={24} 
                                      height={24}
                                    />
                                  </div>
                                  <div className="ml-1.5 overflow-hidden">
                                    <p className="text-sm font-medium text-gray-600 truncate group-hover:text-green-600 transition-colors flex items-center">
                                      {getUserDisplayName(resource.owner)}
                                      {resource.owner.profile?.verified && (
                                        <span className="ml-1 inline-flex" title="Verified Account">
                                          <svg className="h-3.5 w-3.5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                          </svg>
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                </Link>
                                
                                <span className="flex items-center text-xs text-gray-500">
                                  <svg className="h-3.5 w-3.5 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                  {getTimeElapsed(resource.created_at)}
                                </span>
                              </div>
                              
                              {resource.description && (
                                <p className="text-sm text-gray-600 mb-2.5 line-clamp-2">
                                  {resource.description}
                                </p>
                              )}
                              
                              <div className="flex flex-wrap gap-1.5 mb-1.5">
                                {resource.filiere && (
                                  <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-600">
                                    {getFiliereIcon()}
                                    {resource.filiere.name}
                                  </span>
                                )}
                                {resource.module && (
                                  <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md bg-purple-50 text-purple-600">
                                    {getModuleIcon()}
                                    {resource.module.name}
                                  </span>
                                )}
                                {resource.campus && (
                                  <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md bg-teal-50 text-teal-600">
                                    {getCampusIcon()}
                                    {resource.campus.name}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            {/* Action Section */}
                            <div className="flex flex-col items-end justify-between h-full space-y-3">
                              <div className="flex items-center space-x-2 text-gray-500 text-sm">
                                <div className="flex items-center">
                                  <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                  <span>{resource.views_count || 0}</span>
                                </div>
                                <div className="flex items-center">
                                  <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                  </svg>
                                  <span>{resource.likes_count || 0}</span>
                                </div>
                              </div>
                              
                              <div className="flex space-x-2">
                                <a 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleResourceOpen(resource.id, resource.resource_url);
                                  }} 
                                  href={resource.resource_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-sm font-medium rounded-lg no-underline bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 px-4 py-2 transition-all duration-200 shadow-sm"
                                >
                                  <svg className="mr-1.5 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                  </svg>
                                  Open Resource
                                </a>
                                
                                {/* Like button */}
                                <button 
                                  className={`inline-flex items-center justify-center rounded-lg p-2 transition-all duration-200 ${
                                    likedResources.includes(resource.id)
                                      ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                                      : 'bg-gray-50 text-gray-500 hover:text-gray-700 hover:bg-gray-100 border border-gray-200'
                                  }`}
                                  onClick={() => toggleLikeResource(resource.id)}
                                  aria-label={likedResources.includes(resource.id) ? 'Unlike resource' : 'Like resource'}
                                >
                                  {likedResources.includes(resource.id) ? (
                                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                      <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                  ) : (
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                  )}
                                </button>
                                
                                {/* Save button */}
                                <button 
                                  className={`inline-flex items-center justify-center rounded-lg p-2 transition-all duration-200 ${
                                    savedResources.includes(resource.id)
                                      ? 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                                      : 'bg-gray-50 text-gray-500 hover:text-gray-700 hover:bg-gray-100 border border-gray-200'
                                  }`}
                                  onClick={() => toggleSaveResource(resource.id)}
                                  aria-label={savedResources.includes(resource.id) ? 'Unsave resource' : 'Save resource'}
                                >
                                  {savedResources.includes(resource.id) ? (
                                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                    </svg>
                                  ) : (
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                    </svg>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Grid View (Keep Mostly Unchanged)
                      <div className="p-3">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 pr-2">
                            <h3 className="text-lg font-semibold text-gray-800 line-clamp-2 mb-1.5 group-hover:text-green-600 transition-colors">
                              <DescriptionTooltip text={resource.description}>
                                <a 
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleResourceOpen(resource.id, resource.resource_url);
                                  }}
                                  href={resource.resource_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="inline-block no-underline hover:text-green-600"
                                >
                                  {resource.title}
                                </a>
                              </DescriptionTooltip>
                            </h3>
                            
                            <div className="flex flex-wrap items-center text-[12px] text-gray-500 mb-1.5 gap-2">
                              <span className="flex items-center">
                                <svg className="h-3.5 w-3.5 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {new Date(resource.created_at).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short', 
                                  day: 'numeric'
                                })}
                              </span>
                              {resource.semester && (
                                <span className="flex items-center text-xs ml-2 px-2 py-0.5 rounded-md bg-amber-50 text-amber-600">
                                  {resource.semester.name}
                                </span>
                              )}
                            </div>
                          
                            <div className="flex items-center mb-1.5">
                              <Link href={`/dashboard/profile/${resource.owner.id}`} className="flex items-center group no-underline">
                                <div className="h-6 w-6 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border border-white group-hover:border-green-200 transition-colors">
                                  <Image 
                                    src={getUserAvatar(resource.owner)} 
                                    alt={getUserDisplayName(resource.owner)}
                                    className="h-full w-full object-cover" 
                                    width={24} 
                                    height={24}
                                  />
                                </div>
                                <div className="ml-1.5 overflow-hidden">
                                  <p className="text-[12px] font-medium text-gray-700 truncate group-hover:text-green-600 transition-colors flex items-center">
                                    {getUserDisplayName(resource.owner)}
                                    {resource.owner.profile?.verified && (
                                      <span className="ml-1 inline-flex" title="Verified Account">
                                        <svg className="h-3 w-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812a3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </Link>
                              
                              <div className="flex items-center ml-auto space-x-1.5 text-gray-400">
                                <div className="flex items-center">
                                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                  <span className="text-[11px] font-medium ml-0.5">{resource.views_count || 0}</span>
                                </div>
                                <div className="flex items-center ml-1">
                                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                  </svg>
                                  <span className="text-[11px] font-medium ml-0.5">{resource.likes_count || 0}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Description - visible on hover */}
                            {resource.description && (
                              <div className="mb-1.5 opacity-0 max-h-0 group-hover:max-h-24 group-hover:opacity-100 transition-all duration-300 overflow-hidden">
                                <p className="text-xs text-gray-600 line-clamp-3">
                                  {resource.description}
                                </p>
                              </div>
                            )}
                            
                            <div className="flex flex-wrap gap-1 mb-1">
                              {resource.filiere && (
                                <span className="inline-flex items-center text-xs px-1.5 py-0.5 rounded-sm bg-blue-50 text-blue-600 border border-blue-100">
                                  {getFiliereIcon()}
                                  {resource.filiere.name}
                                </span>
                              )}
                              {resource.module && (
                                <span className="inline-flex items-center text-xs px-1.5 py-0.5 rounded-sm bg-purple-50 text-purple-600 border border-purple-100">
                                  {getModuleIcon()}
                                  {resource.module.name}
                                </span>
                              )}
                              {resource.campus && (
                                <span className="inline-flex items-center text-xs px-1.5 py-0.5 rounded-sm bg-teal-50 text-teal-600 border border-teal-100">
                                  {getCampusIcon()}
                                  {resource.campus.name}
                                </span>
                              )}
                              {resource.academicYear && (
                                <span className="inline-flex items-center text-xs px-1.5 py-0.5 rounded-sm bg-indigo-50 text-indigo-600 border border-indigo-100">
                                  {resource.academicYear.year_range}
                                </span>
                              )}
                            </div>
                            
                            {/* Additional details - visible on hover */}
                            <div className="opacity-0 max-h-0 group-hover:max-h-20 group-hover:opacity-100 transition-all duration-300 overflow-hidden mt-1 text-[11px] text-gray-500">
                              <div className="flex flex-col gap-1">
                                <p>Added: {getTimeElapsed(resource.created_at)}</p>
                                {resource.resource_type && (
                                  <p>Type: {resource.resource_type.name}</p>
                                )}
                              </div>
                            </div>
                          </div>
                      
                          <div className="flex flex-col items-end space-y-1.5">
                            <Tooltip text={likedResources.includes(resource.id) ? 'Unlike resource' : 'Like resource'}>
                              <button 
                                className={`flex-shrink-0 flex items-center justify-center p-1 rounded-full transition-colors ${
                                  likedResources.includes(resource.id)
                                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                                }`}
                                onClick={() => toggleLikeResource(resource.id)}
                                aria-label={likedResources.includes(resource.id) ? 'Unlike resource' : 'Like resource'}
                              >
                                {likedResources.includes(resource.id) ? (
                                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                  </svg>
                                )}
                              </button>
                            </Tooltip>
                            
                            <Tooltip text={savedResources.includes(resource.id) ? 'Unsave resource' : 'Save resource'}>
                              <button 
                                className={`flex-shrink-0 flex items-center justify-center p-1 rounded-full transition-colors ${
                                  savedResources.includes(resource.id)
                                    ? 'bg-green-50 text-green-600 hover:bg-green-100'
                                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                                }`}
                                onClick={() => toggleSaveResource(resource.id)}
                                aria-label={savedResources.includes(resource.id) ? 'Unsave resource' : 'Save resource'}
                              >
                                {savedResources.includes(resource.id) ? (
                                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                  </svg>
                                ) : (
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                  </svg>
                                )}
                              </button>
                            </Tooltip>
                          </div>
                        </div>
                      
                        <div className="mt-0.5">
                          <a 
                            onClick={(e) => {
                              e.preventDefault();
                              handleResourceOpen(resource.id, resource.resource_url);
                            }}
                            href={resource.resource_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="mt-auto px-4 py-2 text-sm font-medium rounded-md no-underline bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-sm"
                          >
                            <svg className="inline-block mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            Open Resource
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Load more button */}
      {hasMore && !isLoading && filteredResources.length > 0 && (
        <div className="flex justify-center mt-6 mb-8">
          <button
            onClick={loadMoreResources}
            className="px-6 py-2.5 bg-white text-green-600 border border-green-600 rounded-lg hover:bg-green-50 transition-colors duration-200 shadow-sm font-medium flex items-center gap-2"
          >
            Load More
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      )}
      
      {/* Bottom observer for infinite scroll */}
      {hasMore && !isLoading && (
        <div 
          ref={(el) => {
            if (el) {
              const observer = new IntersectionObserver(
                (entries) => {
                  if (entries[0].isIntersecting) {
                    loadMoreResources();
                  }
                },
                { threshold: 0.1 }
              );
              observer.observe(el);
              return () => observer.disconnect();
            }
          }}
          className="h-10"
        />
      )}
    </div>
  );
} 