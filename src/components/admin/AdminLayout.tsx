'use client';

import { useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/contexts/AdminContext';
import AdminSidebar from './AdminSidebar';

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function AdminLayout({ children, title = 'Admin Dashboard' }: AdminLayoutProps) {
  const { admin, loading } = useAdmin();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Redirect to login if not authenticated
    if (!loading && !admin) {
      router.push('/admin/login');
    }
  }, [admin, loading, router]);

  // Show loading state while checking authentication
  if (loading || !isClient) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="space-y-4 text-center">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-green-500 text-xl font-medium">Loading admin area...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render anything (will redirect)
  if (!admin) {
    return null;
  }

  // Render the admin layout with sidebar
  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      <AdminSidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />
      
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-72">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 shadow-md px-6 py-4 sticky top-0 z-10 flex justify-between items-center">
          {/* Mobile menu button */}
          <button 
            className="lg:hidden text-gray-400 hover:text-white -ml-2 mr-3"
            onClick={() => setIsMobileOpen(true)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <h2 className="text-xl font-semibold">{title}</h2>
          
          {/* Right side of header - can add user profile, notifications, etc. here */}
          <div>
            {/* Placeholder for future header elements */}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
} 