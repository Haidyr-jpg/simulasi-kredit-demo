import { NextResponse } from 'next/server';

export async function GET() {
    // This endpoint is called by Supabase after email confirmation
    // You can add logic here if you want to handle post-confirmation actions
    return NextResponse.redirect(process.env.NEXT_PUBLIC_BASE_URL || '/');
}
