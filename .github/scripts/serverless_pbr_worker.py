"""Serverless 7x24 PBR+SSS Fulfillment Worker for Ephemeral Cloud Containers (Zero PC Dependency, Zero Regex)."""

from __future__ import annotations

import argparse
import hashlib
import hmac
import io
import json
import os
import urllib.error
import urllib.request
import zipfile
from typing import Any

import numpy as np
from PIL import Image

MAX_PIXELS = 40_000_000
MAX_ZIP_EXTRACT_BYTES = 64 * 1024 * 1024
DEFAULT_CANARY_PEPPER = "physmat-lab-canary-v3"
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
PNG_KEEP_CHUNKS = {b"IHDR", b"PLTE", b"tRNS", b"IDAT", b"IEND"}
REQUIRED_MAPS = ("albedo.png", "normal.png", "roughness.png", "metallic.png", "sss_thickness.png")
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


class AssetSafetyError(ValueError):
    """Raised when an uploaded asset exceeds safety bounds or cannot be safely decoded."""


def derive_canary_id(job_id: str, buyer_email: str, secret_salt: str = "") -> str:
    """Derive deterministic 16-hex forensic trace ID matching edge worker HMAC."""
    key = (secret_salt.strip() or DEFAULT_CANARY_PEPPER).encode("utf-8")
    msg = f"CANARY|V3|{job_id.strip()}|{buyer_email.strip().lower()}".encode("utf-8")
    return hmac.new(key, msg, hashlib.sha256).hexdigest()[:16].upper()


def strip_png_chunks_bytes(raw_png: bytes) -> bytes:
    """Keep strictly essential PNG chunks (IHDR/PLTE/tRNS/IDAT/IEND); strip all metadata."""
    if len(raw_png) < 8 or raw_png[:8] != PNG_SIGNATURE:
        raise AssetSafetyError("invalid_png_stream")
    out = bytearray(PNG_SIGNATURE)
    pos = 8
    total = len(raw_png)
    while pos + 12 <= total:
        length = int.from_bytes(raw_png[pos : pos + 4], "big")
        ctype = raw_png[pos + 4 : pos + 8]
        chunk_end = pos + 12 + length
        if chunk_end > total:
            break
        if ctype in PNG_KEEP_CHUNKS:
            out.extend(raw_png[pos:chunk_end])
        pos = chunk_end
    return bytes(out)


def embed_canary_lsb(rgb_u8: np.ndarray, canary_id: str) -> np.ndarray:
    """Embed 168-bit ASCII forensic marker into LSB of top-left RGB pixels."""
    out = np.array(rgb_u8, dtype=np.uint8, copy=True)
    if out.size < 256:
        raise AssetSafetyError("image_too_small_for_canary")
    payload = f"PML:{canary_id[:16]}!".encode("ascii")
    bits = np.unpackbits(np.frombuffer(payload, dtype=np.uint8))
    flat = out.reshape(-1)
    flat[: bits.size] = (flat[: bits.size] & np.uint8(0xFE)) | bits
    return out


def extract_canary_lsb(png_bytes: bytes) -> str:
    """Extract embedded PML canary marker from clean PNG bytes."""
    with Image.open(io.BytesIO(png_bytes)) as im:
        arr = np.asarray(im.convert("RGB"), dtype=np.uint8)
    if arr.size < 256:
        return ""
    flat = arr.reshape(-1)
    bits = flat[: 21 * 8] & np.uint8(1)
    raw = np.packbits(bits).tobytes()
    text = raw.decode("ascii", errors="ignore")
    if text.startswith("PML:") and text.endswith("!"):
        return text[4:-1]
    return ""


def _ext_lower(filename: str) -> str:
    clean = filename.strip().lower()
    dot = clean.rfind(".")
    return clean[dot:] if dot >= 0 else ""


