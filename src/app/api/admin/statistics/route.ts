import { createAdminClient } from '@/lib/adminSupabase';
import { NextResponse } from 'next/server';

// Since we're getting a variety of data from Supabase with potential unknown structure,
// let's use a more flexible approach with try-catch blocks rather than type assertions

export async function GET() {
  try {
    const supabase = createAdminClient();
    
    // Initialize default stats
    const stats = {
      userCount: 0,
      resourceCount: 0,
      filiereCount: 0,
      moduleCount: 0,
      resourceTypeCount: 0,
      campusCount: 0
    };
    
    // Initialize additional data arrays
    let recentActivity: any[] = [];
    let resourceTypeDistribution: any[] = [];
    let moduleDistribution: any[] = [];
    
    // Fetch total user count from profiles table instead of users
    try {
      const { data, error, count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact' });
      
      if (!error) {
        stats.userCount = count || (data ? data.length : 0);
        console.log('User count from profiles:', stats.userCount);
      } else {
        console.error('Error fetching profiles:', error);
      }
    } catch (err) {
      console.error('Error fetching user count:', err);
    }
    
    // Fetch total resources count
    try {
      const { data, error, count } = await supabase
        .from('resources')
        .select('*', { count: 'exact' });
      
      if (!error) {
        stats.resourceCount = count || (data ? data.length : 0);
        console.log('Resource count:', stats.resourceCount);
      } else {
        console.error('Error fetching resource count:', error);
      }
    } catch (err) {
      console.error('Error fetching resource count:', err);
    }
    
    // Fetch total filière count
    try {
      const { data, error, count } = await supabase
        .from('filieres')
        .select('*', { count: 'exact' });
      
      if (!error) {
        stats.filiereCount = count || (data ? data.length : 0);
      }
    } catch (err) {
      console.error('Error fetching filiere count:', err);
    }
    
    // Fetch total module count
    try {
      const { data, error, count } = await supabase
        .from('modules')
        .select('*', { count: 'exact' });
      
      if (!error) {
        stats.moduleCount = count || (data ? data.length : 0);
      }
    } catch (err) {
      console.error('Error fetching module count:', err);
    }
    
    // Fetch resource type count
    try {
      const { data, error, count } = await supabase
        .from('resource_types')
        .select('*', { count: 'exact' });
      
      if (!error) {
        stats.resourceTypeCount = count || (data ? data.length : 0);
      }
    } catch (err) {
      console.error('Error fetching resource type count:', err);
    }
    
    // Fetch campus count
    try {
      const { data, error, count } = await supabase
        .from('campuses')
        .select('*', { count: 'exact' });
      
      if (!error) {
        stats.campusCount = count || (data ? data.length : 0);
      }
    } catch (err) {
      console.error('Error fetching campus count:', err);
    }
    
    // First let's check the resource schema to understand the relationship fields
    try {
      console.log('Checking resource schema...');
      
      // Get a single resource to inspect its structure
      const { data: sampleResource, error: sampleError } = await supabase
        .from('resources')
        .select('*')
        .limit(1)
        .single();
      
      if (sampleError) {
        console.error('Error fetching sample resource:', sampleError);
      } else if (sampleResource) {
        console.log('Sample resource fields:', Object.keys(sampleResource));
        
        // Check what foreign key fields we have
        const foreignKeyFields = [
          { name: 'user_id', exists: 'user_id' in sampleResource },
          { name: 'author_id', exists: 'author_id' in sampleResource },
          { name: 'resource_type_id', exists: 'resource_type_id' in sampleResource },
          { name: 'type_id', exists: 'type_id' in sampleResource },
          { name: 'module_id', exists: 'module_id' in sampleResource },
          { name: 'filiere_id', exists: 'filiere_id' in sampleResource }
        ];
        
        console.log('Foreign key fields:', foreignKeyFields.filter(f => f.exists).map(f => f.name));
      }
    } catch (err) {
      console.error('Error checking resource schema:', err);
    }
    
    // Fetch recent activity (last 10 uploads) with more details
    try {
      console.log('Fetching recent resources...');
      
      // Try a flexible approach to fetch resources with their relationships
      // based on the field names we might have in our schema
      const query = `
        id,
        title,
        description,
        created_at,
        user_id,
        author_id,
        resource_type_id,
        type_id,
        module_id,
        filiere_id,
        user:user_id (*),
        author:author_id (*),
        profile:user_id (*),
        profiles:user_id (*),
        resource_type:resource_type_id (*),
        resource_types:resource_type_id (*),
        type:type_id (*),
        module:module_id (*),
        modules:module_id (*),
        filiere:filiere_id (*),
        filieres:filiere_id (*)
      `;
      
      const { data, error } = await supabase
        .from('resources')
        .select(query)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (error) {
        console.error('Error fetching recent activity with relations:', error);
      } else {
        console.log(`Successfully fetched ${data?.length || 0} resources with relations`);
        
        if (data && data.length > 0) {
          // Log a sample resource to help debug the structure
          console.log('Sample resource with relations:', JSON.stringify(data[0], null, 2));
          
          // Map to expected format and ensure the structure is consistent
          recentActivity = data.map(item => {
            // Determine which relation fields are actually present
            const userProfile = item.profiles || item.profile || item.user || item.author || {};
            const resourceType = item.resource_types || item.resource_type || item.type || {};
            const module = item.modules || item.module || {};
            const filiere = item.filieres || item.filiere || {};
            
            return {
              id: item.id,
              title: item.title || 'Untitled Resource',
              description: item.description,
              created_at: item.created_at,
              // Map nested objects to expected format, with fallbacks for null values
              profiles: userProfile,
              resource_type: resourceType,
              module: module,
              filiere: filiere,
              // Keep the users field for backward compatibility
              users: userProfile
            };
          });
          
          console.log(`Processed ${recentActivity.length} resources for display`);
        } else {
          console.log('No resources found or resources data is empty');
        }
      }
    } catch (err) {
      console.error('Exception in fetching recent activity:', err);
    }
    
    // Fallback: If the relationships approach failed, try a direct approach
    if (recentActivity.length === 0) {
      try {
        console.log('Trying direct resource fetch without relations...');
        
        const { data, error } = await supabase
          .from('resources')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);
        
        if (error) {
          console.error('Error fetching resources directly:', error);
        } else if (data && data.length > 0) {
          console.log(`Successfully fetched ${data.length} basic resources`);
          
          // Create basic resource objects without relation data
          recentActivity = data.map(item => ({
            id: item.id,
            title: item.title || 'Untitled Resource',
            description: item.description,
            created_at: item.created_at,
            // Provide empty objects for relations so the UI doesn't break
            profiles: { first_name: "Unknown", last_name: "User" },
            resource_type: { name: "Unknown Type" },
            module: { name: "Unknown Module" },
            filiere: { name: "Unknown Filière" },
            users: { first_name: "Unknown", last_name: "User" }
          }));
          
          console.log('Created basic resource objects for display');
          
          // Fetch the relation data individually for each resource
          await Promise.all(recentActivity.map(async (resource, index) => {
            const resourceItem = data[index];
            
            // Try to fetch user details
            if (resourceItem.user_id) {
              const { data: userData } = await supabase
                .from('profiles')
                .select('first_name, last_name')
                .eq('id', resourceItem.user_id)
                .single();
                
              if (userData) {
                resource.profiles = userData;
                resource.users = userData;
              }
            }
            
            // Try to fetch resource type details
            if (resourceItem.resource_type_id) {
              const { data: typeData } = await supabase
                .from('resource_types')
                .select('name')
                .eq('id', resourceItem.resource_type_id)
                .single();
                
              if (typeData) {
                resource.resource_type = typeData;
              }
            }
            
            // Try to fetch module details
            if (resourceItem.module_id) {
              const { data: moduleData } = await supabase
                .from('modules')
                .select('name')
                .eq('id', resourceItem.module_id)
                .single();
                
              if (moduleData) {
                resource.module = moduleData;
              }
            }
            
            // Try to fetch filière details
            if (resourceItem.filiere_id) {
              const { data: filiereData } = await supabase
                .from('filieres')
                .select('name')
                .eq('id', resourceItem.filiere_id)
                .single();
                
              if (filiereData) {
                resource.filiere = filiereData;
              }
            }
          }));
          
          console.log('Enriched resources with relation data');
        }
      } catch (err) {
        console.error('Error in fallback resource fetching:', err);
      }
    }
    
    // Fetch resource type distribution
    try {
      const { data: resourceTypes, error: resourceTypesError } = await supabase
        .from('resource_types')
        .select('id, name');
      
      if (!resourceTypesError && resourceTypes) {
        // Get resource counts for each type
        const counts = await Promise.all(
          resourceTypes.map(async (type) => {
            const { count } = await supabase
              .from('resources')
              .select('*', { count: 'exact' })
              .eq('resource_type_id', type.id);
            
            return {
              name: type.name,
              count: count || 0
            };
          })
        );
        
        // Sort by count in descending order
        resourceTypeDistribution = counts.sort((a, b) => b.count - a.count);
      }
    } catch (err) {
      console.error('Error fetching resource type distribution:', err);
    }
    
    // Fetch module distribution
    try {
      const { data: modules, error: modulesError } = await supabase
        .from('modules')
        .select('id, name');
      
      if (!modulesError && modules) {
        // Get resource counts for each module
        const counts = await Promise.all(
          modules.map(async (module) => {
            const { count } = await supabase
              .from('resources')
              .select('*', { count: 'exact' })
              .eq('module_id', module.id);
            
            return {
              name: module.name,
              count: count || 0
            };
          })
        );
        
        // Sort by count in descending order and take top modules
        moduleDistribution = counts
          .filter(item => item.count > 0)
          .sort((a, b) => b.count - a.count)
          .slice(0, 8);
      }
    } catch (err) {
      console.error('Error fetching module distribution:', err);
    }
    
    // Log final output summary
    console.log(`Returning data with: ${recentActivity.length} recent resources, ${resourceTypeDistribution.length} resource types, ${moduleDistribution.length} modules`);
    
    return NextResponse.json({
      stats,
      recentActivity,
      resourceTypeDistribution,
      moduleDistribution
    });
    
  } catch (err) {
    console.error('Error generating statistics:', err);
    return NextResponse.json({ error: 'Failed to generate statistics' }, { status: 500 });
  }
} 