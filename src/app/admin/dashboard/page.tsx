'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/admin/AdminLayout';
import { format } from 'date-fns';

// Define types for our statistics data
interface Stats {
  userCount: number;
  resourceCount: number;
  filiereCount: number;
  moduleCount: number;
  resourceTypeCount: number;
  campusCount: number;
}

interface Resource {
  id: string;
  title: string;
  created_at?: string;
  profiles?: {
    first_name: string;
    last_name: string;
  };
  resource_type?: {
    name: string;
  };
  module?: {
    name: string;
  };
  filiere?: {
    name: string;
  };
  users?: {
    first_name: string;
    last_name: string;
  };
}

interface StatsData {
  stats: Stats;
  recentActivity: Resource[];
  resourceTypeDistribution: {name: string, count: number}[];
  moduleDistribution: {name: string, count: number}[];
}

// Dashboard cards for quick access to key areas
const dashboardCards = [
  {
    title: "Academic Management", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    description: "Manage filières, modules, semesters, and academic years",
    items: [
      { name: "Filières", countKey: "filiereCount", href: "/admin/academic/filieres" },
      { name: "Modules", countKey: "moduleCount", href: "/admin/academic/modules" },
      { name: "Semesters", count: "6", href: "/admin/academic/semesters" },
      { name: "Academic Years", count: "4", href: "/admin/academic/years" }
    ]
  },
  {
    title: "Campus Management", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    description: "Manage campus locations",
    items: [
      { name: "Campuses", countKey: "campusCount", href: "/admin/campus/list" }
    ]
  },
  {
    title: "Resource Management", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    description: "Manage resource types",
    items: [
      { name: "Resource Types", countKey: "resourceTypeCount", href: "/admin/resources/types" }
    ]
  },
  {
    title: "User Management", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    description: "Manage system users",
    items: [
      { name: "Users", countKey: "userCount", href: "/admin/users" }
    ]
  }
];

