'use client';

import { motion } from 'framer-motion';
import { Loader2, ExternalLink, Check } from './Icons';
import { TierGlyph } from './Icons';
import { EXPLORER } from '@/lib/contract';
import { tierMeta } from '@/lib/format';
import { CATEGORY_LABEL } from '@/lib/taxonomy';
import type { TxStateShape } from '@/hooks/useTransaction';

const STAGES = [
  { key: 'submit', label: 'Submitted to network', match: ['PENDING', 'SUBMITTED'] },
  { key: 'draft', label: 'Leader drafting verdict', match: ['PROPOSING'] },
  { key: 'review', label: 'Validators re-running audit', match: ['COMMITTING', 'REVEALING'] },
  { key: 'seal', label: 'Sealing under consensus', match: ['ACCEPTED', 'FINALIZED'] },
];

function stageIndex(status: string): number {
  if (['ACCEPTED', 'FINALIZED'].includes(status)) return 3;
  if (['COMMITTING', 'REVEALING'].includes(status)) return 2;
  if (['PROPOSING'].includes(status)) return 1;
  return 0;
}

const TIER_COLOR: Record<string, string> = {
  CLEAR: 'var(--acid)',
  FLAGGED: 'var(--warn)',
  BLOCKED: 'var(--danger)',
};

export function ConsensusStage({ tx }: { tx: TxStateShape }) {
  const status = tx.liveStatus || 'PENDING';
  const active = stageIndex(status);
  const rotating = status === 'LEADER_TIMEOUT' || status === 'VALIDATORS_TIMEOUT';
  const draftTier = tx.draft?.tier ? String(tx.draft.tier).toUpperCase() : null;
  const draftColor = draftTier ? (TIER_COLOR[draftTier] ?? 'var(--warn)') : 'var(--paper)';

  return (
    <div className="px-6 py-8 md:px-10 md:py-10">
      <div className="flex items-center justify-between">
        <span className="label-mono">Consensus in progress</span>
        <span
          className="stamp px-2.5 py-1 text-[11px] text-acid"
          style={{ color: rotating ? 'var(--warn)' : 'var(--acid)' }}
        >
          {rotating ? 'Rotating leader' : status}
        </span>
      </div>

      {/* Animated centerpiece */}
      <div className="relative mx-auto mt-8 flex h-40 w-40 items-center justify-center">
        <motion.div
          className="absolute inset-0 border-2 border-acid"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-4 border-2 border-line"
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        />
        <Loader2 size={40} strokeWidth={2.5} className="animate-spin text-acid" />
      </div>

      {/* Stage rail */}
      <div className="mt-8 space-y-px border-2 border-line">
        {STAGES.map((s, i) => {
          const done = i < active || (active === 3 && i === 3);
          const current = i === active && active < 3;
          return (
            <div
              key={s.key}
              className={`flex items-center gap-3 px-4 py-3 ${
                current ? 'bg-acid/10' : ''
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 font-mono text-[11px] ${
                  done
                    ? 'border-acid bg-acid text-ink'
                    : current
                      ? 'border-acid text-acid'
                      : 'border-line text-muted'
                }`}
              >
                {done ? <Check size={13} strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={`font-mono text-xs uppercase tracking-wider ${
                  done || current ? 'text-paper' : 'text-muted'
                }`}
              >
                {s.label}
              </span>
              {current && <Loader2 size={13} className="ml-auto animate-spin text-acid" />}
            </div>
          );
        })}
      </div>

      {/* Leader draft preview */}
      {tx.draft && draftTier && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 border-2 border-line p-4"
        >
          <p className="label-mono">Leader draft, sealing under consensus</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="stamp inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px]" style={{ color: draftColor }}>
              <TierGlyph glyph={tierMeta(draftTier).glyph} size={12} />
              {draftTier}
            </span>
            {typeof tx.draft.risk === 'number' && (
              <span className="font-mono text-sm text-paper">Risk {tx.draft.risk}</span>
            )}
          </div>
          {tx.draft.note && <p className="mt-2 text-xs italic text-muted">{tx.draft.note}</p>}
          {Array.isArray(tx.draft.categories) && tx.draft.categories.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tx.draft.categories.map((c) => (
                <span
                  key={c}
                  className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-muted"
                >
                  {CATEGORY_LABEL[c] ?? c}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      <p className="mt-6 text-center text-xs leading-relaxed text-muted">
        An AI write on Bradbury takes one to five minutes. Leader timeouts are normal, the network
        rotates and retries automatically. You can keep this open.
      </p>

      {tx.hash && (
        <div className="mt-4 text-center">
          <a
            href={`${EXPLORER}/tx/${tx.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted hover:text-acid"
          >
            {tx.hash.slice(0, 14)}...{tx.hash.slice(-8)}
            <ExternalLink size={12} />
          </a>
        </div>
      )}
    </div>
  );
}
