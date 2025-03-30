'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';

interface Module {
  id: string;
  name: string;
  description?: string | null;
  resource_count: number;
}

interface Semester {
  id: string;
  name: string;
  resource_count: number;
  module_count: number;
  modules: Module[];
}

interface Filiere {
  id: string;
  name: string;
  description?: string | null;
  resource_count: number;
  user_count: number;
  semester_count: number;
  relevance_to_campus?: boolean;
  semesters: Semester[];
}

interface Campus {
  id: string;
  name: string;
  description?: string | null;
  ville?: string | null;
  location?: string | null;
  resource_count: number;
  user_count: number;
  filieres: Filiere[];
}

interface TreeData {
  tree: Campus[];
  entities: {
    campuses: Campus[];
    filieres: Filiere[];
    semesters: Semester[];
    modules: Module[];
  };
}

export default function AcademicTreePage() {
  const [treeData, setTreeData] = useState<TreeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCampuses, setExpandedCampuses] = useState<string[]>([]);
  const [expandedFilieres, setExpandedFilieres] = useState<string[]>([]);
  const [expandedSemesters, setExpandedSemesters] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'resources' | 'users'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'tree' | 'grid'>('tree');

  // Add advanced search states
  const [searchOptions, setSearchOptions] = useState<{
    campuses: boolean;
    filieres: boolean;
    semesters: boolean;
    modules: boolean;
  }>({
    campuses: true,
    filieres: true,
    semesters: true,
    modules: true
  });

  // Fetch tree data
  useEffect(() => {
    const fetchTreeData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/admin/academic/tree');
        
        if (!response.ok) {
          throw new Error('Failed to fetch academic tree data');
        }
        
        const data = await response.json();
        setTreeData(data);
        
        // Auto-expand if there are only a few campuses
        if (data.tree && data.tree.length <= 3) {
          setExpandedCampuses(data.tree.map((campus: Campus) => campus.id));
        }
      } catch (error: any) {
        setError(error.message || 'An error occurred while fetching data');
        toast.error('Failed to load academic tree data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchTreeData();
  }, []);

  // Toggle expanded state for campuses
  const toggleCampus = (campusId: string) => {
    setExpandedCampuses(prev => 
      prev.includes(campusId)
        ? prev.filter(id => id !== campusId)
        : [...prev, campusId]
    );
  };

  // Toggle expanded state for filieres
  const toggleFiliere = (filiereId: string) => {
    setExpandedFilieres(prev => 
      prev.includes(filiereId)
        ? prev.filter(id => id !== filiereId)
        : [...prev, filiereId]
    );
  };

  // Toggle expanded state for semesters
  const toggleSemester = (semesterId: string) => {
    setExpandedSemesters(prev => 
      prev.includes(semesterId)
        ? prev.filter(id => id !== semesterId)
        : [...prev, semesterId]
    );
  };

  // Handle sort direction toggle
  const handleSort = (field: 'name' | 'resources' | 'users') => {
    if (sortBy === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  // Enhanced search function that respects search options
  const matchesSearch = useCallback((
    name: string, 
    description?: string | null, 
    entityType: 'campus' | 'filiere' | 'semester' | 'module' = 'campus'
  ) => {
    // If search term is empty, always match
    if (!searchTerm) return true;
    
    // If search is disabled for this entity type, don't match
    if (!searchOptions[`${entityType}s` as keyof typeof searchOptions]) return false;
    
    const search = searchTerm.toLowerCase().trim();
    
    // Split search into terms for advanced matching
    const searchTerms = search.split(/\s+/).filter(term => term.length > 0);
    
    if (searchTerms.length === 0) return true;
    
    // Allow searching with a prefix of the entity type (e.g., "c:" for campus)
    const entityPrefixSearch = searchTerms.find(term => {
      const prefixMatch = term.match(/^([cfms]):(.+)/i);
      if (!prefixMatch) return false;
      
      const [_, prefix, value] = prefixMatch;
      
      switch (prefix.toLowerCase()) {
        case 'c':
          return entityType === 'campus' && (
            name.toLowerCase().includes(value) || 
            (description && description.toLowerCase().includes(value))
          );
        case 'f':
          return entityType === 'filiere' && (
            name.toLowerCase().includes(value) || 
            (description && description.toLowerCase().includes(value))
          );
        case 's':
          return entityType === 'semester' && name.toLowerCase().includes(value);
        case 'm':
          return entityType === 'module' && (
            name.toLowerCase().includes(value) || 
            (description && description.toLowerCase().includes(value))
          );
        default:
          return false;
      }
    });
    
    if (entityPrefixSearch) return true;
    
    // Basic name/description matching for terms without specific prefix
    const termsWithoutPrefix = searchTerms.filter(term => !term.match(/^[cfms]:/i));
    
    if (termsWithoutPrefix.length === 0) return false;
    
    const nameMatches = termsWithoutPrefix.every(term => 
      name.toLowerCase().includes(term)
    );
    
    const descriptionMatches = description ? termsWithoutPrefix.every(term => 
      description.toLowerCase().includes(term)
    ) : false;
    
    return nameMatches || descriptionMatches;
  }, [searchTerm, searchOptions]);

  // Filter and sort the tree data based on search term and sort settings
  const filteredTree = useMemo(() => {
    if (!treeData?.tree) return [];
    
    // Filter and sort campuses
    return treeData.tree
      .filter(campus => {
        // If no search term, include all campuses
        if (!searchTerm) return true;
        
        // Check if campus matches search
        if (matchesSearch(campus.name, campus.description)) return true;
        
        // Check if any filiere in this campus matches search
        const hasMatchingFiliere = campus.filieres.some(filiere => 
          matchesSearch(filiere.name, filiere.description) ||
          // Check if any semester or module matches
          filiere.semesters.some(semester => 
            matchesSearch(semester.name) ||
            semester.modules.some(module => 
              matchesSearch(module.name, module.description)
            )
          )
        );
        
        return hasMatchingFiliere;
      })
      .sort((a, b) => {
        // Sort based on selected field
        if (sortBy === 'name') {
          return sortDirection === 'asc' 
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        } else if (sortBy === 'resources') {
          return sortDirection === 'asc'
            ? a.resource_count - b.resource_count
            : b.resource_count - a.resource_count;
        } else { // users
          return sortDirection === 'asc'
            ? a.user_count - b.user_count
            : b.user_count - a.user_count;
        }
      })
      .map(campus => ({
        ...campus,
        // Filter and sort filieres
        filieres: campus.filieres
          .filter(filiere => {
            // If no search term, include all filieres
            if (!searchTerm) return true;
            
            // Check if filiere matches search
            if (matchesSearch(filiere.name, filiere.description)) return true;
            
            // Check if any semester or module matches
            return filiere.semesters.some(semester => 
              matchesSearch(semester.name) ||
              semester.modules.some(module => 
                matchesSearch(module.name, module.description)
              )
            );
          })
          .sort((a, b) => {
            // Sort based on selected field
            if (sortBy === 'name') {
              return sortDirection === 'asc' 
                ? a.name.localeCompare(b.name)
                : b.name.localeCompare(a.name);
            } else if (sortBy === 'resources') {
              return sortDirection === 'asc'
                ? a.resource_count - b.resource_count
                : b.resource_count - a.resource_count;
            } else { // users
              return sortDirection === 'asc'
                ? a.user_count - b.user_count
                : b.user_count - a.user_count;
            }
          })
          .map(filiere => ({
            ...filiere,
            // Filter and sort semesters
            semesters: filiere.semesters
              .filter(semester => {
                // If no search term, include all semesters
                if (!searchTerm) return true;
                
                // Check if semester matches search
                if (matchesSearch(semester.name)) return true;
                
                // Check if any module matches
                return semester.modules.some(module => 
                  matchesSearch(module.name, module.description)
                );
              })
              .sort((a, b) => {
                // Sort based on selected field (only name and resources for semesters)
                if (sortBy === 'name') {
                  return sortDirection === 'asc' 
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name);
                } else { // resources
                  return sortDirection === 'asc'
                    ? a.resource_count - b.resource_count
                    : b.resource_count - a.resource_count;
                }
              })
              .map(semester => ({
                ...semester,
                // Filter and sort modules
                modules: semester.modules
                  .filter(module => {
                    // If no search term, include all modules
                    if (!searchTerm) return true;
                    
                    // Check if module matches search
                    return matchesSearch(module.name, module.description);
                  })
                  .sort((a, b) => {
                    // Sort based on selected field (only name and resources for modules)
                    if (sortBy === 'name') {
                      return sortDirection === 'asc' 
                        ? a.name.localeCompare(b.name)
                        : b.name.localeCompare(a.name);
                    } else { // resources
                      return sortDirection === 'asc'
                        ? a.resource_count - b.resource_count
                        : b.resource_count - a.resource_count;
                    }
                  })
              }))
          }))
      }));
  }, [treeData, searchTerm, sortBy, sortDirection, matchesSearch]);

  return (
    <AdminLayout>
      <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Academic Structure Tree</h1>
          <p className="mt-1 text-sm text-gray-400">
            Hierarchical view of Campus {'->'} Filière {'->'} Semester {'->'} Module relationships with statistics
          </p>
        </div>

        {/* Add some helpful instructions for the search feature */}
        <p className="text-xs text-gray-500 mt-1 ml-2">
          <span className="text-gray-400">Pro tip:</span> Use prefixes like <span className="text-blue-400">c:</span> for campuses, <span className="text-green-400">f:</span> for filières, <span className="text-orange-400">s:</span> for semesters, <span className="text-purple-400">m:</span> for modules to search specific entity types
        </p>

        {/* Control panel */}
        <div className="mb-6 bg-gray-800 rounded-lg shadow-lg p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search across entities... (c:, f:, s:, m: for specific entity types)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pl-10"
                />
                <div className="absolute left-3 top-2.5 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                
                {/* Advanced search options */}
                <div className="flex mt-2 space-x-3 text-xs">
                  <label className="flex items-center text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={searchOptions.campuses}
                      onChange={() => setSearchOptions(prev => ({ ...prev, campuses: !prev.campuses }))}
                      className="form-checkbox h-3 w-3 text-blue-500 rounded mr-1"
                    />
                    Campuses
                  </label>
                  <label className="flex items-center text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={searchOptions.filieres}
                      onChange={() => setSearchOptions(prev => ({ ...prev, filieres: !prev.filieres }))}
                      className="form-checkbox h-3 w-3 text-green-500 rounded mr-1"
                    />
                    Filières
                  </label>
                  <label className="flex items-center text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={searchOptions.semesters}
                      onChange={() => setSearchOptions(prev => ({ ...prev, semesters: !prev.semesters }))}
                      className="form-checkbox h-3 w-3 text-orange-500 rounded mr-1"
                    />
                    Semesters
                  </label>
                  <label className="flex items-center text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={searchOptions.modules}
                      onChange={() => setSearchOptions(prev => ({ ...prev, modules: !prev.modules }))}
                      className="form-checkbox h-3 w-3 text-purple-500 rounded mr-1"
                    />
                    Modules
                  </label>
                  
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="text-gray-400 hover:text-white ml-auto"
                      title="Clear search"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('tree')}
                  className={`p-2 rounded-lg ${viewMode === 'tree' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                  title="Tree View"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                  title="Grid View"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
              </div>
              
              <div className="relative">
                <select
                  value={`${sortBy}-${sortDirection}`}
                  onChange={(e) => {
                    const [field, direction] = e.target.value.split('-');
                    setSortBy(field as 'name' | 'resources' | 'users');
                    setSortDirection(direction as 'asc' | 'desc');
                  }}
                  className="bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none pr-10"
                >
                  <option value="name-asc">Name (A-Z)</option>
                  <option value="name-desc">Name (Z-A)</option>
                  <option value="resources-desc">Most Resources</option>
                  <option value="resources-asc">Least Resources</option>
                  <option value="users-desc">Most Users</option>
                  <option value="users-asc">Least Users</option>
                </select>
                <div className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                  </svg>
                </div>
              </div>
              
              <button
                onClick={() => {
                  if (treeData?.tree) {
                    const allCampusIds = treeData.tree.map(campus => campus.id);
                    setExpandedCampuses(
                      expandedCampuses.length === allCampusIds.length ? [] : allCampusIds
                    );
                  }
                }}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                {expandedCampuses.length > 0 && treeData?.tree && expandedCampuses.length === treeData.tree.length
                  ? 'Collapse All'
                  : 'Expand All'}
              </button>
            </div>
          </div>
        </div>

        {/* Before the tree view, after the controls */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-500 bg-opacity-20 text-red-300 p-4 rounded-lg border border-red-500 mb-4">
            <p className="font-medium">{error}</p>
            <p className="text-sm mt-1">Try refreshing the page or contact support if the problem persists.</p>
          </div>
        ) : treeData && (
          <>
            {/* Summary Statistics Panel */}
            <div className="mb-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-xl border border-gray-700/50 overflow-hidden">
              <div className="border-b border-gray-700/50 bg-gradient-to-r from-blue-900/20 to-purple-900/20 p-4">
                <h2 className="text-lg font-semibold text-white flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Academic Structure Overview
                </h2>
              </div>
              
              <div className="p-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  <div className="bg-gradient-to-br from-blue-900/20 to-gray-800/80 rounded-xl p-4 border border-blue-800/30">
                    <div className="flex items-center mb-2">
                      <div className="p-2 bg-blue-500/20 rounded-lg mr-3 text-blue-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-gray-300">Campuses</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{treeData.entities.campuses.length}</div>
                    <div className="mt-2 text-xs text-gray-400">
                      {treeData.entities.campuses.filter(c => c.resource_count > 0).length} campuses with resources
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-900/20 to-gray-800/80 rounded-xl p-4 border border-green-800/30">
                    <div className="flex items-center mb-2">
                      <div className="p-2 bg-green-500/20 rounded-lg mr-3 text-green-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-gray-300">Filières</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{treeData.entities.filieres.length}</div>
                    <div className="mt-2 text-xs text-gray-400">
                      {treeData.entities.filieres.filter(f => f.semester_count > 0).length} filières with semesters
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-orange-900/20 to-gray-800/80 rounded-xl p-4 border border-orange-800/30">
                    <div className="flex items-center mb-2">
                      <div className="p-2 bg-orange-500/20 rounded-lg mr-3 text-orange-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-gray-300">Semesters</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{treeData.entities.semesters.length}</div>
                    <div className="mt-2 text-xs text-gray-400">
                      {treeData.entities.semesters.filter(s => s.module_count > 0).length} semesters with modules
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-900/20 to-gray-800/80 rounded-xl p-4 border border-purple-800/30">
                    <div className="flex items-center mb-2">
                      <div className="p-2 bg-purple-500/20 rounded-lg mr-3 text-purple-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-gray-300">Modules</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{treeData.entities.modules.length}</div>
                    <div className="mt-2 text-xs text-gray-400">
                      {treeData.entities.modules.filter(m => m.resource_count > 0).length} modules with resources
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-gray-800/60 to-gray-900/80 rounded-xl p-4 border border-gray-700/50">
                    <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Top Modules by Resources
                    </h3>
                    
                    <div className="space-y-2">
                      {treeData.entities.modules
                        .sort((a, b) => b.resource_count - a.resource_count)
                        .slice(0, 5)
                        .map((module, idx) => (
                          <div key={module.id} className="flex items-center justify-between p-2 bg-gray-800/40 rounded-lg">
                            <div className="flex items-center">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600/60 to-purple-800/80 flex items-center justify-center text-xs font-medium text-white mr-3">
                                {idx + 1}
                              </div>
                              <span className="text-sm text-white truncate max-w-[180px]" title={module.name}>
                                {module.name}
                              </span>
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center text-xs bg-blue-500/10 rounded px-2 py-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span className="text-blue-300">{module.resource_count}</span>
                              </div>
                              <a 
                                href={`/admin/resources/manage?module=${module.id}`} 
                                className="p-1 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                                title="View resources"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </a>
                            </div>
                          </div>
                        ))}
                        
                      {!treeData.entities.modules.some(m => m.resource_count > 0) && (
                        <div className="text-center py-3 text-sm text-gray-500">
                          No modules have resources yet
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 rounded-xl p-4 border border-gray-700/50">
                    <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Top Filières by Users
                    </h3>
                    
                    <div className="space-y-2">
                      {treeData.entities.filieres
                        .sort((a, b) => b.user_count - a.user_count)
                        .slice(0, 5)
                        .map((filiere, idx) => (
                          <div key={filiere.id} className="flex items-center justify-between p-2 bg-gray-800/40 rounded-lg">
                            <div className="flex items-center">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-600/60 to-green-800/80 flex items-center justify-center text-xs font-medium text-white mr-3">
                                {idx + 1}
                              </div>
                              <span className="text-sm text-white truncate max-w-[180px]" title={filiere.name}>
                                {filiere.name}
                              </span>
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center text-xs bg-purple-500/10 rounded px-2 py-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span className="text-purple-300">{filiere.user_count}</span>
                              </div>
                              <a 
                                href={`/admin/academic/filieres?id=${filiere.id}`} 
                                className="p-1 text-gray-400 hover:text-green-400 hover:bg-green-500/10 rounded transition-colors"
                                title="View filière details"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </a>
                            </div>
                          </div>
                        ))}
                        
                      {!treeData.entities.filieres.some(f => f.user_count > 0) && (
                        <div className="text-center py-3 text-sm text-gray-500">
                          No filières have users yet
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {viewMode === 'tree' ? (
              <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                <div className="p-4 sm:p-6">
                  {filteredTree.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <h3 className="font-medium text-lg text-gray-300">No results found</h3>
                      <p className="text-gray-500 mt-2 text-center max-w-md">
                        {searchTerm 
                          ? (
                            <>
                              No academic entities matching "<span className="text-blue-400">{searchTerm}</span>" were found.
                              <br />
                              Try another search term or adjust the search options.
                            </>
                          ) 
                          : 'No academic entities available. Try adding campuses, filieres, and modules.'}
                      </p>
                      {searchTerm && (
                        <button
                          onClick={() => setSearchTerm('')}
                          className="mt-4 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredTree.map(campus => (
                        <div key={campus.id} className="border border-gray-700 rounded-lg overflow-hidden bg-gradient-to-b from-gray-800/70 to-gray-900/90 hover:from-gray-800 hover:to-gray-900 transition-all shadow-lg">
                          {/* Campus Header */}
                          <div 
                            className="flex items-center justify-between bg-gradient-to-r from-blue-900/40 to-gray-800/80 p-4 cursor-pointer border-b border-gray-700/50"
                            onClick={() => toggleCampus(campus.id)}
                          >
                            <div className="flex items-center">
                              <div className="p-2.5 bg-blue-500/20 rounded-lg mr-3 text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                              </div>
                              <div>
                                <h3 className="font-medium text-white text-lg flex items-center flex-wrap">
                                  {campus.name}
                                  {campus.ville && (
                                    <span className="ml-2 text-sm bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                                      {campus.ville}
                                    </span>
                                  )}
                                </h3>
                                {campus.description && (
                                  <p className="text-gray-400 text-sm mt-0.5">{campus.description}</p>
                                )}
                                {campus.location && (
                                  <p className="text-gray-500 text-xs mt-1">
                                    <span className="inline-flex items-center">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                      </svg>
                                      {campus.location}
                                    </span>
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center">
                              <div className="hidden sm:flex items-center space-x-6 mr-6">
                                <div className="flex items-center text-sm">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                  <span className="text-blue-300">{campus.resource_count} Resources</span>
                                </div>
                                <div className="flex items-center text-sm">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  <span className="text-purple-300">{campus.user_count} Users</span>
                                </div>
                              </div>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-5 w-5 text-blue-400 transform transition-transform ${
                                  expandedCampuses.includes(campus.id) ? 'rotate-180' : ''
                                }`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>
                          
                          {/* Statistical overview for this campus - shown when expanded */}
                          {expandedCampuses.includes(campus.id) && (
                            <div className="px-4 py-3 border-b border-gray-700/50 bg-blue-900/10">
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 rounded-lg p-3 border border-gray-700/50">
                                  <div className="text-xs text-gray-400 mb-1">Filières</div>
                                  <div className="text-lg font-semibold text-white">{campus.filieres?.length || 0}</div>
                                </div>
                                <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 rounded-lg p-3 border border-gray-700/50">
                                  <div className="text-xs text-gray-400 mb-1">Resources</div>
                                  <div className="text-lg font-semibold text-blue-300">{campus.resource_count}</div>
                                </div>
                                <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 rounded-lg p-3 border border-gray-700/50">
                                  <div className="text-xs text-gray-400 mb-1">Users</div>
                                  <div className="text-lg font-semibold text-purple-300">{campus.user_count}</div>
                                </div>
                                <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 rounded-lg p-3 border border-gray-700/50">
                                  <div className="text-xs text-gray-400 mb-1">Resources/User</div>
                                  <div className="text-lg font-semibold text-green-300">
                                    {campus.user_count > 0 
                                      ? (campus.resource_count / campus.user_count).toFixed(1) 
                                      : '0'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Filières for this campus */}
                          {expandedCampuses.includes(campus.id) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="pl-6 pr-4 py-3"
                            >
                              {campus.filieres && campus.filieres.length > 0 ? (
                                <div className="space-y-3">
                                  {campus.filieres.map(filiere => (
                                    <div 
                                      key={filiere.id} 
                                      className={`border ${filiere.relevance_to_campus ? 'border-green-700/50' : 'border-gray-700/50'} rounded-lg overflow-hidden bg-gradient-to-b from-gray-800/60 to-gray-900/80 hover:from-gray-800/80 hover:to-gray-900 transition-all`}
                                    >
                                      {/* Filière Header */}
                                      <div
                                        className={`flex items-center justify-between p-3 cursor-pointer ${filiere.relevance_to_campus ? 'bg-gradient-to-r from-green-900/30 to-gray-800/80' : 'bg-gradient-to-r from-gray-700/60 to-gray-800/80'}`}
                                        onClick={() => toggleFiliere(filiere.id)}
                                      >
                                        <div className="flex items-center">
                                          <div className="p-2 bg-green-500/20 rounded-lg mr-3 text-green-400">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                            </svg>
                                          </div>
                                          <div>
                                            <h4 className="font-medium text-white flex items-center">
                                              {filiere.name}
                                              {filiere.relevance_to_campus && (
                                                <span className="ml-2 text-xs bg-green-900/60 text-green-300 px-1.5 py-0.5 rounded-full">
                                                  Campus Related
                                                </span>
                                              )}
                                            </h4>
                                            {filiere.description && (
                                              <p className="text-gray-400 text-xs mt-0.5">{filiere.description}</p>
                                            )}
                                          </div>
                                        </div>
                                        <div className="flex items-center">
                                          <div className="hidden sm:flex items-center space-x-4 mr-4">
                                            <div className="flex items-center text-xs">
                                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                              </svg>
                                              <span className="text-blue-300">{filiere.resource_count}</span>
                                            </div>
                                            <div className="flex items-center text-xs">
                                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                              </svg>
                                              <span className="text-purple-300">{filiere.user_count}</span>
                                            </div>
                                          </div>
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className={`h-4 w-4 text-green-400 transform transition-transform ${
                                              expandedFilieres.includes(filiere.id) ? 'rotate-180' : ''
                                            }`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                          >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                          </svg>
                                        </div>
                                      </div>
                                      
                                      {/* Semester counter pill - shown when collapsed */}
                                      {!expandedFilieres.includes(filiere.id) && filiere.semesters && filiere.semesters.length > 0 && (
                                        <div className="px-4 py-2 border-t border-gray-700/50 text-xs text-gray-400">
                                          {filiere.semesters.length} {filiere.semesters.length === 1 ? 'semester' : 'semesters'} with {
                                            filiere.semesters.reduce((total, semester) => total + (semester.modules?.length || 0), 0)
                                          } modules
                                        </div>
                                      )}
                                      
                                      {/* Semesters for this filière */}
                                      {expandedFilieres.includes(filiere.id) && (
                                        <motion.div
                                          initial={{ opacity: 0, height: 0 }}
                                          animate={{ opacity: 1, height: 'auto' }}
                                          exit={{ opacity: 0, height: 0 }}
                                          transition={{ duration: 0.2 }}
                                          className="pl-6 pr-4 py-3 border-t border-gray-700/50"
                                        >
                                          {filiere.semesters && filiere.semesters.length > 0 ? (
                                            <div className="space-y-2">
                                              {filiere.semesters.map(semester => (
                                                <div key={semester.id} className="border border-gray-700/50 rounded-lg overflow-hidden bg-gradient-to-b from-gray-800/40 to-gray-900/60">
                                                  {/* Semester Header */}
                                                  <div
                                                    className="flex items-center justify-between bg-gradient-to-r from-orange-900/20 to-gray-800/60 p-2.5 cursor-pointer"
                                                    onClick={() => toggleSemester(semester.id)}
                                                  >
                                                    <div className="flex items-center">
                                                      <div className="p-1.5 bg-orange-500/20 rounded-lg mr-3 text-orange-400">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                      </div>
                                                      <div>
                                                        <h5 className="font-medium text-white text-sm">
                                                          {semester.name}
                                                        </h5>
                                                      </div>
                                                    </div>
                                                    <div className="flex items-center">
                                                      <div className="flex items-center text-xs mr-3">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        <span className="text-blue-300">{semester.resource_count}</span>
                                                      </div>
                                                      <div className="flex items-center text-xs mr-3">
                                                        <span className="text-sm text-orange-300">
                                                          {semester.modules.length} modules
                                                        </span>
                                                      </div>
                                                      <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className={`h-4 w-4 text-orange-400 transform transition-transform ${
                                                          expandedSemesters.includes(semester.id) ? 'rotate-180' : ''
                                                        }`}
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                      >
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                      </svg>
                                                    </div>
                                                  </div>

                                                  {/* Modules for this semester */}
                                                  {expandedSemesters.includes(semester.id) && (
                                                    <motion.div
                                                      initial={{ opacity: 0, height: 0 }}
                                                      animate={{ opacity: 1, height: 'auto' }}
                                                      exit={{ opacity: 0, height: 0 }}
                                                      transition={{ duration: 0.2 }}
                                                      className="pl-6 pr-4 py-2 border-t border-gray-700/50 bg-gray-900/30"
                                                    >
                                                      {semester.modules && semester.modules.length > 0 ? (
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 custom-scrollbar max-h-96 overflow-y-auto pr-1">
                                                          {semester.modules
                                                            .sort((a, b) => b.resource_count - a.resource_count)
                                                            .map(module => (
                                                            <div 
                                                              key={module.id} 
                                                              className={`flex items-center p-2 border border-gray-700/50 rounded-lg ${
                                                                module.resource_count > 0 
                                                                  ? 'bg-gradient-to-r from-purple-900/20 to-gray-800/50' 
                                                                  : 'bg-gray-800/30'
                                                              } hover:bg-gray-800/80 transition-all`}
                                                            >
                                                              <div className={`p-1.5 ${
                                                                module.resource_count > 0 
                                                                  ? 'bg-purple-500/30 text-purple-300' 
                                                                  : 'bg-gray-500/20 text-gray-400'
                                                              } rounded-lg mr-3`}>
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                                </svg>
                                                              </div>
                                                              <div className="flex-1 min-w-0">
                                                                <h6 className="font-medium text-white text-sm truncate" title={module.name}>
                                                                  {module.name}
                                                                </h6>
                                                                {module.description && (
                                                                  <p className="text-gray-400 text-xs truncate" title={module.description}>
                                                                    {module.description}
                                                                  </p>
                                                                )}
                                                              </div>
                                                              <div className="flex items-center ml-3">
                                                                {module.resource_count > 0 && (
                                                                  <div className="flex items-center text-xs bg-blue-500/10 rounded px-1.5 py-0.5 mr-2">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                                    </svg>
                                                                    <span className="text-blue-300">{module.resource_count}</span>
                                                                  </div>
                                                                )}
                                                                <a 
                                                                  href={`/admin/resources/manage?module=${module.id}`} 
                                                                  className="p-1 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                                                                  title="View resources"
                                                                >
                                                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                  </svg>
                                                                </a>
                                                              </div>
                                                            </div>
                                                          ))}
                                                        </div>
                                                      ) : (
                                                        <div className="text-center py-2 text-sm text-gray-500">
                                                          No modules in this semester
                                                        </div>
                                                      )}
                                                    </motion.div>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                          ) : (
                                            <div className="text-center py-3 text-sm text-gray-500 bg-gray-800/30 rounded-lg">
                                              No semesters for this filière
                                            </div>
                                          )}
                                        </motion.div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center py-4 text-sm text-gray-500 bg-gray-800/30 rounded-lg">
                                  No filières for this campus
                                </div>
                              )}
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTree.length === 0 ? (
                  <div className="col-span-full flex flex-col items-center justify-center py-12 bg-gray-800 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="font-medium text-lg text-gray-300">No results found</h3>
                    <p className="text-gray-500 mt-2 text-center max-w-md">
                      {searchTerm 
                        ? `No academic entities matching "${searchTerm}" were found. Try another search term.` 
                        : 'No academic entities available. Try adding campuses, filieres, and modules.'}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Campus cards */}
                    {filteredTree.map(campus => (
                      <motion.div
                        key={campus.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-2xl shadow-xl border border-gray-700/50 hover:border-blue-500/30 transition-all overflow-hidden"
                      >
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center">
                              <div className="p-3 bg-blue-500/20 rounded-xl mr-4 text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                              </div>
                              <div>
                                <h3 className="text-xl font-bold text-white flex items-center flex-wrap">
                                  {campus.name}
                                  {campus.ville && (
                                    <span className="ml-2 text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                                      {campus.ville}
                                    </span>
                                  )}
                                </h3>
                                {campus.description && (
                                  <p className="text-gray-400 text-sm mt-1 line-clamp-1">{campus.description}</p>
                                )}
                              </div>
                            </div>
                            <a 
                              href={`/admin/campus/list`}
                              className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                              title="Manage campuses"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                            </a>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                              <div className="flex items-center mb-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span className="text-xs text-gray-400">Resources</span>
                              </div>
                              <div className="text-2xl font-bold text-white">{campus.resource_count}</div>
                            </div>
                            <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                              <div className="flex items-center mb-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span className="text-xs text-gray-400">Users</span>
                              </div>
                              <div className="text-2xl font-bold text-white">{campus.user_count}</div>
                            </div>
                          </div>
                          
                          <div className="mt-4 space-y-3">
                            <h4 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
                              Filières ({campus.filieres.length})
                            </h4>
                            
                            {campus.filieres.length > 0 ? (
                              <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                {campus.filieres.map(filiere => (
                                  <div 
                                    key={filiere.id}
                                    className={`flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50 hover:border-green-500/30 hover:bg-gray-700/30 transition-all`}
                                  >
                                    <div className="flex items-center min-w-0">
                                      <div className="p-1.5 bg-green-500/20 rounded-lg mr-3 text-green-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                      </div>
                                      <div className="truncate">
                                        <h5 className="font-medium text-white flex items-center">
                                          {filiere.name}
                                        </h5>
                                      </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                      <div className="flex items-center text-xs px-1.5 py-0.5 bg-blue-500/10 rounded">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span className="text-blue-300">{filiere.resource_count}</span>
                                      </div>
                                      <div className="flex items-center text-xs px-1.5 py-0.5 bg-purple-500/10 rounded">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        <span className="text-purple-300">{filiere.user_count}</span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-3 text-sm text-gray-500 bg-gray-800/30 rounded-lg">
                                No filières available
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    
                    {/* Summary cards */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }}
                      className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-2xl shadow-xl border border-gray-700/50 hover:border-purple-500/30 transition-all overflow-hidden col-span-full md:col-span-2 lg:col-span-3"
                    >
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          Academic Structure Summary
                        </h3>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Campus stats */}
                          <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                            <div className="flex items-center mb-2">
                              <div className="p-2 bg-blue-500/20 rounded-lg mr-3 text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                              </div>
                              <span className="text-sm font-medium text-gray-300">Campuses</span>
                            </div>
                            <div className="text-2xl font-bold text-white">{treeData?.entities.campuses.length || 0}</div>
                          </div>
                          
                          {/* Filiere stats */}
                          <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                            <div className="flex items-center mb-2">
                              <div className="p-2 bg-green-500/20 rounded-lg mr-3 text-green-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                              </div>
                              <span className="text-sm font-medium text-gray-300">Filières</span>
                            </div>
                            <div className="text-2xl font-bold text-white">{treeData?.entities.filieres.length || 0}</div>
                          </div>
                          
                          {/* Semester stats */}
                          <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                            <div className="flex items-center mb-2">
                              <div className="p-2 bg-orange-500/20 rounded-lg mr-3 text-orange-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                              <span className="text-sm font-medium text-gray-300">Semesters</span>
                            </div>
                            <div className="text-2xl font-bold text-white">{treeData?.entities.semesters.length || 0}</div>
                          </div>
                          
                          {/* Module stats */}
                          <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                            <div className="flex items-center mb-2">
                              <div className="p-2 bg-purple-500/20 rounded-lg mr-3 text-purple-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                              </div>
                              <span className="text-sm font-medium text-gray-300">Modules</span>
                            </div>
                            <div className="text-2xl font-bold text-white">{treeData?.entities.modules.length || 0}</div>
                          </div>
                        </div>
                        
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Resources by Module (Top 5) */}
                          <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-xl p-4 border border-gray-700/30">
                            <h4 className="text-sm font-medium text-gray-300 mb-3">Most Resources by Module</h4>
                            {treeData?.entities.modules
                              .sort((a, b) => b.resource_count - a.resource_count)
                              .slice(0, 5)
                              .map(module => (
                                <div key={module.id} className="flex items-center justify-between mb-2">
                                  <div className="flex items-center">
                                    <span className="text-sm text-white truncate max-w-[200px]" title={module.name}>
                                      {module.name}
                                    </span>
                                  </div>
                                  <div className="flex items-center text-xs px-2 py-0.5 bg-blue-500/10 rounded">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-blue-300">{module.resource_count}</span>
                                  </div>
                                </div>
                              ))
                            }
                            {(!treeData?.entities.modules || treeData.entities.modules.length === 0) && (
                              <div className="text-center py-3 text-sm text-gray-500">
                                No modules available
                              </div>
                            )}
                          </div>
                          
                          {/* Users by Filière (Top 5) */}
                          <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-xl p-4 border border-gray-700/30">
                            <h4 className="text-sm font-medium text-gray-300 mb-3">Most Users by Filière</h4>
                            {treeData?.entities.filieres
                              .sort((a, b) => b.user_count - a.user_count)
                              .slice(0, 5)
                              .map(filiere => (
                                <div key={filiere.id} className="flex items-center justify-between mb-2">
                                  <div className="flex items-center">
                                    <span className="text-sm text-white truncate max-w-[200px]" title={filiere.name}>
                                      {filiere.name}
                                    </span>
                                  </div>
                                  <div className="flex items-center text-xs px-2 py-0.5 bg-purple-500/10 rounded">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span className="text-purple-300">{filiere.user_count}</span>
                                  </div>
                                </div>
                              ))
                            }
                            {(!treeData?.entities.filieres || treeData.entities.filieres.length === 0) && (
                              <div className="text-center py-3 text-sm text-gray-500">
                                No filières available
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
} 