// Quick actions for common tasks
const quickActions = [
  {
    name: "View Statistics",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    href: "/admin/statistics",
    color: "from-indigo-800 to-violet-900",
    bgColor: "bg-[#4338CA]"
  },
  {
    name: "New Resource Type",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    href: "/admin/resources/types",
    color: "from-cyan-800 to-teal-900",
    bgColor: "bg-[#0D9488]"
  },
  {
    name: "New Module",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    href: "/admin/academic/modules",
    color: "from-emerald-800 to-green-900",
    bgColor: "bg-[#059669]"
  },
  {
    name: "New Campus",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    href: "/admin/campus/list",
    color: "from-blue-800 to-sky-900",
    bgColor: "bg-[#0369A1]"
  }
];

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        console.log('Fetching statistics data...');
        
        const response = await fetch('/api/admin/statistics');
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch statistics');
        }
        
        const data = await response.json();
        console.log('Statistics data received:', {
          stats: data.stats,
          recentActivityCount: data.recentActivity?.length || 0,
          resourceTypeDistCount: data.resourceTypeDistribution?.length || 0,
          moduleDistCount: data.moduleDistribution?.length || 0
        });
        
        if (data.recentActivity && data.recentActivity.length > 0) {
          console.log('First recent resource:', data.recentActivity[0]);
        } else {
          console.log('No recent resources found in the response');
        }
        
        setStatsData(data);
        setLastUpdated(new Date().toISOString());
      } catch (err) {
        console.error('Statistics error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load statistics data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  // Create default stats object with zeros if data is missing
  const stats: Stats = useMemo(() => ({
    userCount: statsData?.stats?.userCount || 0,
    resourceCount: statsData?.stats?.resourceCount || 0,
    filiereCount: statsData?.stats?.filiereCount || 0,
    moduleCount: statsData?.stats?.moduleCount || 0,
    resourceTypeCount: statsData?.stats?.resourceTypeCount || 0,
    campusCount: statsData?.stats?.campusCount || 0
  }), [statsData?.stats]);

  // Format the last updated time
  const formattedLastUpdated = useMemo(() => {
    try {
      return format(new Date(lastUpdated), 'MMM d, yyyy HH:mm');
    } catch (e) {
      return 'Just now';
    }
  }, [lastUpdated]);
  
  // Ensure recentActivity is an array even if data is missing
  const recentActivity = useMemo(() => {
    if (!statsData?.recentActivity) return [];
    return statsData.recentActivity;
  }, [statsData?.recentActivity]);

  if (loading) {
    return (
      <AdminLayout title="Admin Dashboard">
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Admin Dashboard">
        <div className="p-6">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 text-red-400">
            <p>Error: {error}</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Admin Dashboard">
      <div className="p-6 bg-gray-900">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-gray-400 mt-1">
                Platform overview and management
              </p>
            </div>
            <div className="text-sm text-gray-400">
              Last updated: {formattedLastUpdated}
            </div>
          </div>
          
          {/* Main Stats Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-4 md:mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 md:p-5 border border-gray-700 hover:border-green-500/50 transition-all group relative overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500"
                  style={{ background: 'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.15), transparent 70%)' }}>
              </div>
            
              <div className="flex items-center relative z-10">
                <div className="p-2 md:p-3 rounded-full bg-green-600/20 text-green-500 mr-3 md:mr-4 group-hover:bg-green-600/30 group-hover:text-green-400 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">USERS</h3>
                  <p className="text-xl md:text-2xl font-bold text-white">{stats.userCount.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 md:p-5 border border-gray-700 hover:border-blue-500/50 transition-all group relative overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500"
                  style={{ background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.15), transparent 70%)' }}>
              </div>

              <div className="flex items-center relative z-10">
                <div className="p-2 md:p-3 rounded-full bg-blue-600/20 text-blue-500 mr-3 md:mr-4 group-hover:bg-blue-600/30 group-hover:text-blue-400 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">RESOURCES</h3>
                  <p className="text-xl md:text-2xl font-bold text-white">{stats.resourceCount.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 md:p-5 border border-gray-700 hover:border-purple-500/50 transition-all group relative overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500"
                  style={{ background: 'radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.15), transparent 70%)' }}>
              </div>

              <div className="flex items-center relative z-10">
                <div className="p-2 md:p-3 rounded-full bg-purple-600/20 text-purple-500 mr-3 md:mr-4 group-hover:bg-purple-600/30 group-hover:text-purple-400 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">CAMPUSES</h3>
                  <p className="text-xl md:text-2xl font-bold text-white">{stats.campusCount.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 md:p-5 border border-gray-700 hover:border-teal-500/50 transition-all group relative overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500"
                  style={{ background: 'radial-gradient(circle at 50% 50%, rgba(20, 184, 166, 0.15), transparent 70%)' }}>
              </div>

              <div className="flex items-center relative z-10">
                <div className="p-2 md:p-3 rounded-full bg-teal-600/20 text-teal-500 mr-3 md:mr-4 group-hover:bg-teal-600/30 group-hover:text-teal-400 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">MODULES</h3>
                  <p className="text-xl md:text-2xl font-bold text-white">{stats.moduleCount.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 md:mb-10">
          <h2 className="text-xl font-bold text-white mb-3 md:mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {quickActions.map((action, index) => (
              <Link href={action.href} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                  className={`relative overflow-hidden rounded-xl p-3 md:p-4 text-white cursor-pointer shadow-lg transition-all duration-300 h-full border border-white/5 hover:shadow-xl hover:scale-[1.02] group`}
                  style={{
                    background: `linear-gradient(135deg, ${action.bgColor}CC 0%, ${action.bgColor} 100%)`
                  }}
                >
                  {/* Decorative elements */}
                  <div className="absolute top-0 right-0 w-24 h-24 opacity-10 transform transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110">
                    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                      <path fill="white" d="M50,15 A35,35 0 1,1 50,85 A35,35 0 1,1 50,15 Z" />
                    </svg>
                  </div>
                  
                  {/* Glowing effect on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" 
                       style={{
                         background: `radial-gradient(circle at 50% 0%, ${action.bgColor}40 0%, transparent 75%)`
                       }}>
                  </div>
                  
                  {/* Card content */}
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center">
                      <div className="p-2 rounded-lg mr-2 md:mr-3 bg-white/10 backdrop-blur-sm shadow-inner transition-all duration-300 group-hover:bg-white/20">
                        {action.icon}
                      </div>
                      <span className="font-medium text-sm md:text-base text-white/90 group-hover:text-white">{action.name}</span>
                    </div>
                    
                    {/* Right arrow that appears on hover */}
                    <div className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Hover indicator line */}
                  <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-white/30 group-hover:w-full transition-all duration-300"></div>
                  
                  {/* Subtle label */}
                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-70 transition-opacity duration-300">
                    <span className="text-white text-[9px] uppercase tracking-wider font-light">Go to page</span>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Main Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-10">
          {dashboardCards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700 hover:border-opacity-100 transition-all group relative"
              style={{
                backgroundImage: `radial-gradient(circle at 15% 15%, rgba(30, 30, 45, 0.5), transparent 60%)`
              }}
            >
              {/* Hover indicator */}
              <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out"
                   style={{
                     background: `linear-gradient(130deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 70%)`
                   }}></div>
              
              {/* Card indicator light */}
              <div className="absolute top-0 left-0 w-full h-1 opacity-30 group-hover:opacity-100 transition-all duration-300"
                   style={{
                     background: index === 0 ? 'linear-gradient(90deg, #10B981 0%, transparent 100%)' : 
                                index === 1 ? 'linear-gradient(90deg, #06B6D4 0%, transparent 100%)' : 
                                index === 2 ? 'linear-gradient(90deg, #3B82F6 0%, transparent 100%)' : 
                                'linear-gradient(90deg, #8B5CF6 0%, transparent 100%)'
                   }}></div>
              
              <div className="p-5 relative z-10">
                <div className="flex items-center mb-4">
                  <div className={`transition-all duration-300 ${
                    index === 0 ? 'text-green-500 group-hover:text-green-400' :
                    index === 1 ? 'text-cyan-500 group-hover:text-cyan-400' :
                    index === 2 ? 'text-blue-500 group-hover:text-blue-400' :
                    'text-purple-500 group-hover:text-purple-400'
                  }`}>
                    {card.icon}
                  </div>
                  <h2 className="text-lg font-bold text-white ml-3 group-hover:text-white/90">{card.title}</h2>
                </div>
                <p className="text-gray-400 text-sm mb-4 group-hover:text-gray-300 transition-colors">{card.description}</p>
                <div className="space-y-2">
                  {card.items.map((item, idx) => (
                    <Link href={item.href} key={idx}>
                      <div className="flex items-center justify-between p-2.5 bg-gray-700/20 hover:bg-gray-700/40 rounded-lg cursor-pointer transition-all duration-200 hover:translate-x-1 relative overflow-hidden">
                        <span className="text-gray-300 group-hover:text-white transition-colors font-medium">{item.name}</span>
                        {/* Count Badge */}
                        <div className="flex items-center">
                          <span className={`${
                            index === 0 ? 'bg-green-900/40 text-green-400 group-hover:bg-green-900/60' :
                            index === 1 ? 'bg-cyan-900/40 text-cyan-400 group-hover:bg-cyan-900/60' :
                            index === 2 ? 'bg-blue-900/40 text-blue-400 group-hover:bg-blue-900/60' :
                            'bg-purple-900/40 text-purple-300 group-hover:bg-purple-900/60'
                          } px-2 py-1 rounded-md text-xs transition-all duration-300 flex items-center`}>
                            {item.countKey ? stats[item.countKey as keyof Stats] : item.count}
                          </span>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 ml-2 group-hover:translate-x-0.5 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                        {/* Hover line indicator */}
                        <div className={`absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-300 ${
                          index === 0 ? 'bg-green-500/40' :
                          index === 1 ? 'bg-cyan-500/40' :
                          index === 2 ? 'bg-blue-500/40' :
                          'bg-purple-500/40'
                        }`}></div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Activity and Resources Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          {/* Recent Resources */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700 group relative hover:border-blue-500/50 transition-all"
          >
            {/* Card indicator light */}
            <div className="absolute top-0 left-0 w-full h-1 opacity-30 group-hover:opacity-100 transition-all duration-300"
                style={{
                  background: 'linear-gradient(90deg, #3B82F6 0%, transparent 100%)'
                }}></div>
            
            <div className="p-5 border-b border-gray-700 flex justify-between items-center">
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </span>
                <h2 className="text-lg font-bold text-white">Latest Resources</h2>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={async () => {
                    try {
                      setLoading(true);
                      const response = await fetch('/api/admin/statistics');
                      if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || 'Failed to fetch statistics');
                      }
                      const data = await response.json();
                      setStatsData(data);
                      setLastUpdated(new Date().toISOString());
                    } catch (err) {
                      console.error('Statistics refresh error:', err);
                      // You may want to show an error toast here
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600/80 to-cyan-700/80 hover:from-blue-600 hover:to-cyan-700 text-white text-sm rounded-lg transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Refreshing...</span>
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span>Refresh Data</span>
                    </>
                  )}
                </button>
                <Link href="/admin/resources/manage">
                  <div className="text-blue-400 hover:text-blue-300 transition-colors text-sm flex items-center">
                    View All
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </Link>
              </div>
            </div>
            
            <div className="max-h-[350px] overflow-y-auto">
              {recentActivity && recentActivity.length > 0 ? (
                <div className="divide-y divide-gray-700/50">
                  {recentActivity.slice(0, 5).map((resource, index) => (
                    <div key={resource.id || index} className="p-4 hover:bg-gray-800/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg min-w-10 h-10 flex items-center justify-center bg-gray-700/30 text-blue-400">
                          {resource.resource_type?.name === "Cours" ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                          ) : resource.resource_type?.name === "TD" ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          ) : resource.resource_type?.name === "TP" ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-medium truncate">{resource.title || 'Untitled Resource'}</h3>
                          <div className="flex flex-wrap gap-x-4 mt-1">
                            {resource.module?.name && (
                              <div className="text-xs text-gray-400 flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                {resource.module.name}
                              </div>
                            )}
                            
                            {resource.filiere?.name && (
                              <div className="text-xs text-gray-400 flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {resource.filiere.name}
                              </div>
                            )}
                            
                            {resource.resource_type?.name && (
                              <div className="text-xs text-gray-400 flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                                {resource.resource_type.name}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-xs text-gray-500 whitespace-nowrap">
                          {resource.created_at ? (
                            <span title={new Date(resource.created_at).toLocaleString()}>
                              {format(new Date(resource.created_at), 'MMM d, yyyy')}
                            </span>
                          ) : '–'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>No resources available</p>
                  <button 
                    className="mt-4 px-4 py-2 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 text-sm rounded-lg transition-colors"
                    onClick={async () => {
                      try {
                        setLoading(true);
                        const response = await fetch('/api/admin/statistics');
                        if (!response.ok) {
                          const errorData = await response.json();
                          throw new Error(errorData.error || 'Failed to fetch statistics');
                        }
                        const data = await response.json();
                        setStatsData(data);
                        setLastUpdated(new Date().toISOString());
                      } catch (err) {
                        console.error('Statistics refresh error:', err);
                        // You may want to show an error toast here
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    Refresh Data
                  </button>
                </div>
              )}
            </div>
          </motion.div>
          
          {/* Distribution Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700 group relative hover:border-purple-500/50 transition-all"
          >
            {/* Card indicator light */}
            <div className="absolute top-0 left-0 w-full h-1 opacity-30 group-hover:opacity-100 transition-all duration-300"
                style={{
                  background: 'linear-gradient(90deg, #8B5CF6 0%, transparent 100%)'
                }}></div>
            
            <div className="p-5 border-b border-gray-700">
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </span>
                <h2 className="text-lg font-bold text-white">System Overview</h2>
              </div>
            </div>
            
            <div className="max-h-[350px] overflow-y-auto">
              <div className="p-5 space-y-6">
                {/* Resource Type Distribution */}
                <div>
                  <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    Resource Type Distribution
                  </h3>
                  <div className="space-y-3">
                    {statsData?.resourceTypeDistribution && statsData.resourceTypeDistribution.length > 0 ? (
                      statsData.resourceTypeDistribution.map((item, i) => (
                        <div key={i} className="relative">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-300 font-medium">{item.name}</span>
                            <span className="text-gray-500">{item.count} {item.count === 1 ? 'resource' : 'resources'}</span>
                          </div>
                          <div className="w-full bg-gray-700/30 rounded-full h-2.5 mb-1">
                            <div 
                              className={`bg-gradient-to-r h-2.5 rounded-full ${
                                i % 3 === 0 ? 'from-purple-600 to-indigo-500' : 
                                i % 3 === 1 ? 'from-blue-600 to-cyan-500' : 
                                'from-teal-600 to-green-500'
                              }`} 
                              style={{ 
                                width: `${Math.min(100, (item.count / Math.max(...statsData.resourceTypeDistribution.map(x => x.count))) * 100)}%` 
                              }}
                            ></div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 text-sm text-center py-2">No data available</div>
                    )}
                  </div>
                </div>

                {/* Module Distribution */}
                <div>
                  <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    Top Modules
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {statsData?.moduleDistribution && statsData.moduleDistribution.length > 0 ? (
                      statsData.moduleDistribution.slice(0, 4).map((item, i) => (
                        <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50 hover:border-purple-500/30 transition-all">
                          <div className="text-sm font-medium text-white mb-1 truncate" title={item.name}>{item.name}</div>
                          <div className="flex items-end justify-between">
                            <div className="flex items-center text-xs text-gray-400">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              {item.count} resource{item.count !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 text-sm text-center py-2 col-span-2">No data available</div>
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50 hover:bg-gray-700/30 transition-all">
                    <div className="text-xs text-gray-400 mb-1">Filières</div>
                    <div className="text-xl font-bold text-white">{stats.filiereCount}</div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50 hover:bg-gray-700/30 transition-all">
                    <div className="text-xs text-gray-400 mb-1">Total Modules</div>
                    <div className="text-xl font-bold text-white">{stats.moduleCount}</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
} 