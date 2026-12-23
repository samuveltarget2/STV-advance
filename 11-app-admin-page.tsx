import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { review, saveSettings } from '../pay/actions';

export default async function Admin() {
  const db = await supabase();
  if (!(await db.rpc('is_admin')).data) notFound();
  const [{ data: s }, { data: pending }] = await Promise.all([
    db.from('settings').select('*').single(),
    db.from('payments').select('*').eq('status', 'Pending').order('created_at'),
  ]);
  const rows = await Promise.all((pending ?? []).map(async p => ({ ...p, url: p.proof_path ? (await db.storage.from('references').createSignedUrl(p.proof_path, 600)).data?.signedUrl : null })));
  return <main><section>
    <h2>Owner panel</h2>
    <form action={saveSettings}>
      <input name="payment_id" defaultValue={s?.payment_id} placeholder="Payment (UPI) ID" />
      <textarea name="instructions" defaultValue={s?.instructions} placeholder="Payment instructions" />
      <button>Save</button>
    </form>
    <h2>Pending requests</h2>
    <p>Check your bank or payment app history before approving. Screenshots can be faked.</p>
    {rows.map(p => <form key={p.id} action={review}>
      <p>{p.plan_id} · ₹{p.amount} · {p.txn_ref} {p.url && <a href={p.url} target="_blank">View proof</a>}</p>
      <input type="hidden" name="id" value={p.id} />
      <button name="status" value="Approved">Approve</button>
      <button name="status" value="Rejected">Reject</button>
    </form>)}
  </section></main>;
}
