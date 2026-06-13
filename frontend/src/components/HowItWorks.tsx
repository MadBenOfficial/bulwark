'use client';

import { motion } from 'framer-motion';
import { ScrollText, Gavel, ShieldCheck, ShieldX } from './Icons';
import { TAXONOMY_FALLBACK } from '@/lib/taxonomy';
import type { TaxonomyEntry } from '@/lib/contract';

const STEPS = [
  {
    n: '01',
    title: 'Submit',
    body: 'A member writes a proposal in plain language and signs one transaction. No deposit, no escrow.',
  },
  {
    n: '02',
    title: 'Audit',
    body: 'An injection-resistant LLM auditor screens the text against the fixed taxonomy and proposes a tier, a risk score, and the triggered categories.',
  },
  {
    n: '03',
    title: 'Consensus',
    body: 'Independent validators re-run the audit. They must agree on the tier exactly, the risk within tolerance, and whether a hard-block category fired.',
  },
  {
    n: '04',
    title: 'Backstop and admit',
    body: 'Deterministic code overrides the model when needed: any hard-block forces BLOCKED. Only CLEAR proposals enter the registry.',
  },
];

export function HowItWorks({ taxonomy }: { taxonomy: TaxonomyEntry[] }) {
  const rules = taxonomy.length ? taxonomy : TAXONOMY_FALLBACK;

  return (
    <section className="border-b-2 border-paper bg-ink">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
        <div className="flex items-center gap-3">
          <ScrollText className="text-acid" size={22} strokeWidth={2.5} />
          <span className="label-mono">The protocol</span>
        </div>
        <h3 className="mt-3 max-w-3xl font-display display-tight text-3xl text-paper sm:text-5xl">
          A transparent gate, not a black box.
        </h3>

        {/* Steps as full-width stacked rows joined by a connector */}
        <div className="mt-12 border-2 border-paper">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className={`flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:gap-8 md:p-8 ${
                i < STEPS.length - 1 ? 'border-b-2 border-line' : ''
              }`}
            >
              <span className="font-display text-5xl leading-none text-acid sm:text-6xl">{s.n}</span>
              <div className="sm:w-56 sm:shrink-0">
                <h4 className="font-display display-tight text-xl text-paper">{s.title}</h4>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{s.body}</p>
            </motion.div>
          ))}
        </div>

        {/* Published taxonomy */}
        <div className="mt-16 flex items-center gap-3">
          <Gavel className="text-acid" size={22} strokeWidth={2.5} />
          <span className="label-mono">The published rulebook</span>
        </div>
        <h3 className="mt-3 max-w-3xl font-display display-tight text-2xl text-paper sm:text-4xl">
          {rules.length} risk categories, fixed on-chain.
        </h3>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          The auditor may only cite codes from this list. Categories marked HARD BLOCK force a BLOCKED
          verdict regardless of the model output.
        </p>

        <div className="mt-8 border-2 border-paper">
          {rules.map((r, i) => (
            <div
              key={r.code}
              className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-6 md:p-6 ${
                i < rules.length - 1 ? 'border-b-2 border-line' : ''
              }`}
            >
              <div className="flex shrink-0 items-center gap-3 sm:w-64">
                {r.blocking ? (
                  <ShieldX className="text-danger" size={18} strokeWidth={2.5} />
                ) : (
                  <ShieldCheck className="text-acid" size={18} strokeWidth={2.5} />
                )}
                <span className="font-mono text-sm font-bold uppercase tracking-wider text-paper">
                  {r.label}
                </span>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted">{r.description}</p>
              {r.blocking && (
                <span className="stamp shrink-0 self-start px-2 py-1 text-[10px] text-danger">
                  Hard block
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
