'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// Define types
type AdminUser = {
  id: string;
  email: string;
  isAdmin: boolean;
};

interface AdminContextType {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// Create context
const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Create provider component
export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Initialize admin state from localStorage on mount
  useEffect(() => {
    const checkAdmin = () => {
      setLoading(true);
      try {
        const adminSession = localStorage.getItem('adminSession');
        if (adminSession) {
          const parsedSession = JSON.parse(adminSession);
          if (parsedSession.isAdmin) {
            setAdmin(parsedSession);
          }
        }
      } catch (error) {
        console.error('Error checking admin session:', error);
        // Clear invalid session
        localStorage.removeItem('adminSession');
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, []);

  // Login function
  const login = async (email: string, password: string) => {
    setLoading(true);

    try {
      // In a real app, you would validate against the database using an API endpoint
      // For now, we'll simulate this with direct Supabase client access
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Invalid admin credentials');
      }

      const adminData = await response.json();

      // Store admin session in localStorage
      const adminSession = {
        id: adminData.id,
        email: adminData.email,
        isAdmin: true
      };

      localStorage.setItem('adminSession', JSON.stringify(adminSession));
      setAdmin(adminSession);
    } catch (error: any) {
      console.error('Admin login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('adminSession');
    setAdmin(null);
    router.push('/admin/login');
  };

  return (
    <AdminContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

// Create custom hook
export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
} 