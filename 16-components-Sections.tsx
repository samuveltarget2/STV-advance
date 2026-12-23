'use client';
import { useState } from 'react';
import type { Site, Plan } from '@/lib/site';

const email = 'vishnusiesta@gmail.com';
const mail = (subject: string, body = '', to = email) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const services = [
  ['Logo Designing', 'A distinctive mark that works on screens, signs and print.'],
  ['Brand Identity', 'Colours, type and style rules that keep your brand consistent.'],
  ['Instagram Ad Design', 'Feed, Story and Reel creatives built to stop the scroll.'],
  ['Facebook Ad Design', 'Clear image and video ads with a strong call to action.'],
  ['Promotional Posters', 'Offer and event posters for print and social sharing.'],
  ['Campaign Management', 'Audience setup, budget tracking and regular result reports.'],
];

export function Services() {
  const [open, setOpen] = useState<string | null>(null);
  return <>
    <section className="reveal">
      <h2>WE BUILD BRANDS THAT GET NOTICED.</h2>
      <p>STV-Advance creates logos, brand identities and social media advertising for businesses.</p>
      <div className="grid">{services.map(([name, text]) =>
        <button key={name} className="tile" aria-expanded={open === name} onClick={() => setOpen(open === name ? null : name)}>
          <b>{name}</b><span>{open === name ? text : 'Tap for details'}</span>
        </button>)}
      </div>
    </section>
    <section className="reveal">
      <h2>Our process</h2>
      <ol className="grid">{['Discover', 'Design', 'Review', 'Deliver', 'Grow'].map((s, i) =>
        <li key={s} className="tile" style={{ transitionDelay: `${i * 0.12}s` }}><b>0{i + 1}</b>{s}</li>)}
      </ol>
    </section>
  </>;
}

export function Pricing({ plans }: { plans: Plan[] }) {
  return <section className="reveal">
    <h2>Pricing</h2>
    <p>Deliverables and terms are confirmed in writing before you pay.</p>
    <div className="grid">{plans.map(({ id, name: n, price, features }) =>
      <div key={id} className={id === 'yearly' ? 'tile featured' : 'tile'}>
        <b>{n}</b><strong>₹{price}</strong><span>{features}</span>
        <a className="magnet" href={`/pay?plan=${id}`}>Choose plan</a>
      </div>)}
    </div>
  </section>;
}

export function Contact({ site }: { site: Site }) {
  return <section id="contact" className="reveal">
    <h2>Start your project</h2>
    <p>This opens your email app with the message filled in.</p>
    <form onSubmit={e => {
      e.preventDefault();
      const d = new FormData(e.currentTarget);
      location.href = mail(`Project: ${d.get('service')}`, `Name: ${d.get('name')}\n\n${d.get('details')}`, site.email);
    }}>
      <input name="name" placeholder="Your name" required />
      <select name="service">{services.map(([n]) => <option key={n}>{n}</option>)}</select>
      <textarea name="details" placeholder="Tell us about your project" rows={4} required />
      <button className="magnet">Send enquiry</button>
    </form>
    <footer>STV-Advance · <a href={`mailto:${site.email}`}>{site.email}</a>
      {[site.support_email && `Support: ${site.support_email}`, site.payment_email && `Payments: ${site.payment_email}`, site.phone, site.whatsapp && `WhatsApp: ${site.whatsapp}`, site.address].filter(Boolean).map(x => <p key={x as string}>{x}</p>)}
      {site.instagram && <a href={site.instagram}>Instagram </a>}{site.facebook && <a href={site.facebook}>Facebook</a>}</footer>
  </section>;
}
