import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all academic years
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: years, error } = await supabaseAdmin
      .from('academic_years')
      .select('*')
      .order('year_range', { ascending: false });

    if (error) throw error;

    return NextResponse.json(years);
  } catch (error) {
    console.error('Error fetching academic years:', error);
    return NextResponse.json(
      { message: 'Error fetching academic years' },
      { status: 500 }
    );
  }
}

// POST new academic year
export async function POST(request: Request) {
  try {
    const { year_range } = await request.json();

    if (!year_range) {
      return NextResponse.json(
        { message: 'Year range is required (e.g., "2023-2024")' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: year, error } = await supabaseAdmin
      .from('academic_years')
      .insert([{ year_range }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(year);
  } catch (error: any) {
    console.error('Error creating academic year:', error);
    return NextResponse.json(
      { message: error.message || 'Error creating academic year' },
      { status: 500 }
    );
  }
}

// PUT update academic year
export async function PUT(request: Request) {
  try {
    const { id, year_range } = await request.json();

    if (!id || !year_range) {
      return NextResponse.json(
        { message: 'Academic year ID and year range are required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: year, error } = await supabaseAdmin
      .from('academic_years')
      .update({ year_range })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(year);
  } catch (error: any) {
    console.error('Error updating academic year:', error);
    return NextResponse.json(
      { message: error.message || 'Error updating academic year' },
      { status: 500 }
    );
  }
}

// DELETE academic year
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: 'Academic year ID is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { error } = await supabaseAdmin
      .from('academic_years')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Academic year deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting academic year:', error);
    return NextResponse.json(
      { message: error.message || 'Error deleting academic year' },
      { status: 500 }
    );
  }
} 