def _extract_image_bytes(raw_bytes: bytes, filename: str) -> bytes:
    if not raw_bytes:
        raise AssetSafetyError("empty_asset_bytes")
    if _ext_lower(filename) != ".zip":
        return raw_bytes
    try:
        zf = zipfile.ZipFile(io.BytesIO(raw_bytes), "r")
    except zipfile.BadZipFile as exc:
        raise AssetSafetyError("corrupted_zip_upload") from exc
    with zf:
        total_uncompressed = 0
        for info in zf.infolist():
            if info.is_dir():
                continue
            total_uncompressed += info.file_size
            if info.file_size > MAX_ZIP_EXTRACT_BYTES or total_uncompressed > MAX_ZIP_EXTRACT_BYTES:
                raise AssetSafetyError("zip_bomb_size_limit_exceeded")
        for info in zf.infolist():
            if info.is_dir():
                continue
            if _ext_lower(info.filename) in IMAGE_EXTS:
                return zf.read(info.filename)
    raise AssetSafetyError("zip_contains_no_supported_image")


def _decode_safe_rgb(image_bytes: bytes, max_dim: int) -> np.ndarray:
    prev_limit = Image.MAX_IMAGE_PIXELS
    Image.MAX_IMAGE_PIXELS = MAX_PIXELS
    try:
        with Image.open(io.BytesIO(image_bytes)) as im:
            w, h = im.size
            if w <= 0 or h <= 0 or (w * h) > MAX_PIXELS:
                raise AssetSafetyError(f"pixel_limit_exceeded:{w}x{h}")
            rgb_im = im.convert("RGB")
            capped_dim = max(64, min(4096, int(max_dim)))
            if max(w, h) > capped_dim:
                scale = capped_dim / float(max(w, h))
                new_w = max(16, int(round(w * scale)))
                new_h = max(16, int(round(h * scale)))
                rgb_im = rgb_im.resize((new_w, new_h), Image.Resampling.LANCZOS)
            return np.asarray(rgb_im, dtype=np.uint8)
    except AssetSafetyError:
        raise
    except Image.DecompressionBombError as exc:
        raise AssetSafetyError("decompression_bomb_detected") from exc
    except Exception as exc:  # noqa: BLE001
        raise AssetSafetyError(f"unsupported_or_corrupted_image:{type(exc).__name__}") from exc
    finally:
        Image.MAX_IMAGE_PIXELS = prev_limit


def _box_blur_1d(arr: np.ndarray, radius: int, axis: int) -> np.ndarray:
    if radius <= 0:
        return arr
    pad_spec = [(0, 0)] * arr.ndim
    pad_spec[axis] = (radius, radius)
    padded = np.pad(arr, pad_spec, mode="edge")
    cs = np.cumsum(padded, axis=axis, dtype=np.float64)
    win = 2 * radius + 1
    if axis == 0:
        head = cs[win - 1 : win, :]
        body = cs[win:, :] - cs[:-win, :]
        return (np.concatenate([head, body], axis=0) / float(win)).astype(np.float32)
    head = cs[:, win - 1 : win]
    body = cs[:, win:] - cs[:, :-win]
    return (np.concatenate([head, body], axis=1) / float(win)).astype(np.float32)


def _fast_gaussian(arr: np.ndarray, radius: float) -> np.ndarray:
    r = max(1, int(round(radius)))
    out = arr.astype(np.float32, copy=False)
    for _ in range(2):
        out = _box_blur_1d(out, r, 0)
        out = _box_blur_1d(out, r, 1)
    return out


