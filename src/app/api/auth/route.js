import { NextResponse } from 'next/server';

export async function POST(req) {
  const body = await req.json();
  const validPassword = process.env.ADMIN_PASSWORD;

  if (body.password === validPassword) {
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 });
}
