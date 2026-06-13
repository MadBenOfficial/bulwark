'use client';

import { motion } from 'framer-motion';
import { Copy, Check, ExternalLink } from './Icons';
import { TierGlyph } from './Icons';
import { tierMeta, riskBand, shortAddr } from '@/lib/format';
import { CATEGORY_LABEL } from '@/lib/taxonomy';
import { EXPLORER } from '@/lib/contract';
import type { Proposal } from '@/lib/contract';
import { useState } from 'react';

const TIER_COLOR: Record<string, string> = {
  CLEAR: 'var(--acid)',
  FLAGGED: 'var(--warn)',
  BLOCKED: 'var(--danger)',
};

export function ProposalRow({
  proposal,
  index,
  fresh,
}: {
  proposal: Proposal;
  index: number;
  fresh?: boolean;
}) {
  const meta = tierMeta(proposal.tier);
  const color = TIER_COLOR[proposal.tier] ?? 'var(--warn)';
  const [copied, setCopied] = useState(false);

  const copyAuthor = async () => {
    await navigator.clipboard.writeText(proposal.author);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35 }}
      className={`group relative border-2 border-paper bg-ink p-5 transition-all hover:-translate-y-1 hover:shadow-hard-paper md:p-6 ${
        fresh ? 'animate-flashin' : ''
      }`}
    >
      <div
        className="absolute left-0 top-0 h-full w-1.5"
        style={{ background: color }}
        aria-hidden
      />
      <div className="flex flex-col gap-4 pl-2 md:flex-row md:items-start md:gap-6">
        {/* Index + tier stamp */}
        <div className="flex shrink-0 items-center gap-3 md:w-44 md:flex-col md:items-start">
          <span className="font-mono text-xs text-muted tnum">
            #{String(index + 1).padStart(3, '0')}
          </span>
          <span
            className="stamp inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px]"
            style={{ color }}
          >
            <TierGlyph glyph={meta.glyph} size={13} />
            {meta.label}
          </span>
        </div>

        {/* Body */}
        <div className="min-w-0 flex-1">
          <h4 className="font-display display-tight text-lg text-paper md:text-xl">{proposal.title}</h4>
          <p className="mt-2 text-sm leading-relaxed text-muted">{proposal.body_excerpt}</p>

          {proposal.note && (
            <p className="mt-3 border-l-2 border-line pl-3 text-xs italic leading-relaxed text-paper/80">
              Auditor: {proposal.note}
            </p>
          )}

          {proposal.categories.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {proposal.categories.map((c) => (
                <span
                  key={c}
                  className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted"
                >
                  {CATEGORY_LABEL[c] ?? c}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <span className="label-mono">By</span>
            <button
              onClick={copyAuthor}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-paper hover:text-acid"
              title="Copy author address"
            >
              {shortAddr(proposal.author)}
              {copied ? <Check size={12} strokeWidth={3} /> : <Copy size={12} />}
            </button>
            <a
              href={`${EXPLORER}/address/${proposal.author}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-acid"
              aria-label="View author on explorer"
            >
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Risk meter */}
        <div className="shrink-0 md:w-44">
          <div className="flex items-baseline justify-between">
            <span className="label-mono">Risk</span>
            <span className="font-display text-2xl tnum" style={{ color }}>
              {proposal.risk}
            </span>
          </div>
          <div className="mt-1 h-2.5 w-full border-2 border-line bg-ink">
            <div
              className="h-full"
              style={{ width: `${Math.max(2, Math.min(100, proposal.risk))}%`, background: color }}
            />
          </div>
          <span className="mt-1 block font-mono text-[10px] uppercase tracking-widest text-muted">
            {riskBand(proposal.risk)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
