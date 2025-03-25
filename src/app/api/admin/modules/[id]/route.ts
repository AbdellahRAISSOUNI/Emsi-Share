import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET specific module by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const moduleId = params.id;
    const supabase = createAdminClient();
    
    // Get module data
    const { data: module, error: moduleError } = await supabase
      .from('modules')
      .select('id, name, description, created_at')
      .eq('id', moduleId)
      .single();
      
    if (moduleError) {
      if (moduleError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Module not found' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Failed to fetch module' }, { status: 500 });
    }
    
    // Get relationships with filiere and semester details
    const { data: relationships, error: relError } = await supabase
      .from('module_filiere')
      .select(`
        id,
        filiere_id,
        semester_id,
        filieres:filiere_id (id, name),
        semesters:semester_id (id, name)
      `)
      .eq('module_id', moduleId);
      
    if (relError) {
      console.error('Error fetching module relationships:', relError);
      // Continue with module data even if relationships fetch fails
    }
    
    // Extract filieres from relationships for convenience
    const filieres = relationships
      ? relationships
          .filter((rel: any) => rel.filieres)
          .map((rel: any) => rel.filieres)
          .filter((f: any, i: number, self: any[]) => 
            self.findIndex((t: any) => t.id === f.id) === i
          ) // Remove duplicates
      : [];
    
    // Count resources using this module
    const { count, error: countError } = await supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('module_id', moduleId);
      
    if (countError) {
      console.error('Error counting resources:', countError);
      // Continue with module data even if count fails
    }
    
    return NextResponse.json({
      ...module,
      relationships: relationships || [],
      filieres,
      resourceCount: count || 0
    });
  } catch (error) {
    console.error('Error in module GET route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const moduleId = params.id;
    const { name, description, relationships } = await request.json();
    
    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Module name is required' }, { status: 400 });
    }
    
    const supabase = createAdminClient();
    
    // Update module
    const { data: module, error: moduleError } = await supabase
      .from('modules')
      .update({ name, description })
      .eq('id', moduleId)
      .select()
      .single();
      
    if (moduleError) {
      console.error('Error updating module:', moduleError);
      return NextResponse.json({ error: 'Failed to update module' }, { status: 500 });
    }
    
    // Handle relationships if provided
    if (relationships) {
      // Delete existing relationships
      const { error: deleteError } = await supabase
        .from('module_filiere')
        .delete()
        .eq('module_id', moduleId);
        
      if (deleteError) {
        console.error('Error deleting module relationships:', deleteError);
        return NextResponse.json({ error: 'Failed to update module relationships' }, { status: 500 });
      }
      
      // Add new relationships if any
      if (relationships.length > 0) {
        const relationshipsToInsert = relationships.map((rel: any) => ({
          module_id: moduleId,
          filiere_id: rel.filiere_id,
          semester_id: rel.semester_id || null
        }));
        
        const { error: insertError } = await supabase
          .from('module_filiere')
          .insert(relationshipsToInsert);
          
        if (insertError) {
          console.error('Error creating module relationships:', insertError);
          return NextResponse.json({ error: 'Failed to update module relationships' }, { status: 500 });
        }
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
      .eq('id', moduleId)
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
    console.error('Error in module PUT route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const moduleId = params.id;
    const supabase = createAdminClient();
    
    // Check if there are resources using this module
    const { count, error: countError } = await supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('module_id', moduleId);
      
    if (countError) {
      console.error('Error counting resources:', countError);
      return NextResponse.json({ error: 'Failed to check module usage' }, { status: 500 });
    }
    
    // Optional: Prevent deletion if module is in use
    // Uncomment if you want to add this restriction
    /*
    if (count && count > 0) {
      return NextResponse.json({ 
        error: `Cannot delete module that is used by ${count} resources` 
      }, { status: 400 });
    }
    */
    
    // Delete relationships first (foreign key constraint)
    const { error: relError } = await supabase
      .from('module_filiere')
      .delete()
      .eq('module_id', moduleId);
      
    if (relError) {
      console.error('Error deleting module relationships:', relError);
      return NextResponse.json({ error: 'Failed to delete module relationships' }, { status: 500 });
    }
    
    // Now delete the module
    const { error: moduleError } = await supabase
      .from('modules')
      .delete()
      .eq('id', moduleId);
      
    if (moduleError) {
      console.error('Error deleting module:', moduleError);
      return NextResponse.json({ error: 'Failed to delete module' }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in module DELETE route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 