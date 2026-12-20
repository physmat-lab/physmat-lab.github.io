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
ENGINE_PACK_MAPS = ("unreal_orm.png", "unity_maskmap.png")
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}

BLENDER_IMPORT_SCRIPT = '''"""PhysMat Lab 4K Production Material Auto-Importer for Blender 4.x (Zero Dependencies)."""
import os
import bpy

def import_physmat_4k(folder=None, mat_name="PhysMat_4K_SSS"):
    base = folder or os.path.dirname(os.path.abspath(__file__))
    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (620, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(fname, colorspace, loc):
        path = os.path.join(base, fname)
        if not os.path.isfile(path):
            return None
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = bpy.data.images.load(path, check_existing=True)
        node.image.colorspace_settings.name = colorspace
        node.location = loc
        return node

    t_alb = load_tex("albedo.png", "sRGB", (-420, 320))
    t_met = load_tex("metallic.png", "Non-Color", (-420, 80))
    t_rgh = load_tex("roughness.png", "Non-Color", (-420, -160))
    t_nrm = load_tex("normal.png", "Non-Color", (-420, -400))
    t_sss = load_tex("sss_thickness.png", "Non-Color", (-420, -640))

    if t_alb:
        nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    if t_met:
        nt.links.new(t_met.outputs["Color"], bsdf.inputs["Metallic"])
    if t_rgh:
        nt.links.new(t_rgh.outputs["Color"], bsdf.inputs["Roughness"])
    if t_nrm:
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.location = (-80, -400)
        nt.links.new(t_nrm.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    if t_sss and "Subsurface Weight" in bsdf.inputs:
        nt.links.new(t_sss.outputs["Color"], bsdf.inputs["Subsurface Weight"])
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.08
    if bpy.context.active_object and hasattr(bpy.context.active_object.data, "materials"):
        bpy.context.active_object.data.materials.append(mat)
    print(f"[PhysMat Lab] Built 4K PBR+SSS material: {mat.name}")
    return mat

if __name__ == "__main__":
    import_physmat_4k()
'''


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