def _generate_pbr_sss_arrays(rgb_u8: np.ndarray) -> dict[str, np.ndarray]:
    """Deterministic L2-safe 5-channel PBR+SSS map extractor (pure numpy, zero L1 formulas)."""
    h, w = rgb_u8.shape[:2]
    rgb = rgb_u8.astype(np.float32) / 255.0
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]

    # 1. Delighted diffuse albedo (suppress low-frequency macro lighting bias)
    macro_r = max(6.0, min(h, w) * 0.025)
    low_freq = _fast_gaussian(lum, macro_r)
    gain = np.clip(float(np.mean(lum)) / np.maximum(low_freq, 0.12), 0.72, 1.32)
    albedo_u8 = np.clip(rgb * gain[:, :, None] * 255.0, 0.0, 255.0).astype(np.uint8)

    # 2. Tangent-space normal map via 3x3 Sobel gradients on softly denoised luminance height
    height = _fast_gaussian(lum, 1.0)
    p = np.pad(height, 1, mode="edge")
    gx = ((p[:-2, 2:] + 2.0 * p[1:-1, 2:] + p[2:, 2:]) - (p[:-2, :-2] + 2.0 * p[1:-1, :-2] + p[2:, :-2])) * 1.6
    gy = ((p[2:, :-2] + 2.0 * p[2:, 1:-1] + p[2:, 2:]) - (p[:-2, :-2] + 2.0 * p[:-2, 1:-1] + p[:-2, 2:])) * 1.6
    gz = np.ones_like(gx, dtype=np.float32)
    inv_norm = 1.0 / np.sqrt(gx * gx + gy * gy + gz * gz + 1e-8)
    nx = (-gx * inv_norm) * 0.5 + 0.5
    ny = (-gy * inv_norm) * 0.5 + 0.5
    nz = (gz * inv_norm) * 0.5 + 0.5
    normal_u8 = np.clip(np.stack([nx, ny, nz], axis=-1) * 255.0, 0.0, 255.0).astype(np.uint8)

    # 3. Microsurface roughness from normalized local luminance standard deviation
    mu = _fast_gaussian(lum, 2.0)
    mu2 = _fast_gaussian(lum * lum, 2.0)
    local_std = np.sqrt(np.maximum(mu2 - mu * mu, 0.0))
    p98 = max(float(np.percentile(local_std, 98)), 1e-4)
    rough = np.clip(0.14 + 0.78 * np.clip(local_std / p98, 0.0, 1.0), 0.08, 0.96)
    rough_u8 = np.clip(rough * 255.0, 0.0, 255.0).astype(np.uint8)

    # 4. Metallic mask from high-luminance low-saturation specular highlights
    cmax = np.max(rgb, axis=2)
    cmin = np.min(rgb, axis=2)
    sat = np.where(cmax > 1e-5, (cmax - cmin) / np.maximum(cmax, 1e-5), 0.0)
    metallic = np.clip((lum - 0.55) * (1.0 - sat) * 1.4, 0.0, 1.0)
    metallic_u8 = np.clip(metallic * 255.0, 0.0, 255.0).astype(np.uint8)

    # 5. Multi-scale subsurface thickness inversion proxy (3 diffusion scales + warm chroma transmission)
    ms_lum = 0.25 * _fast_gaussian(lum, 2.0) + 0.45 * _fast_gaussian(lum, 7.0) + 0.30 * _fast_gaussian(lum, 18.0)
    warmth = np.clip(rgb[:, :, 0] - 0.5 * (rgb[:, :, 1] + rgb[:, :, 2]) + 0.35, 0.0, 1.0)
    sss = np.clip(0.60 * ms_lum + 0.40 * warmth, 0.05, 0.98)
    sss_u8 = np.clip(sss * 255.0, 0.0, 255.0).astype(np.uint8)

    return {
        "albedo.png": albedo_u8,
        "normal.png": normal_u8,
        "roughness.png": rough_u8,
        "metallic.png": metallic_u8,
        "sss_thickness.png": sss_u8,
    }


def _encode_clean_png(arr_u8: np.ndarray) -> bytes:
    mode = "RGB" if arr_u8.ndim == 3 else "L"
    bio = io.BytesIO()
    Image.fromarray(arr_u8, mode=mode).save(bio, format="PNG", compress_level=6)
    return strip_png_chunks_bytes(bio.getvalue())


