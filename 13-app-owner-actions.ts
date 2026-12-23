'use server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { defaults } from '@/lib/site';

const str = (f: FormData, k: string, n = 300) => String(f.get(k) ?? '').trim().slice(0, n);

export async function saveSite(f: FormData) {
  const db = await supabase();
  const old = (await db.from('site').select('data').single()).data?.data ?? {};
  const data: Record<string, string> = { ...old };
  for (const k of Object.keys(defaults)) if (f.has(k)) data[k] = str(f, k);
  for (const k of ['instagram', 'facebook']) if (data[k] && !data[k].startsWith('https://')) data[k] = '';
  for (const k of ['logo', 'qr']) {
    const file = f.get(k) as File | null;
    if (!file?.size) continue;
    const path = `${k}-${crypto.randomUUID()}.${file.type === 'image/png' ? 'png' : 'jpg'}`;
    const { error } = await db.storage.from('brand').upload(path, file);
    if (!error) data[`${k}_url`] = db.storage.from('brand').getPublicUrl(path).data.publicUrl;
  }
  await db.from('site').update({ data }).eq('id', 1);
  redirect('/owner');
}
export async function savePlan(f: FormData) {
  const price = Math.max(0, Math.round(Number(f.get('price')) || 0));
  const id = str(f, 'id');
  await (await supabase()).from('plans').update({ name: str(f, 'name', 40), features: str(f, 'features'), price: id === 'trial' ? 0 : price }).eq('id', id);
  redirect('/owner');
}
export async function addWork(f: FormData) {
  await (await supabase()).from('portfolio').insert({ brand: str(f, 'brand', 30), line: str(f, 'line', 40), type: str(f, 'type', 30), color: str(f, 'color', 7) });
  redirect('/owner');
}
export async function removeWork(f: FormData) {
  await (await supabase()).from('portfolio').delete().eq('id', str(f, 'id'));
  redirect('/owner');
}
export async function setStaff(f: FormData) {
  const db = await supabase(), user_id = str(f, 'user_id');
  if (f.get('op') === 'remove') await db.from('staff').delete().eq('user_id', user_id);
  else await db.from('staff').insert({ user_id });
  redirect('/owner');
}
export async function manageProject(f: FormData) {
  await (await supabase()).rpc('manage_project', { pid: str(f, 'id'), new_status: str(f, 'status'), assignee: str(f, 'assignee') || null });
  redirect('/staff');
}
