"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AuthGuard from '@/components/AuthGuard';

type Profile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  campus: { id: string; name: string } | null;
  filiere: { id: string; name: string } | null;
  resource_count: number;
  verified: boolean | null;
};

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<Profile[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [campusFilter, setCampusFilter] = useState<string | null>(null);
  const [filiereFilter, setFiliereFilter] = useState<string | null>(null);
  const [campuses, setCampuses] = useState<{id: string, name: string}[]>([]);
  const [filieres, setFilieres] = useState<{id: string, name: string}[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Fetch users just once on component mount
  useEffect(() => {
    fetchUsers();
    fetchCampuses();
    fetchFilieres();
  }, []);

  // Apply filters client-side
  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, campusFilter, filiereFilter]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id, 
          first_name, 
          last_name, 
          avatar_url, 
          bio,
          verified,
          campus:campus_id(id, name), 
          filiere:filiere_id(id, name)
        `);
      
      if (error) throw error;
      
      // Fetch resource count for each user
      const profilesWithResourceCount = await Promise.all(
        (data || []).map(async (profile) => {
          const { count, error } = await supabase
            .from('resources')
            .select('*', { count: 'exact', head: true })
            .eq('owner_id', profile.id);
          
          return {
            ...profile,
            resource_count: count || 0
          };
        })
      );
      
      setUsers(profilesWithResourceCount);
      setFilteredUsers(profilesWithResourceCount);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCampuses = async () => {
    try {
      const { data, error } = await supabase
        .from('campuses')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      setCampuses(data || []);
    } catch (error) {
      console.error('Error fetching campuses:', error);
    }
  };

  const fetchFilieres = async () => {
    try {
      const { data, error } = await supabase
        .from('filieres')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      setFilieres(data || []);
    } catch (error) {
      console.error('Error fetching filieres:', error);
    }
  };

  const getUserDisplayName = (profile: Profile) => {
    if (profile?.first_name) {
      return `${profile.first_name} ${profile.last_name || ''}`;
    }
    return 'Anonymous User';
  };

  const filterUsers = () => {
    let result = [...users];
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(user => {
        const displayName = getUserDisplayName(user).toLowerCase();
    return displayName.includes(query) || 
           (user.bio && user.bio.toLowerCase().includes(query)) ||
           (user.campus?.name && user.campus.name.toLowerCase().includes(query)) ||
           (user.filiere?.name && user.filiere.name.toLowerCase().includes(query));
  });
    }
    
    // Apply campus filter
    if (campusFilter) {
      result = result.filter(user => user.campus?.id === campusFilter);
    }
    
    // Apply filiere filter
    if (filiereFilter) {
      result = result.filter(user => user.filiere?.id === filiereFilter);
    }
    
    setFilteredUsers(result);
  };

  const resetFilters = () => {
    setCampusFilter(null);
    setFiliereFilter(null);
    setSearchQuery('');
  };

  // Render loading state
  if (isLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-green-500 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-green-500">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
              <p className="mt-4 text-gray-600 font-medium">Loading users...</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    );
  }

  // Render error state
  if (error) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="bg-white rounded-xl shadow-md p-8 text-center border border-red-100">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 text-red-500 mb-5">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-red-600 mb-2">{error}</h1>
              <p className="text-gray-600 mb-5">We couldn't load the users list. Please try again later.</p>
              <button 
                onClick={fetchUsers} 
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Retry
              </button>
            </div>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header and filters section */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            {/* Header with gradient */}
            <div className="relative bg-gradient-to-r from-green-500 to-green-600 px-6 py-10 overflow-hidden">
              <div className="absolute inset-0 opacity-10">
                <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#grid)" />
                </svg>
                <defs>
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
                  </pattern>
                </defs>
              </div>
              <div className="relative">
                <h1 className="text-3xl font-bold text-white mb-2">EMSI Community</h1>
                <p className="text-green-50 text-lg max-w-2xl">Connect with students and professors from various campuses and share knowledge</p>
              </div>
            </div>
            
            {/* Filters */}
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex flex-col md:flex-row gap-4">
                {/* Enhanced search with animation */}
                <div className="flex-1">
                  <div className={`relative flex overflow-hidden transition-all duration-300 bg-white rounded-lg ${
                    isSearchFocused 
                      ? 'ring-2 ring-green-500/20 border-green-500 shadow-sm' 
                      : 'border-gray-300 hover:border-gray-400'
                  } border`}>
                    <div className="inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className={`h-5 w-5 transition-colors duration-300 ${isSearchFocused ? 'text-green-600' : 'text-gray-400'}`} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      className="block w-full py-2.5 pl-10 pr-3 text-gray-700 bg-transparent focus:outline-none placeholder-gray-500"
                      placeholder="Search users by name, campus, or filière..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setIsSearchFocused(false)}
                    />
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
                
                {/* Dropdown filters */}
                <div className="w-full md:w-48">
                  <div className="relative">
                  <select
                      className="block w-full bg-white border border-gray-300 rounded-lg py-2.5 pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 appearance-none transition-all duration-200"
                    value={campusFilter || ''}
                    onChange={(e) => setCampusFilter(e.target.value || null)}
                  >
                    <option value="">All Campuses</option>
                    {campuses.map(campus => (
                      <option key={campus.id} value={campus.id}>{campus.name}</option>
                    ))}
                  </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <div className="w-full md:w-48">
                  <div className="relative">
                  <select
                      className="block w-full bg-white border border-gray-300 rounded-lg py-2.5 pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 appearance-none transition-all duration-200"
                    value={filiereFilter || ''}
                    onChange={(e) => setFiliereFilter(e.target.value || null)}
                  >
                    <option value="">All Filières</option>
                    {filieres.map(filiere => (
                      <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                    ))}
                  </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                {(campusFilter || filiereFilter || searchQuery) && (
                  <button
                    onClick={resetFilters}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    <svg className="h-4 w-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
            
            {/* Results info with confetti animation on filter matches */}
            {filteredUsers.length > 0 && (
              <div className="px-6 py-3 bg-white">
                <div className="flex items-center">
                  <div className={`flex items-center ${filteredUsers.length < users.length ? 'text-green-600' : 'text-gray-600'}`}>
                    <span className="font-medium">{filteredUsers.length}</span>
                    <span className="ml-1.5">{filteredUsers.length === 1 ? 'user' : 'users'} found</span>
                    {(filteredUsers.length < users.length) && (
                      <span className="ml-1.5 text-gray-500 text-sm">
                        (filtered from {users.length})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Users grid with animation */}
          {filteredUsers.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-10 text-center animate-fadeIn">
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-gray-100 text-gray-400 mb-6">
                <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No users found</h3>
              <p className="text-gray-500 mb-5 max-w-md mx-auto">We couldn't find any users matching your current filters. Try adjusting your search criteria.</p>
              <button 
                onClick={resetFilters}
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm"
              >
                <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user, index) => (
                <Link 
                  key={user.id}
                  href={`/dashboard/profile/${user.id}`}
                  className="group bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="h-28 bg-gradient-to-r from-green-400 to-green-600 relative overflow-hidden group-hover:from-green-500 group-hover:to-green-700 transition-all duration-300">
                    <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
                      <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#user-grid)" />
                      </svg>
                      <defs>
                        <pattern id="user-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                          <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
                        </pattern>
                      </defs>
                    </div>
                  </div>
                  <div className="relative px-6 pt-12 pb-6">
                    <div className="absolute -top-12 left-6 transform transition-transform group-hover:scale-105">
                      <div className="h-24 w-24 rounded-full ring-4 ring-white shadow-md overflow-hidden bg-green-50">
                        <Image 
                          src={user.avatar_url || '/default-avatar.png'}
                          alt={getUserDisplayName(user)}
                          className="h-full w-full object-cover"
                          width={96}
                          height={96}
                        />
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-900 mt-3 line-clamp-1 group-hover:text-green-600 transition-colors flex items-center">
                      {getUserDisplayName(user)}
                      {user.verified && (
                        <span className="ml-1.5 inline-flex" title="Verified Account">
                          <svg className="h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </span>
                      )}
                    </h3>
                    
                    {user.bio && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2">{user.bio}</p>
                    )}
                    
                    <div className="mt-4 flex flex-wrap gap-2">
                      {user.campus && (
                        <div className="bg-green-50 text-green-700 px-3 py-1 rounded-lg text-xs flex items-center">
                          <svg className="h-3.5 w-3.5 mr-1.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                          </svg>
                          {user.campus.name}
                        </div>
                      )}
                      
                      {user.filiere && (
                        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-xs flex items-center">
                          <svg className="h-3.5 w-3.5 mr-1.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                          </svg>
                          {user.filiere.name}
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                      <div className="flex items-center text-xs text-gray-500">
                        <svg className="h-4 w-4 mr-1.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                        </svg>
                        <span>
                        {user.resource_count} {user.resource_count === 1 ? 'resource' : 'resources'} shared
                        </span>
                      </div>
                      <div className="text-xs font-medium text-green-600 group-hover:translate-x-0.5 transition-transform duration-300">
                        View Profile →
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
} 