"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AuthGuard from '@/components/AuthGuard';
import { toast } from 'react-hot-toast';

// Types
type Profile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  company: string | null;
  campus: { id: string; name: string } | null;
  filiere: { id: string; name: string } | null;
  graduation_year: { id: string; year_range: string } | null;
};

type Resource = {
  id: string;
  title: string;
  description: string | null;
  resource_url: string;
  created_at: string;
  likes_count: number;
  views_count: number;
  resource_type: { id: string; name: string } | null;
  filiere: { id: string; name: string } | null;
  module: { id: string; name: string } | null;
};

export default function UserProfilePage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileUrl, setProfileUrl] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isCurrentUser, setIsCurrentUser] = useState(false);

  // Fetch profile and resources
  useEffect(() => {
    if (!userId) return;
    
    fetchProfile();
    fetchResources();
    fetchFollowStatus();
    fetchFollowerCount();
    
    // Set profile URL
    setProfileUrl(`${window.location.origin}/dashboard/profile/${userId}`);
    
    // Check if this is the current user's profile
    setIsCurrentUser(user?.id === userId);
  }, [userId, user]);

  const fetchProfile = async () => {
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
          company,
          campus:campus_id(id, name), 
          filiere:filiere_id(id, name), 
          graduation_year:graduation_year_id(id, year_range)
        `)
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      setProfile(data);
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      setError('Failed to load user profile');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select(`
          id, 
          title, 
          description, 
          resource_url, 
          created_at, 
          likes_count, 
          views_count,
          resource_type:resource_type_id(id, name),
          filiere:filiere_id(id, name),
          module:module_id(id, name)
        `)
        .eq('owner_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setResources(data || []);
    } catch (error: any) {
      console.error('Error fetching resources:', error);
    }
  };

  const fetchFollowStatus = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('user_follows')
        .select()
        .eq('follower_id', user.id)
        .eq('following_id', userId)
        .maybeSingle();
      
      if (error) throw error;
      setIsFollowing(!!data);
    } catch (error: any) {
      console.error('Error fetching follow status:', error);
    }
  };

  const fetchFollowerCount = async () => {
    try {
      const { count, error } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId);
      
      if (error) throw error;
      setFollowerCount(count || 0);
    } catch (error: any) {
      console.error('Error fetching follower count:', error);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    
    if (user.id === userId) {
      toast.error("You can't follow yourself");
      return;
    }
    
    try {
      if (isFollowing) {
        // Unfollow user
        const { error } = await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', userId);
        
        if (error) throw error;
        
        setIsFollowing(false);
        setFollowerCount(prev => prev - 1);
        toast.success('Unfollowed successfully');
      } else {
        // Follow user
        const { error } = await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: userId,
            created_at: new Date().toISOString()
          });
        
        if (error) throw error;
        
        setIsFollowing(true);
        setFollowerCount(prev => prev + 1);
        toast.success('Following successfully');
      }
    } catch (error: any) {
      console.error('Error following/unfollowing:', error);
      toast.error('Action failed. Please try again.');
    }
  };

  const copyProfileUrl = () => {
    navigator.clipboard.writeText(profileUrl)
      .then(() => {
        setIsCopied(true);
        toast.success('Profile URL copied to clipboard!');
        setTimeout(() => setIsCopied(false), 3000);
      })
      .catch(err => {
        console.error('Failed to copy URL:', err);
        toast.error('Failed to copy URL');
      });
  };

  const getUserDisplayName = () => {
    if (profile?.first_name) {
      return `${profile.first_name} ${profile.last_name || ''}`;
    }
    return 'User';
  };

  const getTimeElapsed = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  const getResourceTypeColor = (resourceType: string | undefined) => {
    switch(resourceType?.toLowerCase()) {
      case 'cours': return 'bg-blue-600';
      case 'td': return 'bg-purple-600';
      case 'tp': return 'bg-indigo-600';
      case 'examen': return 'bg-red-600';
      case 'projet': return 'bg-amber-600';
      case 'notes': return 'bg-teal-600';
      default: return 'bg-green-600';
    }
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
              <p className="mt-2 text-gray-600">The profile you are looking for might not exist or you may not have permission to view it.</p>
              <Link href="/dashboard/feed" className="mt-4 inline-block text-green-600 hover:text-green-800">
                Return to Feed
              </Link>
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
          {/* Profile Header Card */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            {/* Cover Photo */}
            <div className="h-48 bg-gradient-to-r from-green-400 to-green-600 relative">
              {isCurrentUser && (
                <Link
                  href="/dashboard/profile"
                  className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm text-green-600 hover:text-green-800 py-2 px-4 rounded-lg font-medium hover:bg-white/90 transition-all"
                >
                  Edit Profile
                </Link>
              )}
            </div>
            
            {/* Profile Info */}
            <div className="relative px-6 pt-16 pb-8">
              {/* Avatar */}
              <div className="absolute -top-16 left-6">
                <div className="h-32 w-32 rounded-full ring-4 ring-white overflow-hidden bg-green-100">
                  <Image 
                    src={profile?.avatar_url || '/default-avatar.png'}
                    alt={getUserDisplayName()}
                    className="h-full w-full object-cover"
                    width={128}
                    height={128}
                  />
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex justify-end mb-4 space-x-2">
                <button
                  onClick={copyProfileUrl}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium bg-white text-gray-700 hover:bg-gray-50"
                >
                  <svg className="h-4 w-4 mr-1 text-gray-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2a1 1 0 000 2h2a1 1 0 100-2H8z" />
                    <path d="M3 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v6h-4.586l1.293-1.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L10.414 13H15v3a2 2 0 01-2 2H5a2 2 0 01-2-2V5zM15 11h2a1 1 0 110 2h-2v-2z" />
                  </svg>
                  {isCopied ? 'Copied!' : 'Share Profile'}
                </button>
                
                {!isCurrentUser && (
                  <button
                    onClick={handleFollow}
                    className={`inline-flex items-center px-4 py-1.5 border rounded-lg text-sm font-medium ${
                      isFollowing 
                        ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        : 'border-transparent bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                        </svg>
                        Following
                      </>
                    ) : (
                      <>
                        <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                          <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                        </svg>
                        Follow
                      </>
                    )}
                  </button>
                )}
              </div>
              
              {/* Name and Bio */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">{getUserDisplayName()}</h1>
                <div className="mt-1 flex items-center">
                  <span className="text-sm text-gray-500 mr-3">
                    {followerCount} {followerCount === 1 ? 'follower' : 'followers'}
                  </span>
                  <span className="text-sm text-gray-500">
                    {resources.length} {resources.length === 1 ? 'resource' : 'resources'} shared
                  </span>
                </div>
                {profile?.bio && (
                  <p className="mt-3 text-gray-600">{profile.bio}</p>
                )}
              </div>
              
              {/* Academic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 border-t border-gray-100">
                {profile?.filiere && (
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Major / Filière</span>
                    <span className="mt-1 text-gray-900 font-medium">{profile.filiere.name}</span>
                  </div>
                )}
                
                {profile?.campus && (
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Campus</span>
                    <span className="mt-1 text-gray-900 font-medium">{profile.campus.name}</span>
                  </div>
                )}
                
                {profile?.graduation_year && (
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Graduation Year</span>
                    <span className="mt-1 text-gray-900 font-medium">{profile.graduation_year.year_range}</span>
                  </div>
                )}
                
                {profile?.company && (
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Company/Organization</span>
                    <span className="mt-1 text-gray-900 font-medium">{profile.company}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Resources Section */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Shared Resources</h2>
            </div>
            
            {resources.length === 0 ? (
              <div className="p-6 text-center">
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gray-100 text-gray-400 mb-4">
                  <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">No resources shared yet</h3>
                <p className="text-gray-500">This user hasn't shared any resources yet.</p>
              </div>
            ) : (
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {resources.map(resource => (
                  <div key={resource.id} className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden hover:shadow-md transition-all">
                    <div className="flex items-center p-3 border-b border-gray-100">
                      <div className={`h-8 w-8 rounded-md flex items-center justify-center ${getResourceTypeColor(resource.resource_type?.name)} text-white mr-3`}>
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <span className="text-xs font-medium text-gray-500">{resource.resource_type?.name || 'Resource'}</span>
                        <div className="flex items-center text-xs text-gray-500">
                          {resource.filiere?.name}
                          {resource.module?.name && (
                            <>
                              <span className="mx-1">•</span>
                              {resource.module.name}
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400">
                        {getTimeElapsed(resource.created_at)}
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <Link 
                        href={resource.resource_url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="hover:text-green-600"
                      >
                        <h3 className="font-medium text-gray-900 mb-1 line-clamp-1 hover:text-green-600 transition-colors">
                          {resource.title}
                        </h3>
                      </Link>
                      {resource.description && (
                        <p className="text-sm text-gray-600 line-clamp-2 mb-3">{resource.description}</p>
                      )}
                      
                      <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                        <div className="flex space-x-3">
                          <div className="flex items-center">
                            <svg className="h-3.5 w-3.5 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                            </svg>
                            {resource.views_count || 0}
                          </div>
                          <div className="flex items-center">
                            <svg className="h-3.5 w-3.5 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                            </svg>
                            {resource.likes_count || 0}
                          </div>
                        </div>
                        <Link 
                          href={resource.resource_url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-green-600 hover:text-green-700 font-medium"
                        >
                          Open Resource →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
} 