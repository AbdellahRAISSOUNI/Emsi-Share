import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all academic years
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: academic_years, error } = await supabaseAdmin
      .from('academic_years')
      .select('*')
      .order('year_range');

    if (error) throw error;

    return NextResponse.json(academic_years);
  } catch (error) {
    console.error('Error fetching academic years:', error);
    return NextResponse.json(
      { message: 'Error fetching academic years' },
      { status: 500 }
    );
  }
}

// POST a new academic year
export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Validate the request data
    if (!data.year_range) {
      return NextResponse.json(
        { message: 'Year range is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the academic year already exists
    const { data: existingYear, error: checkError } = await supabaseAdmin
      .from('academic_years')
      .select('id')
      .eq('year_range', data.year_range)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (existingYear) {
      return NextResponse.json(
        { message: 'Academic year already exists' },
        { status: 409 }
      );
    }
    
    // Insert the new academic year
    const { data: newYear, error } = await supabaseAdmin
      .from('academic_years')
      .insert([{ year_range: data.year_range }])
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(newYear);
  } catch (error) {
    console.error('Error creating academic year:', error);
    return NextResponse.json(
      { message: 'Error creating academic year' },
      { status: 500 }
    );
  }
} 