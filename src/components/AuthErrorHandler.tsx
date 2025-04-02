"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { handleAuthError, getAuthSession } from '@/lib/authUtils';

export default function AuthErrorHandler({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { session, signOut } = useAuth();

  useEffect(() => {
    // Handle global unhandled promise rejections that might be auth-related
    const handleUnhandledRejection = async (event: PromiseRejectionEvent) => {
      const error = event.reason;
      console.error('Unhandled promise rejection:', error);
      
      // Use our auth error handling utility
      const isAuthError = await handleAuthError(error, () => {
        router.push('/auth/login');
      });

      if (isAuthError) {
        event.preventDefault(); // Prevent the default error handling
      }
    };

    // Add event listener for unhandled promise rejections
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [router]);

  // Also set up a periodic session check for the session if one exists
  useEffect(() => {
    if (!session) return;

    // Set up a timer to periodically check the session to prevent expiration
    const sessionCheckTimer = setInterval(async () => {
      try {
        const sessionData = await getAuthSession();
        
        // If session is no longer valid, sign out and redirect
        if (!sessionData || !sessionData.session) {
          toast.error('Your session has expired. Please sign in again.');
          await signOut();
          router.push('/auth/login');
        }
      } catch (error) {
        console.error('Failed to check session:', error);
      }
    }, 15 * 60 * 1000); // Check every 15 minutes

    return () => {
      clearInterval(sessionCheckTimer);
    };
  }, [session, router, signOut]);

  return <>{children}</>;
} 