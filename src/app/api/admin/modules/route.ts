import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all modules with filiere info
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: modules, error } = await supabaseAdmin
      .from('modules')
      .select(`
        *,
        filiere:filieres(id, name)
      `)
      .order('name');

    if (error) throw error;

    return NextResponse.json(modules);
  } catch (error) {
    console.error('Error fetching modules:', error);
    return NextResponse.json(
      { message: 'Error fetching modules' },
      { status: 500 }
    );
  }
}

// POST new module
export async function POST(request: Request) {
  try {
    const { name, filiere_id, description } = await request.json();

    if (!name) {
      return NextResponse.json(
        { message: 'Module name is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: module, error } = await supabaseAdmin
      .from('modules')
      .insert([{ name, filiere_id, description }])
      .select(`
        *,
        filiere:filieres(id, name)
      `)
      .single();

    if (error) throw error;

    return NextResponse.json(module);
  } catch (error: any) {
    console.error('Error creating module:', error);
    return NextResponse.json(
      { message: error.message || 'Error creating module' },
      { status: 500 }
    );
  }
}

// PUT update module
export async function PUT(request: Request) {
  try {
    const { id, name, filiere_id, description } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { message: 'Module ID and name are required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: module, error } = await supabaseAdmin
      .from('modules')
      .update({ name, filiere_id, description })
      .eq('id', id)
      .select(`
        *,
        filiere:filieres(id, name)
      `)
      .single();

    if (error) throw error;

    return NextResponse.json(module);
  } catch (error: any) {
    console.error('Error updating module:', error);
    return NextResponse.json(
      { message: error.message || 'Error updating module' },
      { status: 500 }
    );
  }
}

// DELETE module
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: 'Module ID is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { error } = await supabaseAdmin
      .from('modules')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Module deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting module:', error);
    return NextResponse.json(
      { message: error.message || 'Error deleting module' },
      { status: 500 }
    );
  }
} 