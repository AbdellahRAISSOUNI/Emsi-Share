'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);
  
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
        { name: "Filières", count: "4", href: "/admin/academic/filieres" },
        { name: "Modules", count: "12", href: "/admin/academic/modules" },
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
        { name: "Campuses", count: "3", href: "/admin/campus/list" }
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
        { name: "Resource Types", count: "6", href: "/admin/resources/types" }
      ]
    }
  ];

  if (loading) {
    return (
      <AdminLayout title="Admin Dashboard">
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Admin Dashboard">
      <div className="p-6">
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
              transition={{ delay: index * 0.1 }}
              className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700"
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
                        <span className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs mr-2">{item.count}</span>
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

        {/* System Status */}
        <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">System Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Database</span>
                <span className="flex items-center text-green-400">
                  <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Storage</span>
                <span className="flex items-center text-green-400">
                  <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Authentication</span>
                <span className="flex items-center text-green-400">
                  <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">API Services</span>
                <span className="flex items-center text-green-400">
                  <span className="h-2 w-2 bg-green-400 rounded-full mr-2"></span>
                  Operational
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
} 