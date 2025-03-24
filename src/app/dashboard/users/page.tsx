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
};

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [campusFilter, setCampusFilter] = useState<string | null>(null);
  const [filiereFilter, setFiliereFilter] = useState<string | null>(null);
  const [campuses, setCampuses] = useState<{id: string, name: string}[]>([]);
  const [filieres, setFilieres] = useState<{id: string, name: string}[]>([]);

  useEffect(() => {
    fetchUsers();
    fetchCampuses();
    fetchFilieres();
  }, [campusFilter, filiereFilter]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      
      let query = supabase
        .from('profiles')
        .select(`
          id, 
          first_name, 
          last_name, 
          avatar_url, 
          bio,
          campus:campus_id(id, name), 
          filiere:filiere_id(id, name)
        `);
      
      // Apply filters if set
      if (campusFilter) {
        query = query.eq('campus_id', campusFilter);
      }
      
      if (filiereFilter) {
        query = query.eq('filiere_id', filiereFilter);
      }
      
      const { data, error } = await query;
      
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

  const filteredUsers = users.filter(user => {
    const displayName = getUserDisplayName(user).toLowerCase();
    const query = searchQuery.toLowerCase();
    
    return displayName.includes(query) || 
           (user.bio && user.bio.toLowerCase().includes(query)) ||
           (user.campus?.name && user.campus.name.toLowerCase().includes(query)) ||
           (user.filiere?.name && user.filiere.name.toLowerCase().includes(query));
  });

  const resetFilters = () => {
    setCampusFilter(null);
    setFiliereFilter(null);
    setSearchQuery('');
  };

  // Render loading state
  if (isLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-center">
              <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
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
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-xl shadow-sm p-6 text-center">
              <h1 className="text-xl font-bold text-red-600">{error}</h1>
              <p className="mt-2 text-gray-600">We couldn't load the users list. Please try again later.</p>
              <button 
                onClick={fetchUsers} 
                className="mt-4 inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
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
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            <div className="px-6 py-8 border-b border-gray-100">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">EMSI Community</h1>
              <p className="text-gray-600">Connect with students and professors from various campuses</p>
            </div>
            
            {/* Filters */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      className="block w-full bg-white border border-gray-300 rounded-lg py-2 pl-10 pr-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="w-full md:w-48">
                  <select
                    className="block w-full bg-white border border-gray-300 rounded-lg py-2 pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    value={campusFilter || ''}
                    onChange={(e) => setCampusFilter(e.target.value || null)}
                  >
                    <option value="">All Campuses</option>
                    {campuses.map(campus => (
                      <option key={campus.id} value={campus.id}>{campus.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="w-full md:w-48">
                  <select
                    className="block w-full bg-white border border-gray-300 rounded-lg py-2 pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    value={filiereFilter || ''}
                    onChange={(e) => setFiliereFilter(e.target.value || null)}
                  >
                    <option value="">All Filières</option>
                    {filieres.map(filiere => (
                      <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                    ))}
                  </select>
                </div>
                
                {(campusFilter || filiereFilter || searchQuery) && (
                  <button
                    onClick={resetFilters}
                    className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
                  >
                    <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
            
            {/* Results info */}
            {filteredUsers.length > 0 && (
              <div className="px-6 py-3 bg-white border-b border-gray-100">
                <p className="text-sm text-gray-600">
                  Showing <span className="font-medium">{filteredUsers.length}</span> {filteredUsers.length === 1 ? 'user' : 'users'}
                  {(campusFilter || filiereFilter || searchQuery) && (
                    <span> with active filters</span>
                  )}
                </p>
              </div>
            )}
          </div>
          
          {/* Users grid */}
          {filteredUsers.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-10 text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gray-100 text-gray-400 mb-4">
                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No users found</h3>
              <p className="text-gray-500 mb-4">Try adjusting your filters or search query</p>
              <button 
                onClick={resetFilters}
                className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map(user => (
                <Link 
                  key={user.id}
                  href={`/dashboard/profile/${user.id}`}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="h-24 bg-gradient-to-r from-green-400 to-green-600"></div>
                  <div className="relative px-6 pt-12 pb-6">
                    <div className="absolute -top-10 left-6">
                      <div className="h-20 w-20 rounded-full ring-4 ring-white overflow-hidden bg-green-100">
                        <Image 
                          src={user.avatar_url || '/default-avatar.png'}
                          alt={getUserDisplayName(user)}
                          className="h-full w-full object-cover"
                          width={80}
                          height={80}
                        />
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-900 mt-2 line-clamp-1">
                      {getUserDisplayName(user)}
                    </h3>
                    
                    {user.bio && (
                      <p className="mt-1 text-sm text-gray-600 line-clamp-2">{user.bio}</p>
                    )}
                    
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {user.campus && (
                        <div className="bg-green-50 text-green-700 px-3 py-1 rounded-lg text-xs flex items-center">
                          <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                          </svg>
                          {user.campus.name}
                        </div>
                      )}
                      
                      {user.filiere && (
                        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-xs flex items-center">
                          <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                          </svg>
                          {user.filiere.name}
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                      <div className="text-xs text-gray-500">
                        {user.resource_count} {user.resource_count === 1 ? 'resource' : 'resources'} shared
                      </div>
                      <div className="text-xs font-medium text-green-600">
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