"use client";

import AuthGuard from '@/components/AuthGuard';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SupabaseClient, PostgrestFilterBuilder } from '@supabase/supabase-js';

// Helper function to safely handle Supabase queries and prevent TypeScript errors
const safeQueryFrom = (table: string) => {
  // This type assertion tells TypeScript to trust the query will work
  const query = supabase.from(table) as any;
  return {
    select: (columns: string) => query.select(columns),
    delete: () => query.delete(),
    update: (data: any) => query.update(data),
    insert: (data: any) => query.insert(data)
  };
};

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();
  
  // Add ref to track initial fetch
  const initialProfileFetchRef = useRef(false);
  const initialDataFetchRef = useRef(false);

  // Form state
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    company: '',
    bio: '',
    campusId: '',
    filiereId: '',
    graduationYearId: '',
  });

  // Data for dropdowns
  const [campuses, setCampuses] = useState<Array<{id: string, name: string}>>([]);
  const [filieres, setFilieres] = useState<Array<{id: string, name: string}>>([]);
  const [academicYears, setAcademicYears] = useState<Array<{id: string, year_range: string}>>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dataError, setDataError] = useState('');

  // Password change state
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  // Avatar state
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete account state
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Fetch reference data (campuses, filieres, academic years)
  const fetchReferenceData = async () => {
    // Skip if already fetched
    if (initialDataFetchRef.current) {
      console.log('Skipping reference data fetch - already fetched once');
      return;
    }

    try {
      setIsLoadingData(true);

      // Fetch campuses
      const campusQuery = safeQueryFrom('campuses').select('id, name');
      const { data: campusesData, error: campusesError } = await campusQuery.order('name');
      
      if (campusesError) throw campusesError;
      setCampuses(campusesData || []);
      
      // Fetch filieres (majors)
      const filiereQuery = safeQueryFrom('filieres').select('id, name');
      const { data: filieresData, error: filieresError } = await filiereQuery.order('name');
      
      if (filieresError) throw filieresError;
      setFilieres(filieresData || []);
      
      // Fetch academic years for graduation
      const yearQuery = safeQueryFrom('academic_years').select('id, year_range');
      const { data: yearsData, error: yearsError } = await yearQuery.order('year_range');
      
      if (yearsError) throw yearsError;
      setAcademicYears(yearsData || []);
      
      initialDataFetchRef.current = true;
    } catch (error: any) {
      console.error('Error fetching reference data:', error);
      setDataError('Failed to load reference data. Please refresh the page.');
    } finally {
      setIsLoadingData(false);
    }
  };

  // Fetch user profile on load
  useEffect(() => {
    // Skip if already fetched or no user
    if (initialProfileFetchRef.current) {
      console.log('Skipping profile fetch - already fetched once');
      return;
    }

    if (!user || !user.id) {
      console.log('Skipping profile fetch - no user available');
      return;
    }
    
    fetchProfile();
    fetchReferenceData();
  }, [user?.id]); // Only depend on user.id

  // Fetch profile from Supabase
  const fetchProfile = async () => {
    if (!user || !user.id) {
      console.log('User not available, skipping profile fetch');
      return;
    }

    try {
      setIsLoading(true);
      
      // Ensure Supabase client is initialized
      if (!supabase) {
        console.error('Supabase client not initialized');
        setErrorMessage('Connection error. Please refresh the page.');
        return;
      }
      
      console.log('Fetching profile for user:', user.id);
      
      // First, check if profile exists
      const profileQuery = safeQueryFrom('profiles').select('*, campus:campus_id(id, name), filiere:filiere_id(id, name), graduation_year:graduation_year_id(id, year_range)');
      const { data, error } = await profileQuery.eq('id', user.id).single();
      
      if (error) {
        // If no profile exists yet, create one
        if (error.code === 'PGRST116') {
          console.log('Profile not found, creating new profile');
          
          // Create a new profile
          const insertQuery = safeQueryFrom('profiles').insert({
            id: user.id,
            first_name: user.user_metadata?.first_name || '',
            last_name: user.user_metadata?.last_name || '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          
          const { error: insertError } = await insertQuery;
          
          if (insertError) throw insertError;
          
          // Set form with metadata values
          setProfileForm({
            firstName: user.user_metadata?.first_name || '',
            lastName: user.user_metadata?.last_name || '',
            company: '',
            bio: '',
            campusId: '',
            filiereId: '',
            graduationYearId: '',
          });
        } else {
          throw error;
        }
      } else {
        // Profile exists, use it
        setProfile(data);
        setProfileForm({
          firstName: data?.first_name || user?.user_metadata?.first_name || '',
          lastName: data?.last_name || user?.user_metadata?.last_name || '',
          company: data?.company || '',
          bio: data?.bio || '',
          campusId: data?.campus_id || '',
          filiereId: data?.filiere_id || '',
          graduationYearId: data?.graduation_year_id || '',
        });
        
        if (data?.avatar_url) {
          setAvatarUrl(data.avatar_url);
        }
      }
      
      initialProfileFetchRef.current = true;
      console.log('Profile fetch complete');
      
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      setErrorMessage('Failed to load profile. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  };

  // Update user profile with debounce
  const updateProfileDebounceRef = useRef<any>(null);
  
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent duplicate submissions
    if (isLoading) {
      console.log('Already submitting, ignoring duplicate request');
      return;
    }
    
    // Clear any existing timeout
    if (updateProfileDebounceRef.current) {
      clearTimeout(updateProfileDebounceRef.current);
    }
    
    // Set a timeout to prevent rapid re-submissions
    updateProfileDebounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      setSuccessMessage('');
      setErrorMessage('');
      
      try {
        console.log('Updating profile with data:', profileForm);
        
        // Validate required fields
        if (!profileForm.campusId) {
          setErrorMessage('Please select your campus');
          setIsLoading(false);
          return;
        }
        
        if (!profileForm.filiereId) {
          setErrorMessage('Please select your major (filière)');
          setIsLoading(false);
          return;
        }
        
        if (!profileForm.graduationYearId) {
          setErrorMessage('Please select your graduation year');
          setIsLoading(false);
          return;
        }
        
        // Create the profile update object with only fields that exist in the database
        const profileData = {
          id: user?.id,
          first_name: profileForm.firstName,
          last_name: profileForm.lastName,
          bio: profileForm.bio,
          campus_id: profileForm.campusId || null,
          filiere_id: profileForm.filiereId || null,
          graduation_year_id: profileForm.graduationYearId || null,
          updated_at: new Date().toISOString(),
        };
        
        // Use safe query for update
        const profileQuery = safeQueryFrom('profiles').update(profileData);
        const { error: updateError } = await profileQuery.eq('id', user?.id);
        
        if (updateError) {
          console.error('Update error:', updateError);
          throw updateError;
        }
        
        // Update user metadata
        try {
          await supabase.auth.updateUser({
            data: {
              first_name: profileForm.firstName,
              last_name: profileForm.lastName,
            },
          });
        } catch (metadataError) {
          console.error('Failed to update user metadata, but profile was updated:', metadataError);
          // Don't fail the whole operation if only metadata update fails
        }
        
        setSuccessMessage('Profile updated successfully!');
        
        // Refresh profile data after a short delay to prevent excessive API calls
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
        
      } catch (error: any) {
        console.error('Error updating profile:', error);
        setErrorMessage(`Failed to update profile: ${error.message}. Please try again.`);
      } finally {
        setIsLoading(false);
        updateProfileDebounceRef.current = null;
      }
    }, 300);
  };

  // Handle form input changes
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfileForm({
      ...profileForm,
      [name]: value,
    });
  };

  // Handle password form input changes
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm({
      ...passwordForm,
      [name]: value,
    });
  };

  // Change password with debouncing
  const passwordChangeDebounceRef = useRef<any>(null);
  
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent duplicate submissions
    if (isLoading) {
      console.log('Already processing, ignoring duplicate request');
      return;
    }
    
    // Clear any existing timeout
    if (passwordChangeDebounceRef.current) {
      clearTimeout(passwordChangeDebounceRef.current);
    }
    
    passwordChangeDebounceRef.current = setTimeout(async () => {
      setPasswordError('');
      
      // Validate passwords
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        setPasswordError("New passwords don't match");
        return;
      }
      
      if (passwordForm.newPassword.length < 6) {
        setPasswordError("Password must be at least 6 characters");
        return;
      }
      
      setIsLoading(true);
      
      try {
        // First sign in with current password to verify
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: user?.email || '',
          password: passwordForm.currentPassword,
        });
        
        if (signInError) {
          setPasswordError('Current password is incorrect');
          setIsLoading(false);
          return;
        }
        
        // Update password
        const { error } = await supabase.auth.updateUser({
          password: passwordForm.newPassword,
        });
        
        if (error) throw error;
        
        // Reset form and show success message
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setIsChangingPassword(false);
        setSuccessMessage('Password updated successfully!');
        
        // Auto-clear success message after a few seconds
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      } catch (error: any) {
        console.error('Error changing password:', error.message);
        setPasswordError('Failed to update password. Please try again.');
      } finally {
        setIsLoading(false);
        passwordChangeDebounceRef.current = null;
      }
    }, 300);
  };

  // Upload avatar with debouncing
  const avatarUploadDebounceRef = useRef<any>(null);
  
  const uploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) {
      return;
    }
    
    // Prevent duplicate submissions
    if (uploading) {
      console.log('Already uploading, ignoring duplicate request');
      return;
    }
    
    // Clear any existing timeout
    if (avatarUploadDebounceRef.current) {
      clearTimeout(avatarUploadDebounceRef.current);
    }
    
    avatarUploadDebounceRef.current = setTimeout(async () => {
      const file = event.target.files?.[0];
      if (!file) return;
      
      const fileExt = file.name.split('.').pop();
      // Create a unique filename with user ID and a random string to prevent conflicts
      const fileName = `${user?.id}/${Math.random().toString(36).substring(2)}.${fileExt}`;
      
      // Use the correct bucket name
      const bucketName = 'avatars';
      
      setUploading(true);
      setErrorMessage('');
      
      try {
        console.log('Starting avatar upload to bucket:', bucketName);
        
        // Upload to the avatars bucket
        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(fileName, file, { upsert: true });
        
        if (uploadError) {
          console.error('Error uploading avatar:', uploadError);
          setErrorMessage(`Failed to upload avatar: ${uploadError.message}`);
          setUploading(false);
          return;
        }
        
        // Get the public URL
        const { data } = supabase.storage
          .from(bucketName)
          .getPublicUrl(fileName);
        
        if (!data || !data.publicUrl) {
          throw new Error('Failed to get public URL for the uploaded image');
        }
        
        const avatarUrl = data.publicUrl;
        console.log('Avatar uploaded successfully, URL:', avatarUrl);
        
        // Update profile with new avatar URL
        try {
          const profileUpdate = safeQueryFrom('profiles').update({ 
            avatar_url: avatarUrl,
            updated_at: new Date().toISOString()
          });
          
          const { error: updateError } = await profileUpdate.eq('id', user?.id);
          
          if (updateError) {
            console.error('Error updating profile with avatar:', updateError);
            throw updateError;
          }
          
          setAvatarUrl(avatarUrl);
          setSuccessMessage('Avatar updated successfully!');
          
          // Auto-clear success message after a few seconds
          setTimeout(() => {
            setSuccessMessage('');
          }, 3000);
        } catch (profileError: any) {
          console.error('Profile update failed:', profileError);
          setErrorMessage(`Avatar update failed: ${profileError.message}`);
        }
      } catch (error: any) {
        console.error('Error in avatar upload process:', error);
        setErrorMessage(`Avatar upload failed: ${error.message}`);
      } finally {
        setUploading(false);
        avatarUploadDebounceRef.current = null;
        
        // Clear the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }, 300);
  };

  // Delete user account with debouncing
  const deleteAccountDebounceRef = useRef<any>(null);
  
  const handleDeleteAccount = async () => {
    // Prevent duplicate submissions
    if (isLoading) {
      console.log('Already processing deletion, ignoring duplicate request');
      return;
    }
    
    // Clear any existing timeout
    if (deleteAccountDebounceRef.current) {
      clearTimeout(deleteAccountDebounceRef.current);
    }
    
    deleteAccountDebounceRef.current = setTimeout(async () => {
      if (deleteConfirmText !== user?.email) {
        setErrorMessage("Email confirmation doesn't match");
        return;
      }
      
      setIsLoading(true);
      
      try {
        // Delete the user's profile first using the safe query wrapper
        const deleteProfileQuery = safeQueryFrom('profiles').delete();
        const { error: profileError } = await deleteProfileQuery.eq('id', user?.id);
        
        if (profileError) throw profileError;
        
        // Sign out - we can't delete the auth account directly from client
        await supabase.auth.signOut();
        
        // Redirect to home page
        window.location.href = '/';
      } catch (error: any) {
        console.error('Error deleting account:', error.message);
        setErrorMessage('Failed to delete account. Please try again.');
        setIsLoading(false);
      } finally {
        // Don't need to set isLoading false here if we're redirecting
        setShowDeleteConfirmation(false);
        deleteAccountDebounceRef.current = null;
      }
    }, 300);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-8">
            <div className="relative bg-gradient-to-r from-emerald-500 to-teal-600 px-8 py-10">
              <div className="absolute inset-0 opacity-10">
                <svg className="h-full w-full" viewBox="0 0 150 150" preserveAspectRatio="none">
                  <defs>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5" />
                    </pattern>
                    <linearGradient id="fade" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="white" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="white" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                  <rect x="0" y="0" width="100%" height="100%" fill="url(#grid)" />
                  <circle cx="20" cy="20" r="40" fill="url(#fade)" />
                  <circle cx="120" cy="120" r="40" fill="url(#fade)" />
                </svg>
              </div>
              <div className="relative flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-white">Profile Settings</h1>
                  <p className="mt-2 text-emerald-50 max-w-2xl">
                    Manage your personal information, academic details, and account preferences
          </p>
        </div>
              {avatarUrl ? (
                  <div className="relative h-28 w-28 rounded-full overflow-hidden border-4 border-white shadow-lg">
                <Image 
                  src={avatarUrl}
                  alt="Profile"
                  className="object-cover"
                  fill
                  unoptimized
                />
                  </div>
              ) : (
                  <div className="relative h-28 w-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            </div>

            {/* Tabs Navigation */}
            <div className="px-6 py-3 border-b border-gray-200">
              <div className="flex flex-wrap space-x-6">
                <a href="#profile" className="px-1 py-3 text-sm font-medium text-emerald-600 border-b-2 border-emerald-600 whitespace-nowrap transition-colors hover:text-emerald-700">
                  Personal Info
                </a>
                <a href="#academics" className="px-1 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-b-2 hover:border-gray-300 whitespace-nowrap transition-colors">
                  Academic Details
                </a>
                <a href="#avatar" className="px-1 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-b-2 hover:border-gray-300 whitespace-nowrap transition-colors">
                  Profile Picture
                </a>
                <a href="#security" className="px-1 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-b-2 hover:border-gray-300 whitespace-nowrap transition-colors">
                  Security
                </a>
                <a href="#account" className="px-1 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-b-2 hover:border-gray-300 whitespace-nowrap transition-colors">
                  Account
                </a>
              </div>
            </div>
          </div>

          {/* Success/Error Messages */}
          {successMessage && (
            <div className="flex items-center p-4 mb-6 text-green-800 rounded-lg bg-green-50 shadow-sm border border-green-200" role="alert">
              <svg className="flex-shrink-0 w-5 h-5 mr-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/>
              </svg>
              <span className="font-medium">{successMessage}</span>
              <button
                type="button"
                className="ml-auto -mx-1.5 -my-1.5 text-green-500 hover:text-green-800 focus:ring-2 focus:ring-green-400 p-1.5 inline-flex items-center justify-center h-8 w-8 rounded-lg"
                onClick={() => setSuccessMessage('')}
              >
                <span className="sr-only">Close</span>
                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                </svg>
              </button>
            </div>
          )}
          
          {errorMessage && (
            <div className="flex items-center p-4 mb-6 text-red-800 rounded-lg bg-red-50 shadow-sm border border-red-200" role="alert">
              <svg className="flex-shrink-0 w-5 h-5 mr-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM10 15a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm1-4a1 1 0 0 1-2 0V6a1 1 0 0 1 2 0v5Z"/>
              </svg>
              <span className="font-medium">{errorMessage}</span>
              <button 
                type="button" 
                className="ml-auto -mx-1.5 -my-1.5 text-red-500 hover:text-red-800 focus:ring-2 focus:ring-red-400 p-1.5 inline-flex items-center justify-center h-8 w-8 rounded-lg"
                onClick={() => setErrorMessage('')}
              >
                <span className="sr-only">Close</span>
                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                </svg>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Left Sidebar - Navigation */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-lg shadow-sm">
                <nav className="divide-y divide-gray-100">
                  <a href="#profile" className="flex items-center px-4 py-3.5 text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    Profile Information
                  </a>
                  <a href="#academics" className="flex items-center px-4 py-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                    </svg>
                    Academic Information
                  </a>
                  <a href="#avatar" className="flex items-center px-4 py-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                    Profile Picture
                  </a>
                  <a href="#security" className="flex items-center px-4 py-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Security
                  </a>
                  <a href="#account" className="flex items-center px-4 py-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                    Account
                  </a>
                </nav>
              </div>
              
              {/* User actions card */}
              <div className="bg-white rounded-lg shadow-sm p-5 mt-6">
                <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 text-emerald-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Need Help?</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Having trouble with your account settings? Our support team is ready to assist you.
                  </p>
                  <a href="/dashboard/help" className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                    Contact Support
                  </a>
            </div>
          </div>
        </div>

            {/* Right Content Area - Main Content */}
            <div className="md:col-span-3 space-y-6">
              
              {/* Profile Information Section */}
              <div id="profile" className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                    <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
                    <p className="mt-1 text-sm text-gray-500">Update your name and personal details</p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Required
                  </span>
                </div>
                <div className="p-6">
                  <form onSubmit={handleUpdateProfile}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                          className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          required
                />
              </div>
              <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                          className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          required
                />
              </div>
                      <div className="md:col-span-2">
                        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  value={profileForm.bio}
                  onChange={handleProfileChange}
                          className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  placeholder="Tell us a bit about yourself"
                />
                        <p className="mt-1 text-xs text-gray-500">
                          Brief description for your profile. URLs are hyperlinked.
                        </p>
              </div>
            </div>
                    <div className="mt-6 flex justify-end">
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isLoading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Saving...
                          </>
                        ) : (
                          'Save Changes'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
              
              {/* Academic Information Section */}
              <div id="academics" className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Academic Information</h3>
                    <p className="mt-1 text-sm text-gray-500">Update your campus, major, and graduation year</p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Required
                  </span>
                </div>
                <div className="p-6">
              {isLoadingData ? (
                    <div className="py-4 text-center">
                      <svg className="animate-spin h-8 w-8 text-emerald-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                  <p className="mt-2 text-sm text-gray-500">Loading academic information...</p>
                </div>
                  ) : dataError ? (
                    <div className="py-4 text-center">
                      <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                        <p className="text-sm text-red-600">{dataError}</p>
                        <button
                          type="button"
                          onClick={fetchReferenceData}
                          className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          Try Again
                        </button>
                      </div>
                </div>
              ) : (
                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                      <div>
                        <label htmlFor="campusId" className="block text-sm font-medium text-gray-700 mb-1">
                          Campus
                    </label>
                        <div className="relative">
                    <select
                      id="campusId"
                      name="campusId"
                      value={profileForm.campusId}
                      onChange={handleProfileChange}
                            className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md pl-10 py-2 appearance-none"
                      required
                    >
                            <option value="">Select a campus</option>
                      {campuses.map((campus) => (
                              <option key={campus.id} value={campus.id}>
                                {campus.name}
                              </option>
                      ))}
                    </select>
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                  </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      </div>
                  <div>
                        <label htmlFor="filiereId" className="block text-sm font-medium text-gray-700 mb-1">
                          Major (Filière)
                    </label>
                        <div className="relative">
                    <select
                      id="filiereId"
                      name="filiereId"
                      value={profileForm.filiereId}
                      onChange={handleProfileChange}
                            className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md pl-10 py-2 appearance-none"
                      required
                    >
                            <option value="">Select a major</option>
                      {filieres.map((filiere) => (
                              <option key={filiere.id} value={filiere.id}>
                                {filiere.name}
                              </option>
                      ))}
                    </select>
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path d="M12 14l9-5-9-5-9 5 9 5z" />
                              <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                            </svg>
                  </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      </div>
                  <div>
                        <label htmlFor="graduationYearId" className="block text-sm font-medium text-gray-700 mb-1">
                          Graduation Year
                    </label>
                        <div className="relative">
                    <select
                      id="graduationYearId"
                      name="graduationYearId"
                      value={profileForm.graduationYearId}
                      onChange={handleProfileChange}
                            className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md pl-10 py-2 appearance-none"
                      required
                    >
                            <option value="">Select a graduation year</option>
                      {academicYears.map((year) => (
                              <option key={year.id} value={year.id}>
                                {year.year_range}
                              </option>
                      ))}
                    </select>
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                  </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                </div>
            </div>
                      </div>
            <div className="flex justify-end">
              <button
                type="submit"
                          disabled={isLoading}
                          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
                  )}
                </div>
        </div>

              {/* Profile Picture Section */}
              <div id="avatar" className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Profile Picture</h3>
                  <p className="mt-1 text-sm text-gray-500">Upload a new profile picture or update your existing one</p>
                </div>
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row items-center">
                    <div className="mb-6 sm:mb-0 sm:mr-8">
                      <div className="relative h-36 w-36 rounded-full overflow-hidden bg-gray-100 border-2 border-gray-200 shadow-md">
                        {avatarUrl ? (
                          <Image 
                            src={avatarUrl} 
                            alt="Profile" 
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full w-full bg-gray-100 text-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-md font-medium text-gray-900 mb-2">Change your profile picture</h4>
                      <p className="text-sm text-gray-500 mb-4">
                        Upload a clear photo of yourself to personalize your profile. Recommended size: 400x400 pixels.
                      </p>
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {uploading ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Uploading...
                              </>
                            ) : (
                              <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4 4m4-4v12" />
                                </svg>
                                Upload New Image
                              </>
                            )}
                          </button>
                          {avatarUrl && (
                            <button
                              type="button"
                              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-2 h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Remove
                            </button>
                          )}
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          <p>Supported formats: JPG, PNG, GIF</p>
                          <p>Maximum file size: 5MB</p>
                        </div>
                      </div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={uploadAvatar}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Security Section */}
              <div id="security" className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Security</h3>
                  <p className="mt-1 text-sm text-gray-500">Manage your password and account security settings</p>
                </div>
                <div className="p-6">
          {!isChangingPassword ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="mb-4 sm:mb-0">
                        <div className="flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <h4 className="text-md font-medium text-gray-900">Password</h4>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Set a strong password to protect your account. We recommend using a combination of letters, numbers, and special characters.
                        </p>
                      </div>
              <button 
                type="button"
                onClick={() => setIsChangingPassword(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
              >
                Change Password
              </button>
            </div>
          ) : (
                    <form onSubmit={handleChangePassword} className="bg-gray-50 rounded-lg border border-gray-200 p-5">
                      <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Update Password
                      </h4>
                      
              {passwordError && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
                          <div className="flex">
                            <svg className="h-5 w-5 text-red-400 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                  {passwordError}
                          </div>
                </div>
              )}
            
                      <div className="space-y-4">
                <div>
                          <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                            className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                          <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                            className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                            className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    required
                  />
                </div>
              </div>
                      
                      <div className="mt-6 flex items-center justify-end space-x-3">
                <button 
                          type="button"
                          onClick={() => {
                            setIsChangingPassword(false);
                            setPasswordForm({
                              currentPassword: '',
                              newPassword: '',
                              confirmPassword: '',
                            });
                            setPasswordError('');
                          }}
                          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                    >
                      Cancel
                </button>
                            <button 
                          type="submit"
                          disabled={isLoading}
                          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {isLoading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Updating...
                            </>
                          ) : (
                            'Update Password'
                          )}
                    </button>
                  </div>
            </form>
          )}
                </div>
        </div>

              {/* Account Section */}
              <div id="account" className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Account</h3>
                  <p className="mt-1 text-sm text-gray-500">View your account details and manage your account settings</p>
                </div>
                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Account Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="bg-gray-50 p-4 rounded-md">
                        <div className="flex">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                          <span className="text-gray-500">Email</span>
              </div>
                        <p className="font-medium text-gray-900 mt-1">{user?.email}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-md">
                        <div className="flex">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                          </svg>
                          <span className="text-gray-500">User ID</span>
                        </div>
                        <p className="font-medium text-gray-900 mt-1 truncate">{user?.id}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-md">
                        <div className="flex">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span className="text-gray-500">Created At</span>
                        </div>
                        <p className="font-medium text-gray-900 mt-1">
                          {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          }) : 'N/A'}
                  </p>
                </div>
                      <div className="bg-gray-50 p-4 rounded-md">
                        <div className="flex">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                          <span className="text-gray-500">Last Sign In</span>
              </div>
                        <p className="font-medium text-gray-900 mt-1">
                          {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          }) : 'N/A'}
                        </p>
            </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="text-red-600 font-medium mb-3 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      Danger Zone
                    </h4>
                    <div className="bg-red-50 rounded-lg border border-red-200 p-4">
                      <p className="text-sm text-red-700 mb-4">
                        Once you delete your account, all of your data will be permanently removed. This action cannot be undone.
                      </p>
              {!showDeleteConfirmation ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirmation(true)}
                          className="inline-flex items-center px-4 py-2 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                >
                          <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                  Delete Account
                </button>
              ) : (
                        <div className="border border-red-300 rounded-md p-4 bg-white">
                          <p className="text-sm text-red-800 mb-3">
                            Please type your email address to confirm deletion: <strong>{user?.email}</strong>
                  </p>
                  <input
                            type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    className="shadow-sm focus-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md mb-3"
                    placeholder="Enter your email"
                  />
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeleteConfirmation(false);
                        setDeleteConfirmText('');
                                setErrorMessage('');
                      }}
                              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                    >
                      Cancel
                    </button>
                            <button
                              type="button"
                              onClick={handleDeleteAccount}
                              disabled={isLoading || deleteConfirmText !== user?.email}
                              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              {isLoading ? (
                                <>
                                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Processing...
                                </>
                              ) : (
                                'Permanently Delete Account'
                              )}
                    </button>
                  </div>
                </div>
              )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}