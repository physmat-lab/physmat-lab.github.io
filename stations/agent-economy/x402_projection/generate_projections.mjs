#!/usr/bin/env node
/**
 * Single-Source-of-Truth Projection & Registry Manifest Generator (Zero Deps · L2-Safe)
 * Imports all 5 vertical MCP server definitions and emits:
 *   - 5x server.json (Official MCP Registry schema)
 *   - 5x mcp_config.example.json (Cursor / Claude Code / Windsurf / Glama snippets)
 *   - x402_projection/x402_bazaar_catalog.json
 *   - x402_projection/openapi_3_1.json
 *   - x402_projection/apibase_submission_bundle.json
 */

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { X402_CONSTANTS } from "../mcp_vertical_servers/mcp_stdio_core.mjs";

import * as pdfSrv from "../mcp_vertical_servers/kova-pdf-compliance-mcp/server.mjs";
import * as cadSrv from "../mcp_vertical_servers/kova-cad-mfg-mcp/server.mjs";
import * as euSrv from "../mcp_vertical_servers/kova-eu-compliance-mcp/server.mjs";
import * as engSrv from "../mcp_vertical_servers/kova-engineering-oracle-mcp/server.mjs";
import * as codeSrv from "../mcp_vertical_servers/kova-code-academic-mcp/server.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STATION_ROOT = dirname(__dirname);
const SERVERS_DIR = join(STATION_ROOT, "mcp_vertical_servers");

export const VERTICAL_SERVERS = [pdfSrv, cadSrv, euSrv, engSrv, codeSrv];

function toOperationId(toolName) {
  return (
    "x402Kova" +
    toolName
      .split("_")
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
      .join("")
  );
}

function buildServerRegistryJson(srv) {
  const m = srv.SERVER_META;
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-10-17/server.schema.json",
    name: m.registryId,
    title: m.title,
    description: m.description,
    version: m.version,
    websiteUrl: `${X402_CONSTANTS.brandSite}/docs.html`,
    repository: {
      url: `${X402_CONSTANTS.repoBase}/${m.name}`,
      source: "github",
    },
    packages: [
      {
        registryType: "npm",
        identifier: m.npmPackage,
        version: m.version,
        runtimeHint: "node",
        transport: {
          type: "stdio",
        },
      },
    ],
    remotes: [
      {
        type: "streamable-http",
        url: `${X402_CONSTANTS.apiOrigin}/mcp`,
      },
    ],
    _meta: {
      "com.physmatlab.kova": {
        category: m.category,
        deterministic: true,
        zero_dependencies: true,
        tools: srv.TOOLS.map((t) => ({
          name: t.name,
          x402_endpoint: `${X402_CONSTANTS.apiOrigin}${t.x402Path}`,
          price_usd: t.priceUsd,
          price_usdc_units: t.priceUnits,
        })),
        x402_settlement: {
          network: X402_CONSTANTS.network,
          network_caip2: X402_CONSTANTS.networkCaip2,
          asset: X402_CONSTANTS.asset,
          payTo: X402_CONSTANTS.payTo,
          checkout_url: X402_CONSTANTS.checkoutUrl,
        },
      },
    },
  };
}

function buildMcpConfigExample(srv) {
  const m = srv.SERVER_META;
  return {
    _comment: `Drop-in MCP configuration for ${m.title}. Compatible with Cursor (.cursor/mcp.json), Claude Code (.mcp.json), Windsurf, and Glama.`,
    cursor_and_claude_code_npx: {
      mcpServers: {
        [m.name]: {
          command: "npx",
          args: ["-y", m.npmPackage],
        },
      },
    },
    local_node_stdio: {
      mcpServers: {
        [m.name]: {
          command: "node",
          args: [`./${m.entryRelative}`],
        },
      },
    },
    remote_x402_http_fallback: {
      url: `${X402_CONSTANTS.apiOrigin}/mcp`,
      x402_network: X402_CONSTANTS.networkCaip2,
      x402_checkout_url: X402_CONSTANTS.checkoutUrl,
      endpoints: srv.TOOLS.map((t) => ({
        tool: t.name,
        method: "POST",
        url: `${X402_CONSTANTS.apiOrigin}${t.x402Path}`,
        price_usd: t.priceUsd,
      })),
    },
  };
}

