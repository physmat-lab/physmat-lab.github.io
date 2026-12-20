"""Serverless 7x24 Cloud Autopilot, HTTPS Probe & Commercial Radar (Zero PC Dependency, Zero Regex)."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

CORE_SITE_PATHS = (
    "/",
    "/portal.html",
    "/enterprise.html",
    "/verify.html",
    "/terms.html",
)

WISHENGINE_SITE_PATHS = (
    "/wish.html",
    "/arena.html",
    "/compose.html",
    "/proof.html",
)

INDEXNOW_KEY = "wishengineindexnow2026physmatlab"

RADAR_QUERIES = (
    "label:bounty state:open (cuda OR vulkan OR shader OR webgpu)",
    "label:bounty state:open (kernel OR roofline OR compiler OR llm)",
)

SECURITY_BLOCK_ALERT_THRESHOLD = 20
QUEUE_BACKLOG_ALERT_THRESHOLD = 5


def probe_url(url: str, timeout: int = 15, headers: dict[str, str] | None = None) -> dict[str, Any]:
    """Perform a single read-only HTTPS GET probe and return latency + status."""
    req_headers = {"User-Agent": "PhysMatLab-CloudAutopilot/4.0", "Cache-Control": "no-cache"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers, method="GET")
    started = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read(65536)
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 1)
            return {
                "url": url,
                "ok": int(resp.status) == 200,
                "status": int(resp.status),
                "latency_ms": elapsed_ms,
                "bytes_sampled": len(body),
                "body_text": body.decode("utf-8", errors="ignore"),
                "error": "",
            }
    except urllib.error.HTTPError as exc:
        elapsed_ms = round((time.perf_counter() - started) * 1000.0, 1)
        return {
            "url": url,
            "ok": False,
            "status": int(exc.code),
            "latency_ms": elapsed_ms,
            "bytes_sampled": 0,
            "body_text": "",
            "error": f"http_{exc.code}",
        }
    except Exception as exc:  # noqa: BLE001
        elapsed_ms = round((time.perf_counter() - started) * 1000.0, 1)
        return {
            "url": url,
            "ok": False,
            "status": 0,
            "latency_ms": elapsed_ms,
            "bytes_sampled": 0,
            "body_text": "",
            "error": type(exc).__name__,
        }


def probe_site_and_api(site_base: str, api_base: str) -> dict[str, Any]:
    """Probe the 5 storefront core pages plus the Cloudflare Worker /health endpoint."""
    clean_site = site_base.rstrip("/")
    clean_api = api_base.rstrip("/")

    pages: list[dict[str, Any]] = []
    for path in CORE_SITE_PATHS:
        res = probe_url(f"{clean_site}{path}")
        pages.append(
            {
                "path": path,
                "ok": res["ok"],
                "status": res["status"],
                "latency_ms": res["latency_ms"],
                "bytes_sampled": res["bytes_sampled"],
                "error": res["error"],
            }
        )

    api_raw = probe_url(f"{clean_api}/health")
    api_payload: dict[str, Any] = {}
    if api_raw["ok"] and api_raw["body_text"]:
        try:
            parsed = json.loads(api_raw["body_text"])
            if isinstance(parsed, dict):
                api_payload = parsed
        except json.JSONDecodeError:
            api_payload = {}

    api_healthy = bool(api_raw["ok"] and api_payload.get("ok") is True)
    return {
        "site_base": clean_site,
        "api_base": clean_api,
        "pages": pages,
        "all_pages_ok": all(p["ok"] for p in pages),
        "api_health": {
            "ok": api_healthy,
            "status": api_raw["status"],
            "latency_ms": api_raw["latency_ms"],
            "version": str(api_payload.get("version", "")),
            "zero_pc_cloud_fulfill": bool(api_payload.get("zero_pc_cloud_fulfill", False)),
            "error": api_raw["error"],
        },
    }


def fetch_cockpit_telemetry(api_base: str, token: str) -> dict[str, Any]:
    """Fetch read-only 4-quadrant commercial telemetry from /v1/admin/cockpit when token is present."""
    if not token.strip():
        return {"available": False, "reason": "token_not_configured"}
    url = f"{api_base.rstrip('/')}/v1/admin/cockpit"
    res = probe_url(url, timeout=20, headers={"Authorization": f"Bearer {token.strip()}"})
    if not res["ok"]:
        return {"available": False, "status": res["status"], "reason": res["error"] or "cockpit_fetch_failed"}
    try:
        data = json.loads(res["body_text"])
    except json.JSONDecodeError:
        return {"available": False, "reason": "invalid_cockpit_json"}
    if not isinstance(data, dict) or not data.get("ok"):
        return {"available": False, "reason": "cockpit_not_ok"}
    return {
        "available": True,
        "generated_at_utc": data.get("generated_at_utc", ""),
        "revenue": data.get("revenue", {}),
        "funnel": data.get("funnel", {}),
        "security": data.get("security", {}),
        "fulfillment": data.get("fulfillment", {}),
        "cloud_autonomy": data.get("cloud_autonomy", {}),
    }


def scan_public_bounty_radar(github_token: str = "", limit_per_query: int = 4) -> dict[str, Any]:
    """Lightweight read-only scan of public GPU/shader/kernel open bounties (gracefully degrades without token)."""
    headers = {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}
    if github_token.strip():
        headers["Authorization"] = f"Bearer {github_token.strip()}"

    seen_urls: set[str] = set()
    opportunities: list[dict[str, Any]] = []
    degraded = False

    for query in RADAR_QUERIES:
        encoded = urllib.parse.urlencode({"q": query, "sort": "updated", "order": "desc", "per_page": str(limit_per_query)})
        res = probe_url(f"https://api.github.com/search/issues?{encoded}", timeout=15, headers=headers)
        if not res["ok"]:
            degraded = True
            continue
        try:
            parsed = json.loads(res["body_text"])
        except json.JSONDecodeError:
            degraded = True
            continue
        for item in parsed.get("items") or []:
            html_url = str(item.get("html_url", ""))
            if not html_url or html_url in seen_urls:
                continue
            seen_urls.add(html_url)
            repo_url = str(item.get("repository_url", ""))
            repo_name = "/".join(repo_url.rstrip("/").split("/")[-2:]) if "/" in repo_url else ""
            opportunities.append(
                {
                    "title": str(item.get("title", ""))[:120],
                    "repo": repo_name,
                    "url": html_url,
                    "updated_at": str(item.get("updated_at", "")),
                    "comments": int(item.get("comments", 0)),
                }
            )

    return {
        "scanned_queries": len(RADAR_QUERIES),
        "degraded": degraded,
        "opportunities_count": len(opportunities),
        "opportunities": opportunities[:8],
    }


def evaluate_health_and_alerts(
    probes: dict[str, Any],
    cockpit: dict[str, Any],
    now_utc: dt.datetime | None = None,
    force_report: bool = False,
) -> dict[str, Any]:
    """Pure decision engine for anomaly alerts and Monday weekly executive digests."""
    now = now_utc or dt.datetime.now(dt.timezone.utc)
    alerts: list[str] = []

    for page in probes.get("pages") or []:
        if not page.get("ok"):
            alerts.append(f"SITE_DOWN:{page.get('path')}:HTTP_{page.get('status')}")

    api_health = probes.get("api_health") or {}
    if not api_health.get("ok"):
        alerts.append(f"API_DOWN:/health:HTTP_{api_health.get('status')}")

    queued_backlog = 0
    total_sec_blocks = 0
    if cockpit.get("available"):
        sec = cockpit.get("security") or {}
        sec_counts = sec.get("counts") or {}
        total_sec_blocks = int(sec.get("total_blocked", 0))
        if (
            total_sec_blocks >= SECURITY_BLOCK_ALERT_THRESHOLD
            or int(sec_counts.get("AFDIAN_REJECT", 0)) >= 5
            or int(sec_counts.get("UPLOAD_MAGIC_REJECT", 0)) >= 5
        ):
            alerts.append(f"SECURITY_SURGE:blocked={total_sec_blocks}")

        ful = cockpit.get("fulfillment") or {}
        by_st = ful.get("by_status") or {}
        queued_backlog = int(by_st.get("QUEUED_WITH_ASSET", 0)) + int(by_st.get("PENDING", 0))
        if queued_backlog > QUEUE_BACKLOG_ALERT_THRESHOLD:
            alerts.append(f"QUEUE_BACKLOG:pending={queued_backlog}")

    is_monday_digest = now.weekday() == 0 and now.hour < 6
    should_notify = bool(alerts) or is_monday_digest or force_report
    severity = "ALERT" if alerts else ("WEEKLY_DIGEST" if (is_monday_digest or force_report) else "OK")

    rev = (cockpit.get("revenue") or {}) if cockpit.get("available") else {}
    fun = (cockpit.get("funnel") or {}) if cockpit.get("available") else {}
    pages_ok = sum(1 for p in (probes.get("pages") or []) if p.get("ok"))
    pages_total = len(probes.get("pages") or [])

    title = (
        f"[PhysMat Lab {severity}] Cloud Autopilot Report"
        if alerts
        else "[PhysMat Lab Weekly] 7x24 Cloud Autopilot Digest"
    )
    summary_lines = [
        f"UTC: {now.strftime('%Y-%m-%d %H:%M UTC')}",
        f"Pages: {pages_ok}/{pages_total} OK | API v{api_health.get('version') or 'unknown'}: {'OK' if api_health.get('ok') else 'DOWN'}",
        f"Zero-PC Fulfill: {'ON' if api_health.get('zero_pc_cloud_fulfill') else 'OFF'}",
    ]
    if cockpit.get("available"):
        summary_lines.append(
            f"Orders: {rev.get('orders_count', 0)} (Refunds: {rev.get('refunds_count', 0)}) | "
            f"Active Credits: {rev.get('total_remaining_credits', 0)}"
        )
        summary_lines.append(
            f"Leads: {fun.get('leads_count', 0)} | Inquiries: {fun.get('inquiries_count', 0)} | "
            f"Queue: {queued_backlog} | SecBlocks: {total_sec_blocks}"
        )
    if alerts:
        summary_lines.append("Alerts: " + ", ".join(alerts))

    return {
        "severity": severity,
        "alerts": alerts,
        "should_notify": should_notify,
        "title": title,
        "message": "\n".join(summary_lines),
    }


def send_mobile_webhook(webhook_url: str, title: str, message: str) -> dict[str, Any]:
    if not webhook_url.strip():
        return {"sent": False, "note": "webhook_not_configured"}
    payload = json.dumps({"title": title, "body": message, "text": f"{title}\n{message}"}).encode("utf-8")
    req = urllib.request.Request(
        webhook_url.strip(),
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "PhysMatLab-CloudAutopilot/4.0"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return {"sent": 200 <= int(resp.status) < 300, "status": int(resp.status)}
    except Exception as exc:  # noqa: BLE001
        return {"sent": False, "note": type(exc).__name__}


def _classify_radar_domain(title: str) -> str:
    low = title.lower()
    if any(k in low for k in ("shader", "pbr", "blender", "vulkan", "webgpu", "optics", "sss")):
        return "3d-optics"
    if any(k in low for k in ("cuda", "gpu", "kernel", "roofline", "triton", "vram")):
        return "compute-opt"
    if any(k in low for k in ("llm", "rag", "attention", "transformer")):
        return "llm-eval"
    if any(k in low for k in ("secret", "security", "leak", "cve")):
        return "sec-audit"
    return "dev-ops"


def sync_radar_wishes_to_edge(api_base: str, opportunities: list[dict[str, Any]], dry_run: bool = False) -> dict[str, Any]:
    """Axis 7: Convert public GitHub bounty demand into idempotent open wishes on api.physmatlab.com."""
    if dry_run or not opportunities:
        return {"synced": 0, "dry_run": dry_run}
    clean_api = api_base.rstrip("/")
    synced = 0
    for item in opportunities[:4]:
        title = str(item.get("title") or "").strip()[:120]
        repo = str(item.get("repo") or "").strip()
        if len(title) < 6:
            continue
        domain_id = _classify_radar_domain(f"{title} {repo}")
        payload = json.dumps({
            "domain_id": domain_id,
            "title": f"[Radar] {title}",
            "spec_summary": f"Auto-discovered open engineering wish from public repo {repo or 'github'} — open for verifiable local black-box fulfillment.",
            "wisher_handle": "wishengine_radar",
            "source_kind": "github_radar",
            "pledge_cents": 0,
        }).encode("utf-8")
        req = urllib.request.Request(
            f"{clean_api}/v1/exchange/wishes",
            data=payload,
            headers={"Content-Type": "application/json", "User-Agent": "WishEngine-Autopilot/5.5"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                if int(resp.status) in (200, 201):
                    synced += 1
        except Exception:  # noqa: BLE001
            continue
    return {"synced": synced, "dry_run": False}


def ping_indexnow_zero_login(site_base: str, dry_run: bool = False) -> dict[str, Any]:
    """Axis 9: Zero-login open SEO push to IndexNow (Bing/Yandex/partner search engines)."""
    if dry_run:
        return {"pushed": False, "note": "dry_run"}
    clean = site_base.rstrip("/")
    host = clean.split("://", 1)[-1].split("/", 1)[0]
    urls = [f"{clean}{p}" for p in ("/", *WISHENGINE_SITE_PATHS, "/dev/index.html", "/3d/index.html", "/gpu/index.html")]
    body = json.dumps({
        "host": host,
        "key": INDEXNOW_KEY,
        "keyLocation": f"{clean}/{INDEXNOW_KEY}.txt",
        "urlList": urls,
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=body,
        headers={"Content-Type": "application/json", "User-Agent": "WishEngine-Autopilot/5.5"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return {"pushed": 200 <= int(resp.status) < 300, "status": int(resp.status), "urls": len(urls)}
    except Exception as exc:  # noqa: BLE001
        return {"pushed": False, "note": type(exc).__name__}


def run_autopilot(
    site_base: str,
    api_base: str,
    worker_token: str = "",
    github_token: str = "",
    notify_webhook: str = "",
    output_path: Path | None = None,
    skip_radar: bool = False,
    dry_run: bool = False,
    force_report: bool = False,
) -> dict[str, Any]:
    now_utc = dt.datetime.now(dt.timezone.utc)
    probes = probe_site_and_api(site_base, api_base)
    cockpit = fetch_cockpit_telemetry(api_base, worker_token)
    radar = {"skipped": True, "opportunities_count": 0, "opportunities": []} if skip_radar else scan_public_bounty_radar(github_token)
    radar_sync = {"synced": 0, "skipped": True} if skip_radar else sync_radar_wishes_to_edge(api_base, radar.get("opportunities") or [], dry_run=dry_run)
    indexnow_res = ping_indexnow_zero_login(site_base, dry_run=dry_run)
    decision = evaluate_health_and_alerts(probes, cockpit, now_utc=now_utc, force_report=force_report)

    notify_res: dict[str, Any] = {"sent": False, "note": "not_triggered"}
    if decision["should_notify"] and not dry_run:
        notify_res = send_mobile_webhook(notify_webhook, decision["title"], decision["message"])
    elif decision["should_notify"] and dry_run:
        notify_res = {"sent": False, "note": "dry_run_suppressed"}

    snapshot = {
        "schema": "PHYSMAT_CLOUD_HEALTH_SNAPSHOT_V4",
        "generated_at_utc": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "severity": decision["severity"],
        "alerts": decision["alerts"],
        "probes": probes,
        "cockpit_summary": {
            "available": cockpit.get("available", False),
            "revenue": cockpit.get("revenue", {}) if cockpit.get("available") else {},
            "funnel": cockpit.get("funnel", {}) if cockpit.get("available") else {},
            "security": cockpit.get("security", {}) if cockpit.get("available") else {},
            "fulfillment": cockpit.get("fulfillment", {}) if cockpit.get("available") else {},
            "cloud_autonomy": cockpit.get("cloud_autonomy", {}) if cockpit.get("available") else {},
        },
        "bounty_radar": radar,
        "wish_radar_sync": radar_sync,
        "indexnow_push": indexnow_res,
        "notification": notify_res,
    }
    if output_path is not None:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return snapshot


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="serverless_autopilot")
    parser.add_argument("--site-base", default=os.environ.get("SITE_BASE", "https://physmatlab.com"))
    parser.add_argument("--api-base", default=os.environ.get("API_BASE", "https://api.physmatlab.com"))
    parser.add_argument("--output", default="cloud_health_snapshot.json")
    parser.add_argument("--skip-radar", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--force-report", action="store_true")
    args = parser.parse_args(argv)

    snap = run_autopilot(
        site_base=args.site_base,
        api_base=args.api_base,
        worker_token=os.environ.get("WORKER_PULL_TOKEN", ""),
        github_token=os.environ.get("GITHUB_TOKEN", ""),
        notify_webhook=os.environ.get("NOTIFY_WEBHOOK_URL", ""),
        output_path=Path(args.output),
        skip_radar=args.skip_radar,
        dry_run=args.dry_run,
        force_report=args.force_report,
    )
    print(json.dumps({"severity": snap["severity"], "alerts": snap["alerts"], "output": args.output}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
