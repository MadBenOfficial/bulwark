'use client';

import { useCallback, useRef, useState } from 'react';
import { makeWalletClient, sendProposal, fetchProposalById, type Proposal } from '@/lib/contract';
import { pollUntilDecided, type LeaderDraft } from '@/lib/tx';

export type TxPhase = 'idle' | 'wallet' | 'submitted' | 'consensus' | 'confirmed' | 'error';

export interface TxStateShape {
  phase: TxPhase;
  hash: `0x${string}` | null;
  liveStatus: string;
  draft: LeaderDraft | null;
  result: Proposal | null;
  error: string | null;
}

const INITIAL: TxStateShape = {
  phase: 'idle',
  hash: null,
  liveStatus: '',
  draft: null,
  result: null,
  error: null,
};

export function useTransaction(opts: {
  onInFlight: (v: boolean) => void;
  onConfirmed: () => void;
}) {
  const [tx, setTx] = useState<TxStateShape>(INITIAL);
  const busy = useRef(false);

  const reset = useCallback(() => {
    setTx(INITIAL);
    busy.current = false;
    opts.onInFlight(false);
  }, [opts]);

  const submit = useCallback(
    async (account: `0x${string}`, id: string, title: string, body: string) => {
      if (busy.current) return;
      busy.current = true;
      opts.onInFlight(true);
      setTx({ ...INITIAL, phase: 'wallet' });

      try {
        const client = makeWalletClient(account);
        const hash = await sendProposal(client, id, title, body);
        setTx((s) => ({ ...s, phase: 'submitted', hash }));

        setTx((s) => ({ ...s, phase: 'consensus' }));
        const { status, draft } = await pollUntilDecided(client, hash, (liveStatus, d) => {
          setTx((s) => ({ ...s, liveStatus, draft: d ?? s.draft }));
        });

        if (status === 'ACCEPTED' || status === 'FINALIZED') {
          // Read the authoritative result from the contract (deterministic
          // backstops may have corrected the leader's draft).
          let result: Proposal | null = null;
          for (let i = 0; i < 5; i++) {
            result = await fetchProposalById(id);
            if (result) break;
            await new Promise((r) => setTimeout(r, 6000));
          }
          setTx((s) => ({ ...s, phase: 'confirmed', result, liveStatus: status }));
          opts.onConfirmed();
        } else if (status === 'UNDETERMINED') {
          setTx((s) => ({
            ...s,
            phase: 'error',
            error: 'Validators could not reach consensus on this proposal. Please try resubmitting.',
          }));
        } else {
          setTx((s) => ({
            ...s,
            phase: 'error',
            error: 'The network is congested and the transaction is still being processed. Check the explorer.',
          }));
        }
      } catch (e) {
        setTx((s) => ({ ...s, phase: 'error', error: String(e) }));
      } finally {
        busy.current = false;
        opts.onInFlight(false);
      }
    },
    [opts],
  );

  return { tx, submit, reset };
}
