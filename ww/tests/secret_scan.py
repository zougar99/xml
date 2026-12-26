#!/usr/bin/env python3
"""Limited, redacted pattern scan for the ww working tree.

Reports file/line/rule only. This is not Gitleaks, TruffleHog, an entropy
scan, a Git-history audit or proof that no secret exists.
"""
from pathlib import Path
import hashlib
import json
import re
import shutil
import sys

WW = Path(__file__).resolve().parents[1]
XML = WW / "infophone-professional-template.xml"
PATTERNS = {
    "private-key": re.compile(r"BEGIN [A-Z ]*PRIVATE KEY"),
    "openai-style-key": re.compile(r"sk-[A-Za-z0-9_-]{20,}"),
    "google-api-key": re.compile(r"AIza[A-Za-z0-9_-]{20,}"),
    "assigned-credential": re.compile(r"(?i)(api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret|password)\s*[:=]\s*['\"][^'\"]{8,}"),
}
findings = []
errors = []
scanned = []
skipped_binary = []
for path in sorted(WW.rglob("*")):
    if not path.is_file() or "__pycache__" in path.parts:
        continue
    try:
        source = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        skipped_binary.append(str(path.relative_to(WW)))
        continue
    except OSError as error:
        errors.append({"file": str(path.relative_to(WW)), "error": str(error)})
        continue
    relative = str(path.relative_to(WW))
    scanned.append(relative)
    for rule, pattern in PATTERNS.items():
        for match in pattern.finditer(source):
            findings.append({"file": relative, "line": source.count("\n", 0, match.start()) + 1, "rule": rule})
raw = XML.read_bytes()
report = {
    "candidate": {"bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()},
    "scope": "ww working tree only",
    "filesScanned": len(scanned),
    "skippedBinary": skipped_binary,
    "errors": errors,
    "findings": findings,
    "dedicatedScanners": {"gitleaks": bool(shutil.which("gitleaks")), "trufflehog": bool(shutil.which("trufflehog"))},
    "limitations": [
        "Pattern scan only; no entropy detection or dedicated scanner.",
        "Git history and ignored/external files are not scanned.",
        "Zero matches do not prove absence of secrets.",
    ],
}
if len(sys.argv) > 1:
    Path(sys.argv[1]).write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(report, ensure_ascii=False, indent=2))
if findings or errors:
    sys.exit(1)
print(f"PASS limited secret-pattern scan: {len(scanned)} files, zero findings; limitations apply")
