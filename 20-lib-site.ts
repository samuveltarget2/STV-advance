import { supabase, configured } from './supabase';
import { samples } from '@/components/samples';

export const defaults = {
  headline: 'TRANSFORM YOUR BRAND.', headline2: 'AMPLIFY YOUR BUSINESS.', tagline: 'Creative Identity. Powerful Advertising. Digital Excellence.',
  email: 'vishnusiesta@gmail.com', support_email: '', payment_email: '', phone: '', whatsapp: '', instagram: '', facebook: '', address: '',
  blue: '#1f4fd6', gold: '#d4af5a', navy: '#060e1d', logo_url: '', qr_url: '',
};
export type Site = typeof defaults;
export type Plan = { id: string; name: string; price: number; features: string };

export async function getSite() {
  let site: Site = defaults, work = samples;
  let plans: Plan[] = [{ id: 'trial', name: 'Free Trial', price: 0, features: 'One-time trial' }, { id: 'yearly', name: 'Yearly', price: 2999, features: 'Priority support' }, { id: 'monthly', name: 'Monthly', price: 199, features: 'Priority requests' }];
  if (configured) {
    const db = await supabase();
    const [s, w, p] = await Promise.all([db.from('site').select('data').single(), db.from('portfolio').select('*'), db.from('plans').select('*').order('price', { ascending: false })]);
    site = { ...defaults, ...(s.data?.data as Partial<Site>) };
    if (w.data?.length) work = w.data;
    if (p.data?.length) plans = p.data;
  }
  return { site, work, plans };
}
