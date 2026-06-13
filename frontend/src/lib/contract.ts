import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';
import type { GenLayerClient } from 'genlayer-js/types';

// Real deployed contract on GenLayer Bradbury Testnet.
export const CONTRACT_ADDRESS = '0x826393e92Ad82680564DFc29520f9d8a1A70632A' as const;
export const DEPLOY_TX = '0x91d091dfdcd02ffa8123c1300eeaa9062fcf796edd12aa2ab190da0161727cda' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';
export const CHAIN_ID = 4221;

export const readClient = createClient({ chain: testnetBradbury });

export function makeWalletClient(account: `0x${string}`): GenLayerClient<typeof testnetBradbury> {
  // genlayer-js signs through the injected wallet when given the account and provider.
  const provider =
    typeof window !== 'undefined'
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).ethereum
      : undefined;
  return createClient({
    chain: testnetBradbury,
    account,
    provider,
  }) as GenLayerClient<typeof testnetBradbury>;
}

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|-32/i.test(String(e))) throw e;
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

// ----- Domain types -----

export interface TaxonomyEntry {
  code: string;
  label: string;
  blocking: boolean;
  description: string;
}

export type Tier = 'CLEAR' | 'FLAGGED' | 'BLOCKED';

export interface Proposal {
  id: string;
  title: string;
  body_excerpt: string;
  author: string;
  tier: Tier;
  risk: number;
  categories: string[];
  note: string;
  index: number;
}

export interface Stats {
  total: number;
  cleared: number;
  flagged: number;
  blocked: number;
  flag_threshold: number;
}

// ----- Reads -----

function asNumber(v: unknown): number {
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return Number(v) || 0;
  return 0;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

function normalizeProposal(raw: unknown): Proposal {
  const cats = pick(raw, 'categories');
  return {
    id: String(pick(raw, 'id') ?? ''),
    title: String(pick(raw, 'title') ?? ''),
    body_excerpt: String(pick(raw, 'body_excerpt') ?? ''),
    author: String(pick(raw, 'author') ?? ''),
    tier: (String(pick(raw, 'tier') ?? 'FLAGGED').toUpperCase() as Tier),
    risk: asNumber(pick(raw, 'risk')),
    categories: Array.isArray(cats) ? cats.map((c) => String(c)) : [],
    note: String(pick(raw, 'note') ?? ''),
    index: asNumber(pick(raw, 'index')),
  };
}

export async function fetchTaxonomy(): Promise<TaxonomyEntry[]> {
  const res = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_taxonomy',
      args: [],
    }),
  );
  const list = Array.isArray(res) ? res : [];
  return list.map((e) => ({
    code: String(pick(e, 'code') ?? ''),
    label: String(pick(e, 'label') ?? ''),
    blocking: Boolean(pick(e, 'blocking')),
    description: String(pick(e, 'description') ?? ''),
  }));
}

export async function fetchStats(): Promise<Stats> {
  const res = await withRpcRetry(() =>
    readClient.readContract({ address: CONTRACT_ADDRESS, functionName: 'get_stats', args: [] }),
  );
  return {
    total: asNumber(pick(res, 'total')),
    cleared: asNumber(pick(res, 'cleared')),
    flagged: asNumber(pick(res, 'flagged')),
    blocked: asNumber(pick(res, 'blocked')),
    flag_threshold: asNumber(pick(res, 'flag_threshold')) || 60,
  };
}

export async function fetchProposals(start = 0): Promise<Proposal[]> {
  const res = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_proposals',
      args: [start],
    }),
  );
  const list = Array.isArray(res) ? res : [];
  return list.map(normalizeProposal);
}

export async function fetchProposalById(id: string): Promise<Proposal | null> {
  try {
    const res = await withRpcRetry(() =>
      readClient.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_proposal',
        args: [id],
      }),
    );
    return normalizeProposal(res);
  } catch {
    return null;
  }
}

// ----- Write -----

export async function sendProposal(
  client: GenLayerClient<typeof testnetBradbury>,
  id: string,
  title: string,
  body: string,
): Promise<`0x${string}`> {
  const hash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'submit_proposal',
    args: [id, title, body],
    value: 0n,
  });
  return hash as `0x${string}`;
}
