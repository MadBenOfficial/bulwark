'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Wallet, ChevronDown, Copy, Check, ExternalLink } from './Icons';
import { EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddr } from '@/lib/format';
import type { useWallet } from '@/hooks/useWallet';

type WalletHook = ReturnType<typeof useWallet>;

export function WalletControl({ wallet }: { wallet: WalletHook }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const copy = async () => {
    if (!wallet.address) return;
    await navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!wallet.connected) {
    return (
      <button
        onClick={wallet.connect}
        disabled={wallet.connecting}
        className="group inline-flex items-center gap-2 border-2 border-paper bg-acid px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-hard-paper transition-all hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_var(--paper)] active:translate-y-0 active:shadow-[2px_2px_0_0_var(--paper)] disabled:opacity-60"
      >
        <Wallet size={15} strokeWidth={3} />
        {wallet.connecting ? 'Connecting' : 'Connect Wallet'}
      </button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 border-2 border-paper bg-ink px-3 py-3 font-mono text-xs font-bold uppercase tracking-widest text-paper shadow-hard-paper transition-all hover:-translate-y-0.5"
      >
        <span
          className={`inline-block h-2.5 w-2.5 ${wallet.onBradbury ? 'bg-acid' : 'bg-danger'}`}
          aria-hidden
        />
        {shortAddr(wallet.address ?? '')}
        <ChevronDown size={14} strokeWidth={3} className={open ? 'rotate-180 transition' : 'transition'} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 z-50 mt-2 w-72 border-2 border-paper bg-panel p-3 shadow-hard-paper"
          >
            <p className="label-mono mb-1">Connected account</p>
            <p className="break-all font-mono text-xs text-paper">{wallet.address}</p>

            {!wallet.onBradbury && (
              <p className="mt-2 border-2 border-danger bg-danger/10 p-2 font-mono text-[11px] text-danger">
                Wrong network. Switch to Bradbury (4221).
              </p>
            )}

            <div className="mt-3 flex flex-col gap-2">
              <button
                onClick={copy}
                className="inline-flex items-center justify-between border border-line px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-paper hover:border-acid hover:text-acid"
              >
                {copied ? 'Copied' : 'Copy address'}
                {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />}
              </button>
              <a
                href={`${EXPLORER}/address/${wallet.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between border border-line px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-paper hover:border-acid hover:text-acid"
              >
                View on explorer
                <ExternalLink size={13} />
              </a>
              <a
                href={FAUCET}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between border border-line px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-paper hover:border-acid hover:text-acid"
              >
                Claim test GEN
                <ExternalLink size={13} />
              </a>
              <button
                onClick={() => {
                  wallet.disconnect();
                  setOpen(false);
                }}
                className="border-2 border-danger px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-danger hover:bg-danger hover:text-ink"
              >
                Disconnect
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
