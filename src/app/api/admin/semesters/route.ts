import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all semesters
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: semesters, error } = await supabaseAdmin
      .from('semesters')
      .select('*')
      .order('name');

    if (error) throw error;

    return NextResponse.json(semesters);
  } catch (error) {
    console.error('Error fetching semesters:', error);
    return NextResponse.json(
      { message: 'Error fetching semesters' },
      { status: 500 }
    );
  }
}

// POST new semester
export async function POST(request: Request) {
  try {
    const { name } = await request.json();

    if (!name) {
      return NextResponse.json(
        { message: 'Semester name is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: semester, error } = await supabaseAdmin
      .from('semesters')
      .insert([{ name }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(semester);
  } catch (error: any) {
    console.error('Error creating semester:', error);
    return NextResponse.json(
      { message: error.message || 'Error creating semester' },
      { status: 500 }
    );
  }
}

// PUT update semester
export async function PUT(request: Request) {
  try {
    const { id, name } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { message: 'Semester ID and name are required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: semester, error } = await supabaseAdmin
      .from('semesters')
      .update({ name })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(semester);
  } catch (error: any) {
    console.error('Error updating semester:', error);
    return NextResponse.json(
      { message: error.message || 'Error updating semester' },
      { status: 500 }
    );
  }
}

// DELETE semester
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: 'Semester ID is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { error } = await supabaseAdmin
      .from('semesters')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Semester deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting semester:', error);
    return NextResponse.json(
      { message: error.message || 'Error deleting semester' },
      { status: 500 }
    );
  }
} 