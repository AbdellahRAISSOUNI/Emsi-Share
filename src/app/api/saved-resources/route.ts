import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const createDirectClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  // For local development, you can use fixed values for testing
  const fallbackUrl = 'https://kdxwueyacscnxvrybvnj.supabase.co';
  const fallbackKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkeHd1ZXlhY3NjbXh2cnlidm5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODkyMzY1MDksImV4cCI6MjAwNDgxMjUwOX0.hT-xP2vYHtEVbCJrvZlJGZOOV_9E5zOZWmA-5gvMTr4';

  return createClient(
    supabaseUrl || fallbackUrl,
    supabaseAnonKey || fallbackKey
  );
};

// GET saved resources for a user
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  
  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }
  
  try {
    // Use direct client instead of server component client
    const supabase = createDirectClient();
    
    console.log(`API: Fetching saved resources for user ${userId}`);
    
    // First, get the saved resource IDs for this user
    const { data: savedData, error: savedError } = await supabase
      .from('saved_resources')
      .select('resource_id')
      .eq('user_id', userId);
      
    if (savedError) {
      console.error('Error fetching saved resources:', savedError);
      return NextResponse.json(
        { error: 'Failed to fetch saved resources', details: savedError.message },
        { status: 500 }
      );
    }
    
    console.log(`API: Found ${savedData?.length || 0} saved resources`);
    
    if (!savedData || savedData.length === 0) {
      return NextResponse.json([]);
    }
    
    // Extract resource IDs
    const resourceIds = savedData.map(item => item.resource_id);
    console.log('Resource IDs:', resourceIds);
    
    // Then fetch the full resources with their related data
    const { data: resources, error: resourcesError } = await supabase
      .from('resources')
      .select(`
        *,
        resource_type:resource_type_id(id, name),
        owner:owner_id(
          id, 
          email,
          profile:profiles(
            first_name, 
            last_name, 
            avatar_url
          )
        )
      `)
      .in('id', resourceIds)
      .order('created_at', { ascending: false });
      
    if (resourcesError) {
      console.error('Error fetching resource details:', resourcesError);
      return NextResponse.json(
        { error: 'Failed to fetch resource details', details: resourcesError.message },
        { status: 500 }
      );
    }
    
    console.log(`API: Successfully fetched ${resources?.length || 0} resources`);
    return NextResponse.json(resources || []);
  } catch (error: any) {
    console.error('Saved resources API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE a saved resource
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const resourceId = searchParams.get('resourceId');
  
  if (!userId || !resourceId) {
    return NextResponse.json(
      { error: 'Both user ID and resource ID are required' },
      { status: 400 }
    );
  }
  
  try {
    // Use direct client instead of server component client
    const supabase = createDirectClient();
    
    console.log(`API: Deleting saved resource ${resourceId} for user ${userId}`);
    
    const { error } = await supabase
      .from('saved_resources')
      .delete()
      .match({ user_id: userId, resource_id: resourceId });
      
    if (error) {
      console.error('Error deleting saved resource:', error);
      return NextResponse.json(
        { error: 'Failed to delete saved resource', details: error.message },
        { status: 500 }
      );
    }
    
    console.log('API: Successfully deleted saved resource');
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete saved resource API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
} 