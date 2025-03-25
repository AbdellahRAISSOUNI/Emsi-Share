import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET a specific semester by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const supabaseAdmin = createAdminClient();
    
    const { data: semester, error } = await supabaseAdmin
      .from('semesters')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { message: 'Semester not found' },
          { status: 404 }
        );
      }
      throw error;
    }
    
    return NextResponse.json(semester);
  } catch (error) {
    console.error('Error fetching semester:', error);
    return NextResponse.json(
      { message: 'Error fetching semester' },
      { status: 500 }
    );
  }
}

// PUT (update) a specific semester by ID
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const data = await request.json();
    
    // Validate request data
    if (!data.name) {
      return NextResponse.json(
        { message: 'Semester name is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the semester exists
    const { data: existingSemester, error: checkError } = await supabaseAdmin
      .from('semesters')
      .select('id')
      .eq('id', id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!existingSemester) {
      return NextResponse.json(
        { message: 'Semester not found' },
        { status: 404 }
      );
    }
    
    // Check if the new name already exists for another semester
    const { data: duplicateSemester, error: duplicateError } = await supabaseAdmin
      .from('semesters')
      .select('id')
      .eq('name', data.name)
      .neq('id', id)
      .maybeSingle();
      
    if (duplicateError) throw duplicateError;
    
    if (duplicateSemester) {
      return NextResponse.json(
        { message: 'Semester with this name already exists' },
        { status: 409 }
      );
    }
    
    // Update the semester
    const { data: updatedSemester, error } = await supabaseAdmin
      .from('semesters')
      .update({ name: data.name })
      .eq('id', id)
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(updatedSemester);
  } catch (error) {
    console.error('Error updating semester:', error);
    return NextResponse.json(
      { message: 'Error updating semester' },
      { status: 500 }
    );
  }
}

// DELETE a specific semester by ID
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const supabaseAdmin = createAdminClient();
    
    // Check if the semester is referenced by any resources
    const { count: resourceCount, error: resourceCountError } = await supabaseAdmin
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('semester_id', id);
      
    if (resourceCountError) throw resourceCountError;
    
    if (resourceCount && resourceCount > 0) {
      return NextResponse.json(
        { message: 'Cannot delete semester that is used by resources' },
        { status: 400 }
      );
    }
    
    // Check if the semester is referenced by any module-filiere relationships
    const { count: moduleCount, error: moduleCountError } = await supabaseAdmin
      .from('module_filiere')
      .select('id', { count: 'exact', head: true })
      .eq('semester_id', id);
      
    if (moduleCountError) throw moduleCountError;
    
    if (moduleCount && moduleCount > 0) {
      return NextResponse.json(
        { message: 'Cannot delete semester that is used by module-filiere relationships' },
        { status: 400 }
      );
    }
    
    // Delete the semester
    const { error } = await supabaseAdmin
      .from('semesters')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    return NextResponse.json(
      { message: 'Semester deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting semester:', error);
    return NextResponse.json(
      { message: 'Error deleting semester' },
      { status: 500 }
    );
  }
} 