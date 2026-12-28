# PhysMat Lab MCP & x402 — Automated AI Agent Installation Guide (`llms-install.md`)

> Designed for **Cursor**, **VS Code**, **Claude Code**, **Claude Desktop**, **Windsurf**, **Cline**, and autonomous AI agents. Zero local build, zero OAuth, zero API key required for free single-call diagnostics.

## 1. Hosted Streamable HTTP MCP Server (RatchetGuard · Zero Login)

- **Endpoint**: `https://api.physmatlab.com/mcp`
- **Transport**: Streamable HTTP (`2025-03-26`, JSON-RPC 2.0)
- **Registry ID**: `io.github.physmat-lab/physmat-lab-mcp` (Official MCP Registry & Glama Verified 100% Uptime)
- **Tools (17)**: `audit_code_ratchet`, `compress_traceback`, `estimate_gpu_roofline`, `verify_deliverable_guardrail`, `verify_license_status`, `compute_quant_greeks_dd`, `audit_color_aces_apca`, `audit_physical_conservation`, `audit_pdf_ada_compliance`, plus 8 deterministic verification & proof tools.

### 1-Line Claude Code CLI Install

```bash
claude mcp add --transport http physmat-guardrails https://api.physmatlab.com/mcp
```

### Drop-in Configuration (`.mcp.json` / Cursor / Windsurf / VS Code / Cline)

```json
{
  "mcpServers": {
    "physmat-guardrails": {
      "type": "streamable-http",
      "url": "https://api.physmatlab.com/mcp"
    }
  }
}
```

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "physmat-guardrails": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://api.physmatlab.com/mcp"]
    }
  }
}
```

### 1-Click IDE Deep Links

- **Cursor**: `cursor://anysphere.cursor-deeplink/mcp/install?name=physmat-guardrails&config=eyJ1cmwiOiJodHRwczovL2FwaS5waHlzbWF0bGFiLmNvbS9tY3AifQ==`
- **VS Code**: `vscode:mcp/install?%7B%22name%22%3A%22physmat-guardrails%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapi.physmatlab.com%2Fmcp%22%7D`

### Optional Batch Unlock (No-Sub Starter, Team Pro, or HTTP 402 x402)

- **Free Tier**: Single-call diagnostics require **zero headers**.
- **$9 One-Time Starter (No Subscription)**: 200 Pro batch calls (`20` logs / `25` files per call) -> instant `PML-PRO` Bearer key at https://physmatlab.com/mcp.html.
- **$39/mo RatchetGuard Pro**: Unlimited hosted batch MCP calls -> `Authorization: Bearer PML-PRO-...`.
- **Autonomous Agent Pay-Per-Call (x402)**: Pay `$0.05–$0.25` Base Mainnet USDC per call via HTTP 402 `X-PAYMENT` (`https://physmatlab.com/agent.html` · `https://api.physmatlab.com/.well-known/x402.json`).

## 2. Optional MIT Local Python CLIs (PyPI)

```bash
pip install code-ratchet gpu-roofline-probe ai-err-slim
code-ratchet check .
```

## 3. Machine Discovery, Status & Verification Links

- **Interactive Scalar API Playground**: https://physmatlab.com/docs.html
- **Autonomous Agent x402 & Apify WASM32 Hub**: https://physmatlab.com/agent.html
- **Live Public SLO Status**: https://physmatlab.com/status.html
- **x402 Bazaar Discovery Manifest (14 Paid Base USDC Routes)**: https://api.physmatlab.com/.well-known/x402.json
- **A2A Agent Discovery Card**: https://api.physmatlab.com/.well-known/agent-card.json
- **OpenAPI 3.1 Specs**: https://api.physmatlab.com/openapi.json | https://fast-intel-edge.physmatlab.workers.dev/openapi.json
- **5 Free Live QED Samples (`HTTP 200`)**: `https://api.physmatlab.com/qed/v1/sample/{tomo,magnet,funding,sports,security}`