export function buildAllProjections() {
  const accepts = [];
  const x402V2Challenges = [];
  const openApiPaths = {};
  const apiBaseEndpoints = [];
  const gatewayRouteTable = [];

  for (let s = 0; s < VERTICAL_SERVERS.length; s += 1) {
    const srv = VERTICAL_SERVERS[s];
    const meta = srv.SERVER_META;
    for (let tIdx = 0; tIdx < srv.TOOLS.length; tIdx += 1) {
      const t = srv.TOOLS[tIdx];
      const resourceUrl = `${X402_CONSTANTS.apiOrigin}${t.x402Path}`;

      accepts.push({
        scheme: "exact",
        network: X402_CONSTANTS.network,
        maxAmountRequired: t.priceUnits,
        resource: resourceUrl,
        description: `${t.title}: ${t.description} ($${t.priceUsd.toFixed(2)} USDC on Base)`,
        mimeType: "application/json",
        payTo: X402_CONSTANTS.payTo,
        maxTimeoutSeconds: 300,
        asset: X402_CONSTANTS.asset,
        discoverable: true,
        inputSchema: {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          ...t.inputSchema,
        },
        outputSchema: {
          input: {
            type: "http",
            method: "POST",
            bodyType: "json",
            discoverable: true,
            bodyFields: t.inputSchema.properties || {},
          },
          output: {
            ...t.outputSchema,
            example: t.exampleOutput,
          },
        },
        extra: {
          name: X402_CONSTANTS.assetName,
          version: X402_CONSTANTS.assetVersion,
          network_caip2: X402_CONSTANTS.networkCaip2,
          price_usd: t.priceUsd,
          facilitator: X402_CONSTANTS.facilitatorUrl,
          checkout_url: X402_CONSTANTS.checkoutUrl,
          mcp_server: meta.name,
          mcp_tool: t.name,
          category: meta.category,
          discoverable: true,
        },
        extensions: {
          bazaar: {
            discoverable: true,
            info: {
              input: {
                type: "http",
                method: "POST",
                bodyType: "json",
                discoverable: true,
                bodyFields: t.inputSchema.properties || {},
                example: t.exampleInput,
              },
              output: {
                type: "json",
                example: t.exampleOutput,
              },
            },
            schema: {
              $schema: "https://json-schema.org/draft/2020-12/schema",
              type: "object",
              properties: {
                input: {
                  type: "object",
                  properties: {
                    type: { const: "http" },
                    method: { const: "POST" },
                    bodyType: { const: "json" },
                  },
                  required: ["type", "method"],
                },
                output: {
                  type: "object",
                  properties: { type: { const: "json" } },
                  required: ["type"],
                },
              },
              required: ["input", "output"],
            },
          },
        },
      });

      x402V2Challenges.push({
        tool: t.name,
        path: t.x402Path,
        x402Version: 2,
        error: "Payment required",
        resource: {
          url: resourceUrl,
          description: t.description,
          mimeType: "application/json",
        },
        headers: {
          "X-Payment-Checkout-Url": X402_CONSTANTS.checkoutUrl,
          "X-Payment-Required": "base64(x402Version=1 accepts JSON)",
          "PAYMENT-REQUIRED": "base64(x402Version=2 challenge JSON)",
        },
        accepts: [
          {
            scheme: "exact",
            network: X402_CONSTANTS.networkCaip2,
            amount: t.priceUnits,
            asset: X402_CONSTANTS.asset,
            payTo: X402_CONSTANTS.payTo,
            maxTimeoutSeconds: 300,
            extra: {
              name: X402_CONSTANTS.assetName,
              version: X402_CONSTANTS.assetVersion,
            },
          },
        ],
      });

      openApiPaths[t.x402Path] = {
        post: {
          operationId: toOperationId(t.name),
          tags: [meta.name],
          summary: `${t.title} ($${t.priceUsd.toFixed(2)} USDC via x402 on Base)`,
          description: t.description,
          "x-kova-mcp": {
            server: meta.name,
            registry_id: meta.registryId,
            tool: t.name,
          },
          "x-x402-pricing": {
            network: X402_CONSTANTS.networkCaip2,
            asset: X402_CONSTANTS.asset,
            payTo: X402_CONSTANTS.payTo,
            price_usd: t.priceUsd,
            price_usdc_units: t.priceUnits,
            checkout_url: X402_CONSTANTS.checkoutUrl,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: t.inputSchema,
                example: t.exampleInput,
              },
            },
          },
          responses: {
            "200": {
              description: "Deterministic verification result (JSON, finite numbers, SHA-256 audit digest).",
              content: {
                "application/json": {
                  schema: t.outputSchema,
                  example: t.exampleOutput,
                },
              },
            },
            "400": {
              description: "Invalid input payload. Never settled or charged under x402.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ok: { type: "boolean", const: false },
                      error: { type: "string" },
                      charged: { type: "boolean", const: false },
                    },
                    required: ["ok", "error"],
                  },
                },
              },
            },
            "402": {
              description: "Payment Required — Base Mainnet USDC x402 v1/v2 challenge with human checkout fallback header.",
              headers: {
                "X-Payment-Checkout-Url": {
                  description: "Human card / subscription checkout fallback URL.",
                  required: true,
                  schema: { type: "string", format: "uri", example: X402_CONSTANTS.checkoutUrl },
                },
                "PAYMENT-REQUIRED": {
                  description: "Base64-encoded x402 v2 payment challenge payload.",
                  required: true,
                  schema: { type: "string" },
                },
                "X-Payment-Required": {
                  description: "Base64-encoded x402 v1 accepts offer payload.",
                  required: true,
                  schema: { type: "string" },
                },
              },
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/X402PaymentRequired" },
                },
              },
            },
          },
        },
      };

      apiBaseEndpoints.push({
        id: `${meta.name}:${t.name}`,
        server: meta.name,
        category: meta.category,
        tool_name: t.name,
        title: t.title,
        description: t.description,
        method: "POST",
        path: t.x402Path,
        url: resourceUrl,
        price_usd: t.priceUsd,
        price_usdc_units: t.priceUnits,
        network: X402_CONSTANTS.network,
        network_caip2: X402_CONSTANTS.networkCaip2,
        asset: X402_CONSTANTS.asset,
        payTo: X402_CONSTANTS.payTo,
        checkout_url: X402_CONSTANTS.checkoutUrl,
        deterministic: true,
        input_schema: t.inputSchema,
        output_schema: t.outputSchema,
        example_request: t.exampleInput,
        example_response: t.exampleOutput,
      });

      gatewayRouteTable.push({
        path: t.x402Path,
        method: "POST",
        mcp_server: meta.name,
        mcp_tool: t.name,
        amount_units: t.priceUnits,
        price_usd: t.priceUsd,
        checkout_header: X402_CONSTANTS.checkoutUrl,
        payment_headers_accepted: ["X-PAYMENT", "PAYMENT-SIGNATURE", "X-USDC-Tx-Hash", "X-API-Key"],
      });
    }
  }

  const bazaarCatalog = {
    x402Version: 1,
    x402BazaarCompatible: true,
    discoverable: true,
    catalog_id: "physmat-kova-vertical-oracle-mesh-v1",
    provider: X402_CONSTANTS.provider,
    facilitator: X402_CONSTANTS.facilitatorUrl,
    network: X402_CONSTANTS.network,
    network_caip2: X402_CONSTANTS.networkCaip2,
    asset: X402_CONSTANTS.asset,
    payTo: X402_CONSTANTS.payTo,
    total_servers: VERTICAL_SERVERS.length,
    total_endpoints: accepts.length,
    pricing_band_usd: {
      min: Math.min(...accepts.map((a) => a.extra.price_usd)),
      max: Math.max(...accepts.map((a) => a.extra.price_usd)),
    },
    headers_contract: {
      response_402_headers: {
        "X-Payment-Checkout-Url": X402_CONSTANTS.checkoutUrl,
        "PAYMENT-REQUIRED": "Base64-encoded x402 v2 PaymentRequired JSON",
        "X-Payment-Required": "Base64-encoded x402 v1 accepts JSON",
      },
      request_payment_headers: ["X-PAYMENT", "PAYMENT-SIGNATURE", "X-USDC-Tx-Hash", "X-API-Key"],
      charge_policy: "Only valid HTTP 200 deterministic verification outputs are settled; 4xx validation errors and 5xx faults are never charged.",
    },
    discovery: {
      openapi_3_1: `${X402_CONSTANTS.apiOrigin}/openapi/kova-x402-v3.1.json`,
      mcp_gateway: `${X402_CONSTANTS.apiOrigin}/mcp`,
      human_checkout_url: X402_CONSTANTS.checkoutUrl,
      enterprise_url: X402_CONSTANTS.enterpriseUrl,
    },
    accepts,
    x402v2_challenges: x402V2Challenges,
  };

  const openApiSpec = {
    openapi: "3.1.0",
    info: {
      title: "PhysMat Lab · Kova Deterministic x402 Oracle API Matrix",
      version: "1.0.0",
      summary: "16 deterministic verification & engineering computation endpoints backed by 5 specialized MCP servers.",
      description:
        "Zero-dependency deterministic verification APIs mapped 1-to-1 from the 5 Kova vertical MCP servers. Supports Base Mainnet USDC (eip155:8453) pay-per-call via x402 v1/v2 ($0.02-$0.20/call) and instant human checkout via X-Payment-Checkout-Url.",
      contact: {
        name: "PhysMat Lab",
        url: X402_CONSTANTS.brandSite,
      },
    },
    servers: [{ url: X402_CONSTANTS.apiOrigin, description: "Production Edge Gateway" }],
    "x-x402": {
      version: 2,
      network: X402_CONSTANTS.networkCaip2,
      network_legacy: X402_CONSTANTS.network,
      asset: X402_CONSTANTS.asset,
      payTo: X402_CONSTANTS.payTo,
      facilitator: X402_CONSTANTS.facilitatorUrl,
      checkout_url_header: "X-Payment-Checkout-Url",
      checkout_url: X402_CONSTANTS.checkoutUrl,
      charge_policy: "Only valid 200 JSON responses are settled. 400 validation errors and 5xx errors are never charged.",
    },
    tags: VERTICAL_SERVERS.map((s) => ({
      name: s.SERVER_META.name,
      description: s.SERVER_META.description,
    })),
    paths: openApiPaths,
    components: {
      securitySchemes: {
        X402PaymentHeader: {
          type: "apiKey",
          in: "header",
          name: "X-PAYMENT",
          description: "Base64 EIP-3009 x402 authorization payload or Base Mainnet USDC tx_hash.",
        },
        PaymentSignatureV2: {
          type: "apiKey",
          in: "header",
          name: "PAYMENT-SIGNATURE",
          description: "x402 v2 payment signature header.",
        },
        UsdcTxHash: {
          type: "apiKey",
          in: "header",
          name: "X-USDC-Tx-Hash",
          description: "Direct Base Mainnet USDC ERC-20 transfer transaction hash.",
        },
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "X-API-Key",
          description: "Human Pro / Starter API key unlocked via X-Payment-Checkout-Url.",
        },
      },
      schemas: {
        X402PaymentRequired: {
          type: "object",
          properties: {
            x402Version: { type: "integer", enum: [1, 2] },
            error: { type: "string" },
            checkout_url: { type: "string", format: "uri" },
            accepts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  scheme: { type: "string", const: "exact" },
                  network: { type: "string" },
                  amount: { type: "string" },
                  maxAmountRequired: { type: "string" },
                  asset: { type: "string" },
                  payTo: { type: "string" },
                  maxTimeoutSeconds: { type: "integer" },
                },
                required: ["scheme", "network", "asset", "payTo"],
              },
            },
          },
          required: ["x402Version", "error", "accepts"],
        },
      },
    },
  };

  const apiBaseBundle = {
    bundle_schema: "apibase.x402.submission.v1",
    provider: {
      name: "PhysMat Lab",
      product_suite: "Kova Vertical Deterministic Oracle Mesh",
      website: X402_CONSTANTS.brandSite,
      api_origin: X402_CONSTANTS.apiOrigin,
      docs_url: `${X402_CONSTANTS.brandSite}/docs.html`,
      checkout_url: X402_CONSTANTS.checkoutUrl,
    },
    settlement: {
      protocol: "x402",
      supported_versions: [1, 2],
      network: X402_CONSTANTS.network,
      network_caip2: X402_CONSTANTS.networkCaip2,
      token_symbol: "USDC",
      token_contract: X402_CONSTANTS.asset,
      token_decimals: X402_CONSTANTS.assetDecimals,
      payTo: X402_CONSTANTS.payTo,
      facilitator: X402_CONSTANTS.facilitatorUrl,
      headers: {
        checkout_fallback_header: "X-Payment-Checkout-Url",
        checkout_fallback_value: X402_CONSTANTS.checkoutUrl,
        challenge_headers: ["PAYMENT-REQUIRED", "X-Payment-Required"],
        payment_proof_headers: ["X-PAYMENT", "PAYMENT-SIGNATURE", "X-USDC-Tx-Hash"],
      },
    },
    sla: {
      deterministic_output: true,
      zero_external_llm_calls: true,
      p95_latency_ms: 80,
      max_response_bytes: 65536,
      charge_on_error: false,
    },
    vertical_servers: VERTICAL_SERVERS.map((s) => ({
      name: s.SERVER_META.name,
      registry_id: s.SERVER_META.registryId,
      npm_package: s.SERVER_META.npmPackage,
      category: s.SERVER_META.category,
      tool_count: s.TOOLS.length,
      tools: s.TOOLS.map((t) => t.name),
    })),
    endpoints: apiBaseEndpoints,
    cloud_worker_gateway_dropin: {
      target_module: "cloud_worker/src/x402_gateway.mjs",
      integration_mode: "route_table_projection",
      route_count: gatewayRouteTable.length,
      routes: gatewayRouteTable,
    },
  };

  return { bazaarCatalog, openApiSpec, apiBaseBundle };
}

