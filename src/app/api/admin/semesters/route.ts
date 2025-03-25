import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

// GET all semesters
export async function GET() {
  try {
    const supabaseAdmin = createAdminClient();
    
    const { data: semesters, error } = await supabaseAdmin
      .from('semesters')
      .select('*')
      .order('name');

    if (error) throw error;

    return NextResponse.json(semesters);
  } catch (error) {
    console.error('Error fetching semesters:', error);
    return NextResponse.json(
      { message: 'Error fetching semesters' },
      { status: 500 }
    );
  }
}

// POST a new semester
export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Validate the request data
    if (!data.name) {
      return NextResponse.json(
        { message: 'Semester name is required' },
        { status: 400 }
      );
    }
    
    const supabaseAdmin = createAdminClient();
    
    // Check if the semester already exists
    const { data: existingSemester, error: checkError } = await supabaseAdmin
      .from('semesters')
      .select('id')
      .eq('name', data.name)
      .maybeSingle();
      
    if (checkError) throw checkError;
    
    if (existingSemester) {
      return NextResponse.json(
        { message: 'Semester already exists' },
        { status: 409 }
      );
    }
    
    // Insert the new semester
    const { data: newSemester, error } = await supabaseAdmin
      .from('semesters')
      .insert([{ name: data.name }])
      .select()
      .single();
      
    if (error) throw error;
    
    return NextResponse.json(newSemester);
  } catch (error) {
    console.error('Error creating semester:', error);
    return NextResponse.json(
      { message: 'Error creating semester' },
      { status: 500 }
    );
  }
} 