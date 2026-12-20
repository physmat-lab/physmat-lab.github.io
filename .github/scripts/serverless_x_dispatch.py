"""Zero-dependency Serverless X OAuth 1.0a Media+Video Dispatcher for GitHub Actions (zero local PC dep, zero regex)."""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import hashlib
import hmac
import json
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


def oauth1_header(
    method: str,
    url: str,
    ck: str,
    cs: str,
    tk: str,
    ts: str,
    extra_params: dict[str, str] | None = None,
) -> str:
    params: dict[str, str] = {
        "oauth_consumer_key": ck,
        "oauth_nonce": secrets.token_hex(16),
        "oauth_signature_method": "HMAC-SHA1",
        "oauth_timestamp": str(int(time.time())),
        "oauth_token": tk,
        "oauth_version": "1.0",
    }
    sig_params = dict(params)
    if extra_params:
        sig_params.update(extra_params)

    def enc(s: str) -> str:
        return urllib.parse.quote(str(s), safe="~")

    norm = "&".join(f"{enc(k)}={enc(sig_params[k])}" for k in sorted(sig_params))
    base = "&".join([method.upper(), enc(url), enc(norm)])
    key = f"{enc(cs)}&{enc(ts)}".encode("ascii")
    sig = base64.b64encode(hmac.new(key, base.encode("ascii"), hashlib.sha1).digest()).decode("ascii")
    params["oauth_signature"] = sig
    return "OAuth " + ", ".join(f'{enc(k)}="{enc(v)}"' for k, v in sorted(params.items()))


def _x_form_post(url: str, form: dict[str, str], ck: str, cs: str, tk: str, ts: str) -> dict:
    body = urllib.parse.urlencode(form).encode("ascii")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": oauth1_header("POST", url, ck, cs, tk, ts, extra_params=form),
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "PhysMatLab-ServerlessX/5.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        raw = resp.read().decode("utf-8", errors="replace")
        return json.loads(raw) if raw.strip() else {}


def upload_media(image_path: Path, ck: str, cs: str, tk: str, ts: str) -> str:
    url = "https://upload.twitter.com/1.1/media/upload.json"
    boundary = "----PhysMatXMedia" + secrets.token_hex(8)
    raw = image_path.read_bytes()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="media"; filename="{image_path.name}"\r\n'
        "Content-Type: application/octet-stream\r\n\r\n"
    ).encode("utf-8") + raw + f"\r\n--{boundary}--\r\n".encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": oauth1_header("POST", url, ck, cs, tk, ts),
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "User-Agent": "PhysMatLab-ServerlessX/5.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        parsed = json.loads(resp.read().decode("utf-8", errors="replace"))
    media_id = str(parsed.get("media_id_string", ""))
    if not media_id:
        raise RuntimeError(f"X media upload missing media_id_string: {parsed}")
    return media_id


