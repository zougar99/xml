const fs = require('fs');
const assert = require('assert');
const path = require('path');
const crypto = require('crypto');
const {JSDOM} = require(process.env.JSDOM_PATH || 'jsdom');
const xml = fs.readFileSync(path.join(__dirname, '..', 'infophone-professional-template.xml'), 'utf8');
const scripts = [...xml.matchAll(/<script\b[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/script>/g)].map(m => m[1]);
assert.strictEqual(scripts.length, 3, 'three inline scripts');
let passed = 0;
function ok(condition, message) { assert.ok(condition, message); passed++; }
function equal(actual, expected, message) { assert.strictEqual(actual, expected, message); passed++; }
function fixture() {
  return new JSDOM(`<!doctype html><html lang="fr" dir="ltr"><head><meta name="theme-color" content="#0a2540"></head><body>
    <div class="lang-switch" role="group"><button type="button" data-lang="fr" class="active" aria-pressed="true">FR</button><button type="button" data-lang="ar" aria-pressed="false">AR</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div>
    <button id="theme-toggle" type="button" aria-pressed="false"><span id="theme-ico">🌙</span></button>
    <button id="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav"><span id="menu-ico">☰</span></button>
    <ul id="primary-nav"><li><a href="/">Home</a></li><li><a href="/search?q=outil">Tools</a></li></ul><span class="nav-cta"><a href="https://wa.me/212702607060">Contact</a></span>
    <span data-i18n="nav_home">Accueil</span><label for="site-search" data-i18n="search_label">Rechercher</label><input id="site-search" data-i18n-placeholder="search_placeholder">
    <main id="main-content" tabindex="-1"><article class="post-single"><header>Header</header><div class="entry-content" id="post-body-42" data-auto-dir="true" dir="auto"><h2>First heading</h2><p>Text</p><h2>Second: heading</h2><h3>Third heading</h3></div></article></main>
    <div class="post-share"><button type="button" data-share="copy" data-url="https://example.test/post">⧉</button><span id="share-feedback" role="status"></span></div>
    <button id="to-top" type="button">↑</button><span id="current-year"></span>
  </body></html>`, {url: 'https://example.test/', runScripts: 'outside-only', pretendToBeVisual: true});
}
function media(window, matches = false) {
  window.matchMedia = query => ({matches: query.includes('dark') ? matches : false, media: query, addEventListener() {}, removeEventListener() {}});
}
function runFinal(window, source = scripts[1]) {
  // Expose only for fixture assertions; the delivered source is not changed.
  source = source.replace('function applyLang(lang){', 'window.__I18N = I18N; window.__applyLang = applyLang; function applyLang(lang){');
  window.eval(source);
}
(async () => {
  // Dictionary integrity.
  {
    const dom = fixture(); const w = dom.window; media(w);
    runFinal(w);
    const dictionaries = w.__I18N;
    const keys = Object.keys(dictionaries.fr);
    equal(keys.length, 71, 'FR dictionary size');
    equal(Object.keys(dictionaries.ar).length, 71, 'AR dictionary size');
    equal(Object.keys(dictionaries.en).length, 71, 'EN dictionary size');
    ok(keys.every(k => dictionaries.ar[k] && dictionaries.en[k]), 'all translations present');
    ok(JSON.stringify(Object.keys(dictionaries.ar).sort()) === JSON.stringify([...keys].sort()), 'AR keys match');
    ok(JSON.stringify(Object.keys(dictionaries.en).sort()) === JSON.stringify([...keys].sort()), 'EN keys match');
    dom.window.close();
  }
  // Language, theme, search label and TOC.
  {
    const dom = fixture(); const w = dom.window; const d = w.document; media(w);
    runFinal(w);
    equal(d.documentElement.lang, 'fr', 'initial FR');
    equal(d.documentElement.dir, 'ltr', 'initial LTR');
    equal(d.querySelector('[data-i18n="nav_home"]').textContent, 'Accueil', 'FR translation');
    ok(d.querySelector('.toc'), 'TOC generated');
    equal(d.querySelectorAll('.toc a').length, 3, 'TOC links');
    equal(d.querySelectorAll('.toc a[href="#post-body-42-section-1"]').length, 1, 'first generated TOC fragment');
    equal(d.querySelectorAll('.toc a[href="#post-body-42-section-2"]').length, 1, 'second generated TOC fragment');
    equal(new Set([...d.querySelectorAll('.entry-content [id]')].map(x => x.id)).size, 3, 'heading IDs unique');
    d.querySelector('[data-lang="ar"]').click();
    equal(d.documentElement.lang, 'ar', 'AR language');
    equal(d.documentElement.dir, 'rtl', 'AR direction');
    equal(d.querySelector('[data-i18n="nav_home"]').textContent, 'الرئيسية', 'AR translation');
    equal(d.querySelector('label[for="site-search"]').textContent, 'بحث', 'AR search label');
    equal(d.querySelector('[data-lang="ar"]').getAttribute('aria-pressed'), 'true', 'AR pressed state');
    equal(w.localStorage.getItem('ip_lang'), 'ar', 'language persisted');
    d.querySelector('#theme-toggle').click();
    equal(d.documentElement.getAttribute('data-theme'), 'dark', 'dark theme');
    equal(d.querySelector('meta[name="theme-color"]').content, '#0a1019', 'dark theme metadata');
    equal(w.localStorage.getItem('ip_theme'), 'dark', 'theme persisted');
    d.querySelector('[data-lang="en"]').click();
    equal(d.documentElement.lang, 'en', 'EN language');
    equal(d.documentElement.dir, 'ltr', 'EN direction');
    equal(d.querySelector('label[for="site-search"]').textContent, 'Search', 'EN search label');
    equal(d.querySelector('.toc').getAttribute('aria-label'), 'Contents', 'TOC label follows interface');
    dom.window.close();
  }
  // Menu keyboard, link and outside-click behavior.
  {
    const dom = fixture(); const w = dom.window; const d = w.document; media(w); runFinal(w);
    const button = d.querySelector('#menu-toggle'); const nav = d.querySelector('#primary-nav');
    button.click(); ok(nav.classList.contains('open'), 'menu opens'); equal(button.getAttribute('aria-expanded'), 'true', 'menu expanded');
    d.body.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); ok(!nav.classList.contains('open'), 'outside click closes');
    button.click(); d.dispatchEvent(new w.KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
    ok(!nav.classList.contains('open'), 'Escape closes'); equal(d.activeElement, button, 'Escape restores focus');
    button.click(); nav.querySelector('a').dispatchEvent(new w.MouseEvent('click', {bubbles: true})); ok(!nav.classList.contains('open'), 'link closes menu');
    dom.window.close();
  }
  // Clipboard success, fallback and focus restoration.
  {
    const dom = fixture(); const w = dom.window; const d = w.document; media(w);
    Object.defineProperty(w, 'isSecureContext', {value: true, configurable: true});
    Object.defineProperty(w.navigator, 'clipboard', {value: {writeText: () => Promise.resolve()}, configurable: true});
    runFinal(w);
    const button = d.querySelector('[data-share="copy"]'); button.focus(); button.click();
    await Promise.resolve(); await Promise.resolve();
    equal(d.querySelector('#share-feedback').textContent, 'Lien copié.', 'clipboard success feedback');
    equal(button.textContent, '✓', 'clipboard success icon');
    Object.defineProperty(w.navigator, 'clipboard', {value: {writeText: () => Promise.reject(new Error('denied'))}, configurable: true});
    d.execCommand = () => true;
    button.click(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    equal(d.activeElement, button, 'fallback restores focus');
    equal(d.querySelector('#share-feedback').textContent, 'Lien copié.', 'fallback success feedback');
    dom.window.close();
  }
  // Reduced-motion exceptions are contained.
  {
    const dom = fixture(); const w = dom.window; const d = w.document; media(w); runFinal(w);
    let behavior = '';
    w.scrollTo = options => { behavior = options.behavior; };
    w.matchMedia = () => { throw new Error('media unavailable'); };
    d.querySelector('#to-top').click();
    equal(behavior, 'smooth', 'media failure falls back safely');
    w.matchMedia = () => ({matches: true});
    d.querySelector('#to-top').click();
    equal(behavior, 'auto', 'reduced motion honored');
    dom.window.close();
  }
  // Pre-paint saved preferences and native fallback.
  {
    const dom = fixture(); const w = dom.window; media(w, true);
    w.localStorage.setItem('ip_lang', 'ar'); w.localStorage.setItem('ip_theme', 'dark');
    w.eval(scripts[0]);
    equal(w.document.documentElement.lang, 'ar', 'pre-paint saved language');
    equal(w.document.documentElement.dir, 'rtl', 'pre-paint saved direction');
    equal(w.document.documentElement.getAttribute('data-theme'), 'dark', 'pre-paint saved theme');
    dom.window.close();
  }
  // Pre-paint native RT-08 matrix, before the final script can mask a flash.
  for (const test of [
    {lang: 'ar', dir: 'rtl', expected: 'ar', expectedDir: 'rtl'},
    {lang: 'en-GB', dir: 'ltr', expected: 'en', expectedDir: 'ltr'},
    {lang: 'de', dir: 'ltr', expected: 'fr', expectedDir: 'ltr'}
  ]) {
    const dom = fixture(); const w = dom.window; media(w);
    w.document.documentElement.setAttribute('lang', test.lang);
    w.document.documentElement.setAttribute('dir', test.dir);
    w.eval(scripts[0]);
    equal(w.document.documentElement.lang, test.expected, 'pre-paint native ' + test.lang);
    equal(w.document.documentElement.dir, test.expectedDir, 'pre-paint direction ' + test.lang);
    dom.window.close();
  }
  {
    const dom = fixture(); const w = dom.window;
    w.document.documentElement.setAttribute('lang', 'ar');
    w.document.documentElement.setAttribute('dir', 'rtl');
    w.matchMedia = () => { throw new Error('media unavailable'); };
    Object.defineProperty(w, 'localStorage', {configurable: true, value: {getItem() { throw new Error('blocked'); }}});
    w.eval(scripts[0]);
    equal(w.document.documentElement.lang, 'ar', 'pre-paint blocked storage and media preserve AR');
    equal(w.document.documentElement.dir, 'rtl', 'pre-paint blocked storage and media preserve RTL');
    equal(w.document.documentElement.getAttribute('data-theme'), 'light', 'pre-paint media failure has safe theme');
    dom.window.close();
  }
  // Optional elements may be absent without a script failure.
  {
    const dom = new JSDOM('<!doctype html><html lang="en" dir="ltr"><head></head><body></body></html>', {url: 'https://example.test/', runScripts: 'outside-only'});
    const w = dom.window; media(w);
    w.eval(scripts[1]);
    equal(w.document.documentElement.lang, 'en', 'minimal document preserves native English');
    dom.window.close();
  }
  if (process.env.INFOPHONE_LEGACY_DOM_REPORT) {
    fs.writeFileSync(process.env.INFOPHONE_LEGACY_DOM_REPORT, JSON.stringify({candidate: {bytes: Buffer.byteLength(xml), sha256: crypto.createHash('sha256').update(xml).digest('hex')}, suite: 'legacy-dom', passed, failed: 0, runtime: process.version}, null, 2));
  }
  console.log(`PASS ${passed} DOM/i18n/interaction assertions`);
})().catch(error => { console.error(error.stack || error); process.exit(1); });
