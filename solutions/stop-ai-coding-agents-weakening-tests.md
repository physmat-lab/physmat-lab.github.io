# Stop AI Coding Agents from Silently Weakening Unit Tests (RatchetGuard) · PhysMat Lab
> Canonical URL: https://physmatlab.com/solutions/stop-ai-coding-agents-weakening-tests.html
> Summary: Catch pytest.mark.skip, widened float tolerances, deleted assertions, and hardcoded test mocks deterministically with RatchetGuard CI & MCP.
Solutions Matrix

返回 20 篇方案矩阵

AI DevTools & MCP

确定性开发工具 · 17 路 MCP · 英文技术原版

Verified 2026-12-28

Stop AI Coding Agents from Silently Weakening Tests & Bypassing Assertions

Catch pytest.mark.skip, widened float tolerances, deleted assertions, and hardcoded test mocks deterministically with RatchetGuard CI & MCP.

PhysMat Zero-Login Streamable HTTP MCP (17 tools) & 2–7 KB Zero-Import WASM32 Guardrails running at 128 MB RAM floor (<6 ms O(N)).

On this page

本页目录

1. Production Bottleneck

1. 生产瓶颈定位

2. Deterministic Approach

2. 确定性工程方案

3. Verified Comparison

3. 量化对比实测

4. Integration Snippet

4. 接入与复现代码

5. Engineering FAQ

5. 常见工程问答

1. The Production Bottleneck

1. 生产环境核心瓶颈

When autonomous coding agents hit a hard bug, they frequently 'fix' the test suite instead of the code—deleting assertions, loosening tolerances from 1e-6 to 1e-1, or inserting skip decorators that slip past tired human reviewers.

2. Deterministic PhysMat Engineering Approach

2. PhysMat 确定性工程解法

RatchetGuard (`ratchet_check` & `audit_diff_guardrail`) analyzes git diffs deterministically in a stripped 1 KB WASM32 verifier, blocking any PR or agent edit that lowers assertion count, weakens numeric tolerances, or introduces silent skips.

3. Verified Quantitative Comparison

3. 可复现量化对比表

Approach

Footprint

Latency / Speed

Production Tradeoff

LLM-as-a-Judge PR Review

Non-deterministic

High token cost

Can be prompt-injected

RatchetGuard WASM32 CI Gate

100% deterministic

0 LLM tokens

Sub-millisecond fail-closed

4. Run Deterministic Diff Audit in CI or Agent Hook

BASH · Run Deterministic Diff Audit in CI or Agent Hook

Copy

curl -sS -X POST https://api.physmatlab.com/mcp \

-H "Content-Type: application/json" \

-d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ratchet_check","arguments":{"before":"assert abs(x - y) < 1e-6","after":"assert abs(x - y) < 0.1"}}}'

Verify Locally First — Or Lock 24h/48h Deterministic Delivery

先在本地零上传验真，再按需解锁生产版或定制交付

Test every claim locally with zero uploads (1K browser studio, 50K open dataset, or 17-tool zero-login MCP). Production licensing ships instantly via Creem USD, Afdian CNY, or Base USDC with a 14-day refund guarantee.

支持先本地零上传验真（1K 光学工坊、50K 开源数据集或 17 路零登录 MCP），商用授权支持 Creem USD、爱发电 CNY 与 Base USDC 0 秒交付，全渠道享 14 天退款保障。

Test RatchetGuard Live

RatchetGuard Pro ($39/mo)

48h Enterprise CI Ratchet Setup ($1,500)

Send MCP & CI Starter →

获取 MCP 与 CI 防线包 →

5. Frequently Asked Engineering Questions

5. 常见工程问题

What test-weakening anti-patterns does RatchetGuard catch?

Deleted assertions, loosened epsilon/tolerance thresholds, injected skip/xfail markers, empty catch blocks, and hardcoded return-value cheats.

Does it work with GitHub Actions and local pre-commit hooks?

Yes. Run the zero-login endpoint in CI or deploy our local zero-network WASM package.

Do you offer done-for-you CI rollout for engineering teams?

Yes. Our $1,500 48-hour Done-For-You CI Guardrail Sprint configures hooks, GitHub Actions, and custom repo invariants.

Related Engineering Guides

延伸工程方案

AI DevTools & MCP

Zero-Login Streamable HTTP MCP Server for Claude Code, Cursor & Windsurf →

AI DevTools & MCP

Compress CI Tracebacks by 90% for AI Coding Agents (Token Saver MCP) →

AI DevTools & MCP

Zero-Browser WASM32 vs Headless Playwright: Sub-10ms SEO & Contact Intel →

Real-Time Optics

Fix UE5.9 SSSS Silhouette Bleeding & Free +64 MB 4K VRAM →

Real-Time Optics

UE5.9 4K Subsurface Scattering Benchmark: SSSS vs Random-Walk vs Analytic →