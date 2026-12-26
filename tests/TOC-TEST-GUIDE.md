# WeRList99 TOC Regression Suite

This directory contains an offline browser dashboard, a dependency-free Node.js mock suite, and this guide. The tests exercise the current `buildTOC()` source without editing the Blogger template. They do **not** validate Blogger compilation, staging, or production.

## Files

- `toc-browser-regression.html` — standalone browser dashboard. It embeds the current `buildTOC()` source and has no external assets or network calls.
- `toc-mock.test.js` — reproducible Node.js tests using a hand-built DOM/event/geometry double. It uses only Node built-ins (`fs`, `path`, `vm`, `assert`, `crypto` is not required by the test runner).
- `TOC-TEST-GUIDE.md` — this guide.

## Baseline and embedded-source fingerprint

The dashboard embeds `buildTOC()` from `werlist99 personl.xml`. The fingerprint is SHA-256 of the exact UTF-8 function substring beginning with `function buildTOC(){` and ending immediately before `\nfunction updateCopyButtons(){` (no trailing newline):

```text
43b2ef3b159b17264d50fb11649b361f252d8ee4bd215ea1bd104aa0260b58d1
```

To verify the fingerprint and that the HTML copy has not drifted, run this dependency-free Node command from the repository root:

```bash
node <<'NODE'
const fs = require('fs');
const crypto = require('crypto');
const xml = fs.readFileSync('werlist99 personl.xml', 'utf8');
const html = fs.readFileSync('tests/toc-browser-regression.html', 'utf8');
const start = 'function buildTOC(){';
const end = '\nfunction updateCopyButtons(){';
const a = xml.indexOf(start);
const b = xml.indexOf(end, a);
if (a < 0 || b < 0) throw new Error('XML buildTOC boundaries not found');
const fromXml = xml.slice(a, b);
const open = '<script id="embedded-buildtoc">\n';
const close = '\n</script>';
const c = html.indexOf(open);
const d = html.indexOf(close, c + open.length);
if (c < 0 || d < 0) throw new Error('Embedded buildTOC boundaries not found');
const fromHtml = html.slice(c + open.length, d);
if (fromXml !== fromHtml) throw new Error('Fixture drift: embedded source differs from XML');
const digest = crypto.createHash('sha256').update(fromHtml, 'utf8').digest('hex');
console.log('Embedded source matches XML. SHA-256:', digest);
if (digest !== '43b2ef3b159b17264d50fb11649b361f252d8ee4bd215ea1bd104aa0260b58d1') {
  throw new Error('Fingerprint changed; review and update the fixture only after explicit approval');
}
NODE
```

A changed digest is a drift signal, not permission to update the fixture automatically. Review the template change, then update the embedded function and fingerprint only under an authorized test-suite change.

## Node mock suite

From the repository root:

```bash
node tests/toc-mock.test.js
```

No package installation is needed. The suite extracts `buildTOC()` directly from the XML and runs it against a small, hand-built DOM double. The 18 inherited groups cover empty/one/nested headings, link encoding, legacy detection, ownership cleanup, manual TOCs, ID collisions, active-state geometry, event coalescing, repeated initialization, cleanup, and the timeout fallback. The three Stage 2B.2.4 additions cover nested ownership, conflicting markers, and the unrelated-fragment false-positive. Three Stage 2B.2.5 groups cover manual precedence across nodes/ancestors/descendants, genuine legacy links with matching targets, and valid targets with mismatched labels. The suite now has 24 groups total; the Stage 2B.2.5 mock run reported **24/24 PASS, 0 FAIL**. This remains simulated-DOM evidence only. A failed assertion is printed as **FAIL MOCK** and makes Node exit nonzero. Do not change an expected result to make the suite green; record the failure and keep production code untouched unless separately authorized. Mock geometry, listener registration, fragment strings, and DOM behavior are simulations—not browser behavior.

## Browser dashboard

1. Open `tests/toc-browser-regression.html` directly in a current Firefox or Chrome build. It is standalone and offline; no server or package install is needed.
2. Confirm the Browser / Viewport panel shows the expected user agent, viewport dimensions, device-pixel ratio, and orientation.
3. Click **Run all tests** or a case's individual **Run** button. Each case resets the test DOM and calls the previous TOC cleanup before creating its scenario.
4. Review the PASS, FAIL, NOT RUN, and SKIPPED counters and expand every case for assertion-level actual/expected values. Failures remain failures; the dashboard does not rewrite outcomes.
5. Use **Export JSON** or **Copy report** to retain the results. The report records the user agent, viewport, per-case duration, assertions, and captured `error`, `unhandledrejection`, and `console.error` entries.
6. Use **Reset test environment** before changing viewport or repeating a run. The dashboard does not clear Blogger data or contact the Blogger site.

### Coverage map: baseline matrix and supplemental probes

The dashboard exposes 24 baseline cases plus 6 supplemental regression probes (30 total) as individual tests and in **Run all**. Manual/static cases are not silently reported as passes; Blogger compatibility is hard-blocked at **NOT RUN**.

