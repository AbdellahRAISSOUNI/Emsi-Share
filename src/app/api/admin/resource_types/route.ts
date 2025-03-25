import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all resource types
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: resourceTypes, error } = await supabaseAdmin
      .from('resource_types')
      .select('*')
      .order('name');

    if (error) throw error;

    return NextResponse.json(resourceTypes);
  } catch (error: any) {
    console.error('Error fetching resource types:', error);
    return NextResponse.json(
      { message: 'Error fetching resource types', error: error.message },
      { status: 500 }
    );
  }
}

// POST a new resource type
export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Validate the request data
    if (!data.name) {
      return NextResponse.json(
        { message: 'Resource type name is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the resource type already exists
    const { data: existingType, error: checkError } = await supabaseAdmin
      .from('resource_types')
      .select('id')
      .eq('name', data.name)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (existingType) {
      return NextResponse.json(
        { message: 'Resource type already exists' },
        { status: 409 }
      );
    }
    
    // Insert the new resource type
    const newResourceType = {
      name: data.name,
      description: data.description || null
    };
    
    const { data: insertedType, error } = await supabaseAdmin
      .from('resource_types')
      .insert([newResourceType])
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(insertedType);
  } catch (error: any) {
    console.error('Error creating resource type:', error);
    return NextResponse.json(
      { message: 'Error creating resource type', error: error.message },
      { status: 500 }
    );
  }
}

// PUT to update a resource type
export async function PUT(request: Request) {
  try {
    const data = await request.json();
    
    if (!data.id) {
      return NextResponse.json(
        { message: 'Resource type ID is required' },
        { status: 400 }
      );
    }
    
    if (!data.name) {
      return NextResponse.json(
        { message: 'Resource type name is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if resource type exists
    const { data: existingType, error: checkError } = await supabaseAdmin
      .from('resource_types')
      .select('id')
      .eq('id', data.id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!existingType) {
      return NextResponse.json(
        { message: 'Resource type not found' },
        { status: 404 }
      );
    }
    
    // Check if another resource type with the same name exists
    const { data: nameCheck, error: nameCheckError } = await supabaseAdmin
      .from('resource_types')
      .select('id')
      .eq('name', data.name)
      .neq('id', data.id)
      .maybeSingle();
      
    if (nameCheckError) throw nameCheckError;
    
    if (nameCheck) {
      return NextResponse.json(
        { message: 'Another resource type with this name already exists' },
        { status: 409 }
      );
    }
    
    // Update the resource type
    const updateData = {
      name: data.name,
      description: data.description !== undefined ? data.description : null
    };
    
    const { data: updatedType, error } = await supabaseAdmin
      .from('resource_types')
      .update(updateData)
      .eq('id', data.id)
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(updatedType);
  } catch (error: any) {
    console.error('Error updating resource type:', error);
    return NextResponse.json(
      { message: 'Error updating resource type', error: error.message },
      { status: 500 }
    );
  }
}

// DELETE a resource type
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { message: 'Resource type ID is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the resource type exists
    const { data: resourceType, error: checkError } = await supabaseAdmin
      .from('resource_types')
      .select('id')
      .eq('id', id)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (!resourceType) {
      return NextResponse.json(
        { message: 'Resource type not found' },
        { status: 404 }
      );
    }
    
    // Check if the resource type is being used by any resources
    const { count, error: countError } = await supabaseAdmin
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('resource_type_id', id);
      
    if (countError) throw countError;
    
    if (count && count > 0) {
      return NextResponse.json(
        { message: `Cannot delete resource type that is being used by ${count} resources` },
        { status: 400 }
      );
    }
    
    // Delete the resource type
    const { error } = await supabaseAdmin
      .from('resource_types')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    return NextResponse.json(
      { message: 'Resource type deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error deleting resource type:', error);
    return NextResponse.json(
      { message: 'Error deleting resource type', error: error.message },
      { status: 500 }
    );
  }
} 