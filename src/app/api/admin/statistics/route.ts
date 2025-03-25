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
      campusCount: 0,
      totalDownloads: 0,
      totalViews: 0
    };
    
    const resourceTypeStats: Record<string, number> = {};
    let recentActivity: any[] = [];
    
    // Fetch total user count - use a different approach to ensure accurate counts
    try {
      // First try using a full count
      const { data, error } = await supabase
        .from('users')
        .select('*');
      
      if (!error && data) {
        stats.userCount = data.length;
        console.log('User count:', data.length);
      }
    } catch (err) {
      console.error('Error fetching user count:', err);
    }
    
    // Fetch total resources count
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('*');
      
      if (!error && data) {
        stats.resourceCount = data.length;
        
        // Calculate total downloads and views from resources
        const totalDownloads = data.reduce((sum, resource) => sum + (resource.download_count || 0), 0);
        const totalViews = data.reduce((sum, resource) => sum + (resource.view_count || 0), 0);
        
        stats.totalDownloads = totalDownloads;
        stats.totalViews = totalViews;
      }
    } catch (err) {
      console.error('Error fetching resource count:', err);
    }
    
    // Fetch total filière count
    try {
      const { data, error } = await supabase
        .from('filieres')
        .select('*');
      
      if (!error && data) {
        stats.filiereCount = data.length;
      }
    } catch (err) {
      console.error('Error fetching filiere count:', err);
    }
    
    // Fetch total module count
    try {
      const { data, error } = await supabase
        .from('modules')
        .select('*');
      
      if (!error && data) {
        stats.moduleCount = data.length;
      }
    } catch (err) {
      console.error('Error fetching module count:', err);
    }
    
    // Fetch resource type count
    try {
      const { data, error } = await supabase
        .from('resource_types')
        .select('*');
      
      if (!error && data) {
        stats.resourceTypeCount = data.length;
      }
    } catch (err) {
      console.error('Error fetching resource type count:', err);
    }
    
    // Fetch campus count
    try {
      const { data, error } = await supabase
        .from('campuses')
        .select('*');
      
      if (!error && data) {
        stats.campusCount = data.length;
      }
    } catch (err) {
      console.error('Error fetching campus count:', err);
    }
    
    // Fetch recent activity (last 10 uploads)
    try {
      const { data, error } = await supabase
        .from('resources')
        .select(`
          id,
          title,
          user_id,
          created_at,
          download_count,
          view_count,
          users:user_id (
            first_name,
            last_name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (!error && data) {
        recentActivity = data;
      }
    } catch (err) {
      console.error('Error fetching recent activity:', err);
    }
    
    // Get resource type distribution
    try {
      // Get resource types
      const { data: resourceTypes, error: resourceTypesError } = await supabase
        .from('resource_types')
        .select('id, name');
        
      if (!resourceTypesError && resourceTypes) {
        // Initialize resource type stats
        resourceTypes.forEach(type => {
          resourceTypeStats[type.name] = 0;
        });
        
        // Get resources
        const { data: resources, error: resourcesError } = await supabase
          .from('resources')
          .select('resource_type_id');
          
        if (!resourcesError && resources) {
          // Count resources by type
          resources.forEach(resource => {
            const resourceType = resourceTypes.find(type => type.id === resource.resource_type_id);
            if (resourceType) {
              resourceTypeStats[resourceType.name]++;
            }
          });
        }
      }
    } catch (err) {
      console.error('Error processing resource type stats:', err);
    }
    
    // Fetch user roles distribution
    let userRolesStats: Record<string, number> = {};
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role');
        
      if (!error && data) {
        // Count users by role
        userRolesStats = data.reduce((acc, user) => {
          const role = user.role || 'unknown';
          acc[role] = (acc[role] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
      }
    } catch (err) {
      console.error('Error fetching user roles distribution:', err);
    }
    
    // Fetch upload statistics by month (last 6 months)
    let uploadsByMonth: any[] = [];
    try {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      const { data, error } = await supabase
        .from('resources')
        .select('created_at')
        .gte('created_at', sixMonthsAgo.toISOString());
        
      if (!error && data) {
        // Group uploads by month
        const uploadCounts: Record<string, number> = {};
        data.forEach(resource => {
          const date = new Date(resource.created_at);
          const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          uploadCounts[yearMonth] = (uploadCounts[yearMonth] || 0) + 1;
        });
        
        // Create sorted array of last 6 months
        const months = [];
        for (let i = 0; i < 6; i++) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          months.unshift(yearMonth);
        }
        
        // Format data for chart
        uploadsByMonth = months.map(month => ({
          month: month,
          count: uploadCounts[month] || 0
        }));
      }
    } catch (err) {
      console.error('Error fetching uploads by month:', err);
    }
    
    // Fetch top resources by downloads
    let topResources: any[] = [];
    try {
      const { data, error } = await supabase
        .from('resources')
        .select(`
          id,
          title,
          download_count,
          view_count,
          users:user_id (
            first_name,
            last_name
          )
        `)
        .order('download_count', { ascending: false })
        .limit(5);
        
      if (!error && data) {
        topResources = data;
      }
    } catch (err) {
      console.error('Error fetching top resources:', err);
    }
    
    return NextResponse.json({ 
      stats,
      recentActivity,
      resourceTypeStats,
      userRolesStats,
      uploadsByMonth,
      topResources
    });
    
  } catch (error) {
    console.error('Statistics API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
} 