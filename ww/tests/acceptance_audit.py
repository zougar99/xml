#!/usr/bin/env python3
"""Expanded presence/integrity RED gate with per-target mutation self-tests.

Presence is not behavioral proof: run the static, DOM, contrast and Chromium
suites as well. Blogger target acceptance remains separate and unexecuted.
"""
from pathlib import Path
import hashlib
import json
import subprocess
import sys

WW = Path(__file__).resolve().parents[1]
ROOT = WW.parent
XML = WW / "infophone-professional-template.xml"
TARGETS = [
    ("mega-menu", "infophone-professional-template.xml", "id='mega-panel'"),
    ("learning-paths", "infophone-professional-template.xml", "id='learning-paths'"),
    ("repair-centers", "infophone-professional-template.xml", "id='repair-centers'"),
    ("knowledge-base", "infophone-professional-template.xml", "id='knowledge-base'"),
    ("technical-library", "infophone-professional-template.xml", "id='technical-library'"),
    ("electronics-calculators", "infophone-professional-template.xml", "id='electronics-tools'"),
    ("smart-search", "infophone-professional-template.xml", "id='smart-search-results'"),
    ("command-palette", "infophone-professional-template.xml", "id='command-palette'"),
    ("reading-progress", "infophone-professional-template.xml", "id='reading-progress-bar'"),
    ("bookmarks", "infophone-professional-template.xml", "id='bookmarks-list'"),
    ("reading-history", "infophone-professional-template.xml", "id='history-list'"),
    ("related-articles", "infophone-professional-template.xml", "id='related-articles-list'"),
    ("accessibility-controls", "infophone-professional-template.xml", "id='accessibility-panel'"),
    ("contact-faq", "infophone-professional-template.xml", "id='contact-faq'"),
    ("layout-monetization", "infophone-professional-template.xml", "id='monetization-slot'"),
    ("ohm-calculator", "infophone-professional-template.xml", "id='ohm-calculator'"),
    ("power-calculator", "infophone-professional-template.xml", "id='power-calculator'"),
    ("resistance-calculator", "infophone-professional-template.xml", "id='resistance-calculator'"),
    ("battery-calculator", "infophone-professional-template.xml", "id='battery-calculator'"),
    ("ecc-skills-map", "ECC-SKILLS-MAP.md", "# ECC Skills Map — INFOPHONE"),
    ("architecture", "ARCHITECTURE.md", "# Architecture — INFOPHONE"),
    ("security-report", "SECURITY-REPORT.md", "# Security Review — INFOPHONE"),
    ("browser-native-matrix", "tests/browser_audit.js", "async function nativeLanguageAudits(browser)"),
    ("contrast-harness", "tests/contrast_audit.py", "Compute WCAG contrast ratios"),
    ("current-verification-summary", "tests/LAST-RUN.json", '"targetAcceptance": "NOT PERFORMED'),
    ("rt-20-staging-matrix", "TEST-REPORT.md", "| RT-20 |"),
]


def read_targets():
    return {relative: (WW / relative).read_text(encoding="utf-8") if (WW / relative).is_file() else "" for _, relative, _ in TARGETS}


def missing_targets(contents):
    return [identifier for identifier, relative, marker in TARGETS if marker not in contents.get(relative, "")]


contents = read_targets()
missing = missing_targets(contents)
mutation_failures = []
empty_missing = missing_targets({relative: "" for _, relative, _ in TARGETS})
if len(empty_missing) != len(TARGETS):
    mutation_failures.append("empty-input RED self-test did not detect every target")
for identifier, relative, marker in TARGETS:
    original = contents.get(relative, "")
    if original and original.count(marker) != 1:
        mutation_failures.append(f"{identifier}: marker is not unique ({original.count(marker)})")
        continue
    mutated = dict(contents)
    mutated[relative] = original.replace(marker, "", 1)
    if identifier not in missing_targets(mutated):
        mutation_failures.append(f"{identifier}: removal was not detected")

reference = WW / "reference" / "infophone-rendered-source.html"
reference_hash = hashlib.sha256(reference.read_bytes()).hexdigest() if reference.is_file() else ""
reference_ok = reference.stat().st_size == 171426 if reference.is_file() else False
reference_ok = reference_ok and reference_hash == "0ab2b34ca38300cece259b812296754aa2180eb754b223cc3e916eb746db578b"

status = subprocess.run(["git", "status", "--porcelain=v2", "--untracked-files=all"], cwd=ROOT, capture_output=True, text=True)
scope_paths = []
if status.returncode == 0:
    for line in status.stdout.splitlines():
        if line.startswith("? "):
            scope_paths.append(line[2:])
        elif line.startswith("1 "):
            parts = line.split(maxsplit=8)
            if len(parts) == 9:
                scope_paths.append(parts[8])
            else:
                scope_paths.append("UNPARSED:" + line)
        elif line.startswith("2 "):
            parts = line.split(maxsplit=9)
            if len(parts) == 10:
                scope_paths.extend(parts[9].split("\t"))
            else:
                scope_paths.append("UNPARSED:" + line)
        elif line.startswith("u "):
            scope_paths.append("UNMERGED:" + line)
        else:
            scope_paths.append("UNPARSED:" + line)
else:
    scope_paths.append("GIT STATUS FAILED")
base = "fb6591424dac29dbca605f3db092745cdbf1d0fa"
base_diff = subprocess.run(["git", "diff", "--name-only", base, "--"], cwd=ROOT, capture_output=True, text=True)
if base_diff.returncode == 0:
    scope_paths.extend(line for line in base_diff.stdout.splitlines() if line)
else:
    scope_paths.append("BASE DIFF FAILED")
scope_paths = sorted(set(scope_paths))
scope_ok = status.returncode == 0 and base_diff.returncode == 0 and all(path == "ww" or path.startswith("ww/") for path in scope_paths)
branch = subprocess.run(["git", "branch", "--show-current"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
branch_ok = branch == "arena/4b62b0fa-xml"

failed = bool(missing or mutation_failures or not reference_ok or not scope_ok or not branch_ok)
report = {
    "candidate": {"bytes": XML.stat().st_size, "sha256": hashlib.sha256(XML.read_bytes()).hexdigest()},
    "verdict": "FAIL" if failed else "PASS",
    "targets": len(TARGETS),
    "missing": missing,
    "mutationChecks": len(TARGETS),
    "mutationFailures": mutation_failures,
    "reference": {"pass": reference_ok, "bytes": reference.stat().st_size if reference.is_file() else 0, "sha256": reference_hash},
    "scope": {"pass": scope_ok, "base": base, "paths": scope_paths},
    "branch": {"pass": branch_ok, "name": branch},
    "targetAcceptance": "NOT PERFORMED — presence checks do not run Blogger RT-01–RT-20",
}
if len(sys.argv) > 1:
    Path(sys.argv[1]).write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(report, ensure_ascii=False, indent=2))
if failed:
    sys.exit(1)
print(f"PASS {len(TARGETS)}/{len(TARGETS)} targets; {len(TARGETS)}/{len(TARGETS)} mutation checks; reference/scope integrity PASS")
