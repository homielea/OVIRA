import React from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource-variable/outfit';

export const Wordmark = ({ to, suffix }: { to: string; suffix?: string }) => (
  <Link
    to={to}
    className="inline-flex items-baseline gap-1 rounded font-display text-2xl font-bold tracking-tight text-ovira-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ovira-ink"
  >
    ovira
    <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-ovira-coral" />
    {suffix && <span className="ml-1 text-base font-medium text-ovira-muted">{suffix}</span>}
  </Link>
);

export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-ovira-coral-deep">{children}</p>
);

export const Headline = ({ children, accent }: { children: ReactNode; accent?: string }) => (
  <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ovira-ink sm:text-5xl">
    {children} {accent && <span className="text-ovira-coral">{accent}</span>}
  </h1>
);

export const Card = ({ children, title }: { children: ReactNode; title?: string }) => (
  <section className="space-y-3 rounded-3xl bg-ovira-lilac p-6">
    {title && <h2 className="font-display text-xl font-bold text-ovira-ink">{title}</h2>}
    <div className="space-y-3 text-ovira-muted">{children}</div>
  </section>
);

export const FooterNote = ({ children }: { children: ReactNode }) => (
  <footer className="mx-auto max-w-2xl border-t border-ovira-line px-4 py-6 text-xs text-ovira-muted print:hidden">{children}</footer>
);
