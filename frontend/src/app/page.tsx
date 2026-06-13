'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { Registry } from '@/components/Registry';
import { Footer } from '@/components/Footer';
import { SubmitModal } from '@/components/SubmitModal';
import { ToastProvider, useToast } from '@/components/Toast';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { tierMeta, friendlyError } from '@/lib/format';

export default function Home() {
  return (
    <ToastProvider>
      <App />
    </ToastProvider>
  );
}

function App() {
  const wallet = useWallet();
  const data = useContractData();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [freshId, setFreshId] = useState<string | null>(null);
  const toastId = useRef<number | null>(null);
  const pendingId = useRef<string | null>(null);

  const { tx, submit, reset } = useTransaction({
    onInFlight: data.setTxInFlight,
    onConfirmed: () => data.refresh(),
  });

  // Drive toasts from transaction phase changes.
  useEffect(() => {
    if (tx.phase === 'submitted') {
      const msg = 'Submitted. Validators are deliberating...';
      if (toastId.current == null) {
        toastId.current = toast.push('loading', msg, tx.hash ?? undefined);
      } else {
        toast.update(toastId.current, 'loading', msg, tx.hash ?? undefined);
      }
    } else if (tx.phase === 'confirmed') {
      const tier = tx.result?.tier ?? 'FLAGGED';
      const meta = tierMeta(tier);
      const msg = `Verdict: ${meta.label}. ${meta.blurb}.`;
      if (toastId.current != null) toast.update(toastId.current, 'success', msg, tx.hash ?? undefined);
      else toast.push('success', msg, tx.hash ?? undefined);
      toastId.current = null;
      setFreshId(pendingId.current);
      setTimeout(() => setFreshId(null), 4000);
    } else if (tx.phase === 'error') {
      const msg = friendlyError(tx.error);
      if (toastId.current != null) toast.update(toastId.current, 'error', msg, tx.hash ?? undefined);
      else toast.push('error', msg, tx.hash ?? undefined);
      toastId.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx.phase]);

  const handleSubmit = useCallback(
    (id: string, title: string, body: string) => {
      if (!wallet.address) return;
      pendingId.current = id;
      submit(wallet.address, id, title, body);
    },
    [wallet.address, submit],
  );

  const openModal = useCallback(() => setModalOpen(true), []);
  const browseRegistry = useCallback(() => {
    document.getElementById('registry')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <main className="min-h-screen bg-ink">
      <Header wallet={wallet} />
      <Hero stats={data.stats} onSubmit={openModal} onBrowse={browseRegistry} />
      <HowItWorks taxonomy={data.taxonomy} />
      <Registry
        proposals={data.proposals}
        loading={data.loading}
        error={data.error}
        lastUpdated={data.lastUpdated}
        freshId={freshId}
        onSubmit={openModal}
        onRetry={data.refresh}
      />
      <Footer />

      <SubmitModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        connected={wallet.connected}
        onBradbury={wallet.onBradbury}
        onConnect={wallet.connect}
        tx={tx}
        onSubmit={handleSubmit}
        onReset={reset}
      />
    </main>
  );
}
