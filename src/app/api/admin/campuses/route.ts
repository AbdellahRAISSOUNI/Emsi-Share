import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all campuses
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: campuses, error } = await supabaseAdmin
      .from('campuses')
      .select('*')
      .order('name');

    if (error) throw error;

    return NextResponse.json(campuses);
  } catch (error) {
    console.error('Error fetching campuses:', error);
    return NextResponse.json(
      { message: 'Error fetching campuses' },
      { status: 500 }
    );
  }
}

// POST new campus
export async function POST(request: Request) {
  try {
    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json(
        { message: 'Campus name is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: campus, error } = await supabaseAdmin
      .from('campuses')
      .insert([{ name, description }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(campus);
  } catch (error: any) {
    console.error('Error creating campus:', error);
    return NextResponse.json(
      { message: error.message || 'Error creating campus' },
      { status: 500 }
    );
  }
}

// PUT update campus
export async function PUT(request: Request) {
  try {
    const { id, name, description } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { message: 'Campus ID and name are required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: campus, error } = await supabaseAdmin
      .from('campuses')
      .update({ name, description })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(campus);
  } catch (error: any) {
    console.error('Error updating campus:', error);
    return NextResponse.json(
      { message: error.message || 'Error updating campus' },
      { status: 500 }
    );
  }
}

// DELETE campus
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: 'Campus ID is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { error } = await supabaseAdmin
      .from('campuses')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Campus deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting campus:', error);
    return NextResponse.json(
      { message: error.message || 'Error deleting campus' },
      { status: 500 }
    );
  }
} 