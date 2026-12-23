import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getSite } from '@/lib/site';
import { saveSite, savePlan, addWork, removeWork, setStaff } from './actions';

export default async function Owner() {
  const db = await supabase();
  if (!(await db.rpc('is_admin')).data) notFound();
  const { site, plans } = await getSite();
  const [{ data: work }, { data: staff }, { data: log }] = await Promise.all([
    db.from('portfolio').select('*'), db.from('staff').select('*'), db.from('audit_log').select('*').order('at', { ascending: false }).limit(20),
  ]);
  return <main><section>
    <h2>Website settings</h2>
    <p><a href="/admin">Payments</a> · <a href="/staff">Projects</a></p>
    <form action={saveSite}>
      {Object.entries(site).filter(([k]) => !k.endsWith('_url')).map(([k, v]) => <label key={k}>{k.replace('_', ' ')}<input name={k} defaultValue={v} type={['blue', 'gold', 'navy'].includes(k) ? 'color' : 'text'} /></label>)}
      <label>New logo<input type="file" name="logo" accept=".png,.jpg,.jpeg" /></label>
      <label>New payment QR<input type="file" name="qr" accept=".png,.jpg,.jpeg" /></label>
      <button>Save settings</button>
    </form>
    <h2>Plans</h2>
    {plans.map(p => <form key={p.id} action={savePlan}><input type="hidden" name="id" value={p.id} />
      <input name="name" defaultValue={p.name} /><input name="price" type="number" min={0} defaultValue={p.price} />
      <textarea name="features" defaultValue={p.features} placeholder="Deliverables and revisions" /><button>Save {p.id}</button></form>)}
    <h2>Portfolio</h2>
    <form action={addWork}><input name="brand" placeholder="Brand" required /><input name="line" placeholder="Headline" required /><input name="type" placeholder="Type" required /><input name="color" type="color" defaultValue="#1f4fd6" /><button>Add sample</button></form>
    {work?.map(w => <form key={w.id} action={removeWork}><input type="hidden" name="id" value={w.id} /><button>Remove {w.brand}</button></form>)}
    <h2>Staff</h2>
    <form action={setStaff}><input name="user_id" placeholder="Staff user ID from Supabase" required /><button>Add staff</button></form>
    {staff?.map(s => <form key={s.user_id} action={setStaff}><input type="hidden" name="user_id" value={s.user_id} /><button name="op" value="remove">Remove {s.user_id.slice(0, 8)}</button></form>)}
    <h2>Recent changes</h2>
    {log?.map(l => <p key={l.id}>{new Date(l.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · {l.table_name} · {l.action}</p>)}
  </section></main>;
}
