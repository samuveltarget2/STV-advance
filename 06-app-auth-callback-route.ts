import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get('code');
  const ok = code && !(await (await supabase()).auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? '/dashboard' : '/login?error=auth', req.url));
}
