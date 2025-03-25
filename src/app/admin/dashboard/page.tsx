'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { format } from 'date-fns';

// Define types for our statistics data
interface Stats {
  userCount: number;
  resourceCount: number;
  filiereCount: number;
  moduleCount: number;
  resourceTypeCount: number;
  campusCount: number;
  totalDownloads: number;
  totalViews: number;
}

interface Resource {
  id: string;
  title: string;
  user_id?: string;
  created_at?: string;
  download_count: number;
  view_count: number;
  users?: {
    first_name: string;
    last_name: string;
  };
}

interface UploadsByMonth {
  month: string;
  count: number;
}

interface StatsData {
  stats: Stats;
  resourceTypeStats: Record<string, number>;
  userRolesStats: Record<string, number>;
  uploadsByMonth: UploadsByMonth[];
  recentActivity: Resource[];
  topResources: Resource[];
}

// Constants for charts
const COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444'];
const MONTHS_DISPLAY = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'May', '06': 'Jun',
  '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
};

// Add gradient colors for charts
const GRADIENTS = {
  primary: {
    id: 'colorUploads',
    colors: ['#10B981', '#10B98133']
  },
  secondary: {
    id: 'colorViews',
    colors: ['#3B82F6', '#3B82F633']
  },
  tertiary: {
    id: 'colorDownloads',
    colors: ['#8B5CF6', '#8B5CF633']
  }
};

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
        const response = await fetch('/api/admin/statistics');
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch statistics');
        }
        
        const data = await response.json();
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

  // Format uploads by month for line chart
  const uploadsChartData = useMemo(() => {
    if (!statsData?.uploadsByMonth) return [];
    return statsData.uploadsByMonth.map(item => {
      const [year, month] = item.month.split('-');
      const monthDisplay = MONTHS_DISPLAY[month as keyof typeof MONTHS_DISPLAY] || month;
      return {
        month: `${monthDisplay} ${year}`,
        count: item.count
      };
    });
  }, [statsData?.uploadsByMonth]);

  // Format user roles stats for pie chart
  const userRolesChartData = useMemo(() => {
    if (!statsData?.userRolesStats) return [];
    return Object.entries(statsData.userRolesStats).map(([name, value]) => ({
      name: name || 'unknown',
      value
    }));
  }, [statsData?.userRolesStats]);

  // Create default stats object with zeros if data is missing
  const stats: Stats = useMemo(() => ({
    userCount: statsData?.stats?.userCount || 0,
    resourceCount: statsData?.stats?.resourceCount || 0,
    filiereCount: statsData?.stats?.filiereCount || 0,
    moduleCount: statsData?.stats?.moduleCount || 0,
    resourceTypeCount: statsData?.stats?.resourceTypeCount || 0,
    campusCount: statsData?.stats?.campusCount || 0,
    totalDownloads: statsData?.stats?.totalDownloads || 0,
    totalViews: statsData?.stats?.totalViews || 0
  }), [statsData?.stats]);

  // Format the last updated time
  const formattedLastUpdated = useMemo(() => {
    try {
      return format(new Date(lastUpdated), 'MMM d, yyyy HH:mm');
    } catch (e) {
      return 'Just now';
    }
  }, [lastUpdated]);
  
  const recentActivity = statsData?.recentActivity || [];
  const topResources = statsData?.topResources || [];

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
          
          {/* Main Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-600/20 text-green-500 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Total Users</h3>
                  <p className="text-2xl font-bold">{stats.userCount.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-600/20 text-blue-500 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Resources</h3>
                  <p className="text-2xl font-bold">{stats.resourceCount.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-indigo-600/20 text-indigo-500 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Total Views</h3>
                  <p className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-purple-600/20 text-purple-500 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Downloads</h3>
                  <p className="text-2xl font-bold">{stats.totalDownloads.toLocaleString()}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-xl shadow-lg p-6 mb-8 border border-gray-700">
          <h1 className="text-2xl font-bold mb-2">Welcome to EMSI-Share Admin</h1>
          <p className="text-gray-300">
            Manage your application's content, users, and settings through this dashboard.
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {dashboardCards.map((card, index) => (
            <motion.div 
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg overflow-hidden border border-gray-700"
            >
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="mr-4">
                    {card.icon}
                  </div>
                  <h2 className="text-xl font-bold">{card.title}</h2>
                </div>
                <p className="text-gray-400 mb-6">{card.description}</p>
                
                <div className="space-y-3">
                  {card.items.map((item) => (
                    <Link 
                      key={item.name}
                      href={item.href}
                      className="flex items-center justify-between p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span>{item.name}</span>
                      <div className="flex items-center">
                        <span className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs mr-2">
                          {item.countKey && stats[item.countKey as keyof Stats] ? 
                            stats[item.countKey as keyof Stats] : 
                            item.count}
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Content Creation Trends Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Content Creation Trends</h2>
                <div className="flex space-x-2">
                  <span className="bg-gray-900/60 text-xs px-3 py-1 rounded-full border border-gray-700 text-green-400">
                    Last 6 Months
                  </span>
                </div>
              </div>
              
              <div className="h-80">
                {uploadsChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={uploadsChartData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
                    >
                      <defs>
                        <linearGradient id={GRADIENTS.primary.id} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={GRADIENTS.primary.colors[0]} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={GRADIENTS.primary.colors[1]} stopOpacity={0.2}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: '#9CA3AF' }} axisLine={{ stroke: '#374151' }} tickLine={false} />
                      <YAxis tick={{ fill: '#9CA3AF' }} axisLine={{ stroke: '#374151' }} tickLine={false} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: '1px solid #374151',
                          borderRadius: '0.5rem'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="count" 
                        name="Uploads" 
                        stroke={GRADIENTS.primary.colors[0]} 
                        fillOpacity={1} 
                        fill={`url(#${GRADIENTS.primary.id})`} 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    No upload trend data available
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* User Roles Distribution Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">User Roles</h2>
              <div className="h-80">
                {userRolesChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={userRolesChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={90}
                        innerRadius={40}
                        paddingAngle={5}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => 
                          percent > 0.05 ? `${name}: ${(percent * 100).toFixed(0)}%` : ''
                        }
                      >
                        {userRolesChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: '1px solid #374151',
                          borderRadius: '0.5rem'
                        }}
                        formatter={(value, name) => [`${value} users`, name]}
                      />
                      <Legend 
                        layout="horizontal" 
                        verticalAlign="bottom" 
                        align="center" 
                        formatter={(value) => <span style={{ color: '#9CA3AF' }}>{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    No user role data available
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Resources */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Top Resources</h2>
                <Link href="/admin/resources" className="text-sm text-green-500 hover:text-green-400">
                  View All
                </Link>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 border-b border-gray-700">
                      <th className="pb-3 font-medium">Resource</th>
                      <th className="pb-3 font-medium text-center">Views</th>
                      <th className="pb-3 font-medium text-center">Downloads</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {topResources.length > 0 ? (
                      topResources.map((resource) => (
                        <tr key={resource.id} className="hover:bg-gray-700/30">
                          <td className="py-3 pr-2">
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded flex items-center justify-center bg-blue-600/20 text-blue-500 mr-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium">{resource.title}</div>
                                <div className="text-sm text-gray-400">
                                  {resource.users ? 
                                    `by ${resource.users.first_name || ''} ${resource.users.last_name || ''}` : 
                                    'Unknown author'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 text-center">
                            <span className="bg-indigo-900/30 text-indigo-400 py-1 px-2 rounded text-xs">
                              {resource.view_count || 0}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <span className="bg-emerald-900/30 text-emerald-400 py-1 px-2 rounded text-xs">
                              {resource.download_count || 0}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-4 text-center text-gray-400">
                          No top resources available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>

          {/* Recent Activity Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Recent Activity</h2>
                <Link href="/admin/activity" className="text-sm text-green-500 hover:text-green-400">
                  View All
                </Link>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 border-b border-gray-700">
                      <th className="pb-3 font-medium">Resource</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {recentActivity.length > 0 ? (
                      recentActivity.map((activity) => (
                        <tr key={activity.id} className="hover:bg-gray-700/30">
                          <td className="py-3 pr-2">
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded flex items-center justify-center bg-green-600/20 text-green-500 mr-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium">{activity.title}</div>
                                <div className="text-sm text-gray-400">
                                  {activity.users ? 
                                    `by ${activity.users.first_name || ''} ${activity.users.last_name || ''}` : 
                                    'Unknown author'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 text-gray-400">
                            {activity.created_at ? 
                              format(new Date(activity.created_at), 'MMM d, yyyy') : 
                              'Unknown date'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="py-4 text-center text-gray-400">
                          No recent activity
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        </div>

        {/* System Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg overflow-hidden border border-gray-700"
        >
          <div className="p-6">
            <h2 className="text-xl font-bold mb-6">Platform Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">Database</span>
                    <span className="text-green-400 text-sm">Operational</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full" style={{ width: '98%' }}></div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">Storage</span>
                    <span className="text-green-400 text-sm">Operational</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-400 h-2 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">Authentication</span>
                    <span className="text-green-400 text-sm">Operational</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-2 rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">API Services</span>
                    <span className="text-green-400 text-sm">Operational</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-500 to-purple-400 h-2 rounded-full" style={{ width: '97%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
} 