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
  verified: boolean | null;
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
  semester?: { id: string; name: string } | null;
};

export default function UserProfilePage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileUrl, setProfileUrl] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isCurrentUser, setIsCurrentUser] = useState(false);
  const [randomSeed, setRandomSeed] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [savedResources, setSavedResources] = useState<string[]>([]);
  const [savingStates, setSavingStates] = useState<Record<string, boolean>>({});

  // Fetch profile and resources
  useEffect(() => {
    if (!userId) return;
    
    fetchProfile();
    fetchResources();
    fetchFollowStatus();
    fetchFollowerCount();
    
    // Set profile URL
    setProfileUrl(`${window.location.origin}/dashboard/profile/${userId}`);
  }, [userId]);
  
  // Check if this is the current user's profile in a separate effect
  useEffect(() => {
    if (!userId || !user) return;
    setIsCurrentUser(user.id === userId);
  }, [userId, user?.id]);

  // Generate random seed and theme on initial load
  useEffect(() => {
    setRandomSeed(Math.floor(Math.random() * 1000));
  }, []);

  // Filter resources when search query or active filter changes
  useEffect(() => {
    if (!resources.length) {
      setFilteredResources([]);
      return;
    }
    
    let result = [...resources];
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(resource => 
        resource.title.toLowerCase().includes(query) || 
        (resource.description?.toLowerCase().includes(query) || false) ||
        (resource.resource_type?.name.toLowerCase().includes(query) || false) ||
        (resource.module?.name.toLowerCase().includes(query) || false)
      );
    }
    
    // Filter by resource type
    if (activeFilter) {
      result = result.filter(resource => 
        resource.resource_type?.name.toLowerCase() === activeFilter.toLowerCase()
      );
    }
    
    setFilteredResources(result);
  }, [resources, searchQuery, activeFilter]);

  // Fetch saved resources for current user
  useEffect(() => {
    if (user) {
      fetchSavedResources();
    }
  }, [user]);

  const fetchSavedResources = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('saved_resources')
        .select('resource_id')
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      const savedIds = (data || []).map((item) => item.resource_id);
      setSavedResources(savedIds);
    } catch (error) {
      console.error('Error fetching saved resources:', error);
    }
  };

  const handleSaveResource = async (resourceId: string) => {
    if (!user) {
      toast.error('Please login to save resources');
      return;
    }
    
    // Set saving state for this resource
    setSavingStates(prev => ({ ...prev, [resourceId]: true }));
    
    try {
      const isSaved = savedResources.includes(resourceId);
      
      if (isSaved) {
        // Remove from saved resources
        const { error } = await supabase
          .from('saved_resources')
          .delete()
          .match({ user_id: user.id, resource_id: resourceId });
        
        if (error) throw error;
        
        setSavedResources(prev => prev.filter(id => id !== resourceId));
        toast.success('Resource removed from saved items');
      } else {
        // Add to saved resources
        const { error } = await supabase
          .from('saved_resources')
          .insert({
            user_id: user.id,
            resource_id: resourceId,
            created_at: new Date().toISOString()
          });
        
        if (error) throw error;
        
        setSavedResources(prev => [...prev, resourceId]);
        toast.success('Resource saved successfully');
      }
    } catch (error: any) {
      console.error('Error saving resource:', error);
      toast.error(error.message || 'Failed to save resource');
    } finally {
      // Clear saving state
      setSavingStates(prev => ({ ...prev, [resourceId]: false }));
    }
  };

  const isResourceSaved = (resourceId: string) => {
    return savedResources.includes(resourceId);
  };

  // Get a random scene and color theme based on seed
  const getRandomScene = () => {
    const scenes = [
      {
        name: 'abstract',
        base: 'from-green-500 via-teal-500 to-emerald-600',
        grad1: { start: '#34d399', end: '#0ea5e9' },
        grad2: { start: '#10b981', end: '#6366f1' },
        grad3: { start: '#14b8a6', end: '#a855f7' },
        highlight: '#34d399'
      },
      {
        name: 'cosmic',
        base: 'from-purple-600 via-indigo-600 to-blue-700',
        grad1: { start: '#8b5cf6', end: '#3b82f6' },
        grad2: { start: '#6366f1', end: '#ec4899' },
        grad3: { start: '#4f46e5', end: '#f59e0b' },
        highlight: '#8b5cf6'
      },
      {
        name: 'sunset',
        base: 'from-rose-500 via-orange-400 to-amber-400',
        grad1: { start: '#f43f5e', end: '#f97316' },
        grad2: { start: '#fb923c', end: '#f59e0b' },
        grad3: { start: '#fb7185', end: '#fbbf24' },
        highlight: '#f43f5e'
      },
      {
        name: 'ocean',
        base: 'from-blue-500 via-cyan-500 to-sky-400',
        grad1: { start: '#3b82f6', end: '#06b6d4' },
        grad2: { start: '#0ea5e9', end: '#22d3ee' },
        grad3: { start: '#0284c7', end: '#38bdf8' },
        highlight: '#3b82f6'
      },
      {
        name: 'forest',
        base: 'from-emerald-600 via-green-500 to-lime-400',
        grad1: { start: '#059669', end: '#22c55e' },
        grad2: { start: '#10b981', end: '#84cc16' },
        grad3: { start: '#16a34a', end: '#a3e635' },
        highlight: '#059669'
      }
    ];
    
    // Use the randomSeed to select a scene
    return scenes[randomSeed % scenes.length];
  };
  
  const scene = getRandomScene();

  const fetchProfile = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id, 
          first_name, 
          last_name, 
          avatar_url, 
          bio, 
          company,
          verified,
          campus:campus_id(id, name), 
          filiere:filiere_id(id, name), 
          graduation_year:graduation_year_id(id, year_range)
        `)
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      setProfile(data as Profile);
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      setError(error.message || 'Failed to load profile');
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
          module:module_id(id, name),
          semester:semester_id(id, name)
        `)
        .eq('owner_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Process data to ensure proper structure
      const processedResources = (data || []).map(resource => {
        return {
          ...resource,
          resource_type: resource.resource_type?.[0] || null,
          filiere: resource.filiere?.[0] || null,
          module: resource.module?.[0] || null,
          semester: resource.semester?.[0] || null
        } as unknown as Resource;
      });
      
      setResources(processedResources);
    } catch (error) {
      console.error('Error fetching resources:', error);
    }
  };

  const fetchFollowStatus = async () => {
    if (!user || userId === user.id) return;
    
    try {
      const { data, error } = await supabase
        .from('user_follows')
        .select()
        .eq('follower_id', user.id)
        .eq('following_id', userId);
      
      if (error) throw error;
      setIsFollowing(data && data.length > 0);
    } catch (error) {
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
    } catch (error) {
      console.error('Error fetching follower count:', error);
    }
  };

  const handleFollow = async () => {
    if (!user) return;
    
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
        setFollowerCount(prev => Math.max(prev - 1, 0));
      } else {
        // Follow user
        const { error } = await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: userId
          });
        
        if (error) throw error;
        
        setIsFollowing(true);
        setFollowerCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error updating follow status:', error);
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

  // Get all unique resource types for filter options
  const getResourceTypes = () => {
    const types = resources
      .map(resource => resource.resource_type?.name)
      .filter((type, index, self) => 
        type && self.indexOf(type) === index
      ) as string[];
    
    return types;
  };

  // Clear search and filters
  const clearFilters = () => {
    setSearchQuery('');
    setActiveFilter(null);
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
            <div className={`h-56 bg-gradient-to-r ${scene.base} relative overflow-hidden`}>
              {/* Animated Background with Random Shapes based on scene */}
              <div className="absolute inset-0 w-full h-full">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={scene.grad1.start} stopOpacity="0.7">
                        <animate attributeName="stopOpacity" values="0.7;0.3;0.7" dur={`${7 + (randomSeed % 5)}s`} repeatCount="indefinite" />
                        <animate attributeName="stopColor" values={`${scene.grad1.start};${scene.grad2.start};${scene.grad1.start}`} dur={`${20 + (randomSeed % 10)}s`} repeatCount="indefinite" />
                      </stop>
                      <stop offset="100%" stopColor={scene.grad1.end} stopOpacity="0.8">
                        <animate attributeName="stopOpacity" values="0.8;0.5;0.8" dur={`${8 + (randomSeed % 4)}s`} repeatCount="indefinite" />
                        <animate attributeName="stopColor" values={`${scene.grad1.end};${scene.grad3.end};${scene.grad1.end}`} dur={`${25 + (randomSeed % 15)}s`} repeatCount="indefinite" />
                      </stop>
                    </linearGradient>
                    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={scene.grad2.start} stopOpacity="0.8">
                        <animate attributeName="stopOpacity" values="0.8;0.4;0.8" dur={`${6 + (randomSeed % 6)}s`} repeatCount="indefinite" />
                        <animate attributeName="stopColor" values={`${scene.grad2.start};${scene.grad3.start};${scene.grad2.start}`} dur={`${15 + (randomSeed % 12)}s`} repeatCount="indefinite" />
                      </stop>
                      <stop offset="100%" stopColor={scene.grad2.end} stopOpacity="0.6">
                        <animate attributeName="stopOpacity" values="0.6;0.8;0.6" dur={`${9 + (randomSeed % 4)}s`} repeatCount="indefinite" />
                        <animate attributeName="stopColor" values={`${scene.grad2.end};${scene.grad1.end};${scene.grad2.end}`} dur={`${18 + (randomSeed % 8)}s`} repeatCount="indefinite" />
                      </stop>
                    </linearGradient>
                    <linearGradient id="grad3" x1="100%" y1="100%" x2="0%" y2="0%">
                      <stop offset="0%" stopColor={scene.grad3.start} stopOpacity="0.8">
                        <animate attributeName="stopOpacity" values="0.8;0.5;0.8" dur={`${10 + (randomSeed % 5)}s`} repeatCount="indefinite" />
                        <animate attributeName="stopColor" values={`${scene.grad3.start};${scene.grad1.start};${scene.grad3.start}`} dur={`${22 + (randomSeed % 13)}s`} repeatCount="indefinite" />
                      </stop>
                      <stop offset="100%" stopColor={scene.grad3.end} stopOpacity="0.7">
                        <animate attributeName="stopOpacity" values="0.7;0.9;0.7" dur={`${12 + (randomSeed % 10)}s`} repeatCount="indefinite" />
                        <animate attributeName="stopColor" values={`${scene.grad3.end};${scene.grad2.end};${scene.grad3.end}`} dur={`${15 + (randomSeed % 10)}s`} repeatCount="indefinite" />
                      </stop>
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>
                  
                  {/* Scene-specific content */}
                  {scene.name === 'abstract' && (
                    <>
                      {/* Abstract scene with circles and blobs */}
                      <circle cx={`${50 + (randomSeed % 30)}%`} cy={`${40 + (randomSeed % 20)}%`} r={`${40 + (randomSeed % 20)}`} fill="url(#grad1)" opacity="0.6" filter="url(#glow)">
                        <animate attributeName="cx" values={`${50 + (randomSeed % 30)}%;${40 + (randomSeed % 20)}%;${50 + (randomSeed % 30)}%`} dur={`${20 + (randomSeed % 15)}s`} repeatCount="indefinite" />
                        <animate attributeName="cy" values={`${40 + (randomSeed % 20)}%;${60 + (randomSeed % 10)}%;${40 + (randomSeed % 20)}%`} dur={`${25 + (randomSeed % 10)}s`} repeatCount="indefinite" />
                      </circle>
                      
                      <circle cx={`${30 + ((randomSeed * 2) % 40)}%`} cy={`${60 + ((randomSeed * 3) % 25)}%`} r={`${30 + (randomSeed % 20)}`} fill="url(#grad2)" opacity="0.5" filter="url(#glow)">
                        <animate attributeName="cx" values={`${30 + ((randomSeed * 2) % 40)}%;${45 + ((randomSeed * 2) % 30)}%;${30 + ((randomSeed * 2) % 40)}%`} dur={`${30 + (randomSeed % 15)}s`} repeatCount="indefinite" />
                        <animate attributeName="r" values={`${30 + (randomSeed % 20)};${35 + (randomSeed % 15)};${30 + (randomSeed % 20)}`} dur={`${20 + (randomSeed % 10)}s`} repeatCount="indefinite" />
                      </circle>
                      
                      <path d={`M${20 + (randomSeed % 10)},${50 + (randomSeed % 20)} 
                               C${40 + (randomSeed % 30)},${10 + (randomSeed % 40)} 
                                ${80 + (randomSeed % 15)},${30 + (randomSeed % 30)} 
                                ${90 + (randomSeed % 10)},${60 + (randomSeed % 25)} 
                               C${75 + (randomSeed % 20)},${80 + (randomSeed % 15)} 
                                ${45 + (randomSeed % 45)},${75 + (randomSeed % 20)} 
                                ${20 + (randomSeed % 10)},${50 + (randomSeed % 20)}`} 
                            fill="url(#grad3)" opacity="0.6" filter="url(#glow)">
                        <animate attributeName="d" 
                          values={`M${20 + (randomSeed % 10)},${50 + (randomSeed % 20)} 
                                  C${40 + (randomSeed % 30)},${10 + (randomSeed % 40)} 
                                   ${80 + (randomSeed % 15)},${30 + (randomSeed % 30)} 
                                   ${90 + (randomSeed % 10)},${60 + (randomSeed % 25)} 
                                  C${75 + (randomSeed % 20)},${80 + (randomSeed % 15)} 
                                   ${45 + (randomSeed % 45)},${75 + (randomSeed % 20)} 
                                   ${20 + (randomSeed % 10)},${50 + (randomSeed % 20)};
                                   
                                  M${25 + (randomSeed % 15)},${45 + (randomSeed % 15)} 
                                  C${35 + (randomSeed % 25)},${15 + (randomSeed % 35)} 
                                   ${85 + (randomSeed % 10)},${25 + (randomSeed % 35)} 
                                   ${85 + (randomSeed % 15)},${65 + (randomSeed % 20)} 
                                  C${80 + (randomSeed % 15)},${75 + (randomSeed % 20)} 
                                   ${40 + (randomSeed % 50)},${80 + (randomSeed % 15)} 
                                   ${25 + (randomSeed % 15)},${45 + (randomSeed % 15)};
                                   
                                  M${20 + (randomSeed % 10)},${50 + (randomSeed % 20)} 
                                  C${40 + (randomSeed % 30)},${10 + (randomSeed % 40)} 
                                   ${80 + (randomSeed % 15)},${30 + (randomSeed % 30)} 
                                   ${90 + (randomSeed % 10)},${60 + (randomSeed % 25)} 
                                  C${75 + (randomSeed % 20)},${80 + (randomSeed % 15)} 
                                   ${45 + (randomSeed % 45)},${75 + (randomSeed % 20)} 
                                   ${20 + (randomSeed % 10)},${50 + (randomSeed % 20)}`} 
                          dur={`${30 + (randomSeed % 20)}s`} 
                          repeatCount="indefinite" />
                      </path>
                    </>
                  )}
                  
                  {scene.name === 'cosmic' && (
                    <>
                      {/* Cosmic scene with stars and galaxies */}
                      <circle cx="50%" cy="50%" r={`${70 + (randomSeed % 20)}`} fill="url(#grad1)" opacity="0.4" filter="url(#glow)">
                        <animate attributeName="r" values={`${70 + (randomSeed % 20)};${60 + (randomSeed % 30)};${70 + (randomSeed % 20)}`} dur={`${30 + (randomSeed % 15)}s`} repeatCount="indefinite" />
                      </circle>
                      
                      {/* Spiral galaxy */}
                      <g transform={`translate(${50 + (randomSeed % 20)}, ${40 + (randomSeed % 30)})`}>
                        <animateTransform 
                          attributeName="transform" 
                          type="rotate" 
                          from="0 50 50" 
                          to="360 50 50" 
                          dur={`${100 + (randomSeed % 50)}s`} 
                          repeatCount="indefinite" 
                        />
                        
                        {Array.from({ length: 5 }).map((_, i) => (
                          <path 
                            key={i}
                            d={`M0,0 Q${10 + i * 5},${15 + i * 8} ${20 + i * 10},${5 + i * 15}`}
                            stroke={scene.grad2.end}
                            strokeWidth="1.5"
                            fill="none"
                            opacity={0.6 - i * 0.1}
                            transform={`rotate(${i * 72})`}
                          />
                        ))}
                      </g>
                      
                      {/* Stars */}
                      {Array.from({ length: 30 }).map((_, i) => (
                        <circle 
                          key={i}
                          cx={`${(randomSeed + i*7) % 100}%`} 
                          cy={`${(randomSeed + i*5) % 100}%`} 
                          r={`${0.5 + (i % 3) * 0.5}`} 
                          fill="#fff"
                          opacity={0.6 + (i % 5) / 10}
                        >
                          <animate 
                            attributeName="opacity" 
                            values={`${0.6 + (i % 5) / 10};${0.2 + (i % 5) / 10};${0.6 + (i % 5) / 10}`} 
                            dur={`${1 + i % 3}s`} 
                            repeatCount="indefinite" 
                          />
                        </circle>
                      ))}
                    </>
                  )}
                  
                  {scene.name === 'sunset' && (
                    <>
                      {/* Sun */}
                      <circle cx="50%" cy="80%" r="30" fill="url(#grad1)" filter="url(#glow)">
                        <animate attributeName="cy" values="80%;75%;80%" dur="15s" repeatCount="indefinite" />
                      </circle>
                      
                      {/* Clouds */}
                      {Array.from({ length: 3 }).map((_, i) => (
                        <g key={i}>
                          <ellipse 
                            cx={`${20 + i * 30 + (randomSeed % 10)}%`} 
                            cy={`${30 + (i * 10) + (randomSeed % 15)}%`} 
                            rx="15" 
                            ry="10" 
                            fill="#fff" 
                            opacity="0.3"
                          >
                            <animate attributeName="cx" values={`${20 + i * 30 + (randomSeed % 10)}%;${25 + i * 30 + (randomSeed % 5)}%;${20 + i * 30 + (randomSeed % 10)}%`} dur={`${20 + i * 5}s`} repeatCount="indefinite" />
                          </ellipse>
                        </g>
                      ))}
                      
                      {/* Horizontal bands */}
                      {Array.from({ length: 4 }).map((_, i) => (
                        <rect 
                          key={i}
                          x="0" 
                          y={`${40 + i * 12}%`} 
                          width="100%" 
                          height="6%" 
                          fill={i % 2 === 0 ? scene.grad2.start : scene.grad2.end} 
                          opacity={0.3 - i * 0.05}
                        />
                      ))}
                    </>
                  )}
                  
                  {scene.name === 'ocean' && (
                    <>
                      {/* Waves */}
                      {Array.from({ length: 5 }).map((_, i) => (
                        <path 
                          key={i}
                          d={`M0,${50 + i*10} Q${25},${45 + i*10} ${50},${50 + i*10} T100,${50 + i*10}`}
                          fill="none"
                          stroke={scene.grad1.start}
                          strokeWidth={4 - i * 0.5}
                          opacity={0.2 + i * 0.1}
                        >
                          <animate 
                            attributeName="d" 
                            values={`M0,${50 + i*10} Q${25},${45 + i*10} ${50},${50 + i*10} T100,${50 + i*10};
                                    M0,${50 + i*10} Q${25},${55 + i*10} ${50},${50 + i*10} T100,${50 + i*10};
                                    M0,${50 + i*10} Q${25},${45 + i*10} ${50},${50 + i*10} T100,${50 + i*10}`} 
                            dur={`${5 + i * 2}s`} 
                            repeatCount="indefinite" 
                          />
                        </path>
                      ))}
                      
                      {/* Bubbles */}
                      {Array.from({ length: 15 }).map((_, i) => (
                        <circle 
                          key={i}
                          cx={`${(randomSeed + i*15) % 100}%`} 
                          cy={`${80 - (randomSeed + i*20) % 60}%`} 
                          r={`${1 + (i % 3)}`} 
                          fill="#fff"
                          opacity={0.4 + (i % 5) / 20}
                        >
                          <animate 
                            attributeName="cy" 
                            values={`${80 - (randomSeed + i*20) % 60}%;${60 - (randomSeed + i*20) % 50}%;${80 - (randomSeed + i*20) % 60}%`} 
                            dur={`${10 + i*3}s`} 
                            begin={`${i * 0.5}s`}
                            repeatCount="indefinite" 
                          />
                        </circle>
                      ))}
                    </>
                  )}
                  
                  {scene.name === 'forest' && (
                    <>
                      {/* Ground */}
                      <rect x="0" y="75%" width="100%" height="25%" fill={scene.grad2.start} opacity="0.3" />
                      
                      {/* Trees */}
                      {Array.from({ length: 8 }).map((_, i) => (
                        <g key={i} transform={`translate(${10 + i * 12}, 70) scale(${0.5 + (i % 3) * 0.2})`}>
                          <rect x="-1.5" y="0" width="3" height="10" fill="#6b7280" opacity="0.7" />
                          <polygon 
                            points="0,-15 8,0 -8,0" 
                            fill={i % 2 === 0 ? scene.grad2.start : scene.grad2.end} 
                            opacity="0.8"
                          >
                            <animate 
                              attributeName="points" 
                              values="0,-15 8,0 -8,0;0,-16 7,-1 -7,-1;0,-15 8,0 -8,0" 
                              dur={`${5 + i}s`} 
                              repeatCount="indefinite" 
                            />
                          </polygon>
                          <polygon 
                            points="0,-8 6,3 -6,3" 
                            fill={i % 2 === 0 ? scene.grad3.start : scene.grad3.end} 
                            opacity="0.8"
                          >
                            <animate 
                              attributeName="points" 
                              values="0,-8 6,3 -6,3;0,-9 5,2 -5,2;0,-8 6,3 -6,3" 
                              dur={`${4 + i}s`} 
                              repeatCount="indefinite" 
                            />
                          </polygon>
                        </g>
                      ))}
                      
                      {/* Sun rays */}
                      <circle cx="80%" cy="20%" r="15" fill={scene.grad1.end} opacity="0.8" filter="url(#glow)" />
                      {Array.from({ length: 5 }).map((_, i) => (
                        <line 
                          key={i}
                          x1="80%" 
                          y1="20%" 
                          x2={`${80 + Math.cos(i * Math.PI / 2.5) * 30}%`} 
                          y2={`${20 + Math.sin(i * Math.PI / 2.5) * 30}%`} 
                          stroke={scene.grad1.end} 
                          strokeWidth="1" 
                          opacity="0.5"
                        >
                          <animate 
                            attributeName="opacity" 
                            values="0.5;0.2;0.5" 
                            dur={`${3 + i}s`} 
                            repeatCount="indefinite" 
                          />
                        </line>
                      ))}
                    </>
                  )}
                  
                  {/* Common elements: floating particles */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <circle 
                      key={`particle-${i}`}
                      cx={`${(randomSeed + i*7) % 100}%`} 
                      cy={`${(randomSeed + i*5) % 100}%`} 
                      r={`${1 + (i % 3) * 0.5}`} 
                      fill="#fff"
                      opacity={0.5 + (i % 5) / 10}
                      filter="url(#glow)"
                    >
                      <animate 
                        attributeName="cx" 
                        values={`${(randomSeed + i*7) % 100}%;${((randomSeed + i*7) + 10) % 100}%;${(randomSeed + i*7) % 100}%`} 
                        dur={`${8 + i*1.5}s`} 
                        repeatCount="indefinite" 
                      />
                      <animate 
                        attributeName="cy" 
                        values={`${(randomSeed + i*5) % 100}%;${((randomSeed + i*5) + 15) % 100}%;${(randomSeed + i*5) % 100}%`} 
                        dur={`${10 + i*1.5}s`} 
                        repeatCount="indefinite" 
                      />
                      <animate 
                        attributeName="opacity" 
                        values={`${0.5 + (i % 5) / 10};${0.2 + (i % 5) / 10};${0.5 + (i % 5) / 10}`} 
                        dur={`${4 + i}s`} 
                        repeatCount="indefinite" 
                      />
                    </circle>
                  ))}
                </svg>
              </div>
              
              {/* Additional subtle texture with enhanced overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/20 backdrop-blur-[1px]"></div>
              
              {isCurrentUser && (
                <Link
                  href="/dashboard/profile"
                  className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm text-green-600 hover:text-green-800 py-2.5 px-5 rounded-lg font-medium hover:bg-white/95 transition-all shadow-sm flex items-center gap-2 z-10"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Profile
                </Link>
              )}
            </div>
            
            {/* Profile Info */}
            <div className="relative px-6 pt-16 pb-6">
              {/* Avatar */}
              <div className="absolute -top-24 left-6">
                <div className="h-44 w-44 rounded-full ring-4 ring-white overflow-hidden bg-green-100 shadow-xl hover:shadow-2xl transition-shadow duration-300 relative group">
                  <Image 
                    src={profile?.avatar_url || '/default-avatar.png'}
                    alt={getUserDisplayName()}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    width={176}
                    height={176}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex justify-end mb-3 space-x-2">
                <button
                  onClick={copyProfileUrl}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium bg-white text-gray-700 hover:bg-gray-50 hover:text-green-600 hover:border-green-200 transition-all shadow-sm"
                >
                  <svg className="h-4 w-4 mr-2 text-gray-500 group-hover:text-green-500 transition-colors" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2a1 1 0 000 2h2a1 1 0 100-2H8z" />
                    <path d="M3 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v6h-4.586l1.293-1.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L10.414 13H15v3a2 2 0 01-2 2H5a2 2 0 01-2-2V5zM15 11h2a1 1 0 110 2h-2v-2z" />
                  </svg>
                  {isCopied ? 'Copied!' : 'Share Profile'}
                </button>
                
                {!isCurrentUser && (
                  <button
                    onClick={handleFollow}
                    className={`inline-flex items-center px-5 py-2 border rounded-lg text-sm font-medium transition-all ${
                      isFollowing 
                        ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:text-red-600 hover:border-red-200 shadow-sm'
                        : 'border-transparent bg-green-600 text-white hover:bg-green-700 shadow-sm transform hover:translate-y-[-1px]'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                        </svg>
                        Following
                      </>
                    ) : (
                      <>
                        <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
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
                <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center">
                  {getUserDisplayName()}
                  {profile?.verified && (
                    <span className="ml-2 inline-flex" title="Verified Account">
                      <svg className="h-6 w-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </span>
                  )}
                </h1>
                <div className="flex flex-wrap items-center gap-y-2">
                  <div className="flex items-center">
                    <span className="flex items-center text-sm font-medium text-gray-600 mr-4 hover:text-green-600 transition-colors cursor-pointer group">
                      <svg className="h-4 w-4 mr-1.5 text-gray-500 group-hover:text-green-500 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                      </svg>
                      <span className="text-gray-900 font-semibold">{followerCount}</span> 
                      <span className="ml-1">{followerCount === 1 ? 'follower' : 'followers'}</span>
                  </span>
                  </div>
                  <div className="flex items-center">
                    <span className="flex items-center text-sm font-medium text-gray-600 hover:text-green-600 transition-colors cursor-pointer group">
                      <svg className="h-4 w-4 mr-1.5 text-gray-500 group-hover:text-green-500 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-900 font-semibold">{resources.length}</span>
                      <span className="ml-1">{resources.length === 1 ? 'resource' : 'resources'} shared</span>
                  </span>
                  </div>
                </div>
                {profile?.bio && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-100 text-gray-700 leading-relaxed hover:bg-gray-100 hover:border-gray-200 transition-colors">
                    <p>{profile.bio}</p>
                  </div>
                )}
              </div>
              
              {/* Academic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 py-4 mt-3 border-t border-gray-100">
                {profile?.filiere && (
                  <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 mr-3 group-hover:bg-blue-200 transition-colors">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider group-hover:text-blue-600 transition-colors">Major / Filière</span>
                      <div className="mt-1 text-gray-900 font-medium">{profile.filiere.name}</div>
                    </div>
                  </div>
                )}
                
                {profile?.campus && (
                  <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600 mr-3 group-hover:bg-green-200 transition-colors">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider group-hover:text-green-600 transition-colors">Campus</span>
                      <div className="mt-1 text-gray-900 font-medium">{profile.campus.name}</div>
                    </div>
                  </div>
                )}
                
                {profile?.graduation_year && (
                  <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 mr-3 group-hover:bg-purple-200 transition-colors">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider group-hover:text-purple-600 transition-colors">Graduation Year</span>
                      <div className="mt-1 text-gray-900 font-medium">{profile.graduation_year.year_range}</div>
                    </div>
                  </div>
                )}
                
                {profile?.company && (
                  <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 mr-3 group-hover:bg-amber-200 transition-colors">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider group-hover:text-amber-600 transition-colors">Company/Organization</span>
                      <div className="mt-1 text-gray-900 font-medium">{profile.company}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Resources Section */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 flex flex-wrap justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900 flex items-center mb-2 md:mb-0">
                <svg className="h-5 w-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
                Shared Resources
                <span className="ml-3 text-sm text-gray-500 font-medium py-1 px-3 bg-white rounded-full border border-gray-200">
                  {filteredResources.length} of {resources.length}
                </span>
              </h2>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium bg-white text-gray-600 hover:bg-gray-50 hover:text-green-600 hover:border-green-200 transition-all"
                >
                  <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>
                
                {(searchQuery || activeFilter) && (
                  <button 
                    onClick={clearFilters}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium bg-white text-red-500 hover:bg-red-50 hover:border-red-200 transition-all"
                  >
                    <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear
                  </button>
                )}
              </div>
            </div>
            
            {/* Search and filters */}
            {showFilters && (
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Search input */}
                  <div className="relative flex-grow">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by title, description, or type..."
                      className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  
                  {/* Resource type filter */}
                  {getResourceTypes().length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {getResourceTypes().map(type => (
                        <button
                          key={type}
                          onClick={() => setActiveFilter(activeFilter === type ? null : type)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            activeFilter === type
                              ? `${getResourceTypeColor(type)} text-white`
                              : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {resources.length === 0 ? (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-gray-100 text-gray-400 mb-5">
                  <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No resources shared yet</h3>
                <p className="text-gray-500 max-w-md mx-auto">This user hasn't shared any resources with the community yet.</p>
              </div>
            ) : filteredResources.length === 0 ? (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-gray-100 text-gray-400 mb-5">
                  <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No matching resources found</h3>
                <p className="text-gray-500 max-w-md mx-auto">Try adjusting your search or filter criteria.</p>
                <button 
                  onClick={clearFilters}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredResources.map(resource => (
                  <div key={resource.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200">
                    {/* Resource header with type */}
                    <div className={`h-2 ${getResourceTypeColor(resource.resource_type?.name)}`}></div>
                    
                    <div className="p-4">
                      {/* Title and metadata */}
                      <div className="flex items-start justify-between mb-2">
                      <Link 
                        href={resource.resource_url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                          className="hover:text-green-600 group flex-1"
                      >
                          <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-green-600 transition-colors">
                          {resource.title}
                        </h3>
                      </Link>
                        <span className="ml-2 flex-shrink-0 text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-100">
                          {getTimeElapsed(resource.created_at)}
                        </span>
                      </div>
                      
                      {/* Resource type, filiere and module info */}
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getResourceTypeColor(resource.resource_type?.name)} text-white`}>
                          <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                          </svg>
                          {resource.resource_type?.name || 'Resource'}
                        </span>
                        
                        {resource.filiere?.name && (
                          <div className="bg-blue-50 border border-blue-100 rounded px-2 py-1 flex items-center">
                            <span className="text-xs font-medium text-blue-700 truncate">{resource.filiere.name}</span>
                          </div>
                        )}
                        
                        {resource.module?.name && (
                          <div className="bg-purple-50 border border-purple-100 rounded px-2 py-1 flex items-center">
                            <span className="text-xs font-medium text-purple-700 truncate">{resource.module.name}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Stats and actions */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-sm">
                        <div className="flex space-x-4">
                          <div className="flex items-center text-gray-500">
                            <svg className="h-4 w-4 mr-1.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                            </svg>
                            {resource.views_count || 0}
                          </div>
                          <div className="flex items-center text-gray-500">
                            <svg className="h-4 w-4 mr-1.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                            </svg>
                            {resource.likes_count || 0}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {/* Save button */}
                          <button
                            onClick={() => handleSaveResource(resource.id)}
                            disabled={savingStates[resource.id]}
                            className={`inline-flex items-center py-1 px-2 rounded border text-xs font-medium transition-all ${
                              isResourceSaved(resource.id)
                                ? 'text-rose-600 border-rose-200 bg-rose-50 hover:bg-rose-100'
                                : 'text-gray-600 border-gray-200 bg-gray-50 hover:bg-gray-100'
                            }`}
                          >
                            {savingStates[resource.id] ? (
                              <svg className="animate-spin h-3.5 w-3.5 mr-1.5" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : (
                              <svg
                                className={`h-3.5 w-3.5 mr-1.5 ${isResourceSaved(resource.id) ? 'fill-current' : 'stroke-current fill-none'}`}
                                viewBox="0 0 24 24"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                              </svg>
                            )}
                            {isResourceSaved(resource.id) ? 'Saved' : 'Save'}
                          </button>
                          
                          {/* View resource button */}
                        <Link 
                          href={resource.resource_url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                            className="inline-flex items-center py-1 px-2 bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 rounded text-xs font-medium transition-colors"
                        >
                            <svg className="h-3.5 w-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            View
                        </Link>
                        </div>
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