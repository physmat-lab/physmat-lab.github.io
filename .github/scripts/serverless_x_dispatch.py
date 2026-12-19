"""Zero-dependency Serverless X OAuth 1.0a Dispatcher for GitHub Actions (zero local PC dependency, zero regex)."""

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


def oauth1_header(method: str, url: str, ck: str, cs: str, tk: str, ts: str) -> str:
    params = {
        "oauth_consumer_key": ck,
        "oauth_nonce": secrets.token_hex(16),
        "oauth_signature_method": "HMAC-SHA1",
        "oauth_timestamp": str(int(time.time())),
        "oauth_token": tk,
        "oauth_version": "1.0",
    }

    def enc(s: str) -> str:
        return urllib.parse.quote(str(s), safe="~")

    norm = "&".join(f"{enc(k)}={enc(params[k])}" for k in sorted(params))
    base = "&".join([method.upper(), enc(url), enc(norm)])
    key = f"{enc(cs)}&{enc(ts)}".encode("ascii")
    sig = base64.b64encode(hmac.new(key, base.encode("ascii"), hashlib.sha1).digest()).decode("ascii")
    params["oauth_signature"] = sig
    return "OAuth " + ", ".join(f'{enc(k)}="{enc(v)}"' for k, v in sorted(params.items()))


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
            "User-Agent": "PhysMatLab-ServerlessX/3.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        parsed = json.loads(resp.read().decode("utf-8", errors="replace"))
    media_id = str(parsed.get("media_id_string", ""))
    if not media_id:
        raise RuntimeError(f"X media upload missing media_id_string: {parsed}")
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
            "User-Agent": "PhysMatLab-ServerlessX/3.0",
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
    reply_link = str(next_item.get("reply_with_link", "")).strip()
    all_posts = tweets + ([reply_link] if reply_link else [])
    for idx, txt in enumerate(all_posts, start=1):
        if len(txt) > 280:
            raise ValueError(f"Post #{idx} of {next_item['slug']} exceeds 280 chars ({len(txt)})")

    img_rel = str(next_item.get("image_rel", "")).strip()
    img_path = (site_root / img_rel) if img_rel else None
    if img_path and not img_path.exists():
        img_path = None

    if not live:
        return {
            "status": "dry_run_ready",
            "slug": next_item["slug"],
            "posts": len(all_posts),
            "image": str(img_path.name) if img_path else "none",
        }

    ck = os.environ.get("X_API_KEY", "").strip()
    cs = os.environ.get("X_API_SECRET", "").strip()
    tk = os.environ.get("X_ACCESS_TOKEN", "").strip()
    ts = os.environ.get("X_ACCESS_SECRET", "").strip()
    if not all([ck, cs, tk, ts]):
        return {"status": "standby_missing_secrets", "slug": next_item["slug"]}

    media_id = upload_media(img_path, ck, cs, tk, ts) if img_path else ""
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
        "posted_at_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    ledger_file.parent.mkdir(parents=True, exist_ok=True)
    ledger_file.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {"status": "published", "slug": next_item["slug"], "root_tweet_id": root_id}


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
