import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all resources with optional filtering
export async function GET(request: Request) {
  try {
    console.log('API: Fetching resources');
    const { searchParams } = new URL(request.url);
    
    // Basic filters
    const resource_type_id = searchParams.get('resource_type_id');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // Advanced filters
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const minViews = searchParams.get('minViews') ? parseInt(searchParams.get('minViews') || '0') : null;
    const minLikes = searchParams.get('minLikes') ? parseInt(searchParams.get('minLikes') || '0') : null;
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    console.log('API: Query params', { 
      resource_type_id, 
      search,
      dateFrom,
      dateTo,
      minViews,
      minLikes,
      sortBy,
      sortOrder,
      limit, 
      offset 
    });
    
    const supabaseAdmin = createAdminClient();
    
    let query = supabaseAdmin
      .from('resources')
      .select(`
        *,
        resource_type:resource_type_id(id, name)
      `);
    
    // Apply filters if provided
    if (resource_type_id) query = query.eq('resource_type_id', resource_type_id);
    
    // Search in title and description
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    
    // Date range filters
    if (dateFrom) {
      query = query.gte('created_at', dateFrom);
    }
    
    if (dateTo) {
      // Add one day to include the end date fully
      const nextDay = new Date(dateTo);
      nextDay.setDate(nextDay.getDate() + 1);
      query = query.lt('created_at', nextDay.toISOString());
    }
    
    // Stats filters
    if (minViews !== null) {
      query = query.gte('views_count', minViews);
    }
    
    if (minLikes !== null) {
      query = query.gte('likes_count', minLikes);
    }
    
    // Handle different sort options
    switch(sortBy) {
      case 'created_at':
        query = query.order('created_at', { ascending: sortOrder === 'asc' });
        break;
      case 'title':
        query = query.order('title', { ascending: sortOrder === 'asc' });
        break;
      case 'views_count':
        query = query.order('views_count', { ascending: sortOrder === 'asc' });
        break;
      case 'likes_count':
        query = query.order('likes_count', { ascending: sortOrder === 'asc' });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }
    
    // Pagination
    query = query.range(offset, offset + limit - 1);
    
    console.log('API: Executing Supabase query');
    const { data: resources, error, count } = await query;
    
    if (error) {
      console.error('API: Supabase query error', error);
      throw error;
    }
    
    console.log(`API: Query successful, found ${resources?.length} resources, total: ${count}`);
    
    return NextResponse.json({
      resources,
      count,
      limit,
      offset
    });
  } catch (error: any) {
    console.error('Error fetching resources:', error);
    // Log more detailed error information
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      stack: error.stack
    });
    return NextResponse.json(
      { message: 'Error fetching resources', error: error.message },
      { status: 500 }
    );
  }
}

// PUT to toggle approval status of a resource
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    
    if (!body.id) {
      return NextResponse.json(
        { message: 'Resource ID is required' },
        { status: 400 }
      );
    }
    
    if (body.is_approved === undefined) {
      return NextResponse.json(
        { message: 'is_approved field is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if resource exists
    const { data: existingResource, error: checkError } = await supabaseAdmin
      .from('resources')
      .select('id')
      .eq('id', body.id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!existingResource) {
      return NextResponse.json(
        { message: 'Resource not found' },
        { status: 404 }
      );
    }
    
    // Update the resource's approval status
    const { data: updatedResource, error } = await supabaseAdmin
      .from('resources')
      .update({ is_approved: body.is_approved })
      .eq('id', body.id)
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(updatedResource);
  } catch (error: any) {
    console.error('Error updating resource:', error);
    return NextResponse.json(
      { message: 'Error updating resource', error: error.message },
      { status: 500 }
    );
  }
}

// DELETE a resource by ID
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { message: 'Resource ID is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the resource exists
    const { data: resource, error: checkError } = await supabaseAdmin
      .from('resources')
      .select('id')
      .eq('id', id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!resource) {
      return NextResponse.json(
        { message: 'Resource not found' },
        { status: 404 }
      );
    }
    
    // Delete the resource
    const { error } = await supabaseAdmin
      .from('resources')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    return NextResponse.json(
      { message: 'Resource deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error deleting resource:', error);
    return NextResponse.json(
      { message: 'Error deleting resource', error: error.message },
      { status: 500 }
    );
  }
} 