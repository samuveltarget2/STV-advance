import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { manageProject } from '../owner/actions';

export default async function Staff() {
  const db = await supabase();
  const uid = (await db.auth.getUser()).data.user?.id;
  const owner = !!(await db.rpc('is_admin')).data;
  const { data: team } = await db.from('staff').select('*');
  const { data: me } = owner ? { data: true } : await db.rpc('is_staff');
  if (!me) notFound();
  let q = db.from('projects').select('*').order('created_at', { ascending: false });
  if (!owner) q = q.eq('assigned_to', uid!);
  const { data: projects } = await q;
  return <main><section>
    <h2>Projects</h2>
    {projects?.map(p => <form key={p.id} action={manageProject}>
      <p><b>{p.service}</b> · {p.full_name} · <a href={`mailto:${p.email}`}>{p.email}</a></p><p>{p.description}</p>
      <input type="hidden" name="id" value={p.id} />
      <select name="status" defaultValue={p.status}>{['Submitted', 'In progress', 'In review', 'Delivered'].map(s => <option key={s}>{s}</option>)}</select>
      {owner && <select name="assignee" defaultValue={p.assigned_to ?? ''}><option value="">Unassigned</option>{team?.map(t => <option key={t.user_id} value={t.user_id}>{t.user_id.slice(0, 8)}</option>)}</select>}
      <button>Update</button>
    </form>)}
  </section></main>;
}