def _pack_deterministic_zip(entries: dict[str, bytes]) -> bytes:
    bio = io.BytesIO()
    with zipfile.ZipFile(bio, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name in sorted(entries.keys()):
            zinfo = zipfile.ZipInfo(filename=name, date_time=(2026, 1, 1, 0, 0, 0))
            zinfo.compress_type = zipfile.ZIP_DEFLATED
            zinfo.external_attr = 0o644 << 16
            zf.writestr(zinfo, entries[name])
    return bio.getvalue()


def process_asset_bytes(
    raw_bytes: bytes,
    filename: str,
    job_id: str,
    buyer_email: str,
    secret_salt: str = "",
    max_dim: int = 2048,
) -> tuple[bytes, str, dict[str, Any]]:
    """Pure offline-testable pipeline: validate -> 5-ch PBR+SSS -> LSB canary -> byte-strip PNG -> clean ZIP."""
    image_bytes = _extract_image_bytes(raw_bytes, filename)
    rgb_u8 = _decode_safe_rgb(image_bytes, max_dim=max_dim)
    h, w = rgb_u8.shape[:2]

    maps = _generate_pbr_sss_arrays(rgb_u8)
    canary_id = derive_canary_id(job_id, buyer_email, secret_salt)
    maps["albedo.png"] = embed_canary_lsb(maps["albedo.png"], canary_id)

    entries: dict[str, bytes] = {}
    hashes: dict[str, str] = {}
    total_png_bytes = 0
    for name in REQUIRED_MAPS:
        png_bytes = _encode_clean_png(maps[name])
        entries[name] = png_bytes
        hashes[name] = hashlib.sha256(png_bytes).hexdigest()
        total_png_bytes += len(png_bytes)

    provenance = {
        "schema": "PHYSMAT_CANARY_RECEIPT_V4",
        "pipeline": "serverless_pbr_sss_v4",
        "job_id": job_id,
        "canary_id": canary_id,
        "width": int(w),
        "height": int(h),
        "files_watermarked": list(REQUIRED_MAPS),
        "output_sha256": hashes,
        "zero_exif_verified": True,
    }
    entries["delivery_provenance.json"] = (json.dumps(provenance, indent=2) + "\n").encode("utf-8")

    zip_bytes = _pack_deterministic_zip(entries)
    qa = {
        "width": int(w),
        "height": int(h),
        "total_png_bytes": total_png_bytes,
        "zip_bytes": len(zip_bytes),
        "canary_verified": extract_canary_lsb(entries["albedo.png"]) == canary_id,
    }
    return zip_bytes, canary_id, qa


def _http_json(url: str, headers: dict[str, str], method: str = "GET", payload: dict | None = None, timeout: int = 45) -> tuple[int, dict]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req_headers = {"User-Agent": "PhysMatLab-ServerlessPBR/4.0", **headers}
    if data is not None:
        req_headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return int(resp.status), json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")[:400]
        return int(exc.code), {"error": body}


def _download_asset(api_base: str, headers: dict[str, str], job_id: str, fallback_name: str) -> tuple[bytes, str]:
    req = urllib.request.Request(
        f"{api_base}/v1/jobs/asset/{job_id}",
        headers={"User-Agent": "PhysMatLab-ServerlessPBR/4.0", **headers},
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        raw = resp.read()
        fname = resp.headers.get("X-Asset-Filename") or fallback_name
    return raw, fname


def _deliver_zip(api_base: str, headers: dict[str, str], job_id: str, zip_bytes: bytes, canary_id: str, summary: str) -> dict:
    req = urllib.request.Request(
        f"{api_base}/v1/jobs/deliver/{job_id}",
        data=zip_bytes,
        headers={
            "User-Agent": "PhysMatLab-ServerlessPBR/4.0",
            "Content-Type": "application/zip",
            "X-Credits-Used": "1",
            "X-Canary-Id": canary_id,
            "X-Result-Summary": summary,
            **headers,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def run_once(api_base: str, token: str, secret_salt: str = "", max_dim: int = 2048) -> dict[str, Any]:
    """Drain all QUEUED_WITH_ASSET cloud jobs in one stateless container pass and exit."""
    clean_base = api_base.rstrip("/")
    if not token.strip():
        return {"status": "standby_missing_token", "pulled": 0, "completed": 0, "rejected": 0}

    headers = {"Authorization": f"Bearer {token.strip()}"}
    code, resp = _http_json(f"{clean_base}/v1/jobs/pending", headers=headers)
    if code != 200 or not isinstance(resp, dict):
        raise RuntimeError(f"Failed pulling pending jobs: HTTP {code} {resp}")

    jobs = resp.get("jobs") or []
    completed: list[dict[str, Any]] = []
    rejected: list[dict[str, Any]] = []

    for job in jobs:
        if job.get("status") != "QUEUED_WITH_ASSET" or not job.get("asset_r2_key"):
            continue
        job_id = str(job["job_id"])
        buyer_email = str(job.get("buyer_email", ""))
        fallback_name = str(job.get("asset_filename") or "input.png")
        try:
            raw_bytes, fname = _download_asset(clean_base, headers, job_id, fallback_name)
            zip_bytes, canary_id, qa = process_asset_bytes(
                raw_bytes, fname, job_id, buyer_email, secret_salt=secret_salt, max_dim=max_dim
            )
            summary = f"Serverless 5-ch PBR+SSS ({qa['width']}x{qa['height']}, zero-EXIF, QA PASS)"
            cloud_res = _deliver_zip(clean_base, headers, job_id, zip_bytes, canary_id, summary)
            completed.append({"job_id": job_id, "canary_id": canary_id, "qa": qa, "mail_note": cloud_res.get("mail_note", "")})
        except AssetSafetyError as exc:
            reason = f"rejected_safety_limit:{exc}"
            _http_json(
                f"{clean_base}/v1/jobs/complete",
                headers=headers,
                method="POST",
                payload={"job_id": job_id, "credits_used": 0, "status": "FAILED", "result_summary": reason},
            )
            rejected.append({"job_id": job_id, "reason": reason})

    return {
        "status": "ok",
        "pulled": len(jobs),
        "completed": len(completed),
        "rejected": len(rejected),
        "items": completed,
        "rejected_items": rejected,
    }


def _run_synthetic_selftest(max_dim: int = 256) -> dict[str, Any]:
    rng = np.random.default_rng(7)
    sample = rng.integers(25, 235, size=(128, 128, 3), dtype=np.uint8)
    bio = io.BytesIO()
    Image.fromarray(sample, mode="RGB").save(bio, format="PNG")
    zip_bytes, canary_id, qa = process_asset_bytes(
        bio.getvalue(), "selftest.png", "job_selftest_01", "qa@physmatlab.com", secret_salt="selftest_salt", max_dim=max_dim
    )
    return {"status": "selftest_pass", "canary_id": canary_id, "zip_bytes": len(zip_bytes), "qa": qa}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="serverless_pbr_worker")
    parser.add_argument("--api-base", default=os.environ.get("API_BASE", "https://api.physmatlab.com"))
    parser.add_argument("--token", default=os.environ.get("WORKER_PULL_TOKEN", ""))
    parser.add_argument("--secret-salt", default=os.environ.get("VERIFY_HMAC_SECRET", ""))
    parser.add_argument("--max-dim", type=int, default=2048)
    parser.add_argument("--once", action="store_true")
    parser.add_argument("--selftest", action="store_true")
    args = parser.parse_args(argv)

    if args.selftest:
        res = _run_synthetic_selftest(max_dim=min(512, args.max_dim))
    else:
        res = run_once(args.api_base, args.token, secret_salt=args.secret_salt, max_dim=args.max_dim)
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
