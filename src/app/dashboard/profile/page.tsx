"use client";

import AuthGuard from '@/components/AuthGuard';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();
  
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
    try {
      // Fetch campuses
      const { data: campusesData, error: campusesError } = await supabase
        .from('campuses')
        .select('id, name')
        .order('name');
      
      if (campusesError) throw campusesError;
      setCampuses(campusesData || []);
      
      // Fetch filieres (majors)
      const { data: filieresData, error: filieresError } = await supabase
        .from('filieres')
        .select('id, name')
        .order('name');
      
      if (filieresError) throw filieresError;
      setFilieres(filieresData || []);
      
      // Fetch academic years for graduation
      const { data: yearsData, error: yearsError } = await supabase
        .from('academic_years')
        .select('id, year_range')
        .order('year_range');
      
      if (yearsError) throw yearsError;
      setAcademicYears(yearsData || []);
      
    } catch (error: any) {
      console.error('Error fetching reference data:', error);
      setDataError('Failed to load reference data. Please refresh the page.');
    } finally {
      setIsLoadingData(false);
    }
  };

  // Fetch user profile on load
  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchReferenceData();
    }
  }, [user]);

  // Fetch profile from Supabase
  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      
      // Check if the user object is fully loaded
      if (!user || !user.id) {
        console.log('User not fully loaded yet, will retry');
        setTimeout(fetchProfile, 1000); // Retry after 1 second
        return;
      }
      
      // Ensure Supabase client is initialized
      if (!supabase) {
        console.error('Supabase client not initialized');
        setErrorMessage('Connection error. Please refresh the page.');
        return;
      }
      
      // First, check if profile exists
      const { data, error } = await supabase
        .from('profiles')
        .select('*, campus:campus_id(id, name), filiere:filiere_id(id, name), graduation_year:graduation_year_id(id, year_range)')
        .eq('id', user.id)
        .single();
      
      if (error) {
        // If no profile exists yet, create one
        if (error.code === 'PGRST116') {
          console.log('Profile not found, creating new profile');
          
          // Create a new profile
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              first_name: user.user_metadata?.first_name || '',
              last_name: user.user_metadata?.last_name || '',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });
          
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
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      setErrorMessage('Failed to load profile. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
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

  // Update user profile
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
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
      
      // Try direct update only, avoid upsert which appears to be causing issues
      const { error: updateError } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('id', user?.id);
      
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
      fetchProfile(); // Refresh profile data
      
      // Reload after a short delay to ensure data is updated everywhere
      setTimeout(() => {
        router.refresh();
      }, 1000);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setErrorMessage(`Failed to update profile: ${error.message}. Please make sure the database schema has been updated.`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Change password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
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
    } catch (error: any) {
      console.error('Error changing password:', error.message);
      setPasswordError('Failed to update password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Upload avatar image
  const uploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) {
      return;
    }
    
    const file = event.target.files[0];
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
      
      // Try updating profile with new avatar URL
      try {
        // Method 1: Direct update
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            avatar_url: avatarUrl,
            updated_at: new Date().toISOString()
          })
          .eq('id', user?.id);
        
        if (updateError) {
          console.error('Error updating profile with direct update:', updateError);
          
          // Method 2: If direct update fails, try using the RPC function
          console.log('Trying RPC method for profile update');
          const { error: rpcError } = await supabase.rpc('update_profile_avatar', {
            user_id: user?.id,
            avatar_url: avatarUrl
          });
          
          if (rpcError) {
            throw rpcError;
          }
        }
        
        setAvatarUrl(avatarUrl);
        setSuccessMessage('Avatar updated successfully!');
        
        // Refresh profile data to ensure UI is updated
        fetchProfile();
      } catch (profileError: any) {
        console.error('All profile update methods failed:', profileError);
        setErrorMessage(`Profile update failed: ${profileError.message}`);
      }
    } catch (error: any) {
      console.error('Error in avatar upload process:', error);
      setErrorMessage(`Avatar upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Delete user account
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== user?.email) {
      setErrorMessage("Email confirmation doesn't match");
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Delete the user's profile first
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user?.id);
      
      if (profileError) throw profileError;
      
      // Delete the user's auth account
      const { error } = await supabase.auth.admin.deleteUser(user?.id || '');
      
      if (error) throw error;
      
      // Sign out
      await supabase.auth.signOut();
      window.location.href = '/';
    } catch (error: any) {
      console.error('Error deleting account:', error.message);
      setErrorMessage('Failed to delete account. Please try again.');
    } finally {
      setIsLoading(false);
      setShowDeleteConfirmation(false);
    }
  };

  return (
    <AuthGuard>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl shadow-sm p-6 border border-green-200">
          <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your account settings and profile information
          </p>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {successMessage}
          </div>
        )}
        
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {errorMessage}
          </div>
        )}

        {/* Profile Avatar */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Profile Picture</h2>
          <div className="flex items-center space-x-6">
            <div className="relative h-24 w-24 rounded-full overflow-hidden bg-gray-100">
              {avatarUrl ? (
                <Image 
                  src={avatarUrl}
                  alt="Profile"
                  className="object-cover"
                  fill
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-green-50 text-green-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={uploadAvatar}
                ref={fileInputRef}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                {uploading ? 'Uploading...' : 'Upload New Picture'}
              </button>
              <p className="mt-1 text-xs text-gray-500">
                JPG, PNG or GIF, max 2MB
              </p>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h2>
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-gray-50"
                  readOnly
                  value={user?.email || ''}
                />
                <p className="mt-1 text-xs text-gray-500">Your email address cannot be changed</p>
              </div>
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                  Company/Organization
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={profileForm.company}
                  onChange={handleProfileChange}
                  className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                  Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  value={profileForm.bio}
                  onChange={handleProfileChange}
                  className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  placeholder="Tell us a bit about yourself"
                />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-md font-medium text-gray-900 mb-4">Academic Information</h3>
              {dataError && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                  {dataError}
                </div>
              )}
              
              {isLoadingData ? (
                <div className="text-center py-4">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                  <p className="mt-2 text-sm text-gray-500">Loading academic information...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="campusId" className="block text-sm font-medium text-gray-700">
                      Campus <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="campusId"
                      name="campusId"
                      value={profileForm.campusId}
                      onChange={handleProfileChange}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      required
                    >
                      <option value="">Select your campus</option>
                      {campuses.map((campus) => (
                        <option key={campus.id} value={campus.id}>{campus.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="filiereId" className="block text-sm font-medium text-gray-700">
                      Major / Filière <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="filiereId"
                      name="filiereId"
                      value={profileForm.filiereId}
                      onChange={handleProfileChange}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      required
                    >
                      <option value="">Select your major</option>
                      {filieres.map((filiere) => (
                        <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="graduationYearId" className="block text-sm font-medium text-gray-700">
                      Graduation Year <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="graduationYearId"
                      name="graduationYearId"
                      value={profileForm.graduationYearId}
                      onChange={handleProfileChange}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      required
                    >
                      <option value="">Select your graduation year</option>
                      {academicYears.map((year) => (
                        <option key={year.id} value={year.id}>{year.year_range}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading || isLoadingData}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Account Security */}
        <div className="bg-gradient-to-r from-white to-green-50 rounded-xl shadow-sm p-6 border border-green-100">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Account Security</h2>
          
          {!isChangingPassword ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Ensure your account is using a strong password and stays secure
              </p>
              <button 
                type="button"
                onClick={() => setIsChangingPassword(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Change Password
              </button>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-6">
              {passwordError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {passwordError}
                </div>
              )}
            
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    required
                    className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2 h-0" />
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    required
                    className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Password must be at least 6 characters
                  </p>
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    className="mt-1 focus:ring-green-500 focus:border-green-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className="flex space-x-3">
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  {isLoading ? 'Updating...' : 'Update Password'}
                </button>
                <button 
                  type="button"
                  onClick={() => setIsChangingPassword(false)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Delete Account */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="space-y-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Delete Account
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">
                    Once you delete your account, all of your data will be permanently removed.
                    This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-5 sm:mt-4">
              {!showDeleteConfirmation ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirmation(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Delete Account
                </button>
              ) : (
                <div className="space-y-4 p-4 border border-red-200 rounded-lg bg-red-50">
                  <p className="text-sm text-red-600 font-medium">
                    Please type your email address to confirm account deletion:
                  </p>
                  <input
                    type="email"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder={user?.email}
                    className="mt-1 focus:ring-red-500 focus:border-red-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      disabled={isLoading || deleteConfirmText !== user?.email}
                      className={`inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                        deleteConfirmText === user?.email
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-red-300 cursor-not-allowed'
                      } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500`}
                    >
                      {isLoading ? 'Processing...' : 'Confirm Delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeleteConfirmation(false);
                        setDeleteConfirmText('');
                      }}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}