| ID | Coverage |
|---|---|
| 01 | Empty article and computed hidden state |
| 02 | Non-empty article with no eligible headings |
| 03 | One eligible heading and native anchor |
| 04 | Nested H2/H3 output and level class |
| 05 | Separate manual TOC in article; hide generated box only |
| 06 | Explicit manual markers in `tocList` and `tocBox`; preservation and accessibility |
| 07 | Ordinary “Table of Contents” heading without manual links |
| 08 | Legacy heuristic false positive: unrelated fragment list after “Contents” |
| 09 | Unmarked legacy TOC links, attributes, and duplicate-generation prevention |
| 10 | Nested generated/manual ownership and contradictory markers |
| 11 | Duplicate heading IDs and deterministic replacement |
| 12 | Heading/non-heading ID collision; existing non-heading anchor priority |
| 13 | Unique existing heading IDs remain unchanged |
| 14 | Actual generated-link fragment activation and a pre-existing fragment before TOC initialization |
| 15 | Arabic/French/English text and markup-looking heading text |
| 16 | Repeated initialization without duplicate links or listeners |
| 17 | Passive listeners, cleanup, observer disconnect, and canceled frame |
| 18 | Active selection at the 22% viewport line |
| 19 | Forward/back/rapid scrolling, short/long sections, resize, hashchange, pageshow, and no-IntersectionObserver fallback |
| 20 | Stage 2B.1 source preservation — manual repository/static verification, not a browser assertion |
| 21 | Computed visibility, manual-box accessibility, and single active `aria-current` |
| 22 | Article-child, text, and manual-link attribute preservation across rebuilds |
| 23 | 100 / 500 / 1,000 heading measurements with no invented timing threshold |
| 24 | Blogger template/staging compatibility — **NOT RUN** unless validated in Blogger |
| S1 | Layout shift without a scroll/resize event |
| S2 | Delayed local data-URI image and font-like text reflow |
| S3 | Keyboard navigation with real Tab, Shift+Tab, and Enter — manual |
| S4 | Manual marker precedence on nodes, manual ancestors, and generated ancestors |
| S5 | Genuine legacy TOC with unique eligible targets and corresponding normalized labels |
| S6 | Valid targets with unrelated labels are not classified as a manual TOC |

Viewport/responsive checks use the separate desktop/mobile sizes below; the offline page does not emulate a physical device. Case 14 verifies a same-document hash established before initialization, not a fresh load of an actual Blogger URL with a deep link.

### Windows viewport procedure

Use the saved HTML file locally. In Firefox, open Responsive Design Mode with `Ctrl+Shift+M`; in Chrome, open DevTools and toggle the device toolbar with `Ctrl+Shift+M`. Run the suite at each viewport and retain a separate JSON report:

- Desktop: `1366 × 768` and `1920 × 1080`.
- Mobile portrait: `390 × 844` and `360 × 800`.
- Mobile landscape: `844 × 390` and `800 × 360`.

The suite reports the viewport used for that run. Device emulation is not the same as testing on a physical phone. Repeat the keyboard checks in a real browser with Tab, Shift+Tab, and Enter; JavaScript cannot synthesize trusted keyboard input.

### Performance runs

The **100 / 500 / 1,000 headings** case reports synchronous build time, first-frame geometry-read count/time, and generated-link count. It intentionally has no arbitrary pass/fail timing budget. Record the numbers and inspect a Performance-panel recording while scrolling; do not interpret a completed measurement as proof that performance is acceptable. Stop a run if the browser becomes unresponsive.

### Layout-shift and ownership checks

The dashboard includes a no-scroll layout-shift probe and ownership edge cases. The layout probe expects active state to follow current geometry; the implementation currently has no dedicated image/font/resize-observer trigger, so a failure is useful evidence and must remain visible. The ownership tests distinguish a manual descendant with no generated marker from an element carrying both `data-manual-toc` and `data-toc-generated`; contradictory markers are intentionally tested as ambiguous and must not be silently reclassified as safe.

The local dashboard has no production images or web fonts. Its delayed image/font-like reflow tests use local DOM/data-URI changes and do not prove behavior with Blogger's actual assets. Actual delayed asset loading remains a separate browser/staging check.

## Status boundaries and known limitations

- **Browser results start as NOT RUN.** Creating or parsing the HTML file does not count as a browser pass.
- **Keyboard activation is manual.** Use the dashboard's manual completion controls only after testing with real Tab/Shift+Tab/Enter input.
- **Stage 2B.1 preservation** is a repository/static check, not something a standalone browser page can prove. Use the recorded source hashes and XML diff check separately.
- **Blogger compatibility stays NOT RUN** in this dashboard. A local browser fixture cannot validate Blogger's template compiler, rendered post data, staging, or deployment.
- Legacy TOC recognition is intentionally conservative: it requires a recognized title, at least two unique fragment links, unique eligible H2/H3 targets inside the article, and labels equal after case/whitespace/punctuation and leading section-number normalization. Abbreviated, translated, or otherwise edited labels can be a false negative; the fixture should then preserve the list and generate a separate TOC rather than delete article content.
- Long-article performance remains a review area; mock timings and measurements without a real browser are not browser performance evidence. The suite reports behavior; it does not auto-fix it.

## Static checks

These checks are separate from browser results:

```bash
node --check tests/toc-mock.test.js
python3 - <<'PY'
from html.parser import HTMLParser
from pathlib import Path
class Scripts(HTMLParser):
    def __init__(self): super().__init__(); self.inside=False; self.parts=[]; self.current=[]
    def handle_starttag(self, tag, attrs):
        if tag.lower() == 'script': self.inside=True; self.current=[]
    def handle_endtag(self, tag):
        if tag.lower() == 'script' and self.inside:
            self.parts.append(''.join(self.current)); self.inside=False
    def handle_data(self, data):
        if self.inside: self.current.append(data)
p=Scripts(); p.feed(Path('tests/toc-browser-regression.html').read_text(encoding='utf-8'))
assert len(p.parts) == 2
Path('/tmp/toc-browser-regression-inline.js').write_text('\n'.join(p.parts), encoding='utf-8')
print('Extracted inline scripts; run node --check /tmp/toc-browser-regression-inline.js')
PY
node --check /tmp/toc-browser-regression-inline.js
git diff --check
```

The `/tmp` extraction is optional, outside the repository, and only checks JavaScript syntax. It is not a browser or Blogger runtime test.
