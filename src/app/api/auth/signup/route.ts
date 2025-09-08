import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_BASE_URL + '/auth/callback',
      },
    });

    if (error) {
      console.error("Supabase signup error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.log("Supabase signup success:", data);
    return NextResponse.json({ message: 'Signup successful. Please check your email for confirmation.' });

  } catch (err: unknown) {
    console.error("Unexpected signup error:", err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
