# Bulwark

**On-chain AI compliance gate for DAO proposals, settled by GenLayer validator consensus.**

Bulwark screens DAO proposals before they reach a vote. A member submits a proposal in plain
language and an injection-resistant AI auditor reads it against a fixed, published risk taxonomy,
returning an admission tier (CLEAR, FLAGGED, or BLOCKED), a risk score, and the set of triggered
risk categories. The judgment is re-run independently by multiple GenLayer validators, and only
CLEAR proposals are admitted into the on-chain registry. There are no deposits and no custody:
members pay only network fees.

- Live dApp: https://madbenofficial.github.io/bulwark/
- Contract on explorer: https://explorer-bradbury.genlayer.com/address/0x826393e92Ad82680564DFc29520f9d8a1A70632A
- Network: GenLayer Bradbury Testnet (chain 4221)

## Why GenLayer

A compliance decision is subjective enough that a single off-chain model cannot be trusted, yet
structured enough that independent validators can reproduce it. That is exactly the GenLayer sweet
spot. The AI verdict is not a decoration on top of a normal contract: it is the on-chain settlement.
Validators each re-run the audit and must agree before the proposal's tier is written to state.

### Equivalence design

The audit runs through a custom validator built on `gl.vm.run_nondet_unsafe`:

- The **leader** calls the LLM, parses the verdict defensively, and returns a canonical
  `{ tier, risk, categories, note }` object.
- Each **validator** re-runs the same audit and compares:
  - the **tier** must match exactly (it drives admission),
  - the **risk score** must agree within a tolerance (the larger of 18 points or 18 percent),
  - the **hard-block decision** (whether any blocking category fired) must match independently.

The prose `note` is free text and is not part of consensus. Errors are classified
(`[EXPECTED]`, `[TRANSIENT]`, `[LLM_ERROR]`) so validators know when to agree on a failure and when
to force a leader rotation.

### Deterministic backstops

Prompt rules deter, code rules enforce. After consensus, deterministic code in the contract
re-applies the invariants the model is not trusted to hold:

- any triggered **hard-block** category (Custody Risk, Irreversible Action) forces `BLOCKED`,
- a risk score at or above the threshold can never be `CLEAR`,
- a `CLEAR` verdict must carry zero triggered categories, otherwise it is downgraded to `FLAGGED`.

## Architecture

```
+-------------------------------------------------------------+
|  Frontend (Next.js static SPA, GitHub Pages)                |
|  - wallet connect, proposal form, validation                |
|  - polls paged views, derives stats client-side             |
|  - stages the live consensus lifecycle (leader peek)        |
|                         |  genlayer-js (reads + 1 write)     |
+-------------------------|-----------------------------------+
                          v
+-------------------------------------------------------------+
|  Intelligent Contract  (GenVM Python, Bradbury)             |
|  STATE: proposals, proposal_ids, chronicle, counters        |
|  AUDIT: guards -> LLM judgment -> validator consensus       |
|         -> deterministic backstops -> admit to registry     |
|  No backend, no database, no servers. The contract is the   |
|  backend.                                                   |
+-------------------------------------------------------------+
```

## Contract API

Address: `0x826393e92Ad82680564DFc29520f9d8a1A70632A`

| Method | Kind | Signature | Purpose |
| --- | --- | --- | --- |
| `submit_proposal` | write | `(proposal_id: str, title: str, body: str) -> None` | Audit a proposal under consensus and record the verdict. |
| `get_proposals` | view | `(start: u256) -> list` | Paged registry (up to 20 records per page). |
| `get_proposal` | view | `(proposal_id: str) -> dict` | A single proposal record. |
| `get_stats` | view | `() -> dict` | Totals: screened, cleared, flagged, blocked, threshold. |
| `get_taxonomy` | view | `() -> list` | The fixed published risk taxonomy. |
| `get_chronicle` | view | `(start: u256) -> list` | Paged append-only event log. |

The write method orders work as: deterministic guards, one consensus round of AI judgment,
deterministic backstops, then state update. Guards reject malformed input before any LLM round is
spent.

## Frontend

- **Stack:** Next.js 14 (App Router, static export), TypeScript, Tailwind CSS, Framer Motion,
  `genlayer-js`, `lucide-react`.
- **Art direction:** Brutalist poster. Pure black, acid chartreuse accent, paper-white text,
  hard 2 to 3 pixel borders, offset shadows with no blur, marquee ticker strips, and the
  Archivo Black display face. No emojis, all icons are inline SVG.
- **UX decisions:**
  - reads need no wallet, so live chain data renders immediately,
  - view polling is slow (95s) and pauses while a write is in flight to respect Bradbury rate
    limits; stats are derived client-side,
  - the write is staged as theater: the consensus screen advances through the real lifecycle
    statuses and previews the leader's draft verdict mid-flight,
  - leader and validator timeouts are shown as "rotating leader", never as an error,
  - every data section degrades to a Retry card instead of crashing the page.

## Quick start

```bash
# Frontend
cd frontend
npm install
npm run dev          # http://localhost:3000

# Contract (requires the genlayer CLI and a funded Bradbury account)
genlayer network set testnet-bradbury
genlayer deploy --contract contracts/contract.py
genlayer call <address> get_stats
```

## Deploy

```bash
# Static export to GitHub Pages
cd frontend
npm run deploy       # builds and pushes the out/ folder to gh-pages
```

The contract is deployed with the GenLayer CLI against Bradbury Testnet. The deployer key is read
from the workspace root `.env` and never committed.

## Links

- Live dApp: https://madbenofficial.github.io/bulwark/
- Contract: https://explorer-bradbury.genlayer.com/address/0x826393e92Ad82680564DFc29520f9d8a1A70632A
- Deploy transaction: https://explorer-bradbury.genlayer.com/tx/0x91d091dfdcd02ffa8123c1300eeaa9062fcf796edd12aa2ab190da0161727cda
- GenLayer faucet: https://testnet-faucet.genlayer.foundation/
