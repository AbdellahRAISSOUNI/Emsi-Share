'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { motion } from 'framer-motion';
import ModuleForm from './ModuleForm';
import ModuleDetails from './ModuleDetails';

interface Filiere {
  id: string;
  name: string;
}

interface Semester {
  id: string;
  name: string;
}

interface Relationship {
  id: string;
  filiere_id: string;
  semester_id: string | null;
  filieres?: Filiere;
  semesters?: Semester | null;
}

interface Module {
  id: string;
  name: string;
  description: string;
  created_at: string;
  relationships?: Relationship[];
  filieres?: Filiere[];
  resourceCount?: number;
}

export default function ModuleManagement() {
  const [modules, setModules] = useState<Module[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentModule, setCurrentModule] = useState<Module | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isAdvancedSearchOpen, setIsAdvancedSearchOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  const [filters, setFilters] = useState({
    filiere: '',
    semester: '',
    hasResources: 'any',
    sortBy: 'name',
    sortOrder: 'asc'
  });

  // Fetch all required data when component mounts
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch modules, filieres, and semesters in parallel
      const [modulesRes, filieresRes, semestersRes] = await Promise.all([
        fetch('/api/admin/modules'),
        fetch('/api/admin/filieres'),
        fetch('/api/admin/semesters')
      ]);
      
      if (!modulesRes.ok || !filieresRes.ok || !semestersRes.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const [modulesData, filieresData, semestersData] = await Promise.all([
        modulesRes.json(),
        filieresRes.json(),
        semestersRes.json()
      ]);
      
      setModules(modulesData);
      setFilieres(filieresData);
      setSemesters(semestersData);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/modules/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete module');
      }
      
      toast.success('Module deleted successfully');
      setModules(modules.filter(module => module.id !== id));
      
      // If the deleted module was being viewed in details, close it
      if (selectedModuleId === id) {
        setSelectedModuleId(null);
      }
      
      setConfirmDelete(null);
    } catch (err: any) {
      toast.error(err.message || 'Error deleting module');
    }
  };

  const handleEdit = (module: Module) => {
    setCurrentModule(module);
    setIsEditing(true);
    setIsFormOpen(true);
  };

  const handleSubmit = async (moduleData: any) => {
    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `/api/admin/modules/${moduleData.id}` : '/api/admin/modules';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(moduleData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || 'Failed to save module');
      }
      
      const savedModule = await response.json();
      
      if (isEditing) {
        setModules(modules.map(m => m.id === savedModule.id ? savedModule : m));
        toast.success('Module updated successfully');
      } else {
        setModules([...modules, savedModule]);
        toast.success('Module created successfully');
      }
      
      // If the edited module was being viewed, update the view
      if (selectedModuleId === savedModule.id) {
        setSelectedModuleId(null); // Close and reopen to refresh
        setTimeout(() => setSelectedModuleId(savedModule.id), 10);
      }
      
      setIsFormOpen(false);
      return Promise.resolve();
    } catch (err: any) {
      toast.error(err.message || 'Error saving module');
      return Promise.reject(err);
    }
  };

  const filteredModules = useMemo(() => {
    return modules
      .filter(module => {
        // Text search filter
        const textMatch = searchTerm === '' || 
          module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (module.description && module.description.toLowerCase().includes(searchTerm.toLowerCase()));
        
        // Filière filter
        const filiereMatch = filters.filiere === '' || 
          (module.relationships && module.relationships.some(rel => rel.filiere_id === filters.filiere));
        
        // Semester filter
        const semesterMatch = filters.semester === '' || 
          (module.relationships && module.relationships.some(rel => rel.semester_id === filters.semester));
        
        // Resources filter
        const resourcesMatch = filters.hasResources === 'any' || 
          (filters.hasResources === 'yes' && (module.resourceCount && module.resourceCount > 0)) ||
          (filters.hasResources === 'no' && (!module.resourceCount || module.resourceCount === 0));
        
        return textMatch && filiereMatch && semesterMatch && resourcesMatch;
      })
      .sort((a, b) => {
        // Sorting
        if (filters.sortBy === 'name') {
          return filters.sortOrder === 'asc' 
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        }
        if (filters.sortBy === 'resources') {
          const countA = a.resourceCount || 0;
          const countB = b.resourceCount || 0;
          return filters.sortOrder === 'asc' 
            ? countA - countB
            : countB - countA;
        }
        if (filters.sortBy === 'filieres') {
          const countA = a.relationships?.length || 0;
          const countB = b.relationships?.length || 0;
          return filters.sortOrder === 'asc' 
            ? countA - countB
            : countB - countA;
        }
        if (filters.sortBy === 'date') {
          return filters.sortOrder === 'asc'
            ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return 0;
      });
  }, [modules, searchTerm, filters]);

  // Calculate pagination values
  const totalPages = Math.ceil(filteredModules.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentModules = filteredModules.slice(indexOfFirstItem, indexOfLastItem);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters]);

  // Helper function for page navigation
  const paginate = (pageNumber: number) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const resetFilters = () => {
    setFilters({
      filiere: '',
      semester: '',
      hasResources: 'any',
      sortBy: 'name',
      sortOrder: 'asc'
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Module Management
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage your modules and their associations with filières
            </p>
          </div>
          <button
            onClick={() => {
              setCurrentModule(undefined);
              setIsEditing(false);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center justify-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition-all shadow-md hover:shadow-lg self-start"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Create Module
          </button>
        </div>

        {/* Stats Cards - Hidden on initial view to match screenshot */}
        <div className="hidden">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={container}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6"
          >
            <motion.div 
              variants={itemVariants}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-700/50 hover:border-green-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Total Modules</p>
                  <p className="text-2xl font-bold text-white mt-1">{modules.length}</p>
                </div>
                <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              <div className="mt-4">
                <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500" style={{ width: '100%' }}></div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-700/50 hover:border-blue-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Associated Filières</p>
                  <p className="text-2xl font-bold text-white mt-1">{filieres.length}</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-700/50 hover:border-purple-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Modules With Resources</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {modules.filter(m => m.resourceCount && m.resourceCount > 0).length}
                  </p>
                </div>
                <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-md overflow-hidden border border-gray-700/50">
          {/* Basic Search Bar and Controls */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-700/70">
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search modules by name or description..."
                className="pl-10 pr-4 py-2.5 w-full bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setIsAdvancedSearchOpen(!isAdvancedSearchOpen)}
                className="px-3 py-2 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-600/70 transition-all flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                {isAdvancedSearchOpen ? 'Hide Filters' : 'Advanced Filters'}
              </button>
              
              <div className="h-6 border-l border-gray-600"></div>
              
              <div className="flex items-center space-x-1">
                <span className="text-sm text-gray-400 mr-1 hidden sm:inline">View:</span>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-green-600/20 text-green-400' : 'text-gray-400 hover:bg-gray-700/70 hover:text-white'} transition-all`}
                  aria-label="List view"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </button>
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-green-600/20 text-green-400' : 'text-gray-400 hover:bg-gray-700/70 hover:text-white'} transition-all`}
                  aria-label="Grid view"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          
          {/* Advanced Search Panel */}
          {isAdvancedSearchOpen && (
            <div className="p-4 bg-gray-750 border-b border-gray-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Filière Filter */}
                <div>
                  <label htmlFor="filiere-filter" className="block text-sm font-medium text-gray-400 mb-1">
                    Filière
                  </label>
                  <select
                    id="filiere-filter"
                    value={filters.filiere}
                    onChange={(e) => setFilters({...filters, filiere: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">All Filières</option>
                    {filieres.map((filiere) => (
                      <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                    ))}
                  </select>
                </div>
                
                {/* Semester Filter */}
                <div>
                  <label htmlFor="semester-filter" className="block text-sm font-medium text-gray-400 mb-1">
                    Semester
                  </label>
                  <select
                    id="semester-filter"
                    value={filters.semester}
                    onChange={(e) => setFilters({...filters, semester: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">All Semesters</option>
                    {semesters.map((semester) => (
                      <option key={semester.id} value={semester.id}>{semester.name}</option>
                    ))}
                  </select>
                </div>
                
                {/* Resources Filter */}
                <div>
                  <label htmlFor="resources-filter" className="block text-sm font-medium text-gray-400 mb-1">
                    Has Resources
                  </label>
                  <select
                    id="resources-filter"
                    value={filters.hasResources}
                    onChange={(e) => setFilters({...filters, hasResources: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="any">Any</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                
                {/* Sort By Filter */}
                <div>
                  <label htmlFor="sort-by" className="block text-sm font-medium text-gray-400 mb-1">
                    Sort By
                  </label>
                  <select
                    id="sort-by"
                    value={filters.sortBy}
                    onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="name">Name</option>
                    <option value="date">Date Created</option>
                    <option value="resources">Resource Count</option>
                    <option value="filieres">Filière Count</option>
                  </select>
                </div>
                
                {/* Sort Order */}
                <div>
                  <label htmlFor="sort-order" className="block text-sm font-medium text-gray-400 mb-1">
                    Sort Order
                  </label>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setFilters({...filters, sortOrder: 'asc'})}
                      className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center ${
                        filters.sortOrder === 'asc' 
                          ? 'bg-green-700 text-white' 
                          : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                      </svg>
                      <span className="ml-1">Asc</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilters({...filters, sortOrder: 'desc'})}
                      className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center ${
                        filters.sortOrder === 'desc' 
                          ? 'bg-green-700 text-white' 
                          : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                      </svg>
                      <span className="ml-1">Desc</span>
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Filter Actions */}
              <div className="flex justify-end mt-4">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset Filters
                </button>
              </div>
            </div>
          )}
          
          {/* Results Summary */}
          <div className="px-4 py-2 bg-gray-850 text-sm text-gray-400 flex justify-between items-center">
            <div>
              Found <span className="text-white font-medium">{filteredModules.length}</span> {filteredModules.length === 1 ? 'module' : 'modules'}
              {(searchTerm || filters.filiere || filters.semester || filters.hasResources !== 'any') && ' matching your filters'}
            </div>
            <div className="flex items-center gap-2">
              <select 
                className="bg-gray-700/50 text-gray-300 text-xs rounded-md border border-gray-600/50 py-1 px-2"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={6}>6 per page</option>
                <option value={12}>12 per page</option>
                <option value={24}>24 per page</option>
              </select>
              {(searchTerm || filters.filiere || filters.semester || filters.hasResources !== 'any') && (
                <button
                  onClick={resetFilters}
                  className="text-green-400 hover:text-green-300 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Module List/Grid */}
            <div className="lg:col-span-2">
              {filteredModules.length > 0 ? (
                <>
                  {viewMode === 'list' ? (
                    /* List View */
                    <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-xl overflow-hidden border border-gray-700/50">
                      <table className="min-w-full divide-y divide-gray-700/70">
                        <thead className="bg-gray-800/80">
                          <tr>
                            <th scope="col" className="px-6 py-3.5 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                              Module
                            </th>
                            <th scope="col" className="px-6 py-3.5 text-left text-xs font-medium text-gray-300 uppercase tracking-wider hidden sm:table-cell">
                              Filières
                            </th>
                            <th scope="col" className="px-6 py-3.5 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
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
                          {currentModules.map((module) => (
                            <motion.tr
                              key={module.id}
                              className={`hover:bg-gray-700/30 cursor-pointer transition-colors ${selectedModuleId === module.id ? 'bg-gray-700/40 border-l-2 border-green-500' : ''}`}
                              onClick={() => setSelectedModuleId(module.id)}
                              variants={item}
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-lg bg-green-500/10 text-green-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-white">{module.name}</div>
                                    {module.description && (
                                      <div className="text-sm text-gray-400 line-clamp-1">{module.description}</div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                                <div className="flex flex-wrap gap-1">
                                  {module.relationships && module.relationships.length > 0 ? (
                                    <>
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20">
                                        {module.relationships.length} filière{module.relationships.length !== 1 ? 's' : ''}
                                      </span>
                                      {module.resourceCount && module.resourceCount > 0 && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/10 text-purple-300 border border-purple-500/20 ml-1">
                                          {module.resourceCount} resource{module.resourceCount !== 1 ? 's' : ''}
                                        </span>
                                      )}
                                    </>
                                  ) : (
                                    <span className="text-gray-500 text-xs">No filières</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex items-center justify-end space-x-3" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEdit(module);
                                    }}
                                    className="text-yellow-400 hover:text-yellow-300 transition-colors p-1.5 bg-yellow-400/5 rounded-lg hover:bg-yellow-400/10"
                                    aria-label="Edit module"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                  {confirmDelete === module.id ? (
                                    <div className="flex items-center space-x-2 bg-gray-700/50 rounded-lg p-1">
                                      <button
                                        onClick={() => handleDelete(module.id)}
                                        className="text-red-400 hover:text-red-300 transition-colors text-xs px-2 py-1 bg-red-500/10 rounded-md hover:bg-red-500/20"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        onClick={() => setConfirmDelete(null)}
                                        className="text-gray-400 hover:text-gray-300 transition-colors text-xs px-2 py-1 bg-gray-500/10 rounded-md hover:bg-gray-500/20"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDelete(module.id)}
                                      className="text-red-400 hover:text-red-300 transition-colors p-1.5 bg-red-400/5 rounded-lg hover:bg-red-400/10"
                                      aria-label="Delete module"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                        </motion.tbody>
                      </table>
                    </div>
                  ) : (
                    /* Grid View */
                    <motion.div 
                      variants={container}
                      initial="hidden"
                      animate="show"
                      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
                    >
                      {currentModules.map((module) => (
                        <motion.div
                          key={module.id}
                          variants={item}
                          className={`bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-xl overflow-hidden cursor-pointer hover:shadow-2xl transition-all border ${
                            selectedModuleId === module.id ? 'border-green-500/50 ring-2 ring-green-500/20' : 'border-gray-700/50 hover:border-blue-500/30'
                          }`}
                          onClick={() => setSelectedModuleId(module.id)}
                        >
                          <div className="p-5">
                            <div className="flex items-center justify-between mb-3">
                              <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-green-500/10 text-green-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                              </div>
                              <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEdit(module);
                                  }}
                                  className="text-yellow-400 hover:text-yellow-300 transition-colors p-1.5 bg-yellow-400/5 rounded-lg hover:bg-yellow-400/10"
                                  aria-label="Edit module"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDelete(confirmDelete === module.id ? null : module.id);
                                  }}
                                  className="text-red-400 hover:text-red-300 transition-colors p-1.5 bg-red-400/5 rounded-lg hover:bg-red-400/10"
                                  aria-label="Delete module"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                            <h3 className="text-white font-medium mb-1 line-clamp-1">{module.name}</h3>
                            {module.description && (
                              <p className="text-gray-400 text-sm mb-3 line-clamp-2">{module.description}</p>
                            )}
                            
                            {/* Module Stats */}
                            <div className="grid grid-cols-2 gap-2 mt-4 mb-3">
                              <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-lg p-2 border border-gray-700/30">
                                <div className="flex items-center mb-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                  </svg>
                                  <span className="text-xs text-gray-400">Filières</span>
                                </div>
                                <div className="text-xl font-bold text-white">{module.relationships?.length || 0}</div>
                              </div>
                              <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-lg p-2 border border-gray-700/30">
                                <div className="flex items-center mb-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                  <span className="text-xs text-gray-400">Resources</span>
                                </div>
                                <div className="text-xl font-bold text-white">{module.resourceCount || 0}</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500 flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {new Date(module.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            
                            {confirmDelete === module.id && (
                              <div className="mt-3 pt-3 border-t border-gray-700/50 flex justify-end space-x-2" onClick={e => e.stopPropagation()}>
                                <button
                                  onClick={() => handleDelete(module.id)}
                                  className="text-xs px-2 py-1 bg-red-900/50 text-red-300 rounded hover:bg-red-800/50 transition-colors"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  onClick={() => setConfirmDelete(null)}
                                  className="text-xs px-2 py-1 bg-gray-700/50 text-gray-300 rounded hover:bg-gray-600/50 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                  
                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <>
                      <div className="mt-5 text-center text-sm text-gray-400">
                        Showing <span className="text-gray-300 font-medium">{indexOfFirstItem + 1}</span> to <span className="text-gray-300 font-medium">{Math.min(indexOfLastItem, filteredModules.length)}</span> of <span className="text-gray-300 font-medium">{filteredModules.length}</span> modules
                      </div>
                      <div className="mt-3 flex justify-center">
                        <nav className="flex items-center bg-gradient-to-br from-gray-800/90 to-gray-900/90 px-3 py-2 rounded-xl border border-gray-700/50 shadow-md">
                          <button
                            onClick={() => paginate(1)}
                            disabled={currentPage === 1}
                            className={`p-2 mr-1 rounded-md ${currentPage === 1 ? 'text-gray-500 cursor-not-allowed' : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'}`}
                            aria-label="First page"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                            </svg>
                          </button>
                          <button
                            onClick={() => paginate(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`p-2 mr-1 rounded-md ${currentPage === 1 ? 'text-gray-500 cursor-not-allowed' : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'}`}
                            aria-label="Previous page"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>
                          
                          <div className="px-4 flex items-center">
                            {/* Show page numbers with ellipsis for large page counts */}
                            {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
                              let pageNum;
                              
                              // Logic to show relevant page numbers based on current page
                              if (totalPages <= 5) {
                                pageNum = idx + 1;
                              } else if (currentPage <= 3) {
                                pageNum = idx + 1;
                                if (idx === 4) return <span key="ellipsis-end" className="mx-1 text-gray-500">...</span>;
                              } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + idx;
                                if (idx === 0) return <span key="ellipsis-start" className="mx-1 text-gray-500">...</span>;
                              } else {
                                if (idx === 0) return <span key="ellipsis-start" className="mx-1 text-gray-500">...</span>;
                                if (idx === 4) return <span key="ellipsis-end" className="mx-1 text-gray-500">...</span>;
                                pageNum = currentPage - 1 + idx;
                              }
                              
                              return (
                                <button
                                  key={pageNum}
                                  onClick={() => paginate(pageNum)}
                                  className={`w-8 h-8 mx-1 flex items-center justify-center rounded-md ${
                                    currentPage === pageNum 
                                      ? 'bg-green-600 text-white' 
                                      : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                                  }`}
                                >
                                  {pageNum}
                                </button>
                              );
                            })}
                          </div>
                          
                          <button
                            onClick={() => paginate(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`p-2 ml-1 rounded-md ${currentPage === totalPages ? 'text-gray-500 cursor-not-allowed' : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'}`}
                            aria-label="Next page"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                          <button
                            onClick={() => paginate(totalPages)}
                            disabled={currentPage === totalPages}
                            className={`p-2 ml-1 rounded-md ${currentPage === totalPages ? 'text-gray-500 cursor-not-allowed' : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'}`}
                            aria-label="Last page"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                            </svg>
                          </button>
                        </nav>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl p-8 text-center border border-gray-700/50 shadow-xl">
                  {searchTerm ? (
                    <div>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <p className="text-gray-400 mb-2">No modules found matching "{searchTerm}"</p>
                      <button 
                        onClick={() => setSearchTerm('')}
                        className="text-green-400 hover:text-green-300 transition-colors text-sm mt-2 px-3 py-1 bg-green-500/10 rounded-md hover:bg-green-500/20"
                      >
                        Clear search
                      </button>
                    </div>
                  ) : (
                    <div>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-400 mb-6">No modules have been created yet</p>
                      <button
                        onClick={() => {
                          setCurrentModule(undefined);
                          setIsEditing(false);
                          setIsFormOpen(true);
                        }}
                        className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition-all shadow-md hover:shadow-lg"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Create Your First Module
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Right Column - Module Details */}
            <div className="lg:col-span-1">
              {selectedModuleId ? (
                <ModuleDetails 
                  moduleId={selectedModuleId}
                  onClose={() => setSelectedModuleId(null)}
                  onEdit={(module) => handleEdit(module)}
                />
              ) : (
                <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-xl p-6 h-full flex flex-col items-center justify-center text-center border border-gray-700/50">
                  <div className="bg-gray-700/50 rounded-xl p-4 mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-medium text-gray-300 mb-2">No Module Selected</h2>
                  <p className="text-gray-500 mb-6 max-w-xs">
                    Select a module from the {viewMode === 'list' ? 'list' : 'grid'} to view its details or click the Create Module button to add a new one.
                  </p>
                  <button
                    onClick={() => {
                      setCurrentModule(undefined);
                      setIsEditing(false);
                      setIsFormOpen(true);
                    }}
                    className="text-green-400 hover:text-green-300 transition-colors text-sm flex items-center px-3 py-1.5 bg-green-500/10 rounded-lg hover:bg-green-500/20"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Create a new module
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Module Form Modal */}
      <ModuleForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmit}
        filieres={filieres}
        semesters={semesters}
        module={currentModule}
        isEditing={isEditing}
        existingModules={modules}
      />
    </AdminLayout>
  );
} 