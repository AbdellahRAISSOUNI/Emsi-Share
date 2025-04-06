"use client";

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { handleAuthError } from '@/lib/authUtils';

export default function AuthErrorHandler({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { session, signOut, refreshSession } = useAuth();
  const hasAttachedHandlers = useRef(false);

  useEffect(() => {
    // Only attach event handlers once
    if (hasAttachedHandlers.current) return;
    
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
    
    // Network status handler to trigger a session refresh when the network comes back online
    const handleOnline = () => {
      console.log('Network is back online, checking auth session');
      refreshSession().catch(err => {
        console.error('Failed to refresh session after network reconnect:', err);
      });
    };

    // Add event listeners
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('online', handleOnline);
    
    // Mark that we've attached the handlers
    hasAttachedHandlers.current = true;
    
    // Clean up the event listeners when the component unmounts
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('online', handleOnline);
    };
  }, [router, refreshSession]);

  // We don't need a separate session check here since the AuthContext
  // already handles periodic session checks. This reduces redundant calls.

  return <>{children}</>;
} 