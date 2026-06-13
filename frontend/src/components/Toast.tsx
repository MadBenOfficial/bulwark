'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X, AlertTriangle, Loader2, ExternalLink } from './Icons';
import { EXPLORER } from '@/lib/contract';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  hash?: string;
}

interface ToastCtx {
  push: (kind: ToastKind, message: string, hash?: string) => number;
  update: (id: number, kind: ToastKind, message: string, hash?: string) => void;
  dismiss: (id: number) => void;
}

const Ctx = createContext<ToastCtx | null>(null);

export function useToast(): ToastCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const ACCENT: Record<ToastKind, string> = {
  loading: 'var(--paper)',
  success: 'var(--acid)',
  error: 'var(--danger)',
  info: 'var(--warn)',
};

function Glyph({ kind }: { kind: ToastKind }) {
  if (kind === 'loading') return <Loader2 size={16} strokeWidth={3} className="animate-spin" />;
  if (kind === 'success') return <Check size={16} strokeWidth={3} />;
  if (kind === 'error') return <AlertTriangle size={16} strokeWidth={3} />;
  return <AlertTriangle size={16} strokeWidth={3} />;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(1);
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const schedule = useCallback(
    (id: number, kind: ToastKind) => {
      if (timers.current[id]) clearTimeout(timers.current[id]);
      if (kind === 'success' || kind === 'info') {
        timers.current[id] = setTimeout(() => dismiss(id), 8000);
      }
    },
    [dismiss],
  );

  const push = useCallback(
    (kind: ToastKind, message: string, hash?: string) => {
      const id = seq.current++;
      setItems((xs) => [...xs, { id, kind, message, hash }]);
      schedule(id, kind);
      return id;
    },
    [schedule],
  );

  const update = useCallback(
    (id: number, kind: ToastKind, message: string, hash?: string) => {
      setItems((xs) => xs.map((x) => (x.id === id ? { ...x, kind, message, hash: hash ?? x.hash } : x)));
      schedule(id, kind);
    },
    [schedule],
  );

  return (
    <Ctx.Provider value={{ push, update, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[200] flex w-[min(92vw,380px)] flex-col gap-3">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="hardcard p-3"
              style={{ borderColor: ACCENT[t.kind], boxShadow: `5px 5px 0 0 ${ACCENT[t.kind]}` }}
            >
              <div className="flex items-start gap-3">
                <span style={{ color: ACCENT[t.kind] }} className="mt-0.5 shrink-0">
                  <Glyph kind={t.kind} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-paper">{t.message}</p>
                  {t.hash && (
                    <a
                      href={`${EXPLORER}/tx/${t.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-muted hover:text-acid"
                    >
                      {t.hash.slice(0, 12)}...{t.hash.slice(-6)}
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 text-muted hover:text-paper"
                >
                  <X size={15} strokeWidth={3} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
