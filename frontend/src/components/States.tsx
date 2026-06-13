'use client';

import { Inbox, AlertTriangle, RefreshCw, ExternalLink, Plus } from './Icons';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

export function RowSkeleton() {
  return (
    <div className="border-2 border-line bg-ink p-5 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="md:w-44">
          <div className="h-4 w-12 animate-pulse bg-line" />
          <div className="mt-2 h-6 w-24 animate-pulse bg-line" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="h-5 w-3/4 animate-pulse bg-line" />
          <div className="h-4 w-full animate-pulse bg-line" />
          <div className="h-4 w-2/3 animate-pulse bg-line" />
        </div>
        <div className="md:w-44">
          <div className="h-8 w-full animate-pulse bg-line" />
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ onSubmit }: { onSubmit: () => void }) {
  return (
    <div className="border-2 border-paper bg-ink p-10 text-center md:p-16">
      <div className="mx-auto flex h-16 w-16 items-center justify-center border-2 border-acid text-acid">
        <Inbox size={28} strokeWidth={2.5} />
      </div>
      <h4 className="mt-5 font-display display-tight text-2xl text-paper">The registry is empty.</h4>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        No proposal has cleared the gate yet. Be the first to put one through the auditor and
        validator consensus.
      </p>
      <button
        onClick={onSubmit}
        className="mt-6 inline-flex items-center gap-2 border-2 border-paper bg-acid px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-hard-paper transition-all hover:-translate-y-0.5"
      >
        <Plus size={15} strokeWidth={3} />
        Submit the first proposal
      </button>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="border-2 border-danger bg-ink p-10 text-center md:p-16">
      <div className="mx-auto flex h-16 w-16 items-center justify-center border-2 border-danger text-danger">
        <AlertTriangle size={28} strokeWidth={2.5} />
      </div>
      <h4 className="mt-5 font-display display-tight text-2xl text-paper">Could not reach the contract.</h4>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        The Bradbury network may be congested or rate-limiting reads. The gate is still live, try
        again in a moment.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 border-2 border-paper bg-paper px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-ink transition-all hover:bg-acid"
        >
          <RefreshCw size={15} strokeWidth={3} />
          Retry
        </button>
        <a
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border-2 border-line px-5 py-3 font-mono text-xs uppercase tracking-widest text-muted hover:border-acid hover:text-acid"
        >
          View on explorer
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
