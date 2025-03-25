'use client';

import { AdminProvider } from '@/contexts/AdminContext';
import { Suspense } from 'react';
import { Toaster } from 'react-hot-toast';

export default function AdminLayout({ 
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-gray-900">
          <div className="space-y-4 text-center">
            <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-green-500 text-xl font-medium">Loading admin area...</p>
          </div>
        </div>
      }>
        {children}
      </Suspense>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1F2937',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </AdminProvider>
  );
} 