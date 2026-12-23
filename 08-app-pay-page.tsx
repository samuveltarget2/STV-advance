import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { submitPayment, cancel } from './actions';
import Copy from './Copy';

const messages: Record<string, string> = { sent: 'Submitted. Status is Pending until verified.', invalid: 'Add the transaction reference and a PNG or JPG screenshot under 4 MB.', error: 'Could not submit. You may already have a pending request, used the free trial, or entered a reference twice.' };

export default async function Pay({ searchParams }: { searchParams: Promise<{ msg?: string; plan?: string }> }) {
  const db = await supabase();
  if (!(await db.auth.getUser()).data.user) redirect('/login');
  const { msg, plan } = await searchParams;
  const { data: { user } } = await db.auth.getUser();
  const [{ data: plans }, { data: s }, { data: history }] = await Promise.all([
    db.from('plans').select('*').order('price'),
    db.from('settings').select('*').single(),
    db.from('payments').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
  ]);
  const chosen = plans?.find(p => p.id === plan);
  return <main><section>
    <h2>Plans and payments</h2>
    <p role="status">{msg && messages[msg]}</p>
    <div className="buttons">{plans?.map(p => <a key={p.id} href={`/pay?plan=${p.id}`}>{p.name} ₹{p.price}</a>)}</div>
    {chosen && (chosen.price > 0 && !s?.payment_id ? <p>Payments are not open yet.</p> : <form action={submitPayment}>
      <input type="hidden" name="plan" value={chosen.id} />
      <p>{chosen.name}: pay ₹{chosen.price}</p>
      {chosen.price > 0 && <>
        <img src={(await db.from('site').select('data').single()).data?.data?.qr_url || '/assets/payment-qr.jpeg'} alt="Payment QR code" style={{ width: 280, margin: 'auto' }} />
        <p>{s!.payment_id}</p><Copy text={s!.payment_id} />
        <p>{s!.instructions}</p>
        <input name="txn_ref" placeholder="Transaction reference (UTR)" required minLength={6} maxLength={50} />
        <input name="proof" type="file" accept=".png,.jpg,.jpeg" required />
      </>}
      <button>{chosen.price > 0 ? 'Submit for verification' : 'Request free trial'}</button>
    </form>)}
    <h2>History</h2>
    {history?.map(h => <form key={h.id} action={cancel}>
      <p>{h.plan_id} · ₹{h.amount} · {h.status}{h.ends_at && ` · valid ${new Date(h.starts_at).toLocaleDateString('en-IN')} to ${new Date(h.ends_at).toLocaleDateString('en-IN')}`}</p>
      {h.plan_id !== 'trial' && ['Pending', 'Approved'].includes(h.status) && <><input type="hidden" name="id" value={h.id} /><button>Cancel</button></>}
    </form>)}
    <a href="/dashboard">Back to dashboard</a>
  </section></main>;
}
