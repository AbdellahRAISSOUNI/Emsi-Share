"use client";

import { supabase } from './supabase';
import { v4 as uuidv4 } from 'uuid';
import { fileLogger } from './logger';

export interface FileData {
  id: string;
  name: string;
  size: number;
  type: string;
  path: string;
  owner_id: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface FileWithOwnerData extends FileData {
  profiles: { 
    first_name: string; 
    last_name: string;
  };
}

/**
 * Upload a file to Supabase Storage and record it in the database
 */
export async function uploadFile(file: File, isPublic: boolean = false) {
  try {
    const user = supabase.auth.getUser();
    
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    // Create a unique file path
    const fileExt = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `${(await user).data.user?.id}/${fileName}`;
    
    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from('user_files')
      .upload(filePath, file);
    
    if (uploadError) {
      throw uploadError;
    }
    
    // Record in the database
    const { data, error: dbError } = await supabase
      .from('files')
      .insert({
        name: file.name,
        size: file.size,
        type: file.type,
        path: filePath,
        owner_id: (await user).data.user?.id,
        is_public: isPublic
      })
      .select()
      .single();
    
    if (dbError) {
      throw dbError;
    }
    
    return data as FileData;
  } catch (error) {
    fileLogger.error('Error uploading file:', error);
    throw error;
  }
}

/**
 * Get all files owned by the current user
 */
export async function getUserFiles() {
  try {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      throw error;
    }
    
    return data as FileData[];
  } catch (error) {
    fileLogger.error('Error fetching user files:', error);
    throw error;
  }
}

/**
 * Get files shared with the current user
 */
export async function getSharedWithMeFiles() {
  try {
    const userId = (await supabase.auth.getUser()).data.user?.id;
    
    // First get the shared file IDs
    const { data: sharedFileIds, error: sharedError } = await supabase
      .from('shared_files')
      .select('file_id')
      .eq('shared_with', userId);
    
    if (sharedError) {
      throw sharedError;
    }
    
    if (!sharedFileIds || sharedFileIds.length === 0) {
      return [];
    }
    
    // Then get the files
    const { data, error } = await supabase
      .from('files')
      .select(`
        id, name, size, type, path, owner_id, is_public, created_at, updated_at,
        profiles!inner(first_name, last_name)
      `)
      .in('id', sharedFileIds.map(row => row.file_id))
      .order('created_at', { ascending: false });
    
    if (error) {
      throw error;
    }
    
    return data as unknown as FileWithOwnerData[];
  } catch (error) {
    fileLogger.error('Error fetching shared files:', error);
    throw error;
  }
}

/**
 * Get public files
 */
export async function getPublicFiles() {
  try {
    const userId = (await supabase.auth.getUser()).data.user?.id;
    
    const { data, error } = await supabase
      .from('files')
      .select(`
        id, name, size, type, path, owner_id, is_public, created_at, updated_at,
        profiles!inner(first_name, last_name)
      `)
      .eq('is_public', true)
      .not('owner_id', 'eq', userId)
      .order('created_at', { ascending: false });
    
    if (error) {
      throw error;
    }
    
    return data as unknown as FileWithOwnerData[];
  } catch (error) {
    fileLogger.error('Error fetching public files:', error);
    throw error;
  }
}

/**
 * Share a file with another user
 */
export async function shareFile(fileId: string, userEmail: string) {
  try {
    // First, get the user ID from the email
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', userEmail)
      .single();
    
    if (userError) {
      throw new Error(`User with email ${userEmail} not found`);
    }
    
    const { data, error } = await supabase
      .from('shared_files')
      .insert({
        file_id: fileId,
        shared_by: (await supabase.auth.getUser()).data.user?.id,
        shared_with: userData.id
      });
    
    if (error) {
      throw error;
    }
    
    return data;
  } catch (error) {
    fileLogger.error('Error sharing file:', error);
    throw error;
  }
}

/**
 * Delete a file
 */
export async function deleteFile(fileId: string) {
  try {
    // First get the file info
    const { data: fileData, error: fileError } = await supabase
      .from('files')
      .select('path')
      .eq('id', fileId)
      .single();
    
    if (fileError) {
      throw fileError;
    }
    
    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('user_files')
      .remove([fileData.path]);
    
    if (storageError) {
      throw storageError;
    }
    
    // Delete from database
    const { error: dbError } = await supabase
      .from('files')
      .delete()
      .eq('id', fileId);
    
    if (dbError) {
      throw dbError;
    }
    
    return true;
  } catch (error) {
    fileLogger.error('Error deleting file:', error);
    throw error;
  }
}

/**
 * Generate a download URL for a file
 */
export async function getFileDownloadUrl(fileId: string) {
  try {
    // Get file path
    const { data: fileData, error: fileError } = await supabase
      .from('files')
      .select('path, name')
      .eq('id', fileId)
      .single();
    
    if (fileError) {
      throw fileError;
    }
    
    // Log the download
    await supabase
      .from('file_access_logs')
      .insert({
        file_id: fileId,
        user_id: (await supabase.auth.getUser()).data.user?.id,
        action: 'download'
      });
    
    // Generate download URL
    const { data, error } = await supabase.storage
      .from('user_files')
      .createSignedUrl(fileData.path, 60, {
        download: fileData.name
      });
    
    if (error) {
      throw error;
    }
    
    return data.signedUrl;
  } catch (error) {
    fileLogger.error('Error generating download URL:', error);
    throw error;
  }
} 