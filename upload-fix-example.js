/**
 * Example code for uploading an avatar and updating a profile with Supabase
 * 
 * This shows how to:
 * 1. Upload a file to the 'avatars' bucket
 * 2. Update the user's profile with the avatar URL
 */

// Example avatar upload component
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase'; // adjust the import path as needed

export default function AvatarUpload({ userId, url, onUpload }) {
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (url) downloadImage(url);
  }, [url]);

  async function downloadImage(path) {
    try {
      const { data, error } = await supabase.storage.from('avatars').download(path);
      if (error) {
        throw error;
      }
      const url = URL.createObjectURL(data);
      setAvatarUrl(url);
    } catch (error) {
      console.error('Error downloading image: ', error.message);
    }
  }

  async function uploadAvatar(event) {
    try {
      setUploading(true);

      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      // Use userId in the path to organize by user
      const filePath = `${userId}/${Math.random()}.${fileExt}`;

      // Upload to the avatars bucket
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const publicUrl = data.publicUrl;

      // Update the profile
      await updateProfile(publicUrl);
      
      // Notify parent component
      onUpload(publicUrl);
    } catch (error) {
      console.error('Error uploading avatar:', error.message);
      alert(`Error uploading avatar: ${error.message}`);
    } finally {
      setUploading(false);
    }
  }

  async function updateProfile(avatarUrl) {
    try {
      // Method 1: Update directly (make sure RLS policies allow this)
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      // Method 2: Use an RPC function (recommended if having RLS issues)
      // const { error: rpcError } = await supabase
      //   .rpc('update_profile_avatar', {
      //     user_id: userId,
      //     avatar_url: avatarUrl
      //   });
      // 
      // if (rpcError) {
      //   throw rpcError;
      // }

    } catch (error) {
      console.error('Error updating profile:', error.message);
      alert(`Error updating profile: ${error.message}`);
    }
  }

  return (
    <div>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt="Avatar"
          className="avatar image"
          style={{ height: 150, width: 150 }}
        />
      ) : (
        <div className="avatar no-image" style={{ height: 150, width: 150 }} />
      )}
      <div style={{ width: 150 }}>
        <label className="button primary block" htmlFor="single">
          {uploading ? 'Uploading...' : 'Upload'}
        </label>
        <input
          style={{
            visibility: 'hidden',
            position: 'absolute',
          }}
          type="file"
          id="single"
          accept="image/*"
          onChange={uploadAvatar}
          disabled={uploading}
        />
      </div>
    </div>
  );
}

// How to use the component in your app:
/*
import AvatarUpload from './AvatarUpload';

function ProfilePage({ user }) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url);

  return (
    <div>
      <AvatarUpload 
        userId={user.id}
        url={avatarUrl}
        onUpload={(url) => {
          setAvatarUrl(url);
        }}
      />
    </div>
  );
}
*/ 