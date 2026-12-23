import { supabase } from '@/lib/supabase';
import { redirect } from 'next/navigation';
import { signOut, submitProject } from '../actions';

const messages: Record<string, string> = { sent: 'Project submitted.', missing: 'Please fill in the required fields.', file: 'Use a PNG, JPG or PDF under 4 MB.', error: 'Could not save. Please try again later.' };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const db = await supabase();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/login');
  const { msg } = await searchParams;
  const { data: projects } = await db.from('projects').select('id, service, business, status, created_at').eq('user_id', user.id).order('created_at', { ascending: false });
  return <main><section>
    <h2>Welcome to STV-Advance.</h2>
    <p>Your creative journey starts here.</p>
    <p role="status">{msg && messages[msg]}</p>
    <form action={submitProject}>
      <input name="full_name" placeholder="Full name" required maxLength={100} />
      <input name="business" placeholder="Business name" maxLength={100} />
      <input name="email" type="email" defaultValue={user.email} placeholder="Email" required />
      <select name="service">{['Logo Designing', 'Brand Identity', 'Instagram Ad Design', 'Facebook Ad Design', 'Promotional Posters', 'Campaign Management'].map(s => <option key={s}>{s}</option>)}</select>
      <textarea name="description" placeholder="Project description" rows={4} required maxLength={3000} />
      <input name="file" type="file" accept=".png,.jpg,.jpeg,.pdf" />
      <input name="budget" placeholder="Budget (optional)" maxLength={50} />
      <button>Submit project</button>
    </form>
    <p><a href="/pay">Subscription and payment history</a></p>
    <h2>Your projects</h2>
    {projects?.length ? projects.map(p => <p key={p.id}>{p.service} · {p.business} · {p.status} · {new Date(p.created_at).toLocaleDateString('en-IN')}</p>) : <p>No projects yet.</p>}
    <p>Support: <a href="mailto:vishnusiesta@gmail.com">vishnusiesta@gmail.com</a></p>
    <form action={signOut}><button>Log out</button></form>
  </section></main>;
}
