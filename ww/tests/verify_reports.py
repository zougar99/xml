#!/usr/bin/env python3
"""Verify that local reports all describe the current candidate and passed.

Usage: python3 ww/tests/verify_reports.py [output-json] [report-directory]
The default report directory is /tmp. This does not run Blogger staging, a11y
certification, Lighthouse or Core Web Vitals.
"""
from pathlib import Path
from datetime import datetime, timezone
import collections
import hashlib
import json
import os
import sys

WW = Path(__file__).resolve().parents[1]
XML = WW / "infophone-professional-template.xml"
OUTPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else WW / "tests" / "LAST-RUN.json"
REPORT_DIR = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(os.tmpdir)
NAMES = {
    "static": "infophone-static-report.json",
    "contrast": "infophone-contrast-report.json",
    "browser": "infophone-browser-report.json",
    "dom": "infophone-dom-report.json",
    "legacyDom": "infophone-legacy-dom-report.json",
}
raw = XML.read_bytes()
identity = {"bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()}
reports = {}
failures = []


def require(condition, message):
    if not condition:
        failures.append(message)


def candidate_of(report, suite):
    if suite == "static":
        return report.get("inventory", {})
    return report.get("candidate", {})


for suite, name in NAMES.items():
    path = REPORT_DIR / name
    try:
        report_bytes = path.read_bytes()
        report = json.loads(report_bytes)
    except (OSError, json.JSONDecodeError) as error:
        failures.append(f"{suite}: report unavailable/invalid: {error}")
        continue
    reports[suite] = report
    candidate = candidate_of(report, suite)
    require(candidate.get("bytes") == identity["bytes"], f"{suite}: stale byte count")
    require(candidate.get("sha256") == identity["sha256"], f"{suite}: stale SHA-256")
    reports[suite] = {"data": report, "sha256": hashlib.sha256(report_bytes).hexdigest()}

static = reports.get("static", {}).get("data", {})
inventory = static.get("inventory", {})
require(inventory.get("failed") == 0, "static: inventory records failures")
require(inventory.get("staticChecks", 0) >= 191, "static: coverage regressed below 191 checks")
require(static.get("checks") and all(item.get("pass") is True for item in static["checks"]), "static: failed or empty checks")
require(inventory.get("staticChecks") == len(static.get("checks", [])), "static: count mismatch")

contrast = reports.get("contrast", {}).get("data", {})
require(contrast.get("failed") == 0, "contrast: failures recorded")
require(len(contrast.get("checks", [])) >= 402, "contrast: coverage regressed below 402 checks")
require(contrast.get("checks") and all(item.get("pass") is True for item in contrast["checks"]), "contrast: failed or empty checks")
ratios = [item for item in contrast.get("checks", []) if "ratio" in item]
minimum = min(ratios, key=lambda item: item["ratio"] / item["required"], default=None)

browser = reports.get("browser", {}).get("data", {})
require(browser.get("failed") == 0 and not browser.get("failures"), "browser: failures recorded")
require(browser.get("passed") == len(browser.get("assertions", [])) and browser.get("passed", 0) >= 391, "browser: assertion count mismatch or coverage below 391")
require(bool(browser.get("browser")) and bool(browser.get("axeVersion")), "browser: runtime identity missing")
require(bool(browser.get("fixture", {}).get("sha256")), "browser: fixture identity missing")
axe_states = browser.get("axe", [])
require(len(axe_states) >= 13, "browser: axe coverage regressed below 13 states")
required_axe_states = {
    "desktop-fr-light", "laptop-en-dark", "tablet-fr-light", "tablet-ar-dark",
    "mobile-fr-light", "mobile-ar-light", "desktop-high-contrast",
    "mobile-dark-high-contrast-large-text", "small-reflow-large-text",
    "command-dialog-open", "mobile-menu-and-mega-open",
    "accessibility-panel-high-contrast", "dynamic-content-after-reload",
}
actual_axe_states = {state.get("label") for state in axe_states}
require(required_axe_states <= actual_axe_states, "browser: required axe states missing")
require(all(not state.get("violations") for state in axe_states), "browser: axe violations recorded")

incomplete = collections.Counter()
categories = collections.Counter()
unknown = []
for state in axe_states:
    for rule in state.get("incomplete", []):
        incomplete[rule.get("id", "unknown")] += len(rule.get("nodes", []))
        for node in rule.get("nodes", []):
            summary = node.get("summary", "")
            target = " ".join(str(part) for part in node.get("target", []))
            if rule.get("id") == "aria-valid-attr-value" and "data-open-command" in target and 'aria-controls="command-palette"' in node.get("html", ""):
                category = "closed-command-dialog-aria"
            elif rule.get("id") == "color-contrast" and "background gradient" in summary:
                category = "gradient"
            elif rule.get("id") == "color-contrast" and ("overlapped" in summary or "obscured" in summary or "overlaps other elements" in summary):
                category = "overlap"
            elif rule.get("id") == "color-contrast" and "pseudo" in summary:
                category = "pseudo-element"
            elif rule.get("id") == "color-contrast" and ("too short" in summary or "non-text" in summary or "no visible text" in summary):
                category = "nontext-or-short"
            else:
                category = "UNREVIEWED"
                unknown.append({"state": state.get("label"), "rule": rule.get("id"), "target": target})
            categories[category] += 1
require(not unknown, f"browser: unreviewed axe incomplete categories: {unknown[:3]}")
assertions = browser.get("assertions", [])
required_assertions = {
    "Command trigger has one unique aria-controls target",
    "Search XSS fixture does not execute",
    "Related XSS fixture does not execute",
    "Contact message is not stored",
    "Real browser clipboard contains canonical fixture URL",
    "No-JS calculator formulas remain visible",
    "No-JS inactive calculator controls hidden",
    "No-JS fixture makes no feed request",
}
require(required_assertions <= set(assertions), "browser: required security/no-JS assertions missing")
for prefix in ["ar-native", "en-region-native", "saved-en-overrides-ar", "invalid-preference-uses-en", "ar-blocked-storage", "en-media-failure"]:
    require(prefix + ": native/preference language in Chromium" in assertions, f"browser: native case missing: {prefix}")
for prefix in ["1440/fr", "1280/en", "1024/fr", "768/ar", "360/fr"]:
    require(prefix + ": target remains below sticky header after async related render" in assertions, f"browser: anchor case missing: {prefix}")
require("Command trigger has one unique aria-controls target" in assertions, "browser: command ARIA target evidence missing")
require(any(item.get("name") == "no-js-mobile-axe" for item in browser.get("skipped", [])), "browser: explicit no-JS axe skip missing")

for suite, expected in [("dom", "full-dom"), ("legacyDom", "legacy-dom")]:
    report = reports.get(suite, {}).get("data", {})
    require(report.get("suite") == expected, f"{suite}: wrong suite identity")
    require(report.get("failed") == 0 and report.get("passed", 0) >= (153 if suite == "dom" else 52), f"{suite}: failed suite or coverage regression")

summary = {
    "generatedAt": datetime.now(timezone.utc).isoformat(),
    "candidate": identity,
    "localVerification": "PASS" if not failures else "FAIL",
    "targetAcceptance": "NOT PERFORMED — authorized Blogger staging and RT-01–RT-20 remain required",
    "failures": failures,
    "suites": {
        "static": {"passed": inventory.get("staticChecks", 0), "failed": inventory.get("failed")},
        "contrast": {"passed": len(contrast.get("checks", [])), "failed": contrast.get("failed"), "lowestMargin": minimum},
        "browser": {"passed": browser.get("passed", 0), "failed": browser.get("failed"), "chromium": browser.get("browser"), "axe": browser.get("axeVersion"), "axeStates": len(axe_states), "axeViolations": sum(len(state.get("violations", [])) for state in axe_states), "incompleteOccurrences": dict(incomplete), "incompleteCategories": dict(categories), "incompleteMeaning": "Review categories only; not axe passes or WCAG certification.", "skipped": browser.get("skipped", []), "limitations": browser.get("limitations", [])},
        "dom": {"passed": reports.get("dom", {}).get("data", {}).get("passed", 0), "runtime": reports.get("dom", {}).get("data", {}).get("runtime")},
        "legacyDom": {"passed": reports.get("legacyDom", {}).get("data", {}).get("passed", 0), "runtime": reports.get("legacyDom", {}).get("data", {}).get("runtime")},
    },
    "performanceDiagnostics": {"individualScriptsGzipBytes": inventory.get("jsGzipBytes"), "skinGzipBytes": inventory.get("cssGzipBytes"), "fixture": browser.get("fixture"), "coreWebVitalsMeasured": False},
    "reportSha256": {suite: value.get("sha256") for suite, value in reports.items()},
}
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"localVerification": summary["localVerification"], "candidate": identity, "output": str(OUTPUT), "failures": failures}, ensure_ascii=False, indent=2))
if failures:
    sys.exit(1)
print("PASS all reports match the current candidate; Blogger target acceptance NOT PERFORMED")
