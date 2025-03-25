import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/adminSupabase';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Validate inputs
    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Initialize Supabase admin client
    const supabaseAdmin = createAdminClient();

    // Check if admin exists with provided credentials
    const { data: adminData, error: adminError } = await supabaseAdmin
      .from('admins')
      .select('id, email, first_name, last_name')
      .eq('email', email)
      .eq('password', password) // In production, use proper password hashing
      .single();

    if (adminError || !adminData) {
      return NextResponse.json(
        { message: 'Invalid admin credentials' },
        { status: 401 }
      );
    }

    // Return admin data
    return NextResponse.json(adminData);
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
} 