'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { motion } from 'framer-motion';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Database } from '@/types/supabase';

interface Campus {
  id: string;
  name: string;
  description: string;
  ville: string;
  location: string;
  phone: string;
  created_at: string;
}

interface City {
  name: string;
  color: string;
}

type SortField = 'name' | 'created_at' | 'ville';
type SortDirection = 'asc' | 'desc';

export default function CampusManagement() {
  const supabase = createClientComponentClient<Database>();
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);
  const [deleteCampusId, setDeleteCampusId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    ville: '',
    location: '',
    phone: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);
  const deleteModalRef = useRef<HTMLDivElement>(null);
  const cityModalRef = useRef<HTMLDivElement>(null);
  const [filterVille, setFilterVille] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [uniqueCities, setUniqueCities] = useState<string[]>([]);
  const [showAddCityModal, setShowAddCityModal] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  const [editingCity, setEditingCity] = useState<string | null>(null);
  const [showCityManager, setShowCityManager] = useState(false);
  const [deletingCity, setDeletingCity] = useState<string | null>(null);
  
  // Predefined gradient colors
  const gradientColors = [
    'from-blue-600 to-blue-500',
    'from-green-600 to-green-500',
    'from-red-600 to-red-500',
    'from-purple-600 to-purple-500',
    'from-yellow-600 to-yellow-500',
    'from-teal-600 to-teal-500',
    'from-pink-600 to-pink-500',
    'from-indigo-600 to-indigo-500',
    'from-amber-600 to-amber-500',
    'from-cyan-600 to-cyan-500',
    'from-emerald-600 to-emerald-500',
    'from-violet-600 to-violet-500',
    'from-fuchsia-600 to-fuchsia-500',
    'from-rose-600 to-rose-500',
    'from-sky-600 to-sky-500',
    'from-lime-600 to-lime-500'
  ];
  
  const defaultCityColor = 'from-gray-600 to-gray-500';
  
  // Get color based on the city using a hash function for consistency
  const getCityColor = (ville: string) => {
    if (!ville) return defaultCityColor;
    
    // Normalize ville to uppercase for consistent comparison
    const normalizedVille = ville.toUpperCase();
    
    // Find the city index in uniqueCities
    const cityIndex = uniqueCities.findIndex(city => 
      city.toUpperCase() === normalizedVille
    );
    
    // If city is found, assign a color from the gradients array
    if (cityIndex >= 0) {
      // Use modulo to cycle through available colors if we have more cities than colors
      return gradientColors[cityIndex % gradientColors.length];
    }
    
    return defaultCityColor;
  };

  // Fetch campuses
  useEffect(() => {
    fetchCampuses();
  }, []);

  const fetchCampuses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('campuses')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      if (data) {
      setCampuses(data);
        
        // Extract unique cities for the filter dropdown and color assignment
        const cities = [...new Set(
          data
            .map(campus => campus.ville)
            .filter(Boolean)
            .map(ville => ville.trim())
        )].sort();
        
        setUniqueCities(cities);
      }
    } catch (error) {
      console.error('Error fetching campuses:', error);
      toast.error('Failed to load campuses');
    } finally {
      setLoading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name.trim()) {
      toast.error('Campus name is required');
      return;
    }

    if (!formData.ville) {
      toast.error('City is required');
      return;
    }
    
    // Check if we need to add a new city
    if (formData.ville === '__new__') {
      setShowAddCityModal(true);
      return;
    }

    setLoading(true);
    
    try {
      const campusData = {
        name: formData.name.trim(),
        description: formData.description?.trim() || '',
        ville: formData.ville?.trim() || '',
        location: formData.location?.trim() || '',
        phone: formData.phone?.trim() || ''
      };

      if (editingCampus) {
        // Update existing campus
        const { data, error } = await supabase
          .from('campuses')
          .update(campusData)
          .eq('id', editingCampus.id)
          .select();
        
        if (error) {
          console.error('Update error:', error);
          toast.error(error.message || 'Failed to update campus');
          return;
        }
        
        toast.success('Campus updated successfully');
      } else {
        // Create new campus
        const { data, error } = await supabase
          .from('campuses')
          .insert([campusData])
          .select();
        
        if (error) {
          console.error('Insert error:', error);
          toast.error(error.message || 'Failed to create campus');
          return;
        }
        
        toast.success('Campus created successfully');
      }

      // Reset form and close modal
      setShowCreateForm(false);
      setEditingCampus(null);
      setFormData({ name: '', description: '', ville: '', location: '', phone: '' });
      
      // Refresh the campuses list
      fetchCampuses();
    } catch (err) {
      console.error('Error saving campus:', err);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!deleteCampusId) return;
    try {
      const { error } = await supabase
        .from('campuses')
        .delete()
        .eq('id', deleteCampusId);

      if (error) throw error;
      toast.success('Campus deleted successfully');
      setDeleteCampusId(null);
      fetchCampuses();
    } catch (error) {
      console.error('Error deleting campus:', error);
      toast.error('Failed to delete campus');
    }
  };

  // Handle edit
  const handleEdit = (campus: Campus) => {
    setEditingCampus(campus);
    setFormData({
      name: campus.name,
      description: campus.description || '',
      ville: campus.ville || '',
      location: campus.location || '',
      phone: campus.phone || ''
    });
    setShowCreateForm(true);
  };

  // Handle sort change
  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  // Sort indicator component
  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    
    return (
      <span className="ml-1">
        {sortDirection === 'asc' ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </span>
    );
  };

  // Apply filters and sorting to the campuses
  const filteredCampuses = useMemo(() => {
    let filtered = campuses.filter(campus => {
      const matchesSearch = 
    campus.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (campus.description && campus.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (campus.ville && campus.ville.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (campus.location && campus.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (campus.phone && campus.phone.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesVille = !filterVille || (campus.ville && campus.ville === filterVille);
      
      return matchesSearch && matchesVille;
    });
    
    filtered.sort((a, b) => {
      let comparison = 0;
      
      const aValue = a[sortField] || '';
      const bValue = b[sortField] || '';
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else {
        comparison = (aValue < bValue) ? -1 : (aValue > bValue) ? 1 : 0;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    
    return filtered;
  }, [campuses, searchTerm, filterVille, sortField, sortDirection]);

  // Loading animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showCreateForm && modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowCreateForm(false);
        setEditingCampus(null);
        setFormData({ name: '', description: '', ville: '', location: '', phone: '' });
      }
      if (deleteCampusId && deleteModalRef.current && !deleteModalRef.current.contains(event.target as Node)) {
        setDeleteCampusId(null);
      }
      if (showAddCityModal && cityModalRef.current && !cityModalRef.current.contains(event.target as Node)) {
        setShowAddCityModal(false);
        setNewCityName('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showCreateForm, deleteCampusId, showAddCityModal]);

  // Handle city select/change in form
  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    
    if (value === '__new__') {
      setShowAddCityModal(true);
    } else {
      setFormData({ ...formData, ville: value });
    }
  };
  
  // Handle city edit
  const handleEditCity = (city: string) => {
    setEditingCity(city);
    setNewCityName(city);
    setShowAddCityModal(true);
  };

  // Handle city delete
  const handleDeleteCity = async (city: string) => {
    // Check if any campus is using this city
    const isInUse = campuses.some(campus => campus.ville === city);
    
    if (isInUse) {
      toast.error(`Cannot delete city "${city}" because it is used by one or more campuses.`);
      return;
    }
    
    const updatedCities = uniqueCities.filter(c => c !== city);
    setUniqueCities(updatedCities);
    toast.success(`City "${city}" deleted successfully`);
    setDeletingCity(null);
  };
  
  // Handle new city submission
  const handleAddCity = async () => {
    if (!newCityName.trim()) {
      toast.error('City name is required');
      return;
    }
    
    // Format city name to be consistent (uppercase)
    const formattedCityName = newCityName.trim().toUpperCase();
    
    // If editing, remove the old city name first
    let updatedCities = [...uniqueCities];
    if (editingCity && editingCity !== formattedCityName) {
      // Check if the city being edited is in use
      const isInUse = campuses.some(campus => campus.ville === editingCity);
      if (isInUse) {
        toast.error(`Cannot rename city "${editingCity}" because it is used by one or more campuses.`);
        return;
      }
      
      updatedCities = updatedCities.filter(c => c !== editingCity);
    }
    
    // Check if city already exists (and it's not the one being edited)
    if (!editingCity && updatedCities.includes(formattedCityName)) {
      toast.error(`City "${formattedCityName}" already exists`);
      return;
    }
    
    // Add the new city to the list if it's not already there
    if (!updatedCities.includes(formattedCityName)) {
      updatedCities.push(formattedCityName);
    }
    
    // Sort the cities
    updatedCities.sort();
    setUniqueCities(updatedCities);
    
    // Update the form data with the new city if we're in the create/edit campus modal
    if (showCreateForm) {
      setFormData({ ...formData, ville: formattedCityName });
    }
    
    // Reset and close the modal
    setNewCityName('');
    setShowAddCityModal(false);
    setEditingCity(null);
    
    toast.success(`City "${formattedCityName}" ${editingCity ? 'updated' : 'added'} successfully`);
  };

  if (loading) {
    return (
      <AdminLayout title="Campus Management">
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Campus Management">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        {/* Header with Search and Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4">
          <div className="flex-1">
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-1 md:mb-2">
              Campus Management
            </h1>
            <p className="text-sm text-gray-400">
              Manage your educational campuses and their information
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search campuses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-4 py-2 md:py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg md:rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50 transition-all"
            />
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            {/* Cities Management Button */}
            <button
              onClick={() => setShowCityManager(!showCityManager)}
              className={`flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 text-white rounded-lg md:rounded-xl transition-all cursor-pointer shadow-lg ${showCityManager ? 'bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 shadow-blue-700/20' : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-blue-500/20'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1.5 md:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {showCityManager ? 'Hide City Manager' : 'Manage Cities'}
            </button>
            
            {/* Add Campus Button */}
            <button
              onClick={() => {
                setEditingCampus(null);
                setFormData({ name: '', description: '', ville: '', location: '', phone: '' });
                setShowCreateForm(true);
              }}
              className="flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg md:rounded-xl hover:from-green-700 hover:to-green-600 transition-all cursor-pointer shadow-lg shadow-green-500/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1.5 md:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Campus
            </button>
          </div>
        </div>

        {/* Cities Overview - Only shown when city manager is active */}
        {showCityManager && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-lg md:rounded-2xl p-3 md:p-5 border border-gray-700/50"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-3 md:mb-4">
              <div>
                <h3 className="text-base md:text-lg font-medium text-white mb-1 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1.5 md:mr-2 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  City Manager
                </h3>
                <p className="text-xs md:text-sm text-gray-400">
                  {uniqueCities.length} {uniqueCities.length === 1 ? 'city' : 'cities'} available. Add, edit or delete cities.
                </p>
              </div>
              
              <button 
                onClick={() => {
                  setNewCityName('');
                  setEditingCity(null);
                  setShowAddCityModal(true);
                }}
                className="mt-2 md:mt-0 px-3 md:px-4 py-1.5 md:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center self-start md:self-auto text-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add New City
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3 mt-3 md:mt-4">
              {uniqueCities.map((city) => (
                <div 
                  key={city}
                  className={`p-2 md:p-3 rounded-lg flex items-center justify-between shadow-sm border border-gray-700/50 bg-gray-800/50 group hover:bg-gray-700/50 transition-colors`}
                >
                  <div className="flex items-center">
                    <div className={`h-6 w-6 md:h-8 md:w-8 rounded-lg flex items-center justify-center shadow-md ${getCityColor(city).replace('from-', 'bg-').split(' ')[0]}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                    </div>
                    <span className="text-white ml-2 md:ml-3 font-medium text-sm md:text-base">{city}</span>
                  </div>
                  
                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditCity(city)}
                      className="p-1 md:p-1.5 text-blue-400 hover:bg-gray-600/50 rounded-lg transition-colors"
                      title="Edit city"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setDeletingCity(city)}
                      className="p-1 md:p-1.5 text-red-400 hover:bg-gray-600/50 rounded-lg transition-colors"
                      title="Delete city"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
              
              {uniqueCities.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-6 md:py-8 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 md:h-12 md:w-12 text-gray-600 mb-3 md:mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="text-base md:text-lg font-medium text-gray-300 mb-1">No cities available</p>
                  <p className="text-xs md:text-sm text-gray-500">Add your first city to get started</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Filter Controls - Simplified and Collapsible */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 md:gap-4 bg-gray-800/50 p-3 rounded-lg md:rounded-xl border border-gray-700/50">
          <div className="flex flex-wrap items-center gap-2 w-full">
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <select
                id="filter-ville"
                value={filterVille}
                onChange={(e) => setFilterVille(e.target.value)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50"
              >
                <option value="">All Cities</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
              
              <select
                id="sort-field"
                value={sortField}
                onChange={(e) => setSortField(e.target.value as SortField)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50"
              >
                <option value="name">Sort by Name</option>
                <option value="ville">Sort by City</option>
                <option value="created_at">Sort by Date</option>
              </select>
              
              <select
                id="sort-direction"
                value={sortDirection}
                onChange={(e) => setSortDirection(e.target.value as SortDirection)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50"
              >
                <option value="asc">↑ Ascending</option>
                <option value="desc">↓ Descending</option>
              </select>
            </div>
            
            <div className="ml-auto">
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setFilterVille('');
                  setSortField('name');
                  setSortDirection('asc');
                }}
                className="px-2 md:px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-xs md:text-sm flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 inline mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <motion.div 
            variants={itemVariants}
            className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-700/50 hover:border-green-500/30 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Campuses</p>
                <p className="text-2xl font-bold text-white mt-1">{campuses.length}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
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
                <p className="text-sm font-medium text-gray-400">Recently Added</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {campuses.length > 0 ? campuses[0].name : 'None'}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  {campuses.length > 0 ? new Date(campuses[0].created_at).toLocaleDateString() : ''}
                </p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                <p className="text-sm font-medium text-gray-400">System Status</p>
                <p className="text-2xl font-bold text-white mt-1">Active</p>
                <p className="text-sm text-gray-400 mt-1">All services operational</p>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Campus List */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-gray-700/50"
        >
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-900/50 border-b border-gray-700/50">
                  <th 
                    className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSortChange('name')}
                  >
                    Name <SortIndicator field="name" />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Description
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSortChange('ville')}
                  >
                    City <SortIndicator field="ville" />
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSortChange('created_at')}
                  >
                    Created At <SortIndicator field="created_at" />
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCampuses.length > 0 ? (
                  filteredCampuses.map((campus) => (
                    <motion.tr 
                      key={campus.id} 
                      variants={itemVariants}
                      className="hover:bg-gray-700/50 border-b border-gray-700/50 last:border-b-0 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className={`bg-gradient-to-br ${getCityColor(campus.ville)} rounded-xl p-2.5 mr-3 shadow-lg`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                          <div>
                            <span className="font-medium text-white block group-hover:text-green-400 transition-colors">{campus.name}</span>
                            <span className="text-sm text-gray-400">{campus.ville}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-gray-300 line-clamp-2 mb-2">
                          {campus.description || '-'}
                        </p>
                          <div className="flex items-center text-sm text-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {campus.location}
                          </div>
                          <div className="flex items-center text-sm text-gray-400 mt-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            {campus.phone}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                        {campus.ville || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                        {new Date(campus.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleEdit(campus)}
                          className="inline-flex items-center px-3 py-1.5 bg-gray-700/50 text-green-400 hover:bg-gray-600/50 rounded-lg mr-2 transition-all cursor-pointer group/btn"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteCampusId(campus.id)}
                          className="inline-flex items-center px-3 py-1.5 bg-gray-700/50 text-red-400 hover:bg-gray-600/50 rounded-lg transition-all cursor-pointer group/btn"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </button>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                      <div className="flex flex-col items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <p className="text-lg font-medium text-gray-300 mb-1">
                          {searchTerm ? 'No campuses found' : 'No campuses yet'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {searchTerm ? 'Try adjusting your search terms' : 'Add your first campus to get started'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden">
            {filteredCampuses.length > 0 ? (
              <div className="divide-y divide-gray-700/50">
                {filteredCampuses.map((campus) => (
                  <motion.div 
                    key={campus.id} 
                    variants={itemVariants}
                    className="p-4 hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className={`bg-gradient-to-br ${getCityColor(campus.ville)} rounded-xl p-2.5 mr-3 shadow-lg`}>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                        <div>
                          <span className="font-medium text-white block">{campus.name}</span>
                          <span className="text-sm text-gray-400">{campus.ville}</span>
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 whitespace-nowrap">
                        {new Date(campus.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    
                    {campus.description && (
                      <p className="text-sm text-gray-300 mb-3 line-clamp-2 pl-11">
                        {campus.description}
                      </p>
                    )}
                    
                    <div className="flex items-center text-xs text-gray-400 mb-1.5 pl-11">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {campus.location || 'No location specified'}
                    </div>
                    
                    <div className="flex items-center text-xs text-gray-400 mb-3 pl-11">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {campus.phone || 'No phone specified'}
                    </div>
                    
                    <div className="flex justify-end space-x-2 mt-3">
                      <button
                        onClick={() => handleEdit(campus)}
                        className="inline-flex items-center px-2.5 py-1.5 bg-gray-700/50 text-green-400 hover:bg-gray-600/50 rounded-lg transition-all cursor-pointer text-xs"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteCampusId(campus.id)}
                        className="inline-flex items-center px-2.5 py-1.5 bg-gray-700/50 text-red-400 hover:bg-gray-600/50 rounded-lg transition-all cursor-pointer text-xs"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-8 text-center text-gray-400">
                <div className="flex flex-col items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <p className="text-lg font-medium text-gray-300 mb-1">
                    {searchTerm ? 'No campuses found' : 'No campuses yet'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {searchTerm ? 'Try adjusting your search terms' : 'Add your first campus to get started'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Create/Edit Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-4 overflow-y-auto">
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-gradient-to-b from-gray-800/95 to-gray-900/95 rounded-2xl shadow-2xl w-full max-w-2xl my-4 md:my-8 overflow-hidden flex flex-col border border-gray-700/50"
            >
              {/* Modal Header */}
              <div className="p-4 md:p-6 border-b border-gray-700/50 sticky top-0 bg-gradient-to-r from-gray-800/95 to-gray-900/95 z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg md:text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                      {editingCampus ? 'Edit Campus' : 'Create New Campus'}
                    </h2>
                    <p className="text-xs md:text-sm text-gray-400 mt-1">
                      {editingCampus ? 'Update campus information' : 'Add a new campus to the system'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setEditingCampus(null);
                      setFormData({ name: '', description: '', ville: '', location: '', phone: '' });
                    }}
                    className="text-gray-400 hover:text-white cursor-pointer p-1 hover:bg-gray-700/50 rounded-full transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-4 md:p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
                <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 md:mb-1.5">
                      Campus Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 md:py-2.5 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                        placeholder="Enter campus name"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1 md:mt-1.5 italic">
                      Preferably use CAPITAL LETTERS for campus names (e.g., EMSI CENTRE 1)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 md:mb-1.5">
                      City (Ville)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                      </div>
                      <select
                        value={formData.ville}
                        onChange={handleCityChange}
                        className="w-full pl-10 pr-10 py-2 md:py-2.5 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all appearance-none"
                        required
                      >
                        <option value="" disabled>Select a city</option>
                        {uniqueCities.map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                        <option value="__new__">+ Add New City</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 md:mt-1.5 italic">
                      Preferably use consistent capitalization for cities (e.g., CASABLANCA)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 md:mb-1.5">
                      Location
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 md:py-2.5 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                        placeholder="Enter campus address"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 md:mb-1.5">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 md:py-2.5 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 md:mb-1.5">
                      Description
                    </label>
                    <div className="relative">
                      <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                        </svg>
                      </div>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 md:py-2.5 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
                        rows={4}
                        placeholder="Enter campus description"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-2 md:space-x-3 pt-2 md:pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setEditingCampus(null);
                        setFormData({ name: '', description: '', ville: '', location: '', phone: '' });
                      }}
                      className="px-3 md:px-4 py-2 md:py-2.5 bg-gray-700/50 text-gray-300 rounded-lg md:rounded-xl hover:bg-gray-600/50 transition-colors cursor-pointer flex items-center text-sm"
                      disabled={loading}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 md:px-4 py-2 md:py-2.5 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg md:rounded-xl hover:from-green-700 hover:to-green-600 transition-all cursor-pointer flex items-center shadow-lg shadow-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-1.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          {editingCampus ? 'Updating...' : 'Creating...'}
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {editingCampus ? (
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            ) : (
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            )}
                          </svg>
                          {editingCampus ? 'Update Campus' : 'Create Campus'}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteCampusId && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-4">
            <motion.div
              ref={deleteModalRef}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-gradient-to-b from-gray-800/90 to-gray-900/90 rounded-2xl shadow-xl w-full max-w-md p-4 md:p-6 border border-gray-700/50"
            >
              <div className="flex items-center text-red-500 mb-3 md:mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h2 className="text-lg md:text-xl font-bold">Delete Campus</h2>
              </div>
              
              <p className="text-sm md:text-base text-gray-300 mb-4 md:mb-6">
                Are you sure you want to delete this campus? This action cannot be undone and may affect other data associated with this campus.
              </p>
              
              <div className="flex justify-end space-x-2 md:space-x-3">
                <button
                  onClick={() => setDeleteCampusId(null)}
                  className="px-3 md:px-4 py-2 md:py-2.5 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-600/50 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-3 md:px-4 py-2 md:py-2.5 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:from-red-700 hover:to-red-600 transition-all flex items-center shadow-lg shadow-red-500/20 text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Campus
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Add/Edit City Modal */}
        {showAddCityModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-4">
            <motion.div
              ref={cityModalRef}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-gradient-to-b from-gray-800/90 to-gray-900/90 rounded-2xl shadow-xl w-full max-w-md p-4 md:p-6 border border-gray-700/50"
            >
              <div className="flex items-center text-blue-500 mb-3 md:mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <h2 className="text-lg md:text-xl font-bold">
                  {editingCity ? 'Edit City' : 'Add New City'}
                </h2>
              </div>
              
              <div className="mb-4 md:mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-1 md:mb-1.5">
                  City Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 md:py-2.5 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter city name"
                    required
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1 md:mt-1.5 italic">
                  Preferably use consistent capitalization for all cities (e.g., CASABLANCA)
                </p>
              </div>
              
              <div className="flex justify-end space-x-2 md:space-x-3">
                <button
                  onClick={() => {
                    setShowAddCityModal(false);
                    setEditingCity(null);
                    setNewCityName('');
                  }}
                  className="px-3 md:px-4 py-2 md:py-2.5 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-600/50 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCity}
                  className="px-3 md:px-4 py-2 md:py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all flex items-center shadow-lg shadow-blue-500/20 text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {editingCity ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    )}
                  </svg>
                  {editingCity ? 'Update City' : 'Add City'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete City Confirmation Modal */}
        {deletingCity && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-gradient-to-b from-gray-800/90 to-gray-900/90 rounded-2xl shadow-xl w-full max-w-md p-4 md:p-6 border border-gray-700/50"
            >
              <div className="flex items-center text-red-500 mb-3 md:mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h2 className="text-lg md:text-xl font-bold">Delete City</h2>
              </div>
              
              <p className="text-sm md:text-base text-gray-300 mb-4 md:mb-6">
                Are you sure you want to delete city "{deletingCity}"? This action cannot be undone and may affect campuses associated with this city.
              </p>
              
              <div className="flex justify-end space-x-2 md:space-x-3">
                <button
                  onClick={() => setDeletingCity(null)}
                  className="px-3 md:px-4 py-2 md:py-2.5 bg-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-600/50 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteCity(deletingCity)}
                  className="px-3 md:px-4 py-2 md:py-2.5 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:from-red-700 hover:to-red-600 transition-all flex items-center shadow-lg shadow-red-500/20 text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete City
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
} 