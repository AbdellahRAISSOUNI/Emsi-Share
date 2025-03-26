import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    // Get all campuses with complete data
    const { data: campuses, error: campusError } = await supabaseAdmin
      .from('campuses')
      .select('id, name, description, ville, location')
      .order('name');

    if (campusError) throw campusError;

    // Get all filieres with descriptions
    const { data: filieres, error: filiereError } = await supabaseAdmin
      .from('filieres')
      .select('id, name, description')
      .order('name');

    if (filiereError) throw filiereError;

    // Get all semesters
    const { data: semesters, error: semesterError } = await supabaseAdmin
      .from('semesters')
      .select('id, name')
      .order('name');

    if (semesterError) throw semesterError;

    // Get all modules with complete data
    const { data: modules, error: moduleError } = await supabaseAdmin
      .from('modules')
      .select('id, name, description')
      .order('name');

    if (moduleError) throw moduleError;

    // Get module-filiere-semester relationships with actual connections
    const { data: moduleFiliere, error: moduleFilierError } = await supabaseAdmin
      .from('module_filiere')
      .select('id, module_id, filiere_id, semester_id');

    if (moduleFilierError) throw moduleFilierError;

    // Get actual resources with all relevant IDs for proper counting
    const { data: resources, error: resourceError } = await supabaseAdmin
      .from('resources')
      .select('id, campus_id, filiere_id, module_id, semester_id, title');

    if (resourceError) throw resourceError;

    // Get user profiles for user counting with actual campus and filiere associations
    const { data: profiles, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, first_name, last_name, campus_id, filiere_id');

    if (profileError) throw profileError;

    // More precise counting of resources by entity
    const resourcesByEntity = {
      campus: {} as Record<string, number>,
      filiere: {} as Record<string, number>,
      semester: {} as Record<string, number>,
      module: {} as Record<string, number>
    };

    resources?.forEach(resource => {
      if (resource.campus_id) {
        resourcesByEntity.campus[resource.campus_id] = (resourcesByEntity.campus[resource.campus_id] || 0) + 1;
      }
      if (resource.filiere_id) {
        resourcesByEntity.filiere[resource.filiere_id] = (resourcesByEntity.filiere[resource.filiere_id] || 0) + 1;
      }
      if (resource.semester_id) {
        resourcesByEntity.semester[resource.semester_id] = (resourcesByEntity.semester[resource.semester_id] || 0) + 1;
      }
      if (resource.module_id) {
        resourcesByEntity.module[resource.module_id] = (resourcesByEntity.module[resource.module_id] || 0) + 1;
      }
    });

    // Precise user counting by entity
    const usersByEntity = {
      campus: {} as Record<string, number>,
      filiere: {} as Record<string, number>
    };

    profiles?.forEach(profile => {
      if (profile.campus_id) {
        usersByEntity.campus[profile.campus_id] = (usersByEntity.campus[profile.campus_id] || 0) + 1;
      }
      if (profile.filiere_id) {
        usersByEntity.filiere[profile.filiere_id] = (usersByEntity.filiere[profile.filiere_id] || 0) + 1;
      }
    });

    // Create mapping of which modules belong to which filiere-semester combinations
    const moduleBySemesterAndFiliere: Record<string, Record<string, string[]>> = {};
    
    moduleFiliere?.forEach(relation => {
      if (!relation.filiere_id || !relation.semester_id || !relation.module_id) return;
      
      if (!moduleBySemesterAndFiliere[relation.filiere_id]) {
        moduleBySemesterAndFiliere[relation.filiere_id] = {};
      }
      
      if (!moduleBySemesterAndFiliere[relation.filiere_id][relation.semester_id]) {
        moduleBySemesterAndFiliere[relation.filiere_id][relation.semester_id] = [];
      }
      
      moduleBySemesterAndFiliere[relation.filiere_id][relation.semester_id].push(relation.module_id);
    });

    // Create accurate resource count total calculations
    const totalResourcesCount = resources?.length || 0;
    const totalUsersCount = profiles?.length || 0;

    // Build the hierarchical tree structure with proper relationships
    const tree = campuses?.map(campus => {
      // Get filières that have users or resources associated with this campus
      const relevantFiliereIds = new Set([
        ...Object.keys(usersByEntity.filiere).filter(filiereId => 
          profiles?.some(p => p.campus_id === campus.id && p.filiere_id === filiereId)
        ),
        ...Object.keys(resourcesByEntity.filiere).filter(filiereId => 
          resources?.some(r => r.campus_id === campus.id && r.filiere_id === filiereId)
        )
      ]);

      // Map filières that are relevant to this campus
      const campusFilieres = filieres
        ?.filter(filiere => {
          // Include all filières for non-filtered view
          return true;
        })
        .map(filiere => {
          // Find all semesters that have modules for this filière
          const relevantSemesterIds = moduleBySemesterAndFiliere[filiere.id] 
            ? Object.keys(moduleBySemesterAndFiliere[filiere.id])
            : [];

          const filiereSemesters = semesters
            ?.filter(semester => relevantSemesterIds.includes(semester.id))
            .map(semester => {
              // Get module IDs for this filière-semester combination
              const moduleIds = moduleBySemesterAndFiliere[filiere.id]?.[semester.id] || [];
              
              // Get actual module objects with resource counts
              const semesterModules = modules
                ?.filter(module => moduleIds.includes(module.id))
                .map(module => ({
                  ...module,
                  resource_count: resourcesByEntity.module[module.id] || 0
                }));

              return {
                ...semester,
                resource_count: resourcesByEntity.semester[semester.id] || 0,
                modules: semesterModules || []
              };
            })
            // Only include semesters with at least one module
            .filter(semester => semester.modules && semester.modules.length > 0);

          return {
            ...filiere,
            resource_count: resourcesByEntity.filiere[filiere.id] || 0,
            user_count: usersByEntity.filiere[filiere.id] || 0,
            semesters: filiereSemesters || [],
            // Is this filière relevant to this campus
            relevance_to_campus: relevantFiliereIds.has(filiere.id)
          };
        })
        // Sort by relevance to campus first, then by name
        .sort((a, b) => {
          if (a.relevance_to_campus && !b.relevance_to_campus) return -1;
          if (!a.relevance_to_campus && b.relevance_to_campus) return 1;
          return a.name.localeCompare(b.name);
        });

      return {
        ...campus,
        resource_count: resourcesByEntity.campus[campus.id] || 0,
        user_count: usersByEntity.campus[campus.id] || 0,
        filieres: campusFilieres || []
      };
    });

    // Provide enriched flat entities lists for filtering and statistics
    const enrichedCampuses = campuses?.map(campus => ({
      ...campus,
      resource_count: resourcesByEntity.campus[campus.id] || 0,
      user_count: usersByEntity.campus[campus.id] || 0
    }));

    const enrichedFilieres = filieres?.map(filiere => ({
      ...filiere,
      resource_count: resourcesByEntity.filiere[filiere.id] || 0,
      user_count: usersByEntity.filiere[filiere.id] || 0,
      semester_count: Object.keys(moduleBySemesterAndFiliere[filiere.id] || {}).length
    }));

    const enrichedSemesters = semesters?.map(semester => ({
      ...semester,
      resource_count: resourcesByEntity.semester[semester.id] || 0,
      module_count: moduleFiliere?.filter(mf => mf.semester_id === semester.id)
        .map(mf => mf.module_id)
        .filter((v, i, a) => a.indexOf(v) === i).length
    }));

    const enrichedModules = modules?.map(module => ({
      ...module,
      resource_count: resourcesByEntity.module[module.id] || 0,
      filiere_ids: moduleFiliere
        ?.filter(mf => mf.module_id === module.id)
        .map(mf => mf.filiere_id)
        .filter((v, i, a) => a.indexOf(v) === i) || []
    }));

    return NextResponse.json({
      tree,
      entities: {
        campuses: enrichedCampuses,
        filieres: enrichedFilieres,
        semesters: enrichedSemesters,
        modules: enrichedModules
      },
      stats: {
        total_resources: totalResourcesCount,
        total_users: totalUsersCount,
      }
    });
  } catch (error) {
    console.error('Error fetching academic tree:', error);
    return NextResponse.json(
      { message: 'Error fetching academic tree' },
      { status: 500 }
    );
  }
} 