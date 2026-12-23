'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabase, configured } from '@/lib/supabase';

export async function signIn(form: FormData) {
  if (!configured) redirect('/login?error=setup');
  const provider = form.get('provider') === 'facebook' ? 'facebook' : 'google';
  const origin = (await headers()).get('origin');
  const { data } = await (await supabase()).auth.signInWithOAuth({ provider, options: { redirectTo: `${origin}/auth/callback` } });
  redirect(data.url ?? '/login?error=auth');
}

export async function signOut() {
  await (await supabase()).auth.signOut();
  redirect('/');
}

export async function submitProject(form: FormData) {
  const db = await supabase();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/login');
  const text = (k: string, max: number) => String(form.get(k) ?? '').trim().slice(0, max);
  const row = { full_name: text('full_name', 100), business: text('business', 100), email: text('email', 200), service: text('service', 60), description: text('description', 3000), budget: text('budget', 50), file_path: null as string | null };
  if (!row.full_name || !row.email || !row.description) redirect('/dashboard?msg=missing');
  const file = form.get('file') as File | null;
  if (file && file.size) {
    if (file.size > 4_000_000 || !['image/png', 'image/jpeg', 'application/pdf'].includes(file.type)) redirect('/dashboard?msg=file');
    row.file_path = `${user.id}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    const { error } = await db.storage.from('references').upload(row.file_path, file);
    if (error) redirect('/dashboard?msg=error');
  }
  const { error } = await db.from('projects').insert(row);
  redirect(`/dashboard?msg=${error ? 'error' : 'sent'}`);
}
