"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import Cookies from 'js-cookie';
import useUserProfile from '@/lib/hooks/useUserProfile';

// Mock profile data for demonstration
const mockProfiles = [
  {
    id: "dellotrilloabdellah@gmail.com",
    first_name: "Abdellah",
    last_name: "Raissouni",
    avatar_url: "/creator.jpeg",
    email: "dellotrilloabdellah@gmail.com"
  }
];

type Profile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  email: string | null;
};

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  
  // Fetch profile from mock data - would be replaced with real API call in production
  useEffect(() => {
    if (!user || !user.email) return;
    
    // For demonstration purposes, find a matching profile from mock data
    // In production, this would be replaced with a real API call
    const mockProfile = mockProfiles.find(p => p.email === user.email);
    
    if (mockProfile) {
      setProfile(mockProfile);
    } else {
      // Create a default profile based on user email
      const nameParts = user.email.split('@')[0].split('.');
      const firstName = nameParts[0] ? nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1) : '';
      const lastName = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() + nameParts[1].slice(1) : '';
      
      setProfile({
        id: user.id,
        first_name: firstName || null,
        last_name: lastName || null,
        avatar_url: null,
        email: user.email
      });
    }
  }, [user]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const sidebar = document.getElementById('mobile-sidebar');
      const toggleButton = document.getElementById('sidebar-toggle');
      
      if (sidebarOpen && 
          sidebar && 
          !sidebar.contains(event.target as Node) && 
          toggleButton && 
          !toggleButton.contains(event.target as Node)) {
        setSidebarOpen(false);
      }
      
      // Close dropdown when clicking outside
      if (dropdownOpen && 
          dropdownRef.current && 
          !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleOutsideClick);
    
    // Lock body scroll when sidebar is open
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen, dropdownOpen]);
  
  // Close sidebar and dropdown on route change
  useEffect(() => {
    setSidebarOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  const navigation = [
    {
      name: 'Feed',
      href: '/dashboard/feed',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 5c7.18 0 13 5.82 13 13M6 11a7 7 0 017 7m-6 0a1 1 0 11-2 0 1 1 0 012 0z" />
        </svg>
      ),
    },
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      name: 'Upload',
      href: '/dashboard/upload',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4 4m4-4v12" />
        </svg>
      ),
    },
    {
      name: 'My Files',
      href: '/dashboard/files',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      name: 'Saved',
      href: '/dashboard/saved',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ),
    },
    {
      name: 'Users',
      href: '/dashboard/users',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: 'My Profile',
      href: '/dashboard/profile',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Sidebar animation variants
  const sidebarVariants = {
    hidden: { x: "-100%", opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 30 
      }
    },
    exit: { 
      x: "-100%", 
      opacity: 0,
      transition: { 
        ease: "easeInOut", 
        duration: 0.3 
      }
    }
  };
  
  // Backdrop animation variants
  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.3 }
    },
    exit: { 
      opacity: 0,
      transition: { duration: 0.3 }
    }
  };
  
  // Dropdown animation variants
  const dropdownVariants = {
    hidden: { opacity: 0, y: -5, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        duration: 0.2,
        ease: "easeOut"
      }
    },
    exit: { 
      opacity: 0, 
      y: -5, 
      scale: 0.95,
      transition: { 
        duration: 0.15,
        ease: "easeIn" 
      }
    }
  };

  // Get user initials for avatar fallback
  const getUserInitials = () => {
    if (profile?.first_name && profile?.last_name) {
      return `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase();
    }
    
    if (profile?.first_name) {
      return profile.first_name.charAt(0).toUpperCase();
    }
    
    if (user?.email) {
      const nameParts = user.email.split('@')[0].split('.');
      if (nameParts.length > 1) {
        return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
      }
      return user.email.charAt(0).toUpperCase();
    }
    
    return 'U';
  };
  
  // Get user's full name or username
  const getUserFullName = () => {
    if (profile?.first_name && profile?.last_name) {
      return `${profile.first_name} ${profile.last_name}`;
    }
    
    if (profile?.first_name) {
      return profile.first_name;
    }
    
    if (user?.email) {
      return user.email.split('@')[0];
    }
    
    return 'User';
  };

  // Get user's avatar URL
  const getAvatarUrl = () => {
    if (profile?.avatar_url) {
      return profile.avatar_url;
    }
    
    return null;
  };

  const renderUserAvatar = (size: 'sm' | 'md' | 'lg') => {
    const dimensions = {
      sm: { width: 40, height: 40, textSize: 'text-sm', containerSize: 'h-10 w-10' },
      md: { width: 48, height: 48, textSize: 'text-lg', containerSize: 'h-12 w-12' },
      lg: { width: 56, height: 56, textSize: 'text-xl', containerSize: 'h-14 w-14' },
    };
    
    const { width, height, textSize, containerSize } = dimensions[size];
    const avatarUrl = getAvatarUrl();
    
    return (
      <div className={`${containerSize} rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md overflow-hidden`}>
        {avatarUrl ? (
          <Image 
            src={avatarUrl} 
            alt={getUserFullName()}
            width={width}
            height={height}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className={`text-white font-medium ${textSize}`}>
            {getUserInitials()}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar with AnimatePresence for smooth transitions */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="backdrop"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 z-40 lg:hidden bg-gray-600/40 backdrop-blur-md"
              onClick={() => setSidebarOpen(false)}
            />
            
            <motion.div
              key="sidebar"
              id="mobile-sidebar"
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-y-0 left-0 z-50 flex max-w-full lg:hidden"
            >
              <div className="relative flex w-full max-w-[280px] flex-1 flex-col bg-white shadow-xl">
                {/* Header with logo and close button */}
                <div className="bg-gradient-to-r from-green-600 to-green-700 py-5 px-4">
                  <div className="flex items-center justify-between">
                    <Link href="/dashboard/feed" className="text-xl font-bold text-white flex items-center">
                      <div className="w-8 h-8 relative mr-2">
                        <Image 
                          src="/Emsi-share.png" 
                          alt="EMSI-Share Logo" 
                          fill
                          className="object-contain"
                        />
                      </div>
                      EMSI-Share
                    </Link>
                    <button
                      className="ml-1 flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/20 active:bg-white/30 transition-colors focus:outline-none"
                      onClick={() => setSidebarOpen(false)}
                      aria-label="Close sidebar"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                {/* User profile card */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    {renderUserAvatar('lg')}
                    <div>
                      <p className="text-lg font-medium text-gray-800">
                        {getUserFullName()}
                      </p>
                      <p className="text-sm text-gray-500 truncate max-w-[180px]">
                        {user?.email || 'user@example.com'}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Navigation */}
                <div className="flex-1 overflow-y-auto py-4">
                  <nav className="px-4 space-y-2">
                    {navigation.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          className={`group flex items-center rounded-xl px-4 py-3 text-base font-medium transition-all duration-200 ${
                            isActive
                              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                              : 'text-gray-700 hover:bg-green-50 hover:text-green-600 active:bg-green-100'
                          }`}
                        >
                          <div className={`mr-3 h-6 w-6 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-600 group-hover:text-green-600'}`}>
                            {item.icon}
                          </div>
                          {item.name}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
                
                {/* Footer with sign out button */}
                <div className="border-t border-gray-200 p-4">
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-medium hover:from-green-600 hover:to-green-700 active:from-green-700 active:to-green-800 transition-all duration-200 shadow-sm"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col border-r border-gray-200 bg-white">
          <div className="flex flex-1 flex-col overflow-y-auto pb-4">
            <div className="bg-gradient-to-r from-green-600 to-green-700 py-4 px-4">
              <Link href="/dashboard/feed" className="text-xl font-bold text-white flex items-center">
                <div className="w-8 h-8 relative mr-2">
                  <Image 
                    src="/Emsi-share.png" 
                    alt="EMSI-Share Logo" 
                    fill
                    className="object-contain"
                  />
                </div>
                EMSI-Share
              </Link>
            </div>
            
            {/* User profile card for desktop */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                {renderUserAvatar('md')}
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {getUserFullName()}
                  </p>
                  <p className="text-xs text-gray-500 truncate max-w-[150px]">
                    {user?.email || 'user@example.com'}
                  </p>
                </div>
              </div>
            </div>
            
            <nav className="mt-4 flex-1 space-y-1 px-4">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center rounded-md px-2 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                        : 'text-gray-700 hover:bg-green-100 hover:text-green-600'
                    }`}
                  >
                    <div className={`mr-3 h-6 w-6 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-600 group-hover:text-green-600'}`}>
                      {item.icon}
                    </div>
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="bg-gradient-to-r from-green-50 to-green-100 p-4">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center space-x-2 bg-white text-green-600 border border-green-200 py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-600 hover:text-white transition-colors duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile top bar */}
      <div className="fixed top-0 left-0 right-0 z-20 bg-white lg:hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200">
          <button
            id="sidebar-toggle"
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-md text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div className="flex items-center">
            <Link href="/dashboard/feed" className="text-lg font-bold text-green-600">
              EMSI-Share
            </Link>
          </div>
          
          {/* User dropdown for mobile */}
          <div ref={dropdownRef} className="relative">
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center focus:outline-none"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              {renderUserAvatar('sm')}
              <span className="ml-2 text-sm font-medium text-gray-700 hidden md:block">
                {getUserFullName()}
              </span>
            </button>
            
            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  variants={dropdownVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 focus:outline-none z-50"
                >
                  <div className="py-1">
                    <Link
                      href="/dashboard/feed"
                      className="group flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        className="mr-3 h-5 w-5 text-gray-400 group-hover:text-green-500" 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 5c7.18 0 13 5.82 13 13M6 11a7 7 0 017 7m-6 0a1 1 0 11-2 0 1 1 0 012 0z" />
                      </svg>
                      Feed
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      className="group flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        className="mr-3 h-5 w-5 text-gray-400 group-hover:text-green-500" 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      My Profile
                    </Link>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleSignOut();
                      }}
                      className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600"
                    >
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        className="mr-3 h-5 w-5 text-gray-400 group-hover:text-green-500" 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex flex-col min-h-screen lg:pl-64 pt-14 lg:pt-0">
        <div className="flex-1">{children}</div>
      </main>
    </div>
  );
} 