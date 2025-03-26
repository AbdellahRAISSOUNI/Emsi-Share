import { createAdminClient } from '@/lib/adminSupabase';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = createAdminClient();
    
    // First, check if we have essential related data
    
    // 1. Get a user to associate resources with
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
    
    if (usersError || !users || users.length === 0) {
      return NextResponse.json({ error: 'No users found to associate resources with' }, { status: 400 });
    }
    
    // 2. Get resource types
    const { data: resourceTypes, error: resourceTypesError } = await supabase
      .from('resource_types')
      .select('id, name');
    
    if (resourceTypesError || !resourceTypes || resourceTypes.length === 0) {
      return NextResponse.json({ error: 'No resource types found' }, { status: 400 });
    }
    
    // 3. Get modules
    const { data: modules, error: modulesError } = await supabase
      .from('modules')
      .select('id, name');
    
    if (modulesError || !modules || modules.length === 0) {
      return NextResponse.json({ error: 'No modules found' }, { status: 400 });
    }
    
    // 4. Get filières
    const { data: filieres, error: filieresError } = await supabase
      .from('filieres')
      .select('id, name');
    
    if (filieresError || !filieres || filieres.length === 0) {
      return NextResponse.json({ error: 'No filières found' }, { status: 400 });
    }
    
    // Create sample resources
    const sampleResources = [
      {
        title: 'Introduction to Computer Science',
        description: 'Fundamental concepts of computer science',
        user_id: users[0].id,
        resource_type_id: resourceTypes.find(rt => rt.name === 'Cours')?.id || resourceTypes[0].id,
        module_id: modules[0].id,
        filiere_id: filieres[0].id,
        created_at: new Date().toISOString()
      },
      {
        title: 'Data Structures Practice',
        description: 'Exercises on arrays, linked lists, and trees',
        user_id: users[0].id,
        resource_type_id: resourceTypes.find(rt => rt.name === 'TD')?.id || resourceTypes[0].id,
        module_id: modules[0].id,
        filiere_id: filieres[0].id,
        created_at: new Date().toISOString()
      },
      {
        title: 'Algorithm Workshop',
        description: 'Implementation of sorting and searching algorithms',
        user_id: users[0].id,
        resource_type_id: resourceTypes.find(rt => rt.name === 'TP')?.id || resourceTypes[0].id,
        module_id: modules[1]?.id || modules[0].id,
        filiere_id: filieres[0].id,
        created_at: new Date().toISOString()
      },
      {
        title: 'Database Management Systems',
        description: 'Introduction to SQL and relational databases',
        user_id: users[0].id,
        resource_type_id: resourceTypes.find(rt => rt.name === 'Cours')?.id || resourceTypes[0].id,
        module_id: modules[1]?.id || modules[0].id,
        filiere_id: filieres[1]?.id || filieres[0].id,
        created_at: new Date().toISOString()
      },
      {
        title: 'Web Development Basics',
        description: 'HTML, CSS, and JavaScript fundamentals',
        user_id: users[0].id,
        resource_type_id: resourceTypes.find(rt => rt.name === 'Cours')?.id || resourceTypes[0].id,
        module_id: modules[2]?.id || modules[0].id,
        filiere_id: filieres[1]?.id || filieres[0].id,
        created_at: new Date().toISOString()
      }
    ];
    
    // Insert the sample resources
    const { data, error } = await supabase
      .from('resources')
      .insert(sampleResources)
      .select();
    
    if (error) {
      console.error('Error creating sample resources:', error);
      return NextResponse.json({ error: 'Failed to create sample resources' }, { status: 500 });
    }
    
    return NextResponse.json({
      message: `Successfully created ${data.length} sample resources`,
      data
    });
    
  } catch (err) {
    console.error('Error seeding resources:', err);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
} 