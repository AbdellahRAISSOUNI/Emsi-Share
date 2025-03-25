import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET a specific resource by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const supabaseAdmin = createAdminClient();
    
    const { data: resource, error } = await supabaseAdmin
      .from('resources')
      .select(`
        *,
        resource_type:resource_type_id(id, name),
        filiere:filiere_id(id, name),
        module:module_id(id, name),
        semester:semester_id(id, name),
        academic_year:academic_year_id(id, year_range),
        campus:campus_id(id, name),
        owner:owner_id(id, email)
      `)
      .eq('id', id)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { message: 'Resource not found' },
          { status: 404 }
        );
      }
      throw error;
    }
    
    return NextResponse.json(resource);
  } catch (error: any) {
    console.error('Error fetching resource:', error);
    return NextResponse.json(
      { message: 'Error fetching resource', error: error.message },
      { status: 500 }
    );
  }
} 