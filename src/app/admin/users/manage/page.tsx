'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { motion } from 'framer-motion';
import UserDetails from './UserDetails';
import UserFilters from './UserFilters';

// Define interfaces for user data
interface User {
  id: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
  campus: { id: string, name: string } | null;
  filiere: { id: string, name: string } | null;
  resource_count: number;
  created_at: string;
  updated_at: string;
  last_active: string | null;
  verified: boolean | null;
}

type SortField = 'full_name' | 'created_at' | 'campus' | 'filiere' | 'resource_count';
type SortDirection = 'asc' | 'desc';

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortField, setSortField] = useState<SortField>('full_name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [filterCampus, setFilterCampus] = useState<string>('');
  const [filterFiliere, setFilterFiliere] = useState<string>('');
  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
    total: 0
  });
  const [showStats, setShowStats] = useState(true);
  const [campuses, setCampuses] = useState<{id: string, name: string}[]>([]);
  const [filieres, setFilieres] = useState<{id: string, name: string}[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    id: '',
    full_name: '',
    email: '',
    campus_id: '',
    filiere_id: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Update form data when a user is selected
  useEffect(() => {
    if (selectedUser) {
      if (selectedUser.id === 'new') {
        setFormData({
          id: 'new',
          full_name: '',
          email: '',
          campus_id: '',
          filiere_id: '',
          password: ''
        });
      } else {
        setFormData({
          id: selectedUser.id,
          full_name: selectedUser.full_name || '',
          email: selectedUser.email || '',
          campus_id: selectedUser.campus?.id || '',
          filiere_id: selectedUser.filiere?.id || '',
          password: ''
        });
      }
      setErrorMessage('');
    }
  }, [selectedUser]);

  // Handle form field changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      if (formData.id === 'new') {
        // Create new user
        const response = await fetch('/api/admin/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Failed to create user');
        }
        
        const data = await response.json();
        
        // Add the new user to the list
        setUsers(prevUsers => [...prevUsers, data.user]);
        toast.success('User created successfully');
      } else {
        // Update existing user
        const response = await fetch('/api/admin/users', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Failed to update user');
        }
        
        // Update the user in the list
        setUsers(prevUsers => prevUsers.map(user => 
          user.id === formData.id ? { ...user, ...formData } : user
        ));
        toast.success('User updated successfully');
      }
      
      // Reset form and close modal
      setSelectedUser(null);
    } catch (error: any) {
      setErrorMessage(error.message || 'An error occurred');
      toast.error(error.message || 'Failed to save user');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle user deletion
  const handleDeleteUser = async () => {
    if (!confirmDelete) return;
    
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/users?id=${confirmDelete}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete user');
      }
      
      // Remove the deleted user from the list
      setUsers(prevUsers => prevUsers.filter(u => u.id !== confirmDelete));
      
      // Clear selected user if it's the one that was deleted
      if (selectedUser && selectedUser.id === confirmDelete) {
        setSelectedUser(null);
      }
      
      toast.success('User deleted successfully');
      setConfirmDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
    } finally {
      setIsDeleting(false);
    }
  };

  // Fetch users with specified filters
  const fetchUsers = async (resetPagination = false) => {
    try {
      setLoading(true);
      
      const offset = resetPagination ? 0 : pagination.offset;
      
      let url = new URL('/api/admin/users', window.location.origin);
      url.searchParams.append('limit', pagination.limit.toString());
      url.searchParams.append('offset', offset.toString());
      
      if (searchTerm) url.searchParams.append('search', searchTerm);
      if (filterCampus) url.searchParams.append('campus', filterCampus);
      if (filterFiliere) url.searchParams.append('filiere', filterFiliere);
      
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      
      const data = await response.json();
      
      // Ensure resource_count is a number for all users
      const processedUsers = data.users.map((user: any) => ({
        ...user,
        resource_count: typeof user.resource_count === 'number' ? user.resource_count : parseInt(user.resource_count) || 0
      }));
      
      setUsers(processedUsers);
      
      // Extract unique campuses and filieres
      const uniqueCampusMap = new Map<string, {id: string, name: string}>();
      const uniqueFiliereMap = new Map<string, {id: string, name: string}>();
      
      processedUsers.forEach((user: User) => {
        if (user.campus) {
          uniqueCampusMap.set(user.campus.id, user.campus);
        }
        if (user.filiere) {
          uniqueFiliereMap.set(user.filiere.id, user.filiere);
        }
      });
      
      const uniqueCampuses = Array.from(uniqueCampusMap.values())
        .sort((a, b) => a.name.localeCompare(b.name));
      
      const uniqueFilieres = Array.from(uniqueFiliereMap.values())
        .sort((a, b) => a.name.localeCompare(b.name));
      
      setCampuses(uniqueCampuses);
      setFilieres(uniqueFilieres);
      
      setPagination({
        ...pagination,
        offset: resetPagination ? 0 : pagination.offset,
        total: data.total || data.count || processedUsers.length
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchUsers(true);
  }, []);

  // Refetch when search term changes
  useEffect(() => {
    fetchUsers(true);
  }, [searchTerm, filterCampus, filterFiliere]);

  // Handle updating a user
  const handleUpdateUser = async (updatedUser: User) => {
    try {
      const response = await fetch(`/api/admin/users`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedUser),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update user');
      }
      
      // Update the user in the list
      setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
      
      toast.success('User updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user');
      throw error;
    }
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
    if (sortField !== field) {
      return <span className="text-gray-400 ml-1">↕</span>;
    }
    return sortDirection === 'asc' 
      ? <span className="text-white ml-1">↑</span> 
      : <span className="text-white ml-1">↓</span>;
  };

  // Filtered and sorted users
  const filteredUsers = useMemo(() => {
    return users
      .filter(user => {
        // Text search filter
        const firstName = user.first_name || '';
        const lastName = user.last_name || '';
        const fullName = user.full_name || 'Unknown';
        const campusName = user.campus?.name || '';
        const filiereName = user.filiere?.name || '';
        
        const textMatch = searchTerm === '' || 
          firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          campusName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          filiereName.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Campus filter
        const campusMatch = filterCampus === '' || user.campus?.name === filterCampus;
        
        // Filiere filter
        const filiereMatch = filterFiliere === '' || user.filiere?.name === filterFiliere;
        
        return textMatch && campusMatch && filiereMatch;
      })
      .sort((a, b) => {
        // Sort based on the selected field and direction
        if (sortField === 'full_name') {
          const nameA = a.full_name || 'Unknown';
          const nameB = b.full_name || 'Unknown';
          return sortDirection === 'asc' 
            ? nameA.localeCompare(nameB)
            : nameB.localeCompare(nameA);
        }
        
        if (sortField === 'campus') {
          const campusA = a.campus?.name || '';
          const campusB = b.campus?.name || '';
          return sortDirection === 'asc' 
            ? campusA.localeCompare(campusB)
            : campusB.localeCompare(campusA);
        }
        
        if (sortField === 'filiere') {
          const filiereA = a.filiere?.name || '';
          const filiereB = b.filiere?.name || '';
          return sortDirection === 'asc' 
            ? filiereA.localeCompare(filiereB)
            : filiereB.localeCompare(filiereA);
        }
        
        if (sortField === 'resource_count') {
          const countA = a.resource_count || 0;
          const countB = b.resource_count || 0;
          return sortDirection === 'asc'
            ? countA - countB
            : countB - countA;
        }
        
        if (sortField === 'created_at') {
          return sortDirection === 'asc'
            ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        
        return 0;
      });
  }, [users, searchTerm, filterCampus, filterFiliere, sortField, sortDirection]);

  // Handle pagination
  const handleNextPage = () => {
    if (pagination.offset + pagination.limit < pagination.total) {
      setPagination({
        ...pagination,
        offset: pagination.offset + pagination.limit,
      });
      fetchUsers(false);
    }
  };

  const handlePrevPage = () => {
    if (pagination.offset >= pagination.limit) {
      setPagination({
        ...pagination,
        offset: pagination.offset - pagination.limit,
      });
      fetchUsers(false);
    }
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        when: "beforeChildren", 
        staggerChildren: 0.1 
      }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (loading && users.length === 0) {
    return (
      <AdminLayout title="User Management">
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="User Management">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        {/* Header with Search and Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4">
          <div className="flex-1">
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-1 md:mb-2">
              User Management
            </h1>
            <p className="text-sm text-gray-400">
              Manage users, their roles and account information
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
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-4 py-2 md:py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg md:rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
            />
          </div>
          
          {/* Add New User Button */}
          <button
            onClick={() => setSelectedUser({ id: 'new' } as User)}
            className="px-4 py-2 md:py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg md:rounded-xl text-sm font-medium shadow-sm hover:shadow-md transition-all flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New User
          </button>
          
          {/* View Toggles */}
          <div className="flex items-center space-x-2 mt-3 sm:mt-0">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              aria-label="List view"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              aria-label="Grid view"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4 bg-gray-800/50 p-3 rounded-lg md:rounded-xl border border-gray-700/50">
          <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full">
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <select
                id="filter-campus"
                value={filterCampus}
                onChange={(e) => setFilterCampus(e.target.value)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              >
                <option value="">All Campuses</option>
                {campuses.map((campus) => (
                  <option key={campus.id} value={campus.name}>{campus.name}</option>
                ))}
              </select>
              
              <select
                id="filter-filiere"
                value={filterFiliere}
                onChange={(e) => setFilterFiliere(e.target.value)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              >
                <option value="">All Filieres</option>
                {filieres.map((filiere) => (
                  <option key={filiere.id} value={filiere.name}>{filiere.name}</option>
                ))}
              </select>
              
              <select
                id="sort-field"
                value={sortField}
                onChange={(e) => setSortField(e.target.value as SortField)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              >
                <option value="full_name">Sort by Name</option>
                <option value="campus">Sort by Campus</option>
                <option value="filiere">Sort by Filiere</option>
                <option value="resource_count">Sort by Resources</option>
                <option value="created_at">Sort by Date</option>
              </select>
              
              <select
                id="sort-direction"
                value={sortDirection}
                onChange={(e) => setSortDirection(e.target.value as SortDirection)}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              >
                <option value="asc">↑ Ascending</option>
                <option value="desc">↓ Descending</option>
              </select>
            </div>
            
            <div className="ml-auto flex mt-2 md:mt-0">
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setFilterCampus('');
                  setFilterFiliere('');
                  setSortField('full_name');
                  setSortDirection('asc');
                }}
                className="px-2 md:px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-xs md:text-sm flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset
              </button>
              
              <button
                onClick={() => setShowStats(!showStats)}
                className="px-2 md:px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-xs md:text-sm ml-2 flex items-center"
              >
                {showStats ? 'Hide Stats' : 'Show Stats'}
              </button>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        {showStats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <motion.div 
              variants={itemVariants}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 border border-gray-700/50 hover:border-blue-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Total Users</p>
                  <p className="text-xl md:text-2xl font-bold text-white mt-1">{users.length}</p>
                </div>
                <div className="p-2.5 md:p-3 bg-blue-500/10 rounded-lg md:rounded-xl group-hover:bg-blue-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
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
              variants={itemVariants}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 border border-gray-700/50 hover:border-purple-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Recently Joined</p>
                  <p className="text-xl md:text-2xl font-bold text-white mt-1 line-clamp-1">
                    {users.length > 0 ? 
                      (() => {
                        const mostRecent = [...users].sort((a, b) => 
                          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                        )[0];
                        return `${mostRecent.first_name || ''} ${mostRecent.last_name || ''}`;
                      })() 
                      : 'None'
                    }
                  </p>
                  <p className="text-xs md:text-sm text-gray-400 mt-1">
                    {users.length > 0 ? 
                      formatDate([...users].sort((a, b) => 
                        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                      )[0].created_at) 
                      : ''
                    }
                  </p>
                </div>
                <div className="p-2.5 md:p-3 bg-purple-500/10 rounded-lg md:rounded-xl group-hover:bg-purple-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 border border-gray-700/50 hover:border-green-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Active Contributors</p>
                  <p className="text-xl md:text-2xl font-bold text-white mt-1">
                    {filteredUsers.filter(user => user.resource_count > 0).length}
                  </p>
                  <p className="text-xs md:text-sm text-gray-400 mt-1">Users who shared resources</p>
                </div>
                <div className="p-2.5 md:p-3 bg-green-500/10 rounded-lg md:rounded-xl group-hover:bg-green-500/20 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Users List */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg md:shadow-xl overflow-hidden border border-gray-700/50"
        >
              {viewMode === 'list' ? (
            <div>
              {/* Desktop Table View - Hidden on Mobile */}
              <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900/50 border-b border-gray-700/50">
                    <th 
                      className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                      onClick={() => handleSortChange('full_name')}
                    >
                      User <SortIndicator field="full_name" />
                        </th>
                    <th 
                      className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                      onClick={() => handleSortChange('campus')}
                    >
                      Campus <SortIndicator field="campus" />
                        </th>
                    <th 
                      className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                      onClick={() => handleSortChange('filiere')}
                    >
                      Filiere <SortIndicator field="filiere" />
                        </th>
                    <th 
                      className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                      onClick={() => handleSortChange('resource_count')}
                    >
                      Resources <SortIndicator field="resource_count" />
                        </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                        <motion.tr 
                          key={user.id} 
                        variants={itemVariants}
                        className="hover:bg-gray-700/50 border-b border-gray-700/50 last:border-b-0 transition-colors group"
                        onClick={() => setSelectedUser(user)}
                      >
                        <td className="px-6 py-4 cursor-pointer">
                            <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                                {user.avatar_url ? (
                                  <img 
                                    src={user.avatar_url} 
                                    alt={user.full_name || 'User'} 
                                  className="h-10 w-10 rounded-full object-cover border-2 border-gray-700 group-hover:border-blue-500 transition-colors"
                                  />
                                ) : (
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-500 text-white font-medium text-lg`}>
                                  {(user.first_name?.charAt(0) || 'U').toUpperCase()}
                                </div>
                                )}
                              </div>
                              <div className="ml-4">
                              <div className="font-medium text-white group-hover:text-blue-400 transition-colors flex items-center">
                                  {user.full_name || `${user.first_name || ''} ${user.last_name || ''}`}
                                  {user.verified && (
                                    <span className="ml-1.5 inline-flex" title="Verified Account">
                                      <svg className="h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                      </svg>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                          {user.campus?.name || 'No Campus'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                          {user.filiere?.name || 'No Filiere'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            user.resource_count > 10
                              ? 'bg-green-500/20 text-green-400'
                              : user.resource_count > 0
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-gray-500/20 text-gray-400'
                          }`}>
                              {user.resource_count || 0}
                            </span>
                          </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                              <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUser(user);
                            }}
                            className="inline-flex items-center px-3 py-1.5 bg-gray-700/50 text-blue-400 hover:bg-gray-600/50 rounded-lg mr-2 transition-all cursor-pointer group/btn"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            View
                              </button>
                              <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDelete(user.id);
                            }}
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
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                          </svg>
                          <p className="text-lg font-medium text-gray-300 mb-1">
                            {searchTerm || filterCampus || filterFiliere ? 'No users found' : 'No users yet'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {searchTerm || filterCampus || filterFiliere ? 'Try adjusting your search or filters' : 'Users will appear here once they sign up'}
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
                {filteredUsers.length > 0 ? (
                  <div className="divide-y divide-gray-700/50">
                    {filteredUsers.map((user) => (
                      <motion.div 
                        key={user.id}
                        variants={itemVariants}
                        className="p-4 hover:bg-gray-700/50 transition-colors"
                        onClick={() => setSelectedUser(user)}
                      >
                        <div className="flex items-center mb-3">
                          <div className="h-10 w-10 flex-shrink-0">
                            {user.avatar_url ? (
                              <img 
                                src={user.avatar_url} 
                                alt={user.full_name || 'User'} 
                                className="h-10 w-10 rounded-full object-cover border-2 border-gray-700"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-500 text-white font-medium text-lg">
                                {(user.first_name?.charAt(0) || 'U').toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="ml-3 flex-1 min-w-0">
                            <div className="font-medium text-white truncate flex items-center">
                              {user.full_name || `${user.first_name || ''} ${user.last_name || ''}`}
                              {user.verified && (
                                <span className="ml-1.5 inline-flex" title="Verified Account">
                                  <svg className="h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-400">
                              Joined: {formatDate(user.created_at)}
                            </div>
                          </div>
                          <div>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              user.resource_count > 10
                                ? 'bg-green-500/20 text-green-400'
                                : user.resource_count > 0
                                  ? 'bg-yellow-500/20 text-yellow-400'
                                  : 'bg-gray-500/20 text-gray-400'
                            }`}>
                              {user.resource_count || 0}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col space-y-1 mb-3">
                          <div className="flex">
                            <span className="text-xs text-gray-500 w-16">Campus:</span>
                            <span className="text-xs text-gray-300 flex-1 truncate">{user.campus?.name || 'No Campus'}</span>
                          </div>
                          <div className="flex">
                            <span className="text-xs text-gray-500 w-16">Filiere:</span>
                            <span className="text-xs text-gray-300 flex-1 truncate">{user.filiere?.name || 'No Filiere'}</span>
                          </div>
                        </div>

                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUser(user);
                            }}
                            className="inline-flex items-center px-2.5 py-1 text-xs bg-gray-700/50 text-blue-400 hover:bg-gray-600/50 rounded-lg transition-all cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDelete(user.id);
                            }}
                            className="inline-flex items-center px-2.5 py-1 text-xs bg-gray-700/50 text-red-400 hover:bg-gray-600/50 rounded-lg transition-all cursor-pointer"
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
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <p className="text-lg font-medium text-gray-300 mb-1">
                        {searchTerm || filterCampus || filterFiliere ? 'No users found' : 'No users yet'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {searchTerm || filterCampus || filterFiliere ? 'Try adjusting your search or filters' : 'Users will appear here once they sign up'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 md:p-6">
              {filteredUsers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {filteredUsers.map((user) => (
                    <motion.div
                      key={user.id}
                      variants={itemVariants}
                      className="bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 hover:border-blue-500/50 rounded-xl overflow-hidden transition-all cursor-pointer shadow-sm hover:shadow-md"
                      onClick={() => setSelectedUser(user)}
                    >
                      <div className="h-24 md:h-28 bg-gradient-to-r from-blue-600 to-blue-500 relative">
                        {user.avatar_url && (
                          <div className="absolute inset-0 opacity-20" style={{
                            backgroundImage: `url(${user.avatar_url})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }} />
                        )}
                        <div className="absolute bottom-0 left-0 w-full p-3 md:p-4 bg-gradient-to-t from-black/70 to-transparent">
                          <div className="font-medium text-white line-clamp-1 text-sm md:text-base">{user.full_name || 'Unknown User'}</div>
                          <div className="text-xs md:text-sm text-gray-300 truncate">{user.email || 'No email'}</div>
                        </div>
                      </div>
                      <div className="p-3 md:p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs text-gray-400">{formatDate(user.created_at)}</span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            user.resource_count > 10
                              ? 'bg-green-500/20 text-green-400'
                              : user.resource_count > 0
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            Resources: {user.resource_count || 0}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <div className="truncate mr-2">Campus: {user.campus?.name || 'None'}</div>
                          <div className="truncate">Filiere: {user.filiere?.name || 'None'}</div>
                        </div>
                        <div className="flex justify-between mt-3 md:mt-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUser(user);
                            }}
                            className="inline-flex items-center px-2 py-1 text-xs bg-gray-700/70 text-blue-400 hover:bg-gray-600/70 rounded-lg transition-all cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDelete(user.id);
                            }}
                            className="inline-flex items-center px-2 py-1 text-xs bg-gray-700/70 text-red-400 hover:bg-gray-600/70 rounded-lg transition-all cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 md:py-12">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 md:h-16 md:w-16 text-gray-600 mb-3 md:mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <p className="text-base md:text-lg font-medium text-gray-300 mb-1">
                    {searchTerm || filterCampus || filterFiliere ? 'No users found' : 'No users yet'}
                  </p>
                  <p className="text-xs md:text-sm text-gray-500">
                    {searchTerm || filterCampus || filterFiliere ? 'Try adjusting your search or filters' : 'Users will appear here once they sign up'}
                  </p>
                </div>
              )}
            </div>
          )}
          
          {/* Pagination Controls */}
          {filteredUsers.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 py-3 md:px-6 md:py-3 bg-gray-900/50 border-t border-gray-700/50">
              <div className="text-xs md:text-sm text-gray-400 mb-2 sm:mb-0">
                Showing {pagination.offset + 1} to {Math.min(pagination.offset + filteredUsers.length, pagination.total)} of {pagination.total} users
                  </div>
              <div className="flex space-x-2">
                    <button
                      onClick={handlePrevPage}
                      disabled={pagination.offset === 0}
                  className={`px-2 md:px-3 py-1 rounded-lg text-xs md:text-sm ${
                        pagination.offset === 0
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-700 text-white hover:bg-gray-600'
                      }`}
                    >
                      Previous
                    </button>
                    <button
                      onClick={handleNextPage}
                      disabled={pagination.offset + pagination.limit >= pagination.total}
                  className={`px-2 md:px-3 py-1 rounded-lg text-xs md:text-sm ${
                        pagination.offset + pagination.limit >= pagination.total
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-700 text-white hover:bg-gray-600'
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
        </motion.div>

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-900 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="p-4 md:p-6 border-b border-gray-800">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg md:text-xl font-semibold text-white">
                    {selectedUser.id === 'new' ? 'Create New User' : 'Edit User'}
                  </h3>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-4 md:p-6">
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="full_name"
                        value={formData.full_name}
                        onChange={handleChange}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                        placeholder="Enter user's full name"
                        required
                      />
                  </div>

                          <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                        placeholder="Enter user's email"
                        required
                      />
                    </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Campus
                        </label>
                        <select
                          name="campus_id"
                          value={formData.campus_id || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                        >
                          <option value="">Select Campus</option>
                          {campuses.map((campus) => (
                            <option key={campus.id} value={campus.id}>
                              {campus.name}
                            </option>
                          ))}
                        </select>
                          </div>

                          <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Filière
                        </label>
                        <select
                          name="filiere_id"
                          value={formData.filiere_id || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                        >
                          <option value="">Select Filière</option>
                          {filieres.map((filiere) => (
                            <option key={filiere.id} value={filiere.id}>
                              {filiere.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {selectedUser.id === 'new' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Password
                        </label>
                        <input
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                          placeholder="Enter password"
                          required={selectedUser.id === 'new'}
                        />
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-3">
                        <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium ${
                          isSubmitting
                            ? 'bg-blue-800/60 text-blue-300 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {isSubmitting ? (
                          <span className="flex items-center justify-center">
                            <svg
                              className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                          </svg>
                            Saving...
                          </span>
                        ) : (
                          'Save User'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedUser(null)}
                        className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-gray-700 hover:bg-gray-600 text-white"
                      >
                        Cancel
                        </button>
                      </div>
                    
                    {errorMessage && (
                      <div className="mt-3 p-3 bg-red-900/30 border border-red-800 rounded-lg">
                        <p className="text-sm text-red-400">{errorMessage}</p>
                    </div>
                    )}
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {confirmDelete && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-900 rounded-xl shadow-xl max-w-sm w-full"
            >
              <div className="p-4 md:p-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="rounded-full bg-red-500/20 p-2 md:p-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-red-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </div>
                </div>
                <h3 className="text-lg md:text-xl font-medium text-white text-center mb-2">
                  Delete User
                </h3>
                <p className="text-gray-400 text-center text-sm md:text-base mb-6">
                  Are you sure you want to delete this user? This action cannot be undone.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteUser}
                    disabled={isDeleting}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium ${
                      isDeleting
                        ? 'bg-red-800/60 text-red-300 cursor-not-allowed'
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
} 