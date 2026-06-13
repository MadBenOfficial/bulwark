'use client';

import { motion } from 'framer-motion';
import { HeroCanvas } from './HeroCanvas';
import { ArrowDown, ExternalLink, Plus } from './Icons';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';
import { shortAddr } from '@/lib/format';
import type { Stats } from '@/lib/contract';

interface HeroProps {
  stats: Stats | null;
  onSubmit: () => void;
  onBrowse: () => void;
}

export function Hero({ stats, onSubmit, onBrowse }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b-2 border-paper">
      <div className="absolute inset-0 opacity-90">
        <HeroCanvas />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-ink/40 to-ink" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 border-2 border-acid px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-acid"
        >
          <span className="h-2 w-2 animate-pulsechip bg-acid" />
          Live on GenLayer Bradbury
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="mt-6 max-w-4xl font-display display-tight text-[2.6rem] leading-[0.92] text-paper sm:text-6xl md:text-7xl"
        >
          Every DAO proposal{' '}
          <span
            className="text-acid"
            style={{ textShadow: '5px 5px 0 #050505' }}
          >
            screened
          </span>{' '}
          by an AI auditor before it reaches a vote.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg"
        >
          Bulwark reads a proposal against a fixed, published risk taxonomy and returns a verdict,
          CLEAR, FLAGGED, or BLOCKED, settled by independent GenLayer validators. Hard-block
          categories like custody risk can never slip through. No deposits, only network fees.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <button
            onClick={onSubmit}
            className="group inline-flex items-center gap-2 border-2 border-paper bg-acid px-6 py-4 font-mono text-sm font-bold uppercase tracking-widest text-ink shadow-hard-paper transition-all hover:-translate-y-1 hover:shadow-[10px_10px_0_0_var(--paper)] active:translate-y-0 active:shadow-[2px_2px_0_0_var(--paper)]"
          >
            <Plus size={17} strokeWidth={3} />
            Submit a proposal
          </button>
          <button
            onClick={onBrowse}
            className="inline-flex items-center gap-2 border-2 border-paper bg-ink px-6 py-4 font-mono text-sm font-bold uppercase tracking-widest text-paper transition-all hover:bg-paper hover:text-ink"
          >
            View the registry
            <ArrowDown size={16} strokeWidth={3} />
          </button>
        </motion.div>

        {/* Status rendered as stamped bordered tags along a baseline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.26 }}
          className="mt-12 flex flex-wrap gap-3"
        >
          <StatTag label="Screened" value={stats ? String(stats.total) : '--'} />
          <StatTag label="Cleared" value={stats ? String(stats.cleared) : '--'} accent="acid" />
          <StatTag label="Flagged" value={stats ? String(stats.flagged) : '--'} accent="warn" />
          <StatTag label="Blocked" value={stats ? String(stats.blocked) : '--'} accent="danger" />
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border-2 border-line px-4 py-2 font-mono text-xs text-muted transition hover:border-acid hover:text-acid"
          >
            <span className="label-mono">Contract</span>
            <span className="tnum">{shortAddr(CONTRACT_ADDRESS)}</span>
            <ExternalLink size={12} />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function StatTag({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: 'acid' | 'warn' | 'danger';
}) {
  const color =
    accent === 'acid'
      ? 'border-acid text-acid'
      : accent === 'warn'
        ? 'border-warn text-warn'
        : accent === 'danger'
          ? 'border-danger text-danger'
          : 'border-paper text-paper';
  return (
    <div className={`flex items-baseline gap-2 border-2 bg-ink px-4 py-2 ${color}`}>
      <span className="font-display text-2xl tnum">{value}</span>
      <span className="font-mono text-[10px] uppercase tracking-widest">{label}</span>
    </div>
  );
}
