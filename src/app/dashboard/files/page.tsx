"use client";

import AuthGuard from '@/components/AuthGuard';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Resource type definition
interface Resource {
  id: string;
  title: string;
  description: string;
  resource_url: string;
  created_at: string;
  updated_at: string;
  is_drive_link: boolean;
  likes_count: number;
  views_count: number;
  is_approved: boolean;
  resource_type: {
    id: string;
    name: string;
  };
  module: {
    id: string;
    name: string;
  } | null;
  filiere: {
    id: string;
    name: string;
  } | null;
  semester: {
    id: string;
    name: string;
  } | null;
  academic_year: {
    id: string;
    year_range: string;
  } | null;
  campus: {
    id: string;
    name: string;
  } | null;
}

export default function FilesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [resourceTypeFilter, setResourceTypeFilter] = useState("All files");
  const [filiereFilter, setFiliereFilter] = useState("All departments");
  const [moduleFilter, setModuleFilter] = useState("All modules");
  const [semesterFilter, setSemesterFilter] = useState("All semesters");
  const [academicYearFilter, setAcademicYearFilter] = useState("All years");
  const [campusFilter, setCampusFilter] = useState("All campuses");
  const [sortOption, setSortOption] = useState("Last modified");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [editResource, setEditResource] = useState<Resource | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    resource_url: '',
    resource_type_id: '',
    module_id: '',
    filiere_id: '',
    semester_id: '',
    academic_year_id: '',
    campus_id: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [resourceStats, setResourceStats] = useState({
    totalCount: 0,
    mostViewed: null as Resource | null,
    mostLiked: null as Resource | null
  });
  const menuRef = useRef<HTMLDivElement>(null);
  const initialFetchRef = useRef(false);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch user's resources once when the component mounts and user is available
  useEffect(() => {
    // Skip if we already did initial fetch or if user isn't available yet
    if (initialFetchRef.current || !user || !user.id) return;
    
    const fetchResources = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('Fetching resources for user:', user.id);
        const { data, error } = await supabase
          .from('resources')
          .select(`
            *,
            resource_type:resource_type_id(id, name),
            module:module_id(id, name),
            filiere:filiere_id(id, name),
            semester:semester_id(id, name),
            academic_year:academic_year_id(id, year_range),
            campus:campus_id(id, name)
          `)
          .eq('owner_id', user.id)
          .order('updated_at', { ascending: false });
          
        if (error) {
          console.error('Supabase query error:', error);
          throw error;
        }
        
        // Calculate resource statistics
        const allResources = data || [];
        setResources(allResources);
        
        // Find most viewed and most liked resources
        let mostViewed = allResources.length > 0 ? allResources[0] : null;
        let mostLiked = allResources.length > 0 ? allResources[0] : null;
        
        allResources.forEach(resource => {
          if (resource.views_count > (mostViewed?.views_count || 0)) {
            mostViewed = resource;
          }
          if (resource.likes_count > (mostLiked?.likes_count || 0)) {
            mostLiked = resource;
          }
        });
        
        setResourceStats({
          totalCount: allResources.length,
          mostViewed,
          mostLiked
        });
        
        initialFetchRef.current = true;
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError('Failed to load your files. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchResources();
  }, [user?.id]);

  // Toggle menu visibility
  const toggleMenu = (resourceId: string) => {
    if (activeMenu === resourceId) {
      setActiveMenu(null);
    } else {
      setActiveMenu(resourceId);
    }
  };

  // Handle delete confirmation
  const confirmDelete = (resourceId: string) => {
    setDeleteConfirmation(resourceId);
    setActiveMenu(null);
  };

  // Handle delete resource
  const handleDelete = async (resourceId: string) => {
    if (!resourceId) return;
    
    try {
      setIsDeleteLoading(true);
      
      const { error } = await supabase
        .from('resources')
        .delete()
        .eq('id', resourceId);
        
      if (error) {
        console.error('Error deleting resource:', error);
        throw error;
      }
      
      // Update local state
      setResources(resources.filter(r => r.id !== resourceId));
      setDeleteConfirmation(null);
      
      // Show success message
      alert('Resource deleted successfully');
    } catch (err) {
      console.error('Error deleting resource:', err);
      alert('Failed to delete resource. Please try again.');
    } finally {
      setIsDeleteLoading(false);
    }
  };

  // Copy resource link to clipboard
  const copyLink = (url: string) => {
    navigator.clipboard.writeText(url)
      .then(() => {
        alert('Link copied to clipboard!');
        setActiveMenu(null);
      })
      .catch(err => {
        console.error('Failed to copy: ', err);
        alert('Failed to copy link');
      });
  };

  // Open edit modal
  const openEditModal = (resource: Resource) => {
    setEditResource(resource);
    setEditForm({
      title: resource.title,
      description: resource.description || '',
      resource_url: resource.resource_url,
      resource_type_id: resource.resource_type?.name || '',
      module_id: resource.module?.name || '',
      filiere_id: resource.filiere?.name || '',
      semester_id: resource.semester?.name || '',
      academic_year_id: resource.academic_year?.year_range || '',
      campus_id: resource.campus?.name || ''
    });
    setIsEditModalOpen(true);
    setActiveMenu(null);
  };

  // Handle edit form submission
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editResource) return;
    
    try {
      const { error } = await supabase
        .from('resources')
        .update({
          title: editForm.title,
          description: editForm.description,
          resource_url: editForm.resource_url,
          resource_type_id: editForm.resource_type_id || null,
          module_id: editForm.module_id || null,
          filiere_id: editForm.filiere_id || null,
          semester_id: editForm.semester_id || null,
          academic_year_id: editForm.academic_year_id || null,
          campus_id: editForm.campus_id || null,
          updated_at: new Date().toISOString()
        })
        .match({ id: editResource.id });
        
      if (error) {
        console.error('Supabase update error:', error);
        throw error;
      }
      
      // Update local state
      setResources(resources.map(r => 
        r.id === editResource.id 
          ? { 
              ...r, 
              title: editForm.title, 
              description: editForm.description, 
              resource_url: editForm.resource_url,
              resource_type: editForm.resource_type_id ? { id: editForm.resource_type_id, name: editForm.resource_type_id } : r.resource_type,
              module: editForm.module_id ? { id: editForm.module_id, name: editForm.module_id } : r.module,
              filiere: editForm.filiere_id ? { id: editForm.filiere_id, name: editForm.filiere_id } : r.filiere,
              semester: editForm.semester_id ? { id: editForm.semester_id, name: editForm.semester_id } : r.semester,
              academic_year: editForm.academic_year_id ? { id: editForm.academic_year_id, year_range: editForm.academic_year_id } : r.academic_year,
              campus: editForm.campus_id ? { id: editForm.campus_id, name: editForm.campus_id } : r.campus,
              updated_at: new Date().toISOString()
            } 
          : r
      ));
      
      setIsEditModalOpen(false);
      setEditResource(null);
    } catch (err) {
      console.error('Error updating resource:', err);
      alert('Failed to update resource. Please try again.');
    }
  };

  // Get unique options for filter dropdowns
  const resourceTypes = ['All files', ...new Set(resources.map(r => r.resource_type?.name || 'Others').filter(Boolean))];
  const filieres = ['All departments', ...new Set(resources.map(r => r.filiere?.name).filter(Boolean) as string[])];
  const modules = ['All modules', ...new Set(resources.map(r => r.module?.name).filter(Boolean) as string[])];
  const semesters = ['All semesters', ...new Set(resources.map(r => r.semester?.name).filter(Boolean) as string[])];
  const academicYears = ['All years', ...new Set(resources.map(r => r.academic_year?.year_range).filter(Boolean) as string[])];
  const campuses = ['All campuses', ...new Set(resources.map(r => r.campus?.name).filter(Boolean) as string[])];

  // Filter and sort resources
  const filteredResources = resources
    .filter(resource => {
      // Filter by search term
      const matchesSearch = !searchTerm || 
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (resource.description && resource.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Filter by resource type
      const matchesType = resourceTypeFilter === 'All files' || 
        resource.resource_type?.name === resourceTypeFilter;
      
      // Filter by filiere (department)
      const matchesFiliere = filiereFilter === 'All departments' ||
        resource.filiere?.name === filiereFilter;
        
      // Filter by module
      const matchesModule = moduleFilter === 'All modules' ||
        resource.module?.name === moduleFilter;
        
      // Filter by semester
      const matchesSemester = semesterFilter === 'All semesters' ||
        resource.semester?.name === semesterFilter;
        
      // Filter by academic year
      const matchesYear = academicYearFilter === 'All years' ||
        resource.academic_year?.year_range === academicYearFilter;
        
      // Filter by campus
      const matchesCampus = campusFilter === 'All campuses' ||
        resource.campus?.name === campusFilter;
      
      return matchesSearch && matchesType && matchesFiliere && 
             matchesModule && matchesSemester && matchesYear && matchesCampus;
    })
    .sort((a, b) => {
      // Sort based on selected option
      switch (sortOption) {
        case 'Name (A-Z)':
          return a.title.localeCompare(b.title);
        case 'Name (Z-A)':
          return b.title.localeCompare(a.title);
        case 'Most viewed':
          return (b.views_count || 0) - (a.views_count || 0);
        case 'Most liked':
          return (b.likes_count || 0) - (a.likes_count || 0);
        case 'Last modified':
        default:
          return new Date(b.updated_at || b.created_at).getTime() - 
                 new Date(a.updated_at || a.created_at).getTime();
      }
    });

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Get icon based on resource type
  const getResourceIcon = (resourceType: string | undefined) => {
    switch (resourceType?.toLowerCase()) {
      case 'pdf':
      case 'document':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
      case 'image':
      case 'photo':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
          </svg>
        );
      case 'presentation':
      case 'slides':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'spreadsheet':
      case 'excel':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5 4a3 3 0 00-3 3v6a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H5zm-1 9v-1h5v2H5a1 1 0 01-1-1zm7 1h4a1 1 0 001-1v-1h-5v2zm0-4h5V8h-5v2zM9 8H4v2h5V8z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <AuthGuard>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl shadow-sm p-6 border border-green-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Files</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage all your files in one place
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <div className="flex rounded-md shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`relative inline-flex items-center px-3 py-2 rounded-l-md border ${
                    viewMode === 'grid'
                      ? 'border-green-600 bg-green-50 text-green-700'
                      : 'border-gray-300 bg-white text-gray-600'
                  } text-sm font-medium focus:z-10 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`relative inline-flex items-center px-3 py-2 rounded-r-md border ${
                    viewMode === 'list'
                      ? 'border-green-600 bg-green-50 text-green-700'
                      : 'border-gray-300 bg-white text-gray-600'
                  } text-sm font-medium focus:z-10 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              
              <Link 
                href="/dashboard/upload"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Share Link
              </Link>
            </div>
          </div>
        </div>

        {/* Resource Statistics */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Resource Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-gray-500 text-sm">Total Resources</h3>
                  <p className="text-2xl font-semibold text-gray-900">{resourceStats.totalCount}</p>
                </div>
              </div>
            </div>
            
            {resourceStats.mostViewed && (
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-gray-500 text-sm">Most Viewed</h3>
                    <p className="text-md font-semibold text-gray-900 truncate max-w-[180px]">{resourceStats.mostViewed.title}</p>
                    <p className="text-sm text-gray-500">{resourceStats.mostViewed.views_count} views</p>
                  </div>
                </div>
              </div>
            )}
            
            {resourceStats.mostLiked && (
              <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-red-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-gray-500 text-sm">Most Liked</h3>
                    <p className="text-md font-semibold text-gray-900 truncate max-w-[180px]">{resourceStats.mostLiked.title}</p>
                    <p className="text-sm text-gray-500">{resourceStats.mostLiked.likes_count} likes</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  className="focus:ring-green-500 focus:border-green-500 block w-full pl-10 pr-12 py-2 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex space-x-3">
                <select 
                  className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                  value={resourceTypeFilter}
                  onChange={(e) => setResourceTypeFilter(e.target.value)}
                >
                  {resourceTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <select 
                  className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="Last modified">Last modified</option>
                  <option value="Name (A-Z)">Name (A-Z)</option>
                  <option value="Name (Z-A)">Name (Z-A)</option>
                  <option value="Most viewed">Most viewed</option>
                  <option value="Most liked">Most liked</option>
                </select>
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  {showFilters ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
                      </svg>
                      Hide Filters
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
                      </svg>
                      Advanced Filters
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {/* Advanced Filters */}
            {showFilters && (
              <div className="pt-3 border-t border-gray-200 mt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="filiereFilter" className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <select
                      id="filiereFilter"
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                      value={filiereFilter}
                      onChange={(e) => setFiliereFilter(e.target.value)}
                    >
                      {filieres.map(filiere => (
                        <option key={filiere} value={filiere}>{filiere}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="moduleFilter" className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                    <select
                      id="moduleFilter"
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                      value={moduleFilter}
                      onChange={(e) => setModuleFilter(e.target.value)}
                    >
                      {modules.map(module => (
                        <option key={module} value={module}>{module}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="semesterFilter" className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                    <select
                      id="semesterFilter"
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                      value={semesterFilter}
                      onChange={(e) => setSemesterFilter(e.target.value)}
                    >
                      {semesters.map(semester => (
                        <option key={semester} value={semester}>{semester}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="academicYearFilter" className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
                    <select
                      id="academicYearFilter"
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                      value={academicYearFilter}
                      onChange={(e) => setAcademicYearFilter(e.target.value)}
                    >
                      {academicYears.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="campusFilter" className="block text-sm font-medium text-gray-700 mb-1">Campus</label>
                    <select
                      id="campusFilter"
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                      value={campusFilter}
                      onChange={(e) => setCampusFilter(e.target.value)}
                    >
                      {campuses.map(campus => (
                        <option key={campus} value={campus}>{campus}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => {
                        setResourceTypeFilter("All files");
                        setFiliereFilter("All departments");
                        setModuleFilter("All modules");
                        setSemesterFilter("All semesters");
                        setAcademicYearFilter("All years");
                        setCampusFilter("All campuses");
                        setSearchTerm("");
                      }}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Files display area */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="text-red-500 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">{error}</h3>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Try Again
              </button>
            </div>
          ) : filteredResources.length > 0 ? (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {filteredResources.map(resource => (
                <div 
                  key={resource.id} 
                  className={`bg-white rounded-lg border border-gray-200 overflow-hidden transition-shadow duration-200 hover:shadow-md ${
                    viewMode === 'list' ? 'flex items-center p-4' : ''
                  }`}
                >
                  {viewMode === 'grid' ? (
                    <div>
                      <div className="p-5 border-b border-gray-200 flex justify-between items-center">
                        <div className="flex items-center">
                          {getResourceIcon(resource.resource_type?.name)}
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-gray-900">{resource.title}</h3>
                            <p className="text-xs text-gray-500">{resource.resource_type?.name || 'File'}</p>
                          </div>
                        </div>
                        <div className="relative" ref={menuRef}>
                          <button 
                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                            onClick={() => toggleMenu(resource.id)}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>
                          
                          {/* Dropdown menu */}
                          {activeMenu === resource.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 ring-1 ring-black ring-opacity-5 divide-y divide-gray-100">
                              <div className="py-1">
                                <button
                                  onClick={() => openEditModal(resource)}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => copyLink(resource.resource_url)}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                  Copy link
                                </button>
                              </div>
                              <div className="py-1">
                                <button
                                  onClick={() => confirmDelete(resource.id)}
                                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="p-5">
                        {resource.description && (
                          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{resource.description}</p>
                        )}
                        
                        {/* Resource metadata */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          {resource.module && (
                            <div className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 4v12l-4-2-4 2V4M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {resource.module.name}
                            </div>
                          )}
                          
                          {resource.filiere && (
                            <div className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                              {resource.filiere.name}
                            </div>
                          )}
                          
                          {resource.semester && (
                            <div className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {resource.semester.name}
                            </div>
                          )}
                          
                          {resource.academic_year && (
                            <div className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                              {resource.academic_year.year_range}
                            </div>
                          )}
                        </div>
                        
                        {/* Stats and upload date */}
                        <div className="flex justify-between items-center mb-4">
                          <p className="text-xs text-gray-500">Added on {formatDate(resource.created_at)}</p>
                          <div className="flex items-center space-x-2">
                            <span className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              {resource.views_count || 0}
                            </span>
                            <span className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              {resource.likes_count || 0}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex justify-between">
                          <a
                            href={resource.resource_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-sm font-medium text-green-600 hover:text-green-500"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            Open
                          </a>
                          <button 
                            onClick={() => copyLink(resource.resource_url)}
                            className="text-gray-500 hover:text-gray-700 text-sm flex items-center"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                            Share
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex-shrink-0">
                        {getResourceIcon(resource.resource_type?.name)}
                      </div>
                      <div className="ml-4 flex-grow">
                        <div className="flex justify-between">
                          <h3 className="text-sm font-medium text-gray-900">{resource.title}</h3>
                          <p className="text-xs text-gray-500">{formatDate(resource.created_at)}</p>
                        </div>
                        <div className="flex items-center mt-1 space-x-3">
                          <p className="text-xs text-gray-500">{resource.resource_type?.name || 'File'}</p>
                          
                          {resource.module && (
                            <span className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 4v12l-4-2-4 2V4M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {resource.module.name}
                            </span>
                          )}
                          
                          {resource.semester && (
                            <span className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {resource.semester.name}
                            </span>
                          )}
                          
                          <div className="flex items-center space-x-2">
                            <span className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              {resource.views_count || 0}
                            </span>
                            <span className="flex items-center text-xs text-gray-500">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              {resource.likes_count || 0}
                            </span>
                          </div>
                        </div>
                        
                        {resource.description && (
                          <p className="text-xs text-gray-600 mt-1 line-clamp-1">{resource.description}</p>
                        )}
                      </div>
                      <div className="ml-4 flex-shrink-0 flex items-center">
                        <a
                          href={resource.resource_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center mr-3 text-sm font-medium text-green-600 hover:text-green-500"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          Open
                        </a>
                        <div className="relative" ref={menuRef}>
                          <button 
                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                            onClick={() => toggleMenu(resource.id)}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>
                          
                          {/* Dropdown menu */}
                          {activeMenu === resource.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 ring-1 ring-black ring-opacity-5 divide-y divide-gray-100">
                              <div className="py-1">
                                <button
                                  onClick={() => openEditModal(resource)}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => copyLink(resource.resource_url)}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                  Copy link
                                </button>
                              </div>
                              <div className="py-1">
                                <button
                                  onClick={() => confirmDelete(resource.id)}
                                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="bg-gradient-to-r from-green-100 to-green-200 rounded-full p-4 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No files yet</h3>
              <p className="text-gray-600 mb-4 text-center max-w-md">
                Get started by sharing your first resource. Click the "Share Link" button above.
              </p>
              <Link
                href="/dashboard/upload"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Share Your First Resource
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">Delete Resource</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Are you sure you want to delete this resource? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                disabled={isDeleteLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmation)}
                className="inline-flex justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                disabled={isDeleteLoading}
              >
                {isDeleteLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  'Yes, delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {isEditModalOpen && editResource && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Edit Resource</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title *</label>
                  <input
                    type="text"
                    id="title"
                    value={editForm.title}
                    onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                    required
                    className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label htmlFor="resource_url" className="block text-sm font-medium text-gray-700">Resource URL *</label>
                  <input
                    type="url"
                    id="resource_url"
                    value={editForm.resource_url}
                    onChange={(e) => setEditForm({...editForm, resource_url: e.target.value})}
                    required
                    className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                
                <div className="col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    id="description"
                    value={editForm.description}
                    onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                    rows={3}
                    className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label htmlFor="resource_type" className="block text-sm font-medium text-gray-700">Resource Type</label>
                  <select
                    id="resource_type"
                    value={editForm.resource_type_id}
                    onChange={(e) => setEditForm({...editForm, resource_type_id: e.target.value})}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  >
                    <option value="">Select type</option>
                    {resourceTypes.map(type => (
                      <option key={type} value={type === 'All files' ? '' : type}>
                        {type === 'All files' ? 'Select type' : type}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="module" className="block text-sm font-medium text-gray-700">Module</label>
                  <select
                    id="module"
                    value={editForm.module_id}
                    onChange={(e) => setEditForm({...editForm, module_id: e.target.value})}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  >
                    <option value="">Select module</option>
                    {modules.map(module => (
                      <option key={module} value={module === 'All modules' ? '' : module}>
                        {module === 'All modules' ? 'Select module' : module}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="filiere" className="block text-sm font-medium text-gray-700">Department</label>
                  <select
                    id="filiere"
                    value={editForm.filiere_id}
                    onChange={(e) => setEditForm({...editForm, filiere_id: e.target.value})}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  >
                    <option value="">Select department</option>
                    {filieres.map(filiere => (
                      <option key={filiere} value={filiere === 'All departments' ? '' : filiere}>
                        {filiere === 'All departments' ? 'Select department' : filiere}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="semester" className="block text-sm font-medium text-gray-700">Semester</label>
                  <select
                    id="semester"
                    value={editForm.semester_id}
                    onChange={(e) => setEditForm({...editForm, semester_id: e.target.value})}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  >
                    <option value="">Select semester</option>
                    {semesters.map(semester => (
                      <option key={semester} value={semester === 'All semesters' ? '' : semester}>
                        {semester === 'All semesters' ? 'Select semester' : semester}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="academic_year" className="block text-sm font-medium text-gray-700">Academic Year</label>
                  <select
                    id="academic_year"
                    value={editForm.academic_year_id}
                    onChange={(e) => setEditForm({...editForm, academic_year_id: e.target.value})}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  >
                    <option value="">Select year</option>
                    {academicYears.map(year => (
                      <option key={year} value={year === 'All years' ? '' : year}>
                        {year === 'All years' ? 'Select year' : year}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="campus" className="block text-sm font-medium text-gray-700">Campus</label>
                  <select
                    id="campus"
                    value={editForm.campus_id}
                    onChange={(e) => setEditForm({...editForm, campus_id: e.target.value})}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  >
                    <option value="">Select campus</option>
                    {campuses.map(campus => (
                      <option key={campus} value={campus === 'All campuses' ? '' : campus}>
                        {campus === 'All campuses' ? 'Select campus' : campus}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Resource Statistics</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Views</p>
                    <p className="text-lg font-semibold text-gray-900">{editResource.views_count || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Likes</p>
                    <p className="text-lg font-semibold text-gray-900">{editResource.likes_count || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Created</p>
                    <p className="text-sm text-gray-900">{formatDate(editResource.created_at)}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthGuard>
  );
} 