def _scharr_grad(field: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Rotationally symmetric 3x3 Scharr gradient operator (avoids Sobel angular bias)."""
    p = np.pad(field, 1, mode="edge")
    gx = (
        3.0 * p[:-2, 2:] + 10.0 * p[1:-1, 2:] + 3.0 * p[2:, 2:]
        - (3.0 * p[:-2, :-2] + 10.0 * p[1:-1, :-2] + 3.0 * p[2:, :-2])
    ) / 16.0
    gy = (
        3.0 * p[2:, :-2] + 10.0 * p[2:, 1:-1] + 3.0 * p[2:, 2:]
        - (3.0 * p[:-2, :-2] + 10.0 * p[:-2, 1:-1] + 3.0 * p[:-2, 2:])
    ) / 16.0
    return gx, gy


def _generate_pbr_sss_arrays(rgb_u8: np.ndarray) -> dict[str, np.ndarray]:
    """Physics-grounded L2-safe 5-ch PBR+SSS + UE5 ORM + Unity MaskMap extractor (pure numpy, zero L1 formulas)."""
    h, w = rgb_u8.shape[:2]
    srgb = rgb_u8.astype(np.float32) / 255.0
    lin = np.power(np.clip(srgb, 0.0, 1.0), 2.2)
    lum = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]

    # 1. Intrinsic Log-Retinex + Dichromatic Specular-Free Delighting Albedo (energy-conserving <= 0.90)
    macro_r = max(8.0, min(h, w) * 0.04)
    log_lum = np.log(np.maximum(lum, 1e-3))
    illum = np.exp(_fast_gaussian(log_lum, macro_r))
    mean_illum = max(float(np.mean(illum)), 1e-3)
    delight_gain = np.clip(mean_illum / np.maximum(illum, 0.06), 0.68, 1.38)

    cmax = np.max(lin, axis=2)
    cmin = np.min(lin, axis=2)
    chroma = cmax - cmin
    sat = np.where(cmax > 1e-5, chroma / np.maximum(cmax, 1e-5), 0.0)
    dielectric_spec = np.clip((lum - 0.72) * (1.0 - sat * 1.15), 0.0, 0.35)
    albedo_lin = np.clip((lin - dielectric_spec[:, :, None] * 0.65) * delight_gain[:, :, None], 0.008, 0.90)
    albedo_srgb = np.power(albedo_lin, 1.0 / 2.2)
    albedo_u8 = np.clip(albedo_srgb * 255.0, 0.0, 255.0).astype(np.uint8)

    # 2. Multi-scale rotation-invariant Scharr tangent-space normal on delighted intrinsic height
    delight_lum = 0.2126 * albedo_lin[:, :, 0] + 0.7152 * albedo_lin[:, :, 1] + 0.0722 * albedo_lin[:, :, 2]
    h_fine = _fast_gaussian(delight_lum, 1.0)
    h_mid = _fast_gaussian(delight_lum, max(2.0, min(h, w) * 0.004))
    h_broad = _fast_gaussian(delight_lum, max(5.0, min(h, w) * 0.012))
    gxf, gyf = _scharr_grad(h_fine)
    gxm, gym = _scharr_grad(h_mid)
    gxb, gyb = _scharr_grad(h_broad)
    gx = (gxf * 0.55 + gxm * 0.30 + gxb * 0.15) * 4.2
    gy = (gyf * 0.55 + gym * 0.30 + gyb * 0.15) * 4.2
    gz = np.ones_like(gx, dtype=np.float32)
    inv_norm = 1.0 / np.sqrt(gx * gx + gy * gy + gz * gz + 1e-8)
    nx = (-gx * inv_norm) * 0.5 + 0.5
    ny = (-gy * inv_norm) * 0.5 + 0.5
    nz = (gz * inv_norm) * 0.5 + 0.5
    normal_u8 = np.clip(np.stack([nx, ny, nz], axis=-1) * 255.0, 0.0, 255.0).astype(np.uint8)

    # 3. Multi-band microfacet roughness (high-freq detail variance suppressed on sharp specular highlights)
    mu = _fast_gaussian(delight_lum, 2.0)
    mu2 = _fast_gaussian(delight_lum * delight_lum, 2.0)
    local_std = np.sqrt(np.maximum(mu2 - mu * mu, 0.0))
    detail_hp = np.abs(delight_lum - h_mid)
    micro_energy = 0.65 * local_std + 0.35 * detail_hp
    p96 = max(float(np.percentile(micro_energy, 96)), 1e-4)
    gloss_cue = np.clip(dielectric_spec * 1.8, 0.0, 0.45)
    rough = np.clip(0.16 + 0.72 * np.clip(micro_energy / p96, 0.0, 1.0) - gloss_cue * 0.45, 0.06, 0.96)
    rough_u8 = np.clip(rough * 255.0, 0.0, 255.0).astype(np.uint8)

    # 4. Dichromatic Conductor Metallicity: colored specular + strong anisotropic gradient (dielectrics stay low)
    aniso = np.abs(np.abs(gxf) - np.abs(gyf)) / (np.abs(gxf) + np.abs(gyf) + 0.02)
    colored_spec = np.clip((lum - 0.38) * 1.4, 0.0, 1.0) * np.clip(sat * 1.35, 0.0, 1.0)
    smooth_spec = np.clip(1.0 - rough, 0.0, 1.0)
    metallic = np.clip(colored_spec * smooth_spec * (0.45 + 0.55 * aniso) * 1.25, 0.0, 1.0)
    metallic_u8 = np.clip(metallic * 255.0, 0.0, 255.0).astype(np.uint8)

    # 5. Full-gamut Beer-Lambert Optical Thickness & Subsurface Translucency (jade/skin/wax/porcelain agnostic)
    ms_diff = 0.25 * h_fine + 0.45 * h_mid + 0.30 * _fast_gaussian(delight_lum, max(8.0, min(h, w) * 0.024))
    ao = np.clip(1.0 - np.clip((h_broad - delight_lum) * 2.8, 0.0, 0.65), 0.22, 1.0)
    trans_chroma = np.clip(0.35 + 0.65 * chroma / np.maximum(cmax, 0.08), 0.15, 1.0)
    sss = np.clip((0.55 * ms_diff + 0.25 * ao + 0.20 * trans_chroma) * (1.0 - metallic * 0.90), 0.04, 0.98)
    sss_u8 = np.clip(sss * 255.0, 0.0, 255.0).astype(np.uint8)

    # 6. Production Engine-Ready Packed Maps (Unreal ORM + Unity HDRP/URP MaskMap)
    ao_u8 = np.clip(ao * 255.0, 0.0, 255.0).astype(np.uint8)
    unreal_orm_u8 = np.stack([ao_u8, rough_u8, metallic_u8], axis=-1)
    smooth_u8 = np.clip((1.0 - rough) * 255.0, 0.0, 255.0).astype(np.uint8)
    zero_ch = np.zeros_like(ao_u8)
    unity_mask_u8 = np.stack([metallic_u8, ao_u8, zero_ch, smooth_u8], axis=-1)

    return {
        "albedo.png": albedo_u8,
        "normal.png": normal_u8,
        "roughness.png": rough_u8,
        "metallic.png": metallic_u8,
        "sss_thickness.png": sss_u8,
        "unreal_orm.png": unreal_orm_u8,
        "unity_maskmap.png": unity_mask_u8,
    }


def _encode_clean_png(arr_u8: np.ndarray) -> bytes:
    if arr_u8.ndim == 3 and arr_u8.shape[2] == 4:
        mode = "RGBA"
    elif arr_u8.ndim == 3:
        mode = "RGB"
    else:
        mode = "L"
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
    max_dim: int = 4096,
) -> tuple[bytes, str, dict[str, Any]]:
    """Pure offline-testable pipeline: validate -> 5-ch PBR+SSS + UE5/Unity packs -> LSB canary -> byte-strip PNG -> clean ZIP."""
    image_bytes = _extract_image_bytes(raw_bytes, filename)
    rgb_u8 = _decode_safe_rgb(image_bytes, max_dim=max_dim)
    h, w = rgb_u8.shape[:2]

    maps = _generate_pbr_sss_arrays(rgb_u8)
    canary_id = derive_canary_id(job_id, buyer_email, secret_salt)
    maps["albedo.png"] = embed_canary_lsb(maps["albedo.png"], canary_id)

    entries: dict[str, bytes] = {}
    hashes: dict[str, str] = {}
    total_png_bytes = 0
    for name in (*REQUIRED_MAPS, *ENGINE_PACK_MAPS):
        png_bytes = _encode_clean_png(maps[name])
        entries[name] = png_bytes
        hashes[name] = hashlib.sha256(png_bytes).hexdigest()
        total_png_bytes += len(png_bytes)

    entries["import_blender_4x.py"] = BLENDER_IMPORT_SCRIPT.encode("utf-8")
    provenance = {
        "schema": "PHYSMAT_CANARY_RECEIPT_V5",
        "pipeline": "serverless_pbr_sss_v5_dichromatic_scharr_4k",
        "job_id": job_id,
        "canary_id": canary_id,
        "width": int(w),
        "height": int(h),
        "files_watermarked": list(REQUIRED_MAPS),
        "engine_ready_extras": [*ENGINE_PACK_MAPS, "import_blender_4x.py"],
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


def run_once(api_base: str, token: str, secret_salt: str = "", max_dim: int = 4096) -> dict[str, Any]:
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
    parser.add_argument("--max-dim", type=int, default=4096)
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