def upload_video_chunked(video_path: Path, ck: str, cs: str, tk: str, ts: str) -> str:
    """Official X v1.1 chunked MP4 upload: INIT -> APPEND -> FINALIZE -> STATUS."""
    url = "https://upload.twitter.com/1.1/media/upload.json"
    raw = video_path.read_bytes()
    total_bytes = len(raw)

    init_resp = _x_form_post(
        url,
        {
            "command": "INIT",
            "total_bytes": str(total_bytes),
            "media_type": "video/mp4",
            "media_category": "tweet_video",
        },
        ck,
        cs,
        tk,
        ts,
    )
    media_id = str(init_resp.get("media_id_string", ""))
    if not media_id:
        raise RuntimeError(f"X video INIT failed: {init_resp}")

    chunk_size = 2 * 1024 * 1024
    seg_idx = 0
    for offset in range(0, total_bytes, chunk_size):
        chunk = raw[offset : offset + chunk_size]
        boundary = "----PhysMatXChunk" + secrets.token_hex(8)
        body = (
            f"--{boundary}\r\n"
            'Content-Disposition: form-data; name="command"\r\n\r\nAPPEND\r\n'
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="media_id"\r\n\r\n{media_id}\r\n'
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="segment_index"\r\n\r\n{seg_idx}\r\n'
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="media"; filename="chunk_{seg_idx}.mp4"\r\n'
            "Content-Type: application/octet-stream\r\n\r\n"
        ).encode("utf-8") + chunk + f"\r\n--{boundary}--\r\n".encode("utf-8")
        req = urllib.request.Request(
            url,
            data=body,
            headers={
                "Authorization": oauth1_header("POST", url, ck, cs, tk, ts),
                "Content-Type": f"multipart/form-data; boundary={boundary}",
                "User-Agent": "PhysMatLab-ServerlessX/5.0",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=90) as resp:
            resp.read()
        seg_idx += 1

    fin_resp = _x_form_post(url, {"command": "FINALIZE", "media_id": media_id}, ck, cs, tk, ts)
    proc = fin_resp.get("processing_info")
    while proc and proc.get("state") in ("pending", "in_progress"):
        wait_s = max(1, min(int(proc.get("check_after_secs", 3)), 15))
        time.sleep(wait_s)
        q_params = {"command": "STATUS", "media_id": media_id}
        status_url = f"{url}?{urllib.parse.urlencode(q_params)}"
        req = urllib.request.Request(
            status_url,
            headers={
                "Authorization": oauth1_header("GET", url, ck, cs, tk, ts, extra_params=q_params),
                "User-Agent": "PhysMatLab-ServerlessX/5.0",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            st_data = json.loads(resp.read().decode("utf-8", errors="replace"))
        proc = st_data.get("processing_info")
        if proc and proc.get("state") == "failed":
            raise RuntimeError(f"X video processing failed: {proc}")
    return media_id


def post_tweet(text: str, ck: str, cs: str, tk: str, ts: str, media_id: str = "", reply_to: str = "") -> str:
    url = "https://api.x.com/2/tweets"
    payload: dict = {"text": text}
    if media_id:
        payload["media"] = {"media_ids": [media_id]}
    if reply_to:
        payload["reply"] = {"in_reply_to_tweet_id": reply_to}
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": oauth1_header("POST", url, ck, cs, tk, ts),
            "Content-Type": "application/json",
            "User-Agent": "PhysMatLab-ServerlessX/5.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        err = exc.read().decode("utf-8", errors="replace")[:300]
        raise RuntimeError(f"X API HTTP {exc.code}: {err}") from exc
    return str((data.get("data") or {}).get("id", ""))


def notify_velocity_window(slug: str, root_id: str, media_kind: str, webhook_url: str = "") -> bool:
    hook = (webhook_url or os.environ.get("NOTIFY_WEBHOOK_URL", "")).strip()
    if not hook or not root_id:
        return False
    msg = (
        f"[PhysMat X 30m Velocity Window] Published {slug} ({media_kind}).\n"
        f"Tweet: https://x.com/i/web/status/{root_id}\n"
        "Tip: Drop 1-2 human peer replies in the next 30 minutes to trigger the reply multiplier."
    )
    req = urllib.request.Request(
        hook,
        data=json.dumps({"title": f"X Live: {slug}", "text": msg, "body": msg}).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "PhysMatLab-ServerlessX/5.0"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return 200 <= int(resp.status) < 300
    except Exception:  # noqa: BLE001
        return False


def _has_outbound_link(text: str) -> bool:
    low = text.lower()
    return ("http://" in low) or ("https://" in low)


def _resolve_media(next_item: dict, site_root: Path) -> tuple[str, Path | None]:
    vid_rel = str(next_item.get("video_rel", "")).strip()
    if vid_rel:
        vp = site_root / vid_rel
        if vp.exists() and vp.stat().st_size > 0:
            return "video", vp
    img_rel = str(next_item.get("image_rel", "")).strip()
    if img_rel:
        ip = site_root / img_rel
        if ip.exists() and ip.stat().st_size > 0:
            return "image", ip
    return "none", None


def dispatch_next(queue_file: Path, ledger_file: Path, site_root: Path, live: bool = False) -> dict:
    if not queue_file.exists():
        return {"status": "no_queue"}
    queue = json.loads(queue_file.read_text(encoding="utf-8"))
    ledger = json.loads(ledger_file.read_text(encoding="utf-8")) if ledger_file.exists() else {"posted": {}}
    posted = ledger.setdefault("posted", {})

    next_item = next((it for it in queue.get("items", []) if it["slug"] not in posted), None)
    if not next_item:
        return {"status": "queue_complete", "posted_count": len(posted)}

    tweets = list(next_item.get("tweets", []))
    if not tweets:
        raise ValueError(f"Queue item {next_item['slug']} has no tweets")
    if _has_outbound_link(tweets[0]):
        raise ValueError(f"Algorithm guard: lead tweet of {next_item['slug']} must not contain outbound links")

    reply_link = str(next_item.get("reply_with_link", "")).strip()
    all_posts = tweets + ([reply_link] if reply_link else [])
    for idx, txt in enumerate(all_posts, start=1):
        if len(txt) > 280:
            raise ValueError(f"Post #{idx} of {next_item['slug']} exceeds 280 chars ({len(txt)})")

    media_kind, media_path = _resolve_media(next_item, site_root)
    if not live:
        return {
            "status": "dry_run_ready",
            "slug": next_item["slug"],
            "posts": len(all_posts),
            "media_kind": media_kind,
            "media": str(media_path.name) if media_path else "none",
            "image": str(media_path.name) if (media_kind == "image" and media_path) else "none",
        }

    ck = os.environ.get("X_API_KEY", "").strip()
    cs = os.environ.get("X_API_SECRET", "").strip()
    tk = os.environ.get("X_ACCESS_TOKEN", "").strip()
    ts = os.environ.get("X_ACCESS_SECRET", "").strip()
    if not all([ck, cs, tk, ts]):
        return {"status": "standby_missing_secrets", "slug": next_item["slug"]}

    media_id = ""
    if media_kind == "video" and media_path:
        media_id = upload_video_chunked(media_path, ck, cs, tk, ts)
    elif media_kind == "image" and media_path:
        media_id = upload_media(media_path, ck, cs, tk, ts)

    prev_id = ""
    root_id = ""
    for idx, txt in enumerate(all_posts):
        tid = post_tweet(txt, ck, cs, tk, ts, media_id=media_id if idx == 0 else "", reply_to=prev_id)
        if idx == 0:
            root_id = tid
        prev_id = tid
        time.sleep(2.0)

    posted[next_item["slug"]] = {
        "root_tweet_id": root_id,
        "media_kind": media_kind,
        "posted_at_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    ledger_file.parent.mkdir(parents=True, exist_ok=True)
    ledger_file.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    alerted = notify_velocity_window(next_item["slug"], root_id, media_kind)
    return {
        "status": "published",
        "slug": next_item["slug"],
        "root_tweet_id": root_id,
        "media_kind": media_kind,
        "velocity_alert_sent": alerted,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="serverless_x_dispatch")
    parser.add_argument("--queue", default="x_queue/queue.json")
    parser.add_argument("--ledger", default="x_queue/posted_ledger.json")
    parser.add_argument("--site-root", default=".")
    parser.add_argument("--live", action="store_true")
    args = parser.parse_args(argv)
    res = dispatch_next(Path(args.queue), Path(args.ledger), Path(args.site_root), live=args.live)
    print(json.dumps(res, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
