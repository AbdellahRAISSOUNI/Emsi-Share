"use client";

import { ReactNode, useEffect, useState, useRef } from 'react';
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
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Start a longer timeout to avoid race conditions
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      // Only force completion if still loading
      if (localLoading) {
        console.warn('Auth guard timeout - forcing load completion after 10s');
        setLocalLoading(false);
        
        // If still no user, redirect
        if (!user && !redirected) {
          setRedirected(true);
          router.push('/auth/login');
        }
      }
    }, 10000); // 10 seconds timeout - longer to ensure auth context has time to initialize
    
    // Check authentication status when loading is complete
    if (!isLoading) {
      if (user) {
        setIsAuthorized(true);
        setLocalLoading(false);
      } else if (!redirected) {
        // Only redirect once to prevent loops
        setRedirected(true);
        console.log('User not authenticated, redirecting to login');
        router.push('/auth/login');
      }
    }
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [user, isLoading, router, redirected, localLoading]);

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