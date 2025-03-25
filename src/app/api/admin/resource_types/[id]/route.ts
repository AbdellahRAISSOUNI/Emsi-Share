import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET a specific resource type by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const supabaseAdmin = createAdminClient();
    
    const { data: resourceType, error } = await supabaseAdmin
      .from('resource_types')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { message: 'Resource type not found' },
          { status: 404 }
        );
      }
      throw error;
    }
    
    return NextResponse.json(resourceType);
  } catch (error: any) {
    console.error('Error fetching resource type:', error);
    return NextResponse.json(
      { message: 'Error fetching resource type', error: error.message },
      { status: 500 }
    );
  }
} 