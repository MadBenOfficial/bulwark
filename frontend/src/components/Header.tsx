'use client';

import { Shield, Network } from './Icons';
import { Marquee } from './Marquee';
import { WalletControl } from './WalletControl';
import type { useWallet } from '@/hooks/useWallet';

const TICKER = [
  'BULWARK COMPLIANCE GATE',
  'AI AUDIT UNDER VALIDATOR CONSENSUS',
  'CUSTODY RISK = HARD BLOCK',
  'NO DEPOSITS',
  'GENLAYER BRADBURY TESTNET',
  'CLEAR / FLAGGED / BLOCKED',
];

export function Header({ wallet }: { wallet: ReturnType<typeof useWallet> }) {
  return (
    <header className="relative border-b-2 border-paper">
      {/* Top ticker strip */}
      <div className="border-b-2 border-paper bg-acid py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink">
        <Marquee items={TICKER} />
      </div>

      {/* Oversized brand band with inline wallet block */}
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center border-2 border-paper bg-ink text-acid shadow-hard-sm">
            <Shield size={24} strokeWidth={2.5} />
          </span>
          <div>
            <h1 className="font-display display-tight text-3xl text-paper sm:text-4xl">Bulwark</h1>
            <p className="label-mono mt-0.5">Compliance gate</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 border-2 border-line px-3 py-3 font-mono text-[11px] uppercase tracking-widest text-muted md:inline-flex">
            <Network size={14} className="text-acid" />
            Bradbury 4221
          </span>
          <WalletControl wallet={wallet} />
        </div>
      </div>
    </header>
  );
}
