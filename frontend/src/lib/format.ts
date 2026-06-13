export const shortAddr = (a: string): string =>
  a && a.length > 12 ? `${a.slice(0, 6)}...${a.slice(-4)}` : a;

export const shortHash = (h: string): string =>
  h && h.length > 14 ? `${h.slice(0, 10)}...${h.slice(-6)}` : h;

export interface TierMeta {
  label: string;
  color: string;
  border: string;
  text: string;
  glyph: 'check' | 'flag' | 'cross';
  blurb: string;
}

export const TIER_META: Record<string, TierMeta> = {
  CLEAR: {
    label: 'CLEAR',
    color: 'var(--acid)',
    border: 'border-acid',
    text: 'text-acid',
    glyph: 'check',
    blurb: 'Admitted to the registry',
  },
  FLAGGED: {
    label: 'FLAGGED',
    color: 'var(--warn)',
    border: 'border-warn',
    text: 'text-warn',
    glyph: 'flag',
    blurb: 'Needs revision before a vote',
  },
  BLOCKED: {
    label: 'BLOCKED',
    color: 'var(--danger)',
    border: 'border-danger',
    text: 'text-danger',
    glyph: 'cross',
    blurb: 'Rejected by the gate',
  },
};

export const tierMeta = (tier: string): TierMeta => TIER_META[tier] ?? TIER_META.FLAGGED;

export function riskBand(risk: number): string {
  if (risk < 30) return 'LOW';
  if (risk < 60) return 'MODERATE';
  if (risk < 80) return 'HIGH';
  return 'SEVERE';
}

export function friendlyError(raw: unknown): string {
  const s = String(raw ?? '');
  if (/LackOfFundForMaxFee|insufficient/i.test(s))
    return 'Your wallet is below the fee reserve for AI transactions (mostly refunded). Top up at the faucet.';
  if (/user rejected|denied|rejected the request|4001/i.test(s)) return 'You cancelled the signature.';
  if (/rate limit|429|-32/i.test(s)) return 'The network is busy. Please retry in a moment.';
  if (/already exists/i.test(s)) return 'A proposal with that reference already exists. Try a new one.';
  if (/network|fetch|timeout/i.test(s)) return 'Network error. Check your connection and retry.';
  if (/contract not found|execution reverted/i.test(s))
    return 'Could not reach the contract on Bradbury. The gate may be syncing.';
  const m = s.match(/\[EXPECTED\]\s*(.+?)(?:"|$)/);
  if (m) return m[1].trim();
  return 'Something went wrong. Please retry.';
}