export function writeAllArtifacts() {
  for (let i = 0; i < VERTICAL_SERVERS.length; i += 1) {
    const srv = VERTICAL_SERVERS[i];
    const dir = join(SERVERS_DIR, srv.SERVER_META.name);
    writeFileSync(join(dir, "server.json"), JSON.stringify(buildServerRegistryJson(srv), null, 2) + "\n", "utf8");
    writeFileSync(join(dir, "mcp_config.example.json"), JSON.stringify(buildMcpConfigExample(srv), null, 2) + "\n", "utf8");
  }

  const { bazaarCatalog, openApiSpec, apiBaseBundle } = buildAllProjections();
  writeFileSync(join(__dirname, "x402_bazaar_catalog.json"), JSON.stringify(bazaarCatalog, null, 2) + "\n", "utf8");
  writeFileSync(join(__dirname, "openapi_3_1.json"), JSON.stringify(openApiSpec, null, 2) + "\n", "utf8");
  writeFileSync(join(__dirname, "apibase_submission_bundle.json"), JSON.stringify(apiBaseBundle, null, 2) + "\n", "utf8");

  return {
    servers: VERTICAL_SERVERS.length,
    endpoints: bazaarCatalog.total_endpoints,
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase();
if (isMain) {
  const summary = writeAllArtifacts();
  process.stdout.write(JSON.stringify({ ok: true, generated: summary }) + "\n");
}
