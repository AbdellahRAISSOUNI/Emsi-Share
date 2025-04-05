"use client";

import AuthGuard from '@/components/AuthGuard';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Edit, ExternalLink, MoreHorizontal, Trash } from 'lucide-react';

// Resource type definition
interface Resource {
  id: string;
  title: string;
  description: string;
  resource_url: string;
  created_at: string;
  updated_at: string;
  views_count: number;
  likes_count: number;
  is_approved: boolean;
  is_drive_link: boolean;
  resource_type: {
    id: string;
    name: string;
  };
  module: {
    id: string;
    name: string;
  };
  semester: {
    id: string;
    name: string;
  };
  academic_year: {
    id: string;
    year_range: string;
  };
  campus: {
    id: string;
    name: string;
  };
  filiere: {
    id: string;
    name: string;
  };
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
  const [moduleFilter, setModuleFilter] = useState("All modules");
  const [semesterFilter, setSemesterFilter] = useState("All semesters");
  const [yearFilter, setYearFilter] = useState("All years");
  const [sortOption, setSortOption] = useState("Last modified");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [editResource, setEditResource] = useState<Resource | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    resource_url: ''
  });
  
  // Add states for dropdown options
  const [resourceTypeOptions, setResourceTypeOptions] = useState<{id: string, name: string}[]>([]);
  const [moduleOptions, setModuleOptions] = useState<{id: string, name: string}[]>([]);
  const [semesterOptions, setSemesterOptions] = useState<{id: string, name: string}[]>([]);
  const [academicYearOptions, setAcademicYearOptions] = useState<{id: string, year_range: string}[]>([]);
  const [campusOptions, setCampusOptions] = useState<{id: string, name: string}[]>([]);
  const [filiereOptions, setFiliereOptions] = useState<{id: string, name: string}[]>([]);
  
  // Add states for selected options in edit form
  const [selectedResourceType, setSelectedResourceType] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('');
  const [selectedCampus, setSelectedCampus] = useState<string>('');
  const [selectedFiliere, setSelectedFiliere] = useState<string>('');
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  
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
        // @ts-ignore - Ignoring TypeScript errors with Supabase client
        const { data, error } = await supabase
          .from('resources')
          .select(`
            *,
            resource_type:resource_type_id(id, name),
            module:module_id(id, name),
            semester:semester_id(id, name),
            academic_year:academic_year_id(id, year_range),
            campus:campus_id(id, name),
            filiere:filiere_id(id, name)
          `)
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false });
          
        if (error) {
          console.error('Supabase query error:', error);
          throw error;
        }
        
        console.log('Resources fetched:', data);
        setResources(data || []);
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
      console.log('Attempting to delete resource with ID:', resourceId);
      
      // @ts-ignore - Ignoring TypeScript errors with Supabase client
      const { data, error } = await supabase
        .from('resources')
        .delete()
        .eq('id', resourceId);
        
      if (error) {
        console.error('Supabase delete error:', error);
        toast.error('Failed to delete resource. Please try again.');
        return;
      }
      
      console.log('Resource deleted successfully');
      
      // Update local state
      setResources(resources.filter(r => r.id !== resourceId));
      setDeleteConfirmation(null);
      
      // Show success toast
      toast.success('Resource deleted successfully');
    } catch (err) {
      console.error('Error deleting resource:', err);
      toast.error('Failed to delete resource. Please try again.');
    } finally {
      setIsDeleteLoading(false);
    }
  };

  // Fetch all options for dropdowns
  const fetchOptionsForEdit = async () => {
    setIsLoadingOptions(true);
    try {
      // Fetch resource types
      const { data: resourceTypes, error: resourceTypesError } = await supabase
        .from('resource_types')
        .select('id, name');
      
      if (resourceTypesError) throw resourceTypesError;
      setResourceTypeOptions(resourceTypes || []);
      
      // Fetch modules
      const { data: modules, error: modulesError } = await supabase
        .from('modules')
        .select('id, name');
      
      if (modulesError) throw modulesError;
      setModuleOptions(modules || []);
      
      // Fetch semesters
      const { data: semesters, error: semestersError } = await supabase
        .from('semesters')
        .select('id, name');
      
      if (semestersError) throw semestersError;
      setSemesterOptions(semesters || []);
      
      // Fetch academic years
      const { data: years, error: yearsError } = await supabase
        .from('academic_years')
        .select('id, year_range');
      
      if (yearsError) throw yearsError;
      setAcademicYearOptions(years || []);
      
      // Fetch campuses
      const { data: campuses, error: campusesError } = await supabase
        .from('campuses')
        .select('id, name');
      
      if (campusesError) throw campusesError;
      setCampusOptions(campuses || []);
      
      // Fetch filieres
      const { data: filieres, error: filieresError } = await supabase
        .from('filieres')
        .select('id, name');
      
      if (filieresError) throw filieresError;
      setFiliereOptions(filieres || []);
      
    } catch (error) {
      console.error('Error fetching options:', error);
      toast.error('Failed to load options for editing');
    } finally {
      setIsLoadingOptions(false);
    }
  };

  // Function to open the edit modal with resource data
  const openEditModal = (resource: Resource) => {
    console.log('Opening edit modal for resource:', resource);
    setEditResource(resource);
    setEditForm({
      title: resource.title,
      description: resource.description || '',
      resource_url: resource.resource_url || ''
    });
    
    // Set selected options based on resource
    setSelectedResourceType(resource.resource_type?.id || '');
    setSelectedModule(resource.module?.id || '');
    setSelectedSemester(resource.semester?.id || '');
    setSelectedAcademicYear(resource.academic_year?.id || '');
    setSelectedCampus(resource.campus?.id || '');
    setSelectedFiliere(resource.filiere?.id || '');
    
    // Fetch options for dropdown menus
    fetchOptionsForEdit();
    
    setIsEditModalOpen(true);
  };

  // Handle edit form submission
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editResource || !editResource.id) {
      toast.error('No resource selected for editing');
      return;
    }
    
    try {
      console.log('Attempting to update resource with ID:', editResource.id);
      
      // @ts-ignore - Ignoring TypeScript errors with Supabase client
      const { data, error } = await supabase
        .from('resources')
        .update({
          title: editForm.title,
          description: editForm.description,
          resource_url: editForm.resource_url,
          resource_type_id: selectedResourceType || null,
          module_id: selectedModule || null,
          semester_id: selectedSemester || null,
          academic_year_id: selectedAcademicYear || null,
          campus_id: selectedCampus || null,
          filiere_id: selectedFiliere || null
        })
        .eq('id', editResource.id);
        
      if (error) {
        console.error('Supabase update error:', error);
        toast.error('Failed to update resource. Please try again.');
        return;
      }
      
      console.log('Resource updated successfully');
      
      // Need to fetch the updated resource with all relations to update state correctly
      const { data: updatedResource, error: fetchError } = await supabase
        .from('resources')
        .select(`
          *,
          resource_type:resource_type_id(id, name),
          module:module_id(id, name),
          semester:semester_id(id, name),
          academic_year:academic_year_id(id, year_range),
          campus:campus_id(id, name),
          filiere:filiere_id(id, name)
        `)
        .eq('id', editResource.id)
        .single();
      
      if (fetchError) {
        console.error('Error fetching updated resource:', fetchError);
      }
      
      // Update local state with the updated or partially updated resource
      setResources(resources.map(r => 
        r.id === editResource.id 
          ? updatedResource || { 
              ...r, 
              title: editForm.title, 
              description: editForm.description, 
              resource_url: editForm.resource_url,
              resource_type: selectedResourceType ? { id: selectedResourceType, name: resourceTypeOptions.find(rt => rt.id === selectedResourceType)?.name || '' } : r.resource_type,
              module: selectedModule ? { id: selectedModule, name: moduleOptions.find(m => m.id === selectedModule)?.name || '' } : r.module,
              semester: selectedSemester ? { id: selectedSemester, name: semesterOptions.find(s => s.id === selectedSemester)?.name || '' } : r.semester,
              academic_year: selectedAcademicYear ? { id: selectedAcademicYear, year_range: academicYearOptions.find(y => y.id === selectedAcademicYear)?.year_range || '' } : r.academic_year,
              campus: selectedCampus ? { id: selectedCampus, name: campusOptions.find(c => c.id === selectedCampus)?.name || '' } : r.campus,
              filiere: selectedFiliere ? { id: selectedFiliere, name: filiereOptions.find(f => f.id === selectedFiliere)?.name || '' } : r.filiere
            } 
          : r
      ));
      
      setIsEditModalOpen(false);
      setEditResource(null);
      toast.success('Resource updated successfully');
    } catch (err) {
      console.error('Error updating resource:', err);
      toast.error('Failed to update resource. Please try again.');
    }
  };

  // Copy resource link to clipboard
  const copyLink = (url: string) => {
    navigator.clipboard.writeText(url)
      .then(() => {
        toast.success('Link copied to clipboard!');
        setActiveMenu(null);
      })
      .catch(err => {
        console.error('Failed to copy: ', err);
        toast.error('Failed to copy link');
      });
  };

  // Get unique resource types, modules, semesters, and years for filter dropdowns
  const resourceTypes = ['All files', ...new Set(resources.map(r => r.resource_type?.name || 'Others').filter(Boolean))];
  const modules = ['All modules', ...new Set(resources.map(r => r.module?.name).filter(Boolean))];
  const semesters = ['All semesters', ...new Set(resources.map(r => r.semester?.name).filter(Boolean))];
  const academicYears = ['All years', ...new Set(resources.map(r => r.academic_year?.year_range).filter(Boolean))];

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
      
      // Filter by module
      const matchesModule = moduleFilter === 'All modules' || 
        resource.module?.name === moduleFilter;
      
      // Filter by semester
      const matchesSemester = semesterFilter === 'All semesters' || 
        resource.semester?.name === semesterFilter;
      
      // Filter by academic year
      const matchesYear = yearFilter === 'All years' || 
        resource.academic_year?.year_range === yearFilter;
      
      return matchesSearch && matchesType && matchesModule && matchesSemester && matchesYear;
    })
    .sort((a, b) => {
      // Sort based on selected option
      switch (sortOption) {
        case 'Name (A-Z)':
          return a.title.localeCompare(b.title);
        case 'Name (Z-A)':
          return b.title.localeCompare(a.title);
        case 'Most views':
          return (b.views_count || 0) - (a.views_count || 0);
        case 'Most likes':
          return (b.likes_count || 0) - (a.likes_count || 0);
        case 'Last modified':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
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
    if (!resourceType) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
        </svg>
      );
    }
    
    const typeLower = resourceType.toLowerCase();
    
    // Match types from our database schema
    if (typeLower === 'cours' || typeLower.includes('pdf') || typeLower.includes('document')) {
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
    } else if (typeLower === 'td' || typeLower === 'tp' || typeLower.includes('travaux')) {
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
          </svg>
        );
    } else if (typeLower === 'examen' || typeLower.includes('exam')) {
        return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
          <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
        );
    } else if (typeLower === 'projet' || typeLower.includes('project')) {
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
          <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
        </svg>
      );
    } else if (typeLower === 'notes' || typeLower.includes('notes')) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
          <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
        </svg>
      );
    } else if (typeLower.includes('image') || typeLower.includes('photo')) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
          </svg>
        );
    } else {
      // Default icon for other types
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  // Get summary stats
  const resourcesCount = resources.length;
  const totalViews = resources.reduce((sum, res) => sum + (res.views_count || 0), 0);
  const totalLikes = resources.reduce((sum, res) => sum + (res.likes_count || 0), 0);
  const moduleGroups = resources.reduce((acc, res) => {
    const moduleName = res.module?.name || 'Uncategorized';
    acc[moduleName] = (acc[moduleName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <AuthGuard>
      <Toaster position="top-right" />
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

        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="rounded-full bg-green-100 p-3 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Files</p>
                <p className="text-xl font-bold text-gray-900">{resourcesCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="rounded-full bg-blue-100 p-3 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Views</p>
                <p className="text-xl font-bold text-gray-900">{totalViews}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="rounded-full bg-red-100 p-3 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Likes</p>
                <p className="text-xl font-bold text-gray-900">{totalLikes}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="rounded-full bg-yellow-100 p-3 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Update</p>
                <p className="text-xl font-bold text-gray-900">
                  {resources.length > 0 ? formatDate(resources[0].created_at) : 'Never'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex flex-col space-y-4">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                className="focus:ring-green-500 focus:border-green-500 block w-full pl-10 pr-12 py-2 sm:text-sm border-gray-300 rounded-md"
                placeholder="Search files by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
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
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
              >
                {modules.map(mod => (
                  <option key={mod} value={mod}>{mod}</option>
                ))}
              </select>
              
              <select 
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
              >
                {semesters.map(sem => (
                  <option key={sem} value={sem}>{sem}</option>
                ))}
              </select>
              
              <select 
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                {academicYears.map(year => (
                  <option key={year} value={year}>{year}</option>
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
                <option value="Most views">Most views</option>
                <option value="Most likes">Most likes</option>
              </select>
            </div>
            
            {filteredResources.length > 0 && (
              <div className="text-sm text-gray-500">
                Showing {filteredResources.length} of {resources.length} files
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
                            <div className="flex items-center">
                            <h3 className="text-sm font-medium text-gray-900">{resource.title}</h3>
                            </div>
                            <p className="text-xs text-gray-500">{resource.resource_type?.name || 'File'}</p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => openEditModal(resource)}
                            className="p-1 rounded text-blue-600 hover:bg-blue-50"
                            title="Edit resource"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                                <button
                                  onClick={() => confirmDelete(resource.id)}
                            className="p-1 rounded text-red-600 hover:bg-red-50"
                            title="Delete resource"
                                >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                                </button>
                        </div>
                      </div>
                      <div className="p-5">
                        {resource.description && (
                          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{resource.description}</p>
                        )}
                        <div className="grid grid-cols-2 gap-1 mb-3">
                          {resource.module && (
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                              </svg>
                              <span className="text-xs text-gray-500">{resource.module.name}</span>
                            </div>
                          )}
                          {resource.semester && (
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="text-xs text-gray-500">{resource.semester.name}</span>
                            </div>
                          )}
                          {resource.academic_year && (
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                              <span className="text-xs text-gray-500">{resource.academic_year.year_range}</span>
                            </div>
                          )}
                          {resource.campus && (
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                              <span className="text-xs text-gray-500">{resource.campus.name}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Added on {formatDate(resource.created_at)}</span>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              {resource.views_count || 0}
                            </div>
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              {resource.likes_count || 0}
                            </div>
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
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => copyLink(resource.resource_url)}
                              className="text-gray-500 hover:text-gray-700 text-sm"
                              title="Copy link"
                            >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                          </button>
                          </div>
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
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              {resource.views_count || 0}
                            </div>
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              {resource.likes_count || 0}
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">{formatDate(resource.created_at)}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-1">
                        <p className="text-xs text-gray-500">{resource.resource_type?.name || 'File'}</p>
                          {resource.module && (
                            <p className="text-xs text-gray-500">• {resource.module.name}</p>
                          )}
                          {resource.semester && (
                            <p className="text-xs text-gray-500">• {resource.semester.name}</p>
                          )}
                          {resource.academic_year && (
                            <p className="text-xs text-gray-500">• {resource.academic_year.year_range}</p>
                          )}
                        </div>
                        {resource.description && (
                          <p className="text-xs text-gray-600 mt-1 line-clamp-1">{resource.description}</p>
                        )}
                      </div>
                      <div className="ml-4 flex-shrink-0 flex items-center space-x-2">
                        <a
                          href={resource.resource_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-2 py-1 border border-green-300 rounded-md shadow-sm text-xs text-green-700 bg-green-50 hover:bg-green-100"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          Open
                        </a>
                                <button
                                  onClick={() => openEditModal(resource)}
                          className="inline-flex items-center px-2 py-1 border border-blue-300 rounded-md shadow-sm text-xs text-blue-700 bg-blue-50 hover:bg-blue-100"
                                >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                                  Edit
                                </button>
                                <button
                                  onClick={() => confirmDelete(resource.id)}
                          className="inline-flex items-center px-2 py-1 border border-red-300 rounded-md shadow-sm text-xs text-red-700 bg-red-50 hover:bg-red-100"
                                >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                                  Delete
                                </button>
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
                {searchTerm || resourceTypeFilter !== "All files" || moduleFilter !== "All modules" || 
                 semesterFilter !== "All semesters" || yearFilter !== "All years" ? 
                  "No matching files found with the current filters. Try adjusting your search criteria." :
                  "Get started by sharing your first resource. Click the \"Share Link\" button above."}
              </p>
              {searchTerm || resourceTypeFilter !== "All files" || moduleFilter !== "All modules" || 
               semesterFilter !== "All semesters" || yearFilter !== "All years" ? (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setResourceTypeFilter("All files");
                    setModuleFilter("All modules");
                    setSemesterFilter("All semesters");
                    setYearFilter("All years");
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset Filters
                </button>
              ) : (
              <Link
                href="/dashboard/upload"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Share Your First Resource
              </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 rounded-xl max-w-md w-full p-6 shadow-2xl transform transition-all border-2 border-red-100 ring-4 ring-red-50/50">
            <div className="flex items-center mb-5">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-100 flex-shrink-0 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Delete Resource</h3>
            </div>
            <p className="text-gray-600 mb-6 pl-16">
              Are you sure you want to delete this resource? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                disabled={isDeleteLoading}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmation)}
                className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                disabled={isDeleteLoading}
              >
                {isDeleteLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </span>
                ) : 'Delete Resource'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {isEditModalOpen && editResource && (
        <div className="fixed inset-0 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 rounded-xl max-w-2xl w-full p-6 shadow-2xl transform transition-all border-2 border-blue-100 ring-4 ring-blue-50/50">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-100 flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Edit Resource</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {isLoadingOptions ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <form onSubmit={handleEditSubmit} className="space-y-5 max-h-[70vh] overflow-y-auto pr-2">
                {/* Basic Information Section */}
                <div className="p-4 bg-blue-50/50 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-800 mb-3">Basic Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title*</label>
                      <input
                        type="text"
                        id="title"
                        value={editForm.title}
                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                        required
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                        placeholder="Enter resource title"
                      />
                    </div>
                    <div>
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        id="description"
                        value={editForm.description}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                        rows={3}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                        placeholder="Enter resource description (optional)"
                      />
                    </div>
                    <div>
                      <label htmlFor="resource_url" className="block text-sm font-medium text-gray-700 mb-1">Resource URL*</label>
                      <input
                        type="url"
                        id="resource_url"
                        value={editForm.resource_url}
                        onChange={(e) => setEditForm({...editForm, resource_url: e.target.value})}
                        required
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                        placeholder="https://example.com/resource"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Classification Section */}
                <div className="p-4 bg-green-50/50 rounded-lg">
                  <h4 className="text-sm font-medium text-green-800 mb-3">Resource Classification</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="resourceType" className="block text-sm font-medium text-gray-700 mb-1">Resource Type</label>
                      <select
                        id="resourceType"
                        value={selectedResourceType}
                        onChange={(e) => setSelectedResourceType(e.target.value)}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                      >
                        <option value="">Select a type</option>
                        {resourceTypeOptions.map(type => (
                          <option key={type.id} value={type.id}>{type.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="module" className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                      <select
                        id="module"
                        value={selectedModule}
                        onChange={(e) => setSelectedModule(e.target.value)}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                      >
                        <option value="">Select a module</option>
                        {moduleOptions.map(module => (
                          <option key={module.id} value={module.id}>{module.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="semester" className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                      <select
                        id="semester"
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                      >
                        <option value="">Select a semester</option>
                        {semesterOptions.map(semester => (
                          <option key={semester.id} value={semester.id}>{semester.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
                      <select
                        id="academicYear"
                        value={selectedAcademicYear}
                        onChange={(e) => setSelectedAcademicYear(e.target.value)}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                      >
                        <option value="">Select academic year</option>
                        {academicYearOptions.map(year => (
                          <option key={year.id} value={year.id}>{year.year_range}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                
                {/* Institution Section */}
                <div className="p-4 bg-purple-50/50 rounded-lg">
                  <h4 className="text-sm font-medium text-purple-800 mb-3">Institution Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="campus" className="block text-sm font-medium text-gray-700 mb-1">Campus</label>
                      <select
                        id="campus"
                        value={selectedCampus}
                        onChange={(e) => setSelectedCampus(e.target.value)}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                      >
                        <option value="">Select a campus</option>
                        {campusOptions.map(campus => (
                          <option key={campus.id} value={campus.id}>{campus.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="filiere" className="block text-sm font-medium text-gray-700 mb-1">Filière</label>
                      <select
                        id="filiere"
                        value={selectedFiliere}
                        onChange={(e) => setSelectedFiliere(e.target.value)}
                        className="focus:ring-green-500 focus:border-green-500 block w-full px-4 py-3 shadow-sm text-sm border-gray-300 rounded-lg"
                      >
                        <option value="">Select a filière</option>
                        {filiereOptions.map(filiere => (
                          <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthGuard>
  );
} 