import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all users with optional filtering
export async function GET(request: Request) {
  try {
    console.log('API: Fetching users');
    const { searchParams } = new URL(request.url);
    
    // Basic filters
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    console.log('API: Query params', { 
      search,
      sortBy,
      sortOrder,
      limit, 
      offset 
    });
    
    const supabaseAdmin = createAdminClient();
    
    let query = supabaseAdmin
      .from('profiles')
      .select(`
        *
      `);
    
    // Search in name and email
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }
    
    // Handle different sort options
    switch(sortBy) {
      case 'created_at':
        query = query.order('created_at', { ascending: sortOrder === 'asc' });
        break;
      case 'full_name':
        query = query.order('full_name', { ascending: sortOrder === 'asc' });
        break;
      case 'email':
        query = query.order('email', { ascending: sortOrder === 'asc' });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }
    
    // Pagination
    query = query.range(offset, offset + limit - 1);
    
    console.log('API: Executing Supabase query');
    const { data: users, error, count } = await query;
    
    if (error) {
      console.error('API: Supabase query error', error);
      throw error;
    }
    
    console.log(`API: Query successful, found ${users?.length} users, total: ${count}`);
    
    return NextResponse.json({
      users,
      count,
      limit,
      offset
    });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    // Log more detailed error information
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      stack: error.stack
    });
    return NextResponse.json(
      { message: 'Error fetching users', error: error.message },
      { status: 500 }
    );
  }
}

// GET a single user by ID
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    
    if (!body.id) {
      return NextResponse.json(
        { message: 'User ID is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if user exists
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('id', body.id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!existingUser) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }
    
    // Update the user
    const { data: updatedUser, error } = await supabaseAdmin
      .from('profiles')
      .update({
        full_name: body.full_name,
        avatar_url: body.avatar_url,
        role: body.role,
        updated_at: new Date().toISOString()
      })
      .eq('id', body.id)
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(updatedUser);
  } catch (error: any) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { message: 'Error updating user', error: error.message },
      { status: 500 }
    );
  }
}

// DELETE a user by ID
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { message: 'User ID is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the user exists
    const { data: user, error: checkError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('id', id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!user) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }
    
    // Delete the user
    const { error } = await supabaseAdmin
      .from('profiles')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    return NextResponse.json(
      { message: 'User deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { message: 'Error deleting user', error: error.message },
      { status: 500 }
    );
  }
} 