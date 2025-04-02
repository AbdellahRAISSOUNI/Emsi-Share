'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAdmin } from '@/contexts/AdminContext';
import { motion, AnimatePresence } from 'framer-motion';

// Define sidebar sections for admin
const sidebarItems = [
  { 
    id: 'academic', 
    title: 'Academic',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    subItems: [
      { name: 'Filières', href: '/admin/academic/filieres' },
      { name: 'Modules', href: '/admin/academic/modules' },
      { name: 'Semesters', href: '/admin/academic/semesters' },
      { name: 'Academic Years', href: '/admin/academic/years' },
      { name: 'Tree', href: '/admin/academic/tree' }
    ]
  },
  { 
    id: 'campus', 
    title: 'Campus',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    subItems: [
      { name: 'Campuses', href: '/admin/campus/list' },
    ]
  },
  {
    id: 'users',
    title: 'Users',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    subItems: [
      { name: 'Manage Users', href: '/admin/users/manage' },
    ]
  },
  {
    id: 'resources',
    title: 'Resources',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    subItems: [
      { name: 'Manage Resources', href: '/admin/resources/manage' },
      { name: 'Resource Types', href: '/admin/resources/types' },
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    subItems: [
      { name: 'Statistics', href: '/admin/statistics' },
    ]
  }
];

interface AdminSidebarProps {
  isMobileOpen?: boolean;
  setIsMobileOpen?: (isOpen: boolean) => void;
}

export default function AdminSidebar({ isMobileOpen, setIsMobileOpen }: AdminSidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const router = useRouter();
  const pathname = usePathname();
  const { admin, logout } = useAdmin();

  useEffect(() => {
    // Expand sections based on current path
    const currentPath = pathname;
    sidebarItems.forEach(section => {
      const shouldExpand = section.subItems.some(item => currentPath?.startsWith(item.href));
      if (shouldExpand && !expandedItems.includes(section.id)) {
        setExpandedItems(prev => [...prev, section.id]);
      }
    });
  }, [pathname, expandedItems]);

  // Toggle sidebar section expansion
  const toggleExpand = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const isActive = (href: string) => {
    return pathname === href;
  };

  // Close sidebar when clicking a link on mobile
  const handleLinkClick = () => {
    if (setIsMobileOpen && window.innerWidth < 1024) {
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black z-10 lg:hidden"
            onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        className={`w-72 bg-gray-800 h-screen flex flex-col border-r border-gray-700 flex-shrink-0 fixed left-0 top-0 z-20 transition-transform duration-300 lg:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        initial={false}
      >
        {/* Admin Logo/Header */}
        <div className="p-5 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-green-600 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold">EMSI-Share Admin</h1>
          </div>
          
          {/* Close button - mobile only */}
          <button 
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Admin Info */}
        {admin && (
          <div className="p-5 border-b border-gray-700 flex flex-col">
            <p className="text-sm text-gray-400">Logged in as:</p>
            <p className="font-medium text-green-400">{admin.email}</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1">
            <li>
              <Link 
                href="/admin/dashboard"
                className={`flex items-center px-5 py-3 hover:bg-gray-700 transition-colors ${
                  isActive('/admin/dashboard') ? 'bg-gray-700 border-l-4 border-green-500 pl-4' : ''
                }`}
                onClick={handleLinkClick}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                Dashboard
              </Link>
            </li>

            {/* Sidebar Sections */}
            {sidebarItems.map((section) => (
              <li key={section.id}>
                <div className="flex flex-col">
                  <button 
                    onClick={() => toggleExpand(section.id)}
                    className={`flex items-center justify-between w-full px-5 py-3 hover:bg-gray-700 transition-colors`}
                  >
                    <div className="flex items-center">
                      <span className="mr-3">{section.icon}</span>
                      {section.title}
                    </div>
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      className={`h-4 w-4 transition-transform ${expandedItems.includes(section.id) ? 'rotate-180' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {/* Submenu */}
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ 
                      height: expandedItems.includes(section.id) ? 'auto' : 0,
                      opacity: expandedItems.includes(section.id) ? 1 : 0
                    }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <ul className="bg-gray-900 py-2">
                      {section.subItems.map((item) => (
                        <li key={item.name}>
                          <Link 
                            href={item.href}
                            className={`flex items-center pl-12 pr-5 py-2 hover:bg-gray-700 transition-colors ${
                              pathname?.startsWith(item.href) ? 'bg-gray-700 text-green-400' : 'text-gray-400'
                            }`}
                            onClick={handleLinkClick}
                          >
                            <span className="w-1.5 h-1.5 bg-gray-500 rounded-full mr-3"></span>
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </div>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-5 border-t border-gray-700">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </motion.aside>
    </>
  );
} 