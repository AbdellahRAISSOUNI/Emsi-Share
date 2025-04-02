import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all modules with related filiere data
export async function GET() {
  try {
    const supabase = createAdminClient();
    
    const { data, error } = await supabase
      .from('modules')
      .select(`
        id,
        name,
        description,
        created_at,
        module_filiere (
          id,
          filiere_id,
          semester_id
        )
      `)
      .order('name');
      
    if (error) {
      console.error('Error fetching modules:', error);
      return NextResponse.json({ error: 'Failed to fetch modules' }, { status: 500 });
    }
    
    // Transform data to include relationships count
    const modules = data.map((module: any) => ({
      id: module.id,
      name: module.name,
      description: module.description,
      created_at: module.created_at,
      relationships: module.module_filiere
    }));
    
    return NextResponse.json(modules);
  } catch (error) {
    console.error('Error in modules GET route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET a single module by ID with related filiere data
export async function GET_ONE(id: string) {
  try {
    const supabaseAdmin = createAdminClient();
    
    // Get the module
    const { data: module, error } = await supabaseAdmin
      .from('modules')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    // Get the related filieres
    const { data: moduleFiliere, error: relationError } = await supabaseAdmin
      .from('module_filiere')
      .select(`
        filiere_id,
        semester_id,
        filieres:filiere_id(id, name),
        semesters:semester_id(id, name)
      `)
      .eq('module_id', id);

    if (relationError) throw relationError;

    return NextResponse.json({
      ...module,
      filieres: moduleFiliere?.map(mf => mf.filieres) || [],
      semesters: moduleFiliere?.map(mf => mf.semesters).filter(Boolean) || [],
      relationships: moduleFiliere || []
    });
  } catch (error) {
    console.error('Error fetching module:', error);
    return NextResponse.json(
      { message: 'Error fetching module' },
      { status: 500 }
    );
  }
}

// POST new module
export async function POST(request: Request) {
  try {
    const { name, description, relationships } = await request.json();
    
    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Module name is required' }, { status: 400 });
    }
    
    const supabase = createAdminClient();
    
    // Check if a module with this name already exists
    const { data: existingModule, error: checkError } = await supabase
      .from('modules')
      .select('id')
      .ilike('name', name.trim())
      .limit(1);
      
    if (checkError) {
      console.error('Error checking for existing module:', checkError);
      return NextResponse.json({ error: 'Failed to validate module name' }, { status: 500 });
    }
    
    if (existingModule && existingModule.length > 0) {
      return NextResponse.json({ 
        error: 'Duplicate module name', 
        message: 'A module with this name already exists' 
      }, { status: 409 }); // 409 Conflict status code
    }
    
    // Insert new module
    const { data: module, error: moduleError } = await supabase
      .from('modules')
      .insert({ name, description })
      .select()
      .single();
      
    if (moduleError) {
      console.error('Error creating module:', moduleError);
      return NextResponse.json({ error: 'Failed to create module' }, { status: 500 });
    }
    
    // If there are relationships, insert them
    if (relationships && relationships.length > 0) {
      const relationshipsToInsert = relationships.map((rel: any) => ({
        module_id: module.id,
        filiere_id: rel.filiere_id,
        semester_id: rel.semester_id || null
      }));
      
      const { error: relError } = await supabase
        .from('module_filiere')
        .insert(relationshipsToInsert);
        
      if (relError) {
        console.error('Error creating module relationships:', relError);
        // Continue anyway since the module was created successfully
      }
    }
    
    // Fetch the complete module with relationships to return
    const { data: completeModule, error: fetchError } = await supabase
      .from('modules')
      .select(`
        id,
        name,
        description,
        created_at,
        module_filiere (
          id,
          filiere_id,
          semester_id
        )
      `)
      .eq('id', module.id)
      .single();
      
    if (fetchError) {
      console.error('Error fetching created module:', fetchError);
      return NextResponse.json(module); // Return the simple module object
    }
    
    return NextResponse.json({
      ...completeModule,
      relationships: completeModule.module_filiere
    });
  } catch (error) {
    console.error('Error in modules POST route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT update module
export async function PUT(request: Request) {
  try {
    const { id, name, description, relationships } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { error: 'Module ID and name are required' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    
    // Check if a module with this name already exists (excluding the current module)
    const { data: existingModule, error: checkError } = await supabaseAdmin
      .from('modules')
      .select('id')
      .ilike('name', name.trim())
      .neq('id', id)
      .limit(1);
      
    if (checkError) {
      console.error('Error checking for existing module:', checkError);
      return NextResponse.json({ error: 'Failed to validate module name' }, { status: 500 });
    }
    
    if (existingModule && existingModule.length > 0) {
      return NextResponse.json({ 
        error: 'Duplicate module name', 
        message: 'A module with this name already exists' 
      }, { status: 409 }); // 409 Conflict status code
    }
    
    // 1. Update the module
    const { data: module, error } = await supabaseAdmin
      .from('modules')
      .update({ name, description })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating module:', error);
      return NextResponse.json({ error: 'Failed to update module' }, { status: 500 });
    }

    // 2. Delete existing relationships
    const { error: deleteError } = await supabaseAdmin
      .from('module_filiere')
      .delete()
      .eq('module_id', id);

    if (deleteError) {
      console.error('Error deleting module relationships:', deleteError);
      return NextResponse.json({ error: 'Failed to update module relationships' }, { status: 500 });
    }

    // 3. Create new relationships
    if (relationships && relationships.length > 0) {
      const relationshipsToInsert = relationships.map((rel: any) => ({
        module_id: id,
        filiere_id: rel.filiere_id,
        semester_id: rel.semester_id || null
      }));

      const { error: relationError } = await supabaseAdmin
        .from('module_filiere')
        .insert(relationshipsToInsert);

      if (relationError) {
        console.error('Error creating module relationships:', relationError);
        // Continue anyway since the module was updated successfully
      }
    }

    // Fetch the complete module with relationships to return
    const { data: completeModule, error: fetchError } = await supabaseAdmin
      .from('modules')
      .select(`
        id,
        name,
        description,
        created_at,
        module_filiere (
          id,
          filiere_id,
          semester_id
        )
      `)
      .eq('id', id)
      .single();
      
    if (fetchError) {
      console.error('Error fetching updated module:', fetchError);
      return NextResponse.json(module); // Return the simple module object
    }
    
    return NextResponse.json({
      ...completeModule,
      relationships: completeModule.module_filiere
    });
  } catch (error) {
    console.error('Error in modules PUT route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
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
    
    // Check if module is used in resources
    const { data: usedInResources, error: checkError } = await supabaseAdmin
      .from('resources')
      .select('id')
      .eq('module_id', id)
      .limit(1);
    
    if (checkError) throw checkError;
    
    if (usedInResources && usedInResources.length > 0) {
      return NextResponse.json(
        { message: 'Cannot delete module because it is used in one or more resources' },
        { status: 400 }
      );
    }

    // Delete related entries in module_filiere
    const { error: relationDeleteError } = await supabaseAdmin
      .from('module_filiere')
      .delete()
      .eq('module_id', id);

    if (relationDeleteError) throw relationDeleteError;

    // Delete the module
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