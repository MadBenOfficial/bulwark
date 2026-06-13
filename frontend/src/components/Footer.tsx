'use client';

import { ExternalLink } from './Icons';
import { Marquee } from './Marquee';
import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddr } from '@/lib/format';

const FOOTER_TICKER = [
  'BULWARK',
  'POWERED BY GENLAYER',
  'AI CONSENSUS COMPLIANCE',
  'NO DEPOSITS',
  'OPEN SOURCE',
];

export function Footer() {
  return (
    <footer className="border-t-2 border-paper bg-ink">
      <div className="border-b-2 border-line bg-panel py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-acid">
        <Marquee items={FOOTER_TICKER} fast />
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 text-xs md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-display display-tight text-base text-paper">Bulwark</span>
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-muted hover:text-acid"
          >
            Contract {shortAddr(CONTRACT_ADDRESS)}
            <ExternalLink size={12} />
          </a>
          <a
            href={`${EXPLORER}/tx/${DEPLOY_TX}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-muted hover:text-acid"
          >
            Deploy tx
            <ExternalLink size={12} />
          </a>
          <a
            href={FAUCET}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-muted hover:text-acid"
          >
            Faucet
            <ExternalLink size={12} />
          </a>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          Built on GenLayer Bradbury Testnet
        </p>
      </div>
    </footer>
  );
}
