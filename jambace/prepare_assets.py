#!/usr/bin/env python3
"""Rebuild the offline JAMB ACE HTML asset from the split compressed source."""
from __future__ import annotations

import base64
import bz2
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "source"
ASSETS = ROOT / "src" / "main" / "assets"
EXPECTED_SIZE = 114347


def main() -> None:
    parts = sorted(SOURCE.glob("index.b64.part*"))
    if len(parts) != 9:
        raise SystemExit(f"Expected 9 source parts, found {len(parts)}")

    encoded = "".join(part.read_text(encoding="ascii").strip() for part in parts)
    try:
        compressed = base64.b64decode(encoded, validate=True)
        html = bz2.decompress(compressed)
    except Exception as exc:
        raise SystemExit(f"Could not reconstruct JAMB ACE HTML: {exc}") from exc

    if len(html) != EXPECTED_SIZE or b"JAMB ACE" not in html[:5000]:
        raise SystemExit(
            f"Reconstructed HTML failed validation: {len(html)} bytes"
        )

    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "index.html").write_bytes(html)
    print(f"Restored offline JAMB ACE HTML ({len(html):,} bytes)")


if __name__ == "__main__":
    main()
