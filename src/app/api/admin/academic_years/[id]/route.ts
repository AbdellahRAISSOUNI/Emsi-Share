import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET a specific academic year by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const supabaseAdmin = createAdminClient();
    
    const { data: academicYear, error } = await supabaseAdmin
      .from('academic_years')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { message: 'Academic year not found' },
          { status: 404 }
        );
      }
      throw error;
    }
    
    return NextResponse.json(academicYear);
  } catch (error) {
    console.error('Error fetching academic year:', error);
    return NextResponse.json(
      { message: 'Error fetching academic year' },
      { status: 500 }
    );
  }
}

// PUT (update) a specific academic year by ID
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const data = await request.json();
    
    // Validate request data
    if (!data.year_range) {
      return NextResponse.json(
        { message: 'Year range is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the academic year exists
    const { data: existingYear, error: checkError } = await supabaseAdmin
      .from('academic_years')
      .select('id')
      .eq('id', id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!existingYear) {
      return NextResponse.json(
        { message: 'Academic year not found' },
        { status: 404 }
      );
    }
    
    // Check if the new year_range already exists for another academic year
    const { data: duplicateYear, error: duplicateError } = await supabaseAdmin
      .from('academic_years')
      .select('id')
      .eq('year_range', data.year_range)
      .neq('id', id)
      .maybeSingle();
      
    if (duplicateError) throw duplicateError;
    
    if (duplicateYear) {
      return NextResponse.json(
        { message: 'Academic year with this year range already exists' },
        { status: 409 }
      );
    }
    
    // Update the academic year
    const { data: updatedYear, error } = await supabaseAdmin
      .from('academic_years')
      .update({ year_range: data.year_range })
      .eq('id', id)
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(updatedYear);
  } catch (error) {
    console.error('Error updating academic year:', error);
    return NextResponse.json(
      { message: 'Error updating academic year' },
      { status: 500 }
    );
  }
}

// DELETE a specific academic year by ID
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const supabaseAdmin = createAdminClient();
    
    // Check if the academic year is referenced by any resources
    const { count: resourceCount, error: countError } = await supabaseAdmin
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('academic_year_id', id);
      
    if (countError) throw countError;
    
    if (resourceCount && resourceCount > 0) {
      return NextResponse.json(
        { message: 'Cannot delete academic year that is used by resources' },
        { status: 400 }
      );
    }
    
    // Delete the academic year
    const { error } = await supabaseAdmin
      .from('academic_years')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    return NextResponse.json(
      { message: 'Academic year deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting academic year:', error);
    return NextResponse.json(
      { message: 'Error deleting academic year' },
      { status: 500 }
    );
  }
} 