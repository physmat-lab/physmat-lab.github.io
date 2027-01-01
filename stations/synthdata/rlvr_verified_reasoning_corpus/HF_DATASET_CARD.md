---
pretty_name: PhysData RLVR Ground-Truth Verified Reasoning Corpus
license: apache-2.0
task_categories:
  - text-generation
  - question-answering
tags:
  - rlvr
  - reinforcement-learning
  - verifiable-rewards
  - reasoning
  - formal-verification
  - sat-solver
  - linear-programming
  - kkt-duality
  - double-entry-accounting
  - physics-ode
  - zero-hallucination
size_categories:
  - n<1K
language:
  - en
  - zh
---

# Vero Proof — RLVR Ground-Truth Verified Reasoning Corpus

![Vero Proof Verifiable Formal Reasoning Benchmark Preview](https://physmatlab.com/assets/og/og_benchmarks.png)

> **10s Demo Loop Slot**: [Watch Deterministic Verification Comparison Loop](https://physmatlab.com/assets/media/physmat_15s_compare.mp4) · [Open Interactive 100-Task Explorer](https://physmatlab.com/stations/synthdata/rlvr_verified_reasoning_corpus/)

> **100% Machine-Verifiable Formal Reasoning Tasks with Zero-Hallucination Mathematical Witnesses — Built for GRPO / PPO / RLVR Post-Training.**

## Overview

Modern reasoning LLM post-training (RLVR / GRPO) depends critically on **unhackable, zero-hallucination reward signals** and **uncontaminated hard tasks**. Scraped math benchmarks suffer from data leakage, noisy final-answer parsing, and hallucinated LLM-as-a-Judge grading.

**PhysData RLVR Ground-Truth Verified Reasoning Corpus** deterministically synthesizes hard formal reasoning problems paired with **exact mathematical/logical witnesses**, verified from scratch by a completely independent blind verifier (`verifier.mjs`) that reads only `problem_spec`, `final_answer`, and `witness`.

The public release ships **100 verified samples** (`25 × 4` formal domains) and scales cleanly via a single command to **`50,000+` unique private tasks** (`node generator.mjs --scale 50000`).

## Four Formal Reasoning Domains

| Category | Public Samples | Witness & Blind Verification Proof |
|---|---:|---|
| **(a) `boolean_sat_equiv`** | 25 | High-density 3-SAT satisfying assignment witnesses ($\alpha \approx 3.9$) + Combinational Boolean circuit equivalence (`De Morgan`, `XOR` expansion, Consensus theorem) verified exhaustively across all $2^n$ truth-table rows and explicit counterexample vectors |
| **(b) `lp_ip_kkt_duality`** | 25 | Exact integer-constructed Linear Programming KKT witnesses certifying primal/dual feasibility, complementary slackness, and **strong duality gap `=== 0`** + Totally Unimodular (TU) integer assignment IP dual potentials $(u^*, v^*)$ certifying zero integrality gap |
| **(c) `accounting_tax_conservation`** | 25 | Multi-event double-entry bookkeeping strictly in **Integer Cents** (zero IEEE-754 float error) with VAT netting, permanent book-tax add-backs, corporate income tax rounding, trial balance conservation, and `Assets === Liabilities + Equity` (`discrepancy === 0 cents`) |
| **(d) `physics_ode_conservation`** | 25 | Closed-form solutions for damped harmonic oscillators, Kepler two-body orbits (Vis-Viva energy, angular momentum, Laplace-Runge-Lenz vector), reversible Carnot cycles (1st & 2nd Laws), Bateman coupled decay ODEs, and series RLC step responses—independently cross-checked by 4,000-step 4th-order Runge-Kutta (`RK4`) integration |

## Independent Verification Guarantees (`verification_receipt.json`)

- **`verified_pct === 100.0` (`100/100`)**
- **`hallucinations === 0`, `violations === 0`**
- **Anti-Fake-Green Negative Control (`4/4 caught`)**: Every verification run injects 4 targeted corruptions (flipped SAT assignment, +0.5 LP primal perturbation, 1-cent ledger imbalance, +0.05 ODE drift) and asserts 100% detection.

## Reproducibility & Scaling

```bash
# Generate 100 public verified tasks
node generator.mjs

# Independently blind-verify all 100 tasks + 4/4 tamper self-tests
node verifier.mjs

# Deterministic streaming scale-up to 50,000 tasks
node generator.mjs --scale 50000 --seed 998244353 --out dataset/rlvr_50000.ndjson
```

## Commercial Licensing for Foundation Model Labs

Private-seed non-leaked corpora (`$14,900` Lab Pro 10,000 tasks · `$49,000` Enterprise Exclusive 50,000–500,000+ tasks), curriculum difficulty ladders (`Tier 1–5`), custom formal domains, and high-throughput GRPO/PPO Reward Verifier microservices are licensed by **PhysMat Lab**.

- **Contact**: `hello@physmatlab.com`
- **Landing & Licensing**: [https://physmatlab.com/stations/synthdata/rlvr_verified_reasoning_corpus/](https://physmatlab.com/stations/synthdata/rlvr_verified_reasoning_corpus/)
