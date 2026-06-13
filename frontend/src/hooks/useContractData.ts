'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchProposals,
  fetchStats,
  fetchTaxonomy,
  type Proposal,
  type Stats,
  type TaxonomyEntry,
} from '@/lib/contract';

const POLL_MS = 95_000;

export function useContractData() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [taxonomy, setTaxonomy] = useState<TaxonomyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number>(0);

  const alive = useRef(true);
  const txInFlight = useRef(false);

  const loadAll = useCallback(async (showLoader: boolean) => {
    if (showLoader) setLoading(true);
    try {
      // Pull all pages so derived stats stay accurate past the first 20.
      let start = 0;
      let collected: Proposal[] = [];
      for (let guard = 0; guard < 50; guard++) {
        const page = await fetchProposals(start);
        collected = collected.concat(page);
        if (page.length < 20) break;
        start += 20;
      }
      const s = await fetchStats();
      if (!alive.current) return;
      setProposals(collected);
      setStats(s);
      setError(null);
      setLastUpdated(Date.now());
    } catch (e) {
      if (!alive.current) return;
      setError(String(e));
    } finally {
      if (alive.current && showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    (async () => {
      try {
        const t = await fetchTaxonomy();
        if (alive.current) setTaxonomy(t);
      } catch {
        /* taxonomy is also embedded as a fallback in the UI */
      }
      await loadAll(true);
    })();

    const id = setInterval(() => {
      if (!txInFlight.current) loadAll(false);
    }, POLL_MS);

    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [loadAll]);

  const setTxInFlight = useCallback((v: boolean) => {
    txInFlight.current = v;
  }, []);

  const refresh = useCallback(() => loadAll(false), [loadAll]);

  const derived = useMemo(() => {
    const total = proposals.length;
    const cleared = proposals.filter((p) => p.tier === 'CLEAR').length;
    const flagged = proposals.filter((p) => p.tier === 'FLAGGED').length;
    const blocked = proposals.filter((p) => p.tier === 'BLOCKED').length;
    const avgRisk = total ? Math.round(proposals.reduce((a, p) => a + p.risk, 0) / total) : 0;
    return { total, cleared, flagged, blocked, avgRisk };
  }, [proposals]);

  return {
    proposals,
    stats,
    taxonomy,
    loading,
    error,
    lastUpdated,
    derived,
    refresh,
    setTxInFlight,
  };
}
