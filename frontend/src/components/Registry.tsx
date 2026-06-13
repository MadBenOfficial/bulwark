'use client';

import { useMemo, useState } from 'react';
import { ProposalRow } from './ProposalRow';
import { RowSkeleton, EmptyState, ErrorState } from './States';
import { Plus, RefreshCw } from './Icons';
import type { Proposal } from '@/lib/contract';

type Filter = 'ALL' | 'CLEAR' | 'FLAGGED' | 'BLOCKED';
const FILTERS: Filter[] = ['ALL', 'CLEAR', 'FLAGGED', 'BLOCKED'];
const PAGE = 8;

interface RegistryProps {
  proposals: Proposal[];
  loading: boolean;
  error: string | null;
  lastUpdated: number;
  freshId: string | null;
  onSubmit: () => void;
  onRetry: () => void;
}

export function Registry(props: RegistryProps) {
  const { proposals, loading, error, lastUpdated, freshId, onSubmit, onRetry } = props;
  const [filter, setFilter] = useState<Filter>('ALL');
  const [visible, setVisible] = useState(PAGE);

  const counts = useMemo(
    () => ({
      ALL: proposals.length,
      CLEAR: proposals.filter((p) => p.tier === 'CLEAR').length,
      FLAGGED: proposals.filter((p) => p.tier === 'FLAGGED').length,
      BLOCKED: proposals.filter((p) => p.tier === 'BLOCKED').length,
    }),
    [proposals],
  );

  const filtered = useMemo(() => {
    const list = filter === 'ALL' ? proposals : proposals.filter((p) => p.tier === filter);
    // newest first
    return [...list].sort((a, b) => b.index - a.index);
  }, [proposals, filter]);

  const shown = filtered.slice(0, visible);
  const stale = lastUpdated > 0 && Date.now() - lastUpdated > 120_000;

  return (
    <section id="registry" className="bg-ink scroll-mt-4">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="label-mono">The ledger</span>
            <h3 className="mt-2 font-display display-tight text-3xl text-paper sm:text-5xl">
              Audited proposals
            </h3>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Every verdict on-chain, newest first. Cleared proposals are admitted, the rest are kept
              on record with their triggered categories.
            </p>
          </div>
          <button
            onClick={onSubmit}
            className="inline-flex shrink-0 items-center gap-2 self-start border-2 border-paper bg-acid px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-hard-paper transition-all hover:-translate-y-0.5 md:self-auto"
          >
            <Plus size={15} strokeWidth={3} />
            New proposal
          </button>
        </div>

        {/* Filter rail */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b-2 border-line pb-4">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setVisible(PAGE);
              }}
              className={`inline-flex items-center gap-2 border-2 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-widest transition ${
                filter === f
                  ? 'border-acid bg-acid text-ink'
                  : 'border-line text-muted hover:border-paper hover:text-paper'
              }`}
            >
              {f}
              <span className="tnum">{counts[f]}</span>
            </button>
          ))}
          {stale && !loading && (
            <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-warn">
              <RefreshCw size={11} />
              Data may be stale
            </span>
          )}
        </div>

        {/* Content */}
        <div className="mt-8">
          {loading ? (
            <div className="space-y-4">
              <RowSkeleton />
              <RowSkeleton />
              <RowSkeleton />
            </div>
          ) : error && proposals.length === 0 ? (
            <ErrorState onRetry={onRetry} />
          ) : proposals.length === 0 ? (
            <EmptyState onSubmit={onSubmit} />
          ) : filtered.length === 0 ? (
            <div className="border-2 border-line bg-ink p-10 text-center text-sm text-muted">
              No proposals in this category yet.
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {shown.map((p) => (
                  <ProposalRow
                    key={p.id}
                    proposal={p}
                    index={p.index}
                    fresh={freshId === p.id}
                  />
                ))}
              </div>
              {filtered.length > visible && (
                <div className="mt-8 text-center">
                  <button
                    onClick={() => setVisible((v) => v + PAGE)}
                    className="border-2 border-paper bg-ink px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest text-paper transition hover:bg-paper hover:text-ink"
                  >
                    Load more ({filtered.length - visible})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
