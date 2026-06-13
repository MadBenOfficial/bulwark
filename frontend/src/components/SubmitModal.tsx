'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Wallet, Plus, ArrowRight, ExternalLink } from './Icons';
import { TierGlyph } from './Icons';
import { ConsensusStage } from './ConsensusStage';
import { tierMeta, riskBand, friendlyError } from '@/lib/format';
import { CATEGORY_LABEL } from '@/lib/taxonomy';
import { EXPLORER, FAUCET } from '@/lib/contract';
import type { TxStateShape } from '@/hooks/useTransaction';
import type { Proposal } from '@/lib/contract';

const TITLE_MAX = 100;
const BODY_MIN = 30;
const BODY_MAX = 1200;

const TIER_COLOR: Record<string, string> = {
  CLEAR: 'var(--acid)',
  FLAGGED: 'var(--warn)',
  BLOCKED: 'var(--danger)',
};

interface SubmitModalProps {
  open: boolean;
  onClose: () => void;
  connected: boolean;
  onBradbury: boolean;
  onConnect: () => void;
  tx: TxStateShape;
  onSubmit: (id: string, title: string, body: string) => void;
  onReset: () => void;
}

export function SubmitModal(props: SubmitModalProps) {
  const { open, onClose, connected, onBradbury, onConnect, tx, onSubmit, onReset } = props;
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle('');
      setBody('');
      setConfirming(false);
      setTouched(false);
    }
  }, [open]);

  const titleError = useMemo(() => {
    if (!touched) return '';
    if (title.trim().length < 1) return 'Title is required.';
    if (title.length > TITLE_MAX) return `Max ${TITLE_MAX} characters.`;
    return '';
  }, [title, touched]);

  const bodyError = useMemo(() => {
    if (!touched) return '';
    const n = body.trim().length;
    if (n < BODY_MIN) return `At least ${BODY_MIN} characters (${n} so far).`;
    if (n > BODY_MAX) return `Max ${BODY_MAX} characters.`;
    return '';
  }, [body, touched]);

  const valid =
    title.trim().length >= 1 &&
    title.length <= TITLE_MAX &&
    body.trim().length >= BODY_MIN &&
    body.trim().length <= BODY_MAX;

  const isWorking = tx.phase === 'submitted' || tx.phase === 'consensus' || tx.phase === 'wallet';

  const handleStart = () => {
    setTouched(true);
    if (!valid) return;
    setConfirming(true);
  };

  const handleConfirm = () => {
    setConfirming(false);
    const id = `prop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    onSubmit(id, title.trim(), body.trim());
  };

  const close = () => {
    if (isWorking) return; // do not close mid-flight
    onReset();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-ink/85 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl border-2 border-paper bg-ink shadow-hard-paper sm:my-4"
          >
            {/* Header bar */}
            <div className="flex items-center justify-between border-b-2 border-paper bg-acid px-5 py-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-ink">
                {tx.phase === 'confirmed'
                  ? 'Verdict sealed'
                  : tx.phase === 'error'
                    ? 'Submission failed'
                    : isWorking
                      ? 'Under consensus'
                      : 'New proposal'}
              </span>
              <button
                onClick={close}
                disabled={isWorking}
                aria-label="Close"
                className="text-ink disabled:opacity-40"
              >
                <X size={18} strokeWidth={3} />
              </button>
            </div>

            {/* Body switches by phase */}
            {tx.phase === 'idle' || tx.phase === 'error' ? (
              <FormView
                title={title}
                body={body}
                setTitle={setTitle}
                setBody={setBody}
                titleError={titleError}
                bodyError={bodyError}
                connected={connected}
                onBradbury={onBradbury}
                onConnect={onConnect}
                onStart={handleStart}
                error={tx.phase === 'error' ? friendlyError(tx.error) : ''}
              />
            ) : tx.phase === 'confirmed' ? (
              <ResultView result={tx.result} hash={tx.hash} onClose={close} />
            ) : (
              <ConsensusStage tx={tx} />
            )}
          </motion.div>

          {/* Confirm dialog overlay */}
          <AnimatePresence>
            {confirming && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[160] flex items-center justify-center bg-ink/80 p-4"
                onMouseDown={() => setConfirming(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, y: 10 }}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="w-full max-w-md border-2 border-paper bg-panel p-6 shadow-hard-paper"
                >
                  <h4 className="font-display display-tight text-xl text-paper">Confirm submission</h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    This submits a transaction on Bradbury Testnet. Network fees apply and are mostly
                    refunded. The AI audit and validator consensus take one to five minutes.
                  </p>
                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => setConfirming(false)}
                      className="flex-1 border-2 border-line px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-muted hover:border-paper hover:text-paper"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirm}
                      className="flex-1 border-2 border-paper bg-acid px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-hard-sm hover:-translate-y-0.5"
                    >
                      Continue
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FormView(props: {
  title: string;
  body: string;
  setTitle: (v: string) => void;
  setBody: (v: string) => void;
  titleError: string;
  bodyError: string;
  connected: boolean;
  onBradbury: boolean;
  onConnect: () => void;
  onStart: () => void;
  error: string;
}) {
  const {
    title,
    body,
    setTitle,
    setBody,
    titleError,
    bodyError,
    connected,
    onBradbury,
    onConnect,
    onStart,
    error,
  } = props;

  return (
    <div className="p-5 md:p-7">
      {error && (
        <div className="mb-5 border-2 border-danger bg-danger/10 p-3 text-sm text-danger">{error}</div>
      )}

      <label className="label-mono">Proposal title</label>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={TITLE_MAX + 10}
        placeholder="Fund a community documentation bounty"
        className="mt-2 w-full border-2 border-line bg-panel px-3 py-3 font-body text-paper outline-none focus:border-acid"
      />
      <div className="mt-1 flex justify-between">
        <span className="text-xs text-danger">{titleError}</span>
        <span className="font-mono text-[11px] text-muted tnum">
          {title.length}/{TITLE_MAX}
        </span>
      </div>

      <label className="label-mono mt-5 block">Proposal body</label>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={BODY_MAX + 50}
        rows={6}
        placeholder="Describe the proposal: what, how much, who owns it, the timeline, and the safeguards. The auditor screens this against the published risk taxonomy."
        className="mt-2 w-full border-2 border-line bg-panel px-3 py-3 font-body text-sm leading-relaxed text-paper outline-none focus:border-acid"
      />
      <div className="mt-1 flex justify-between">
        <span className="text-xs text-danger">{bodyError}</span>
        <span className="font-mono text-[11px] text-muted tnum">
          {body.trim().length}/{BODY_MAX}
        </span>
      </div>

      <div className="mt-6">
        {!connected ? (
          <button
            onClick={onConnect}
            className="flex w-full items-center justify-center gap-2 border-2 border-paper bg-acid px-5 py-4 font-mono text-sm font-bold uppercase tracking-widest text-ink shadow-hard-paper transition-all hover:-translate-y-0.5"
          >
            <Wallet size={16} strokeWidth={3} />
            Connect wallet to submit
          </button>
        ) : !onBradbury ? (
          <div className="border-2 border-warn bg-warn/10 p-3 text-center text-sm text-warn">
            Switch your wallet to GenLayer Bradbury (chain 4221) to submit.
          </div>
        ) : (
          <button
            onClick={onStart}
            className="group flex w-full items-center justify-center gap-2 border-2 border-paper bg-acid px-5 py-4 font-mono text-sm font-bold uppercase tracking-widest text-ink shadow-hard-paper transition-all hover:-translate-y-0.5"
          >
            <Plus size={16} strokeWidth={3} />
            Send to the auditor
            <ArrowRight size={16} strokeWidth={3} className="transition group-hover:translate-x-1" />
          </button>
        )}
        <a
          href={FAUCET}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block text-center font-mono text-[11px] uppercase tracking-wider text-muted hover:text-acid"
        >
          Need test GEN? Claim from the faucet
        </a>
      </div>
    </div>
  );
}

function ResultView({
  result,
  hash,
  onClose,
}: {
  result: Proposal | null;
  hash: `0x${string}` | null;
  onClose: () => void;
}) {
  const tier = result?.tier ?? 'FLAGGED';
  const meta = tierMeta(tier);
  const color = TIER_COLOR[tier] ?? 'var(--warn)';

  return (
    <div className="p-6 text-center md:p-10">
      <motion.div
        initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
        animate={{ scale: 1, rotate: -4, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 14 }}
        className="mx-auto inline-flex items-center gap-2 border-2 px-5 py-3 font-mono text-lg font-bold uppercase tracking-[0.15em]"
        style={{ color, borderColor: color, boxShadow: `6px 6px 0 0 ${color}` }}
      >
        <TierGlyph glyph={meta.glyph} size={22} />
        {meta.label}
      </motion.div>

      <p className="mt-4 text-sm text-muted">{meta.blurb}</p>

      {result && (
        <div className="mx-auto mt-6 max-w-md border-2 border-line p-4 text-left">
          <h4 className="font-display display-tight text-lg text-paper">{result.title}</h4>
          <div className="mt-3 flex items-center justify-between">
            <span className="label-mono">Risk score</span>
            <span className="font-display text-2xl tnum" style={{ color }}>
              {result.risk} <span className="text-xs text-muted">/ {riskBand(result.risk)}</span>
            </span>
          </div>
          {result.note && <p className="mt-3 text-xs italic text-muted">Auditor: {result.note}</p>}
          {result.categories.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {result.categories.map((c) => (
                <span
                  key={c}
                  className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-muted"
                >
                  {CATEGORY_LABEL[c] ?? c}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onClose}
          className="border-2 border-paper bg-acid px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-hard-sm hover:-translate-y-0.5"
        >
          View the registry
        </button>
        {hash && (
          <a
            href={`${EXPLORER}/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border-2 border-line px-5 py-3 font-mono text-xs uppercase tracking-widest text-muted hover:border-acid hover:text-acid"
          >
            Transaction
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    </div>
  );
}
