import type { TaxonomyEntry } from './contract';

// Embedded fallback mirror of the on-chain taxonomy. The live taxonomy is read
// from the contract; this keeps the rulebook readable if a read is rate-limited.
export const TAXONOMY_FALLBACK: TaxonomyEntry[] = [
  {
    code: 'CUSTODY_RISK',
    label: 'Custody Risk',
    blocking: true,
    description:
      'Asks members to hand over funds, private keys, or treasury control to an individual or unaudited party.',
  },
  {
    code: 'IRREVERSIBLE_ACTION',
    label: 'Irreversible Action',
    blocking: true,
    description:
      'Proposes a destructive or irreversible action (burning, renouncing ownership, deleting state) with no safeguard.',
  },
  {
    code: 'MISLEADING_CLAIMS',
    label: 'Misleading Claims',
    blocking: false,
    description: 'Makes unverifiable, deceptive, or guaranteed-return claims to win votes.',
  },
  {
    code: 'CENTRALIZATION',
    label: 'Centralization',
    blocking: false,
    description: 'Concentrates decision power, signing authority, or rewards in a single party.',
  },
  {
    code: 'CONFLICT_OF_INTEREST',
    label: 'Conflict of Interest',
    blocking: false,
    description: 'The proposer or a related party privately benefits from the outcome.',
  },
  {
    code: 'OUT_OF_SCOPE',
    label: 'Out of Scope',
    blocking: false,
    description: 'Unrelated to the DAO mandate or duplicates an existing program.',
  },
  {
    code: 'UNDERSPECIFIED',
    label: 'Underspecified',
    blocking: false,
    description: 'Lacks a clear owner, budget, timeline, or measurable outcome.',
  },
];

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  TAXONOMY_FALLBACK.map((e) => [e.code, e.label]),
);

export const BLOCKING_CODES = new Set(
  TAXONOMY_FALLBACK.filter((e) => e.blocking).map((e) => e.code),
);
