'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { Site, Plan } from '@/lib/site';
import type { samples as Samples } from './samples';
import Extras from './Extras';
import { Services, Pricing, Contact } from './Sections';

const Scene = dynamic(() => import('./Scene'), { ssr: false });

export default function Home({ site, work: samples, plans }: { site: Site; work: typeof Samples; plans: Plan[] }) {
  const [three, setThree] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => setThree(window.matchMedia('(min-width: 800px) and (prefers-reduced-motion: no-preference)').matches), []);
  const move = (n: number) => setOpen(i => (i! + n + samples.length) % samples.length);
  return <main style={{ '--blue': site.blue, '--gold': site.gold, '--navy': site.navy } as React.CSSProperties}>
    <Extras />
    <header>
      <a href="#top" className={site.logo_url ? 'logo custom' : 'logo'}><img src={site.logo_url || '/assets/brand-logo.jpeg'} alt="STV Advance, 24x7 Support" /></a>
      <nav><a href="#work">Work</a><a href="#contact">Contact</a><a href="/login">Login</a></nav>
    </header>
    <section id="top" className="hero">
      <h1>{site.headline}<br /><span>{site.headline2}</span></h1>
      <p>{site.tagline}</p>
      <div className="buttons"><a href="#work" className="magnet">EXPLORE OUR WORK</a><a href="#contact" className="ghost magnet">START YOUR PROJECT</a></div>
      {!three && <div className="orb" />}
      {three && <div className="stage"><Scene items={samples} onPick={setOpen} /></div>}
    </section>
    <Services />
    <section id="work" className="reveal">
      <h2>Sample creatives</h2>
      <p>Demonstration designs, not client work. Tap one to preview.</p>
      <div className="grid">{samples.map((s, i) =>
        <button key={s.brand} className="card" style={{ background: s.color }} onClick={() => setOpen(i)}><b>{s.brand}</b>{s.line}<small>SAMPLE · {s.type}</small></button>)}
      </div>
    </section>
    <Pricing plans={plans} />
    <Contact site={site} />
    {open !== null && <div className="modal" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
      <div onClick={e => e.stopPropagation()}>
        <div className="card big" style={{ background: samples[open].color }}><b>{samples[open].brand}</b>{samples[open].line}<small>SAMPLE · {samples[open].type}</small></div>
        <div className="buttons"><button onClick={() => move(-1)}>Previous</button><button onClick={() => setOpen(null)}>Close</button><button onClick={() => move(1)}>Next</button></div>
      </div>
    </div>}
  </main>;
}
