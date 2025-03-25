import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all filieres
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: filieres, error } = await supabaseAdmin
      .from('filieres')
      .select('*')
      .order('name');

    if (error) throw error;

    return NextResponse.json(filieres);
  } catch (error) {
    console.error('Error fetching filieres:', error);
    return NextResponse.json(
      { message: 'Error fetching filieres' },
      { status: 500 }
    );
  }
}

// POST new filiere
export async function POST(request: Request) {
  try {
    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json(
        { message: 'Filiere name is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: filiere, error } = await supabaseAdmin
      .from('filieres')
      .insert([{ name, description }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(filiere);
  } catch (error: any) {
    console.error('Error creating filiere:', error);
    return NextResponse.json(
      { message: error.message || 'Error creating filiere' },
      { status: 500 }
    );
  }
}

// PUT update filiere
export async function PUT(request: Request) {
  try {
    const { id, name, description } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { message: 'Filiere ID and name are required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    const { data: filiere, error } = await supabaseAdmin
      .from('filieres')
      .update({ name, description })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(filiere);
  } catch (error: any) {
    console.error('Error updating filiere:', error);
    return NextResponse.json(
      { message: error.message || 'Error updating filiere' },
      { status: 500 }
    );
  }
}

// DELETE filiere
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: 'Filiere ID is required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    // Check if filiere is used in module_filiere
    const { data: usedInModules, error: checkError } = await supabaseAdmin
      .from('module_filiere')
      .select('id')
      .eq('filiere_id', id)
      .limit(1);
    
    if (checkError) throw checkError;
    
    if (usedInModules && usedInModules.length > 0) {
      return NextResponse.json(
        { message: 'Cannot delete filiere because it is assigned to one or more modules' },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from('filieres')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Filiere deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting filiere:', error);
    return NextResponse.json(
      { message: error.message || 'Error deleting filiere' },
      { status: 500 }
    );
  }
} 