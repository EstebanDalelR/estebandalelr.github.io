#!/usr/bin/env python3
"""Sync public/batteries/audio/ to Cloudflare R2 under prefix batteries/audio/.

Reads R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET from .env.local
(or environment variables). Idempotent: skips files already in R2 with matching byte size.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import mimetypes
import os
from pathlib import Path
import sys

import boto3


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SRC = REPO_ROOT / "public" / "batteries" / "audio"
DEFAULT_ENV = REPO_ROOT / ".env.local"
R2_PREFIX = "batteries/audio"


def load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        os.environ.setdefault(key, val)


def get_client():
    endpoint = os.environ.get("R2_ENDPOINT")
    access_key = os.environ.get("R2_ACCESS_KEY_ID")
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY")
    bucket = os.environ.get("R2_BUCKET")
    if not all([endpoint, access_key, secret_key, bucket]):
        raise RuntimeError(
            "Missing R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, or R2_BUCKET"
        )
    client = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto",
    )
    return client, bucket


def list_existing(client, bucket: str, prefix: str) -> dict[str, int]:
    existing: dict[str, int] = {}
    paginator = client.get_paginator("list_objects_v2")
    for page in paginator.paginate(Bucket=bucket, Prefix=f"{prefix}/"):
        for obj in page.get("Contents", []):
            existing[obj["Key"]] = int(obj["Size"])
    return existing


def content_headers(path: Path) -> tuple[str, str]:
    suffix = path.suffix.lower()
    if suffix == ".mp3":
        return "audio/mpeg", "public, max-age=31536000, immutable"
    if suffix == ".json":
        return "application/json; charset=utf-8", "public, max-age=3600"
    mime, _ = mimetypes.guess_type(str(path))
    return mime or "application/octet-stream", "public, max-age=86400"


def main() -> int:
    ap = argparse.ArgumentParser(description="Upload Battery Masters audio to Cloudflare R2")
    ap.add_argument("--src", type=Path, default=DEFAULT_SRC)
    ap.add_argument("--env-file", type=Path, default=DEFAULT_ENV)
    ap.add_argument("--workers", "-w", type=int, default=12)
    ap.add_argument("--force", action="store_true", help="Re-upload even if size matches")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    load_env_file(args.env_file)
    if not args.src.exists():
        print(f"Source directory not found: {args.src}", file=sys.stderr)
        return 1

    local_files = sorted(
        p for p in args.src.rglob("*") if p.is_file() and not p.name.startswith(".")
    )
    total_bytes = sum(p.stat().st_size for p in local_files)
    print(f"Local audio: {len(local_files)} files ({total_bytes / (1024 * 1024):.1f} MB)")

    client, bucket = get_client()
    existing = list_existing(client, bucket, R2_PREFIX)
    print(f"Remote R2 ({bucket}/{R2_PREFIX}/): {len(existing)} existing objects")

    to_upload: list[tuple[Path, str, int]] = []
    for p in local_files:
        rel = p.relative_to(args.src).as_posix()
        key = f"{R2_PREFIX}/{rel}"
        size = p.stat().st_size
        if not args.force and existing.get(key) == size:
            continue
        to_upload.append((p, key, size))

    print(f"To upload: {len(to_upload)} files ({sum(s for _, _, s in to_upload) / (1024 * 1024):.1f} MB)")
    if args.dry_run or not to_upload:
        return 0

    def upload_one(item: tuple[Path, str, int]) -> tuple[str, int]:
        path, key, size = item
        ctype, cache_control = content_headers(path)
        client.upload_file(
            str(path),
            bucket,
            key,
            ExtraArgs={
                "ContentType": ctype,
                "CacheControl": cache_control,
            },
        )
        return key, size

    uploaded = 0
    uploaded_bytes = 0
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = [pool.submit(upload_one, item) for item in to_upload]
        for fut in as_completed(futures):
            _, sz = fut.result()
            uploaded += 1
            uploaded_bytes += sz
            if uploaded % 50 == 0 or uploaded == len(to_upload):
                print(
                    f"  uploaded {uploaded}/{len(to_upload)} "
                    f"({uploaded_bytes / (1024 * 1024):.1f} MB)",
                    flush=True,
                )

    # Verify all local files exist in R2 with matching byte sizes
    remote_after = list_existing(client, bucket, R2_PREFIX)
    missing = 0
    mismatched = 0
    for p in local_files:
        rel = p.relative_to(args.src).as_posix()
        key = f"{R2_PREFIX}/{rel}"
        expected = p.stat().st_size
        actual = remote_after.get(key)
        if actual is None:
            missing += 1
        elif actual != expected:
            mismatched += 1

    print(
        f"Verified {len(local_files)} files in R2 bucket '{bucket}': "
        f"{missing} missing, {mismatched} size mismatches."
    )
    return 0 if (missing == 0 and mismatched == 0) else 2


if __name__ == "__main__":
    raise SystemExit(main())
