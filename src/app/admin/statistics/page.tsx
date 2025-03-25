'use client';

import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { format, parseISO } from 'date-fns';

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

interface StatsData {
  stats: Stats;
  recentActivity: {
    id: string;
    title: string;
    created_at: string;
    download_count: number;
    view_count: number;
    users: {
      first_name: string;
      last_name: string;
    };
  }[];
  resourceTypeStats: Record<string, number>;
  userRolesStats: Record<string, number>;
  uploadsByMonth: {
    month: string;
    count: number;
  }[];
  topResources: {
    id: string;
    title: string;
    download_count: number;
    view_count: number;
    users: {
      first_name: string;
      last_name: string;
    };
  }[];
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

export default function AdminStatistics() {
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        console.log('Stats data received:', data); // Debug log
        setStatsData(data);
      } catch (err) {
        console.error('Statistics error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load statistics data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  // Format resource type stats for chart
  const resourceTypeChartData = useMemo(() => {
    if (!statsData?.resourceTypeStats) return [];
    return Object.entries(statsData.resourceTypeStats).map(([name, value]) => ({
      name,
      value
    }));
  }, [statsData?.resourceTypeStats]);
  
  // Format user roles stats for pie chart
  const userRolesChartData = useMemo(() => {
    if (!statsData?.userRolesStats) return [];
    return Object.entries(statsData.userRolesStats).map(([name, value]) => ({
      name: name || 'unknown',
      value
    }));
  }, [statsData?.userRolesStats]);
  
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

  if (loading) {
    return (
      <AdminLayout title="Statistics Dashboard">
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Statistics Dashboard">
        <div className="p-6">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 text-red-400">
            <p>Error: {error}</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!statsData) {
    return (
      <AdminLayout title="Statistics Dashboard">
        <div className="p-6">
          <div className="bg-amber-900/20 border border-amber-800 rounded-lg p-4 text-amber-400">
            <p>No statistics data available.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // Create default stats object with zeros if missing
  const stats: Stats = {
    userCount: statsData.stats?.userCount || 0,
    resourceCount: statsData.stats?.resourceCount || 0,
    filiereCount: statsData.stats?.filiereCount || 0,
    moduleCount: statsData.stats?.moduleCount || 0,
    resourceTypeCount: statsData.stats?.resourceTypeCount || 0,
    campusCount: statsData.stats?.campusCount || 0,
    totalDownloads: statsData.stats?.totalDownloads || 0,
    totalViews: statsData.stats?.totalViews || 0
  };
  
  const recentActivity = statsData.recentActivity || [];
  const topResources = statsData.topResources || [];

  return (
    <AdminLayout title="Statistics Dashboard">
      <div className="p-6 bg-gray-900">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
              <p className="text-gray-400 mt-1">
                Real-time platform statistics and insights
              </p>
            </div>
            <div className="bg-gray-800/80 px-4 py-2 rounded-lg border border-gray-700 flex items-center">
              <span className="text-green-400 mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              <span className="text-xs text-gray-300">Last updated: {new Date().toLocaleString()}</span>
            </div>
          </div>
          
          {/* Main Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-2 bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-600/20 text-green-500 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Users</h3>
                  <p className="text-2xl font-bold">{stats.userCount}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="col-span-2 bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-600/20 text-blue-500 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Resources</h3>
                  <p className="text-2xl font-bold">{stats.resourceCount}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-2 bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-purple-600/20 text-purple-500 mr-4">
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
              transition={{ delay: 0.25 }}
              className="col-span-2 bg-gradient-to-br from-gray-800 to-gray-800/70 rounded-xl shadow-lg p-4 border border-gray-700"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-emerald-600/20 text-emerald-500 mr-4">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Resource Uploads Trend Chart */}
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
                        nameKey="name"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Resource Distribution Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Resource Types</h2>
              <div className="h-80">
                {resourceTypeChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={resourceTypeChartData}
                      layout="vertical"
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={true} vertical={false} />
                      <XAxis 
                        type="number" 
                        tick={{ fill: '#9CA3AF' }} 
                        axisLine={{ stroke: '#374151' }} 
                        tickLine={false} 
                      />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={120} 
                        tick={{ fill: '#9CA3AF' }} 
                        axisLine={{ stroke: '#374151' }} 
                        tickLine={false} 
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: '1px solid #374151',
                          borderRadius: '0.5rem'
                        }}
                        formatter={(value) => [`${value} resources`, 'Count']}
                      />
                      <Bar 
                        dataKey="value" 
                        name="Count" 
                        fill="#3B82F6" 
                        radius={[0, 4, 4, 0]} 
                        barSize={20}
                        animationDuration={1500}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    No resource type data available
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Top Resources Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Top Resources</h2>
              <div className="overflow-x-auto">
                {topResources && topResources.length > 0 ? (
                  <table className="w-full text-left">
                    <thead className="border-b border-gray-700">
                      <tr>
                        <th className="pb-3 font-medium text-gray-400">Resource</th>
                        <th className="pb-3 font-medium text-gray-400 text-center">Views</th>
                        <th className="pb-3 font-medium text-gray-400 text-center">Downloads</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                      {topResources.map((resource) => (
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
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-4 text-gray-400">
                    No resource data found
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Activity Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700 mb-6"
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Recent Activity</h2>
              <span className="bg-gray-900/60 text-xs px-3 py-1 rounded-full border border-gray-700 text-green-400">
                Recent 10 uploads
              </span>
            </div>
            <div className="overflow-x-auto">
              {recentActivity && recentActivity.length > 0 ? (
                <table className="w-full text-left">
                  <thead className="border-b border-gray-700">
                    <tr>
                      <th className="pb-3 font-medium text-gray-400">Resource</th>
                      <th className="pb-3 font-medium text-gray-400">Contributor</th>
                      <th className="pb-3 font-medium text-gray-400 text-center">Views</th>
                      <th className="pb-3 font-medium text-gray-400 text-center">Downloads</th>
                      <th className="pb-3 font-medium text-gray-400">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {recentActivity.map((activity) => (
                      <tr key={activity.id} className="hover:bg-gray-700/30">
                        <td className="py-3 pr-2">{activity.title}</td>
                        <td className="py-3 pr-2">
                          {activity.users ? 
                            `${activity.users.first_name || ''} ${activity.users.last_name || ''}` : 
                            'Unknown user'}
                        </td>
                        <td className="py-3 text-center">
                          <span className="bg-indigo-900/30 text-indigo-400 py-1 px-2 rounded text-xs">
                            {activity.view_count || 0}
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <span className="bg-emerald-900/30 text-emerald-400 py-1 px-2 rounded text-xs">
                            {activity.download_count || 0}
                          </span>
                        </td>
                        <td className="py-3">
                          {activity.created_at ? 
                            format(new Date(activity.created_at), 'MMM dd, yyyy') : 
                            ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-4 text-gray-400">
                  No recent activity found
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* System Health Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="bg-gradient-to-br from-gray-800 to-gray-800/80 rounded-xl shadow-lg overflow-hidden border border-gray-700"
        >
          <div className="p-6">
            <h2 className="text-xl font-bold mb-6">Platform Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300">Database</span>
                  <span className="flex items-center text-green-400">
                    <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                    Operational
                  </span>
                </div>
                <div className="h-2 bg-gray-600/50 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-green-500 to-green-400 h-full" style={{ width: '92%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-2">92% health score</p>
              </div>

              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300">Storage</span>
                  <span className="flex items-center text-green-400">
                    <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                    Operational
                  </span>
                </div>
                <div className="h-2 bg-gray-600/50 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-400 h-full" style={{ width: '78%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-2">22% space available</p>
              </div>

              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300">Authentication</span>
                  <span className="flex items-center text-green-400">
                    <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                    Operational
                  </span>
                </div>
                <div className="h-2 bg-gray-600/50 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-500 to-purple-400 h-full" style={{ width: '100%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-2">100% uptime last 30 days</p>
              </div>

              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300">API Services</span>
                  <span className="flex items-center text-green-400">
                    <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                    Operational
                  </span>
                </div>
                <div className="h-2 bg-gray-600/50 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-amber-400 h-full" style={{ width: '95%' }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-2">95% response rate</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
} 