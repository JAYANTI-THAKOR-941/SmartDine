import { useEffect, useState } from 'react';
import { getHealth } from '../services/api.js';

const panels = [
  ['01', 'Customer', 'Scan a table QR and browse the digital menu.'],
  ['02', 'Kitchen', 'Manage incoming orders and preparation status.'],
  ['03', 'Waiter', 'Coordinate table service and guest requests.'],
  ['04', 'Cashier & POS', 'Manage billing and payment workflows.'],
  ['05', 'Restaurant admin', 'Manage menus, staff, tables and reports.'],
  ['06', 'Super admin', 'Manage restaurants and platform operations.'],
];

export default function Home() {
  const [status, setStatus] = useState('Checking API…');
  useEffect(() => {
    const controller = new AbortController();
    getHealth(controller.signal)
      .then(data => setStatus(data.database === 'connected' ? 'API & database connected' : 'Database unavailable'))
      .catch(error => { if (error.name !== 'AbortError') setStatus('API unavailable'); });
    return () => controller.abort();
  }, []);

  return <div className="min-h-screen bg-[#fff7ed] text-[#111827]">
    <header className="border-b border-black/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5">
        <a href="/" className="text-2xl font-black tracking-tight text-[#172b24]">Smart<span className="text-[#c2410c]">Dine</span></a>
        <span role="status" className="rounded-full border border-black/10 px-4 py-2 text-sm">{status}</span>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-6 py-10 md:py-16">
      <section className="rounded-3xl bg-[#172b24] px-7 py-12 text-white md:px-14 md:py-20">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-orange-300">Restaurant automation platform</p>
        <h1 className="max-w-2xl text-4xl font-black tracking-tight md:text-6xl">Scan. Order. Enjoy.</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">A smarter way to connect guests, restaurant teams and business operations.</p>
        <span className="mt-7 inline-block rounded-full bg-white/10 px-4 py-2 text-sm">Development preview · Phase 1</span>
      </section>
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Platform modules</h2>
        <p className="mt-2 text-slate-600">Planned functionality — these modules are not yet implemented.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {panels.map(([number, title, description]) => <article key={number} className="rounded-2xl border border-black/10 bg-white p-6">
            <span className="text-sm font-bold text-[#c2410c]">{number}</span>
            <h3 className="mt-3 text-xl font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
          </article>)}
        </div>
      </section>
    </main>
    <footer className="mx-auto max-w-6xl px-6 py-8 text-sm text-slate-600">SmartDine · Project foundation</footer>
  </div>;
}
