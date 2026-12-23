'use server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';

async function session() {
  const db = await supabase();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/login');
  return { db, user };
}
export async function submitPayment(form: FormData) {
  const { db, user } = await session();
  const plan_id = String(form.get('plan'));
  let proof_path: string | null = null, txn_ref: string | null = null;
  if (plan_id !== 'trial') {
    const file = form.get('proof') as File | null;
    txn_ref = String(form.get('txn_ref') ?? '').trim().toUpperCase();
    if (!txn_ref || !file?.size || file.size > 4_000_000 || !['image/png', 'image/jpeg'].includes(file.type)) redirect('/pay?msg=invalid');
    proof_path = `${user.id}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    if ((await db.storage.from('references').upload(proof_path, file)).error) redirect('/pay?msg=error');
  }
  const { error } = await db.from('payments').insert({ plan_id, txn_ref, proof_path });
  redirect(`/pay?msg=${error ? 'error' : 'sent'}`);
}
export async function cancel(form: FormData) {
  const { db } = await session();
  await db.rpc('cancel_payment', { pid: String(form.get('id')) });
  redirect('/pay');
}
export async function review(form: FormData) {
  const { db } = await session();
  const status = form.get('status') === 'Approved' ? 'Approved' : 'Rejected';
  await db.from('payments').update({ status }).eq('id', String(form.get('id')));
  redirect('/admin');
}
export async function saveSettings(form: FormData) {
  const { db } = await session();
  await db.from('settings').update({ payment_id: String(form.get('payment_id')).trim().slice(0, 100), instructions: String(form.get('instructions')).slice(0, 500) }).eq('id', 1);
  redirect('/admin');
}
