"use client";

import AuthGuard from '@/components/AuthGuard';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import { SupabaseClient, PostgrestFilterBuilder } from '@supabase/supabase-js';

// Helper function to safely handle Supabase queries and prevent TypeScript errors
const safeQueryFrom = (table: string) => {
  // This type assertion tells TypeScript to trust the query will work
  const query = supabase.from(table) as any;
  return {
    select: (columns: string) => query.select(columns),
    delete: () => query.delete(),
    update: (data: any) => query.update(data),
    insert: (data: any) => query.insert(data)
  };
};

// Define types for our data structures
type Resource = {
  id: string;
  title: string;
  resource_url: string;
  description: string;
  created_at: string;
  views_count: number;
  resource_type?: {
    name: string;
  };
};

type RecentFile = {
  id: string;
  name: string;
  type: string;
  url: string;
  description: string;
  date: string;
  views: number;
};

type ActivityItem = {
  id: string;
  type: string;
  description: string;
  time: Date;
  timestamp: number;
  resourceId?: string;
  timeAgo?: string;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initialFetchRef = useRef(false);
  
  // State for dashboard data
  const [stats, setStats] = useState({
    totalFiles: 0,
    storageUsed: '0 KB',
    filesShared: 0,
    totalViews: 0
  });
  
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([]);
  const [activityItems, setActivityItems] = useState<ActivityItem[]>([]);

  // Fetch dashboard data
  useEffect(() => {
    // Skip if we already did initial fetch or if user isn't available yet
    if (initialFetchRef.current) {
      console.log('Skipping dashboard fetch - already fetched once');
      return;
    }
    
    if (!user || !user.id) {
      console.log('Skipping dashboard fetch - no user available');
      return;
    }
    
    fetchDashboardData();
  }, [user?.id]); // Only depend on user.id, not the entire user object

  const fetchDashboardData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Fetching dashboard data for user:', user.id);
      
      // Fetch user's resources using the safe query wrapper
      const resourcesQuery = safeQueryFrom('resources').select(
        'id, resource_url, title, description, created_at, resource_type:resource_type_id(name), views_count'
      );
      const { data: resources, error: resourcesError } = await resourcesQuery
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });
      
      if (resourcesError) throw resourcesError;
      
      // Set recent files (last 5)
      setRecentFiles(
        (resources || []).slice(0, 5).map((file: Resource) => ({
          id: file.id,
          name: file.title,
          type: file.resource_type?.name || 'Link',
          url: file.resource_url,
          description: file.description,
          date: file.created_at,
          views: file.views_count || 0
        }))
      );
      
      // Calculate stats
      const totalFiles = resources?.length || 0;
      
      // Estimate storage used (for links, this is just a symbolic representation)
      // In a real app with file uploads, you would sum the actual file sizes
      const avgFileSizeKB = 250; // Assume average size for demo
      const totalSizeKB = totalFiles * avgFileSizeKB;
      const storageUsed = totalSizeKB > 1024 
        ? `${(totalSizeKB / 1024).toFixed(1)} MB` 
        : `${totalSizeKB} KB`;
      
      // Count views from all resources
      const totalViews = (resources || []).reduce((sum: number, file: Resource) => sum + (file.views_count || 0), 0);
      
      // Fetch data on how many people have saved this user's resources
      const resourceIds = (resources || []).map((r: Resource) => r.id);
      let filesShared = 0;
      
      if (resourceIds.length > 0) {
        const savedQuery = safeQueryFrom('saved_resources').select('resource_id');
        const { data: savedData, error: savedError } = await savedQuery
          .in('resource_id', resourceIds);
          
        if (savedError) throw savedError;
        filesShared = savedData?.length || 0;
      }
      
      setStats({
        totalFiles,
        storageUsed,
        filesShared,
        totalViews
      });
      
      // Fetch recent activity: logins and resource creation
      // This would normally come from a specific activity log table
      // For now, we'll use the resources as activity items
      
      // Start with signup activity (using the first resource's date or now)
      const signupDate = resources && resources.length > 0 
        ? new Date(resources[resources.length - 1].created_at) 
        : new Date();
      
      const activities: ActivityItem[] = [
        {
          id: 'signup',
          type: 'signup',
          description: 'Signed up for EMSI-Share',
          time: signupDate,
          timestamp: signupDate.getTime()
        }
      ];
      
      // Add resource creation activities
      if (resources) {
        resources.slice(0, 5).forEach((resource: Resource) => {
          const date = new Date(resource.created_at);
          activities.push({
            id: `resource-${resource.id}`,
            type: 'resource-created',
            description: `Shared "${resource.title}"`,
            resourceId: resource.id,
            time: date,
            timestamp: date.getTime()
          });
        });
      }
      
      // Sort by time (newest first) and limit to 5 items
      setActivityItems(
        activities
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 5)
          .map(activity => ({
            ...activity,
            timeAgo: formatDistanceToNow(new Date(activity.time), { addSuffix: true })
          }))
      );
      
      initialFetchRef.current = true;
      console.log('Dashboard data fetch complete');
      
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  // These won't change, so we can keep them outside of state
  const statItems = [
    { name: 'Total Resources', value: stats.totalFiles, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ) },
    { name: 'Total Views', value: stats.totalViews, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ) },
    { name: 'Saved by Others', value: stats.filesShared, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ) },
    { name: 'Activity Score', value: isLoading ? '...' : stats.totalFiles + stats.filesShared * 2, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ) },
  ];

  return (
    <AuthGuard>
      <div className="space-y-6">
        {/* Welcome section */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl shadow-sm p-6 border border-green-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome, {user?.user_metadata?.first_name || 'User'}!
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Here's an overview of your EMSI-Share account
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <Link
                href="/dashboard/upload"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                Share Resource
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="bg-gradient-to-r from-white to-green-50 rounded-xl shadow-sm p-6 border border-green-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Account Overview</h2>
          
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white overflow-hidden rounded-lg shadow-sm border border-gray-100 animate-pulse">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 bg-gradient-to-r from-gray-100 to-gray-200 rounded-md p-3 h-12 w-12"></div>
                      <div className="ml-5 w-0 flex-1">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-6 bg-gray-300 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-4 text-red-600">{error}</div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {statItems.map((stat) => (
                <div
                  key={stat.name}
                  className="bg-white overflow-hidden rounded-lg shadow-sm border border-gray-100"
                >
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 bg-gradient-to-r from-green-100 to-green-200 rounded-md p-3">
                        {stat.icon}
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dt className="text-sm font-medium text-gray-600 truncate">{stat.name}</dt>
                        <dd className="flex items-baseline">
                          <div className="text-2xl font-semibold text-gray-900">{stat.value}</div>
                        </dd>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent files and activity */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Recent files */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Recent Resources</h2>
              <Link 
                href="/dashboard/files" 
                className="text-sm font-medium text-green-600 hover:text-green-700"
              >
                View all
              </Link>
            </div>
            <div className="overflow-hidden">
              {isLoading ? (
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-4 text-red-600">{error}</div>
              ) : recentFiles.length > 0 ? (
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                  <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                    <div className="overflow-hidden shadow-sm ring-1 ring-black ring-opacity-5">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                              Name
                            </th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                              Type
                            </th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                              Views
                            </th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                              Added
                            </th>
                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                              <span className="sr-only">Actions</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {recentFiles.map((file) => (
                            <tr key={file.id}>
                              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                {file.name}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{file.type}</td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{file.views}</td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{formatDate(file.date)}</td>
                              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                <a 
                                  href={file.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-green-600 hover:text-green-700 mr-4"
                                >
                                  Open
                                </a>
                                <button 
                                  className="text-green-600 hover:text-green-700"
                                  onClick={() => {
                                    navigator.clipboard.writeText(file.url);
                                    alert('Link copied to clipboard!');
                                  }}
                                >
                                  Copy Link
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-600">No resources shared yet.</p>
                  <Link 
                    href="/dashboard/upload"
                    className="inline-flex items-center px-4 py-2 mt-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Share Your First Resource
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-100">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
            </div>
            <div className="p-5">
              {isLoading ? (
                <div className="animate-pulse space-y-8">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex">
                      <div className="h-10 w-10 bg-gray-200 rounded-full mr-3"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-4 text-red-600">{error}</div>
              ) : (
                <div className="flow-root">
                  <ul className="-mb-8">
                    {activityItems.map((item, itemIdx) => (
                      <li key={item.id}>
                        <div className="relative pb-8">
                          {itemIdx !== activityItems.length - 1 ? (
                            <span className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                          ) : null}
                          <div className="relative flex items-start space-x-3">
                            <div className="relative">
                              <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-50 to-green-100 flex items-center justify-center">
                                {item.type === 'signup' ? (
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                                  </svg>
                                ) : item.type === 'resource-created' ? (
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div>
                                <div className="text-sm text-gray-700">
                                  {item.description}
                                </div>
                                <p className="mt-0.5 text-xs text-gray-500">
                                  {item.timeAgo}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-6 text-center">
                <Link href="/dashboard/files" className="text-sm font-medium text-green-600 hover:text-green-700">
                  View all resources <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl shadow-sm p-6 border border-green-200">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <div className="relative rounded-lg border border-gray-200 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-green-100 hover:shadow-md transition-all duration-200">
              <div className="flex-shrink-0 bg-gradient-to-r from-green-100 to-green-200 rounded-md p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <Link href="/dashboard/upload" className="focus:outline-none">
                  <span className="absolute inset-0" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-900">
                    Share New Resource
                  </p>
                  <p className="text-xs text-gray-600">
                    Share educational materials
                  </p>
                </Link>
              </div>
            </div>

            <div className="relative rounded-lg border border-gray-200 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-green-100 hover:shadow-md transition-all duration-200">
              <div className="flex-shrink-0 bg-gradient-to-r from-green-100 to-green-200 rounded-md p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <Link href="/dashboard/feed" className="focus:outline-none">
                  <span className="absolute inset-0" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-900">
                    Discover Resources
                  </p>
                  <p className="text-xs text-gray-600">
                    Find materials from others
                  </p>
                </Link>
              </div>
            </div>

            <div className="relative rounded-lg border border-gray-200 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-green-100 hover:shadow-md transition-all duration-200">
              <div className="flex-shrink-0 bg-gradient-to-r from-green-100 to-green-200 rounded-md p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <Link href="/dashboard/profile" className="focus:outline-none">
                  <span className="absolute inset-0" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-900">
                    Manage Profile
                  </p>
                  <p className="text-xs text-gray-600">
                    Update personal information
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
} 