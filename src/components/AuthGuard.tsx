"use client";

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface AuthGuardProps {
  children: ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [localLoading, setLocalLoading] = useState(true);
  const [redirected, setRedirected] = useState(false);

  useEffect(() => {
    // Check authentication status when loading is complete
    if (!isLoading) {
      if (user) {
        setIsAuthorized(true);
        setLocalLoading(false);
      } else if (!redirected) {
        // Only redirect once to prevent loops
        setRedirected(true);
        // Redirect to login if user is not authenticated
        router.push('/auth/login');
      }
    }
    
    // Set a timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      if (isLoading) {
        console.warn('Auth guard timeout - forcing load completion');
        setLocalLoading(false);
        if (!user && !redirected) {
          setRedirected(true);
          router.push('/auth/login');
        }
      }
    }, 5000); // 5 seconds timeout
    
    return () => clearTimeout(timeoutId);
  }, [user, isLoading, router, redirected]);

  // Show loading state while checking auth, but only if we haven't decided yet
  if (localLoading && !isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // User is authenticated, render the children
  return <>{children}</>;
} 