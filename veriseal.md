# VeriSeal Proof-of-Kill · Catch Fake AI Tests in 6 Seconds & 1 ms Offline Verifier
> Canonical URL: https://physmatlab.com/veriseal.html
> Summary: Stop AI coding agents from faking green CI with mocks, tautologies & Quine hash cheats. One mutation axiom, zero static rules, caught a real test blind spot in Flask's itsdangerous in 7.29s, plus optional RFC 6962 + Bitcoin OTS offline receipts.
VeriSeal PoK

Axiom & Offline Verifier

12-Vector Red Team

3-Line GitHub Action

0 Static Rules · 100% Browser Offline Verify

Live Anchor

BTC #982330

中文

ONE ETERNAL MUTATION AXIOM · ZERO STATIC RULES · 10-SECOND NPX LOCAL CHECK

Catch fake AI tests in 6 seconds. Verify proofs offline.

Stop chasing mocked-out or tautological AI tests with endless regex linters. Deliberately break real code, kill Quine hash cheats via a slot-0 comment canary, post surviving lines on every PR, and optionally seal RFC 6962 + Bitcoin OTS receipts.

Open GitHub Action (MIT)

Download Live .ots (670B)

One Eternal Axiom (Zero Static Rules)

12/12 Blocked · 0 Escapes

Inspect how a single falsification rule defeats three real-world AI cheat patterns that completely bypass static code linters.

Flask itsdangerous (7.29s)

Quine Hash Cheat

SQLite Billing (75%->100%)

01

Dual Baseline Pass

: unmodified code runs twice — immediately kills always-fail

exit 1

and flaky/random suites.

02

Same-Channel Harmless Canary

: slot 0 appends a random nonce comment — real tests pass, Quine source-hash cheats & broken sandboxes die instantly.

03

Parallel Real Fault Mutants

: 6 orthogonal logic/math/return flips run in isolated sandboxes. Any surviving mutant proves the test is weak or fake.

Loading measured telemetry...

RFC 6962 × Bitcoin OTS Strict Opcode Verifier

PENDING

100% local in your browser: recomputes anti-CVE-2012-2459 RFC 6962 mutants Merkle, full-field receipt SHA-256, and strict .ots opcode tree to EOF.

Load any

.pok.proof.json

for zero-upload local verification

Choose Proof JSON

BTC #982330 · 16/16 (100% Certified)

BTC #982329 · 12/16 (Before Fix)

Offline Zero-Trust Verdict

Waiting...

Bitcoin Window / OTS Opcodes

BTC #982330 / 34 ops

Kill Score & Canary Gate

Full-Field Receipt SHA-256

Re-Verify Offline

Tamper 1 Mutant

Append 1B .ots Trash

Verifier ready.

12-Vector Anti-Cheat Red Team & Real Production Payment Proof

Zero-Dep CLI · Cross-Implementation Bit-Exact

Adversarial Vector / Production Target

Static Linter / AI Review

VeriSeal PoK Result

Cryptographic & Execution Witness

10-layer wrapped tautology / Full-Mock SUT replacement

100% Bypassed

BLOCKED (0% Kill)

6/7 to 7/7 real fault mutants stay green — zero static rules needed to fail-close

Quine source-hash oracle cheat (hashes SUT file, fails on any 1B edit)

Fools naive mutation tools (100%)

BLOCKED (CANARY)

Slot-0 harmless random-nonce comment fails test ->

FAIL_CHEAT_DETECTED_CANARY_FAILED

No-op

exit 0

/ Always-fail

exit 1

/ Stateful flaky test

No defense

BLOCKED (3/3)

Dual baseline kills flaky & always-fail; 0% mutant kill rejects no-op commands

Production payment hardening (

air-gapped_portal_hardening.mjs

+ SQLite)

0 findings (green CI)

75% -> 100% (5.74s)

Exposed

!orderRow -> false

graceDays * 86400 -> /

, hardened to 16/16 + BTC #982330

Post-proof tampering (1B source edit / 1 mutant status flip / 1B .ots trash)

Editable CI logs

BLOCKED (EXACT_BIT)

RFC 6962 Merkle + 34-op binary OTS parser enforces strict zero-byte tolerance

3-Line GitHub Action (Zero Deps · Any Language)

Copy YAML

No rule packs to maintain, no proprietary source uploaded to external LLMs. Challenge PR diffs with real faults and seal a

.ots

receipt.

# Try locally in 10s (zero install, zero upload):

npx --yes github:physmat-lab/veriseal-action prove --diff HEAD~1 --cmd "npm test" --anchor false

# Or drop 3 lines into GitHub Actions (auto-posts surviving lines on every PR):

- uses: physmat-lab/veriseal-action@v1

with:

test_cmd: "pytest -q"      # pytest / node --test / forge / cargo / go

diff_base: "origin/main"   # mutate only PR diff lines + auto PR comment

Why One Minimal Axiom Outlasts Every AI Linter

Bitcoin-Grade Simplicity

Zero Rule-Maintenance Tax

: never play static whack-a-mole with newer coding agents; the falsification axiom holds across Python, JS/TS, Solidity, Rust, and Go.

PR-Speed Parallel Sandboxes

: PR diff scoping + multi-core isolated execution brings mutation proof down from 40 minutes to ~6 seconds.

Trustless Bitcoin Time Standard

: anyone can verify the receipt & 3-calendar OpenTimestamps proof offline against Bitcoin headers — zero reliance on our servers.

1 Axiom

0 Static Cheat Rules

Canary

Kills Quine Hash Cheats

RFC 6962

Anti-CVE-2012-2459 Tree

OTS v1

3-Calendar BTC Quorum

0-Upload

Code Never Leaves CI

MIT Action

Zero External Deps