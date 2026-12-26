const fs = require('fs');
const assert = require('assert');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const {JSDOM} = require(process.env.JSDOM_PATH || 'jsdom');
const xml = fs.readFileSync(path.join(__dirname, '..', 'infophone-professional-template.xml'), 'utf8');
const fixtureHtml = fs.readFileSync(process.env.INFOPHONE_FIXTURE || path.join(os.tmpdir(), 'infophone-full-fixture.html'), 'utf8');
const feedFixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'feed.json'), 'utf8'));
const scripts = [...xml.matchAll(/<script\b[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/script>/g)].map(m => m[1]);
const BASE = 'https://formationmaintenancegsm-infophone.blogspot.com/';
const CURRENT = BASE + '2025/05/maitrisez-le-diagnostic-avance-des.html';
assert.strictEqual(scripts.length, 3, 'three inline scripts');
let passed = 0;
function ok(value, message) { assert.ok(value, message); passed++; }
function equal(actual, expected, message) { assert.strictEqual(actual, expected, message); passed++; }
function deepEqual(actual, expected, message) { assert.deepStrictEqual(actual, expected, message); passed++; }
function media(window, dark = false) {
  window.matchMedia = query => ({matches: query.includes('dark') ? dark : false, media: query, addEventListener() {}, removeEventListener() {}});
}
function flush(turns = 6) {
  let promise = Promise.resolve();
  for (let i = 0; i < turns; i++) promise = promise.then(() => new Promise(resolve => setImmediate(resolve)));
  return promise;
}
function defaultFetch(calls) {
  return (url, options) => {
    calls.push({url: String(url), options});
    const parsed = new URL(url);
    let entries = feedFixture.feed.entry;
    if (parsed.pathname.includes('/-/')) {
      const label = decodeURIComponent(parsed.pathname.split('/-/')[1]);
      entries = entries.filter(entry => (entry.category || []).some(category => category.term === label));
    }
    return Promise.resolve({ok: true, json: () => Promise.resolve({feed: {entry: entries}})});
  };
}
function boot(options = {}) {
  const dom = new JSDOM(fixtureHtml, {url: BASE, runScripts: 'outside-only', pretendToBeVisual: true});
  const w = dom.window;
  const d = w.document;
  const calls = [];
  media(w, !!options.dark);
  w.scrollTo = () => {};
  w.fetch = options.fetch || defaultFetch(calls);
  if (options.related === false) {
    const related = d.getElementById('related-articles');
    if (related) related.remove();
  }
  if (options.state) {
    for (const [key, value] of Object.entries(options.state)) w.localStorage.setItem(key, value);
  }
  if (options.before) options.before(w, d);
  if (options.prepaint !== false) w.eval(scripts[0]);
  const oldSource = scripts[1].replace('function applyLang(lang){', 'window.__I18N = I18N; function applyLang(lang){');
  w.eval(oldSource);
  const appSource = scripts[2].replace('var storageFailed = false;', 'window.__EXTRA = EXTRA; window.__app = {normalize:normalize,htmlToText:htmlToText,safeContentUrl:safeContentUrl,parseFeed:parseFeed,relatedScore:relatedScore,formatNumber:formatNumber}; var storageFailed = false;');
  w.eval(appSource);
  return {dom, w, d, calls};
}
function setValue(d, id, value) {
  const input = d.getElementById(id);
  assert.ok(input, 'missing input ' + id);
  input.value = String(value);
}
function submit(d, id) {
  const form = d.getElementById(id);
  assert.ok(form, 'missing form ' + id);
  form.dispatchEvent(new form.ownerDocument.defaultView.Event('submit', {bubbles: true, cancelable: true}));
}
function input(d, id, value) {
  setValue(d, id, value);
  d.getElementById(id).dispatchEvent(new d.defaultView.Event('input', {bubbles: true}));
}
function change(d, id, value) {
  setValue(d, id, value);
  d.getElementById(id).dispatchEvent(new d.defaultView.Event('change', {bubbles: true}));
}
function key(w, target, value, options = {}) {
  target.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({key: value, bubbles: true, cancelable: true}, options)));
}

(async () => {
  // Dictionary contracts and initial language/content preservation.
  {
    const {dom, w, d} = boot({related: false});
    const extra = w.__EXTRA;
    const fr = Object.keys(extra.fr).sort();
    ok(fr.length >= 160, 'extended FR dictionary is comprehensive');
    deepEqual(Object.keys(extra.ar).sort(), fr, 'AR keys exactly match FR');
    deepEqual(Object.keys(extra.en).sort(), fr, 'EN keys exactly match FR');
    ok(fr.every(key => extra.fr[key] && extra.ar[key] && extra.en[key]), 'no empty extended translation');
    equal(Object.keys(w.__I18N.fr).length, 71, 'original FR dictionary preserved');
    equal(Object.keys(w.__I18N.ar).length, 71, 'original AR dictionary preserved');
    equal(Object.keys(w.__I18N.en).length, 71, 'original EN dictionary preserved');
    equal(d.documentElement.lang, 'fr', 'initial interface FR');
    equal(d.documentElement.dir, 'ltr', 'initial interface LTR');
    ok(d.getElementById('learning-title').textContent.includes('Progresser'), 'initial new module translated FR');
    const originalTitle = d.querySelector('.post-title').textContent;
    d.querySelector('[data-lang="ar"]').click();
    equal(d.documentElement.lang, 'ar', 'AR interface selected');
    equal(d.documentElement.dir, 'rtl', 'AR interface RTL');
    ok(d.getElementById('learning-title').textContent.includes('طور'), 'AR learning title');
    ok(d.getElementById('tools-title').textContent.includes('حاسبات'), 'AR calculator title');
    equal(d.querySelector('.post-title').textContent, originalTitle, 'article title not translated');
    equal(d.querySelector('.post-title').getAttribute('dir'), 'ltr', 'French article direction preserved');
    d.querySelector('[data-lang="en"]').click();
    equal(d.documentElement.lang, 'en', 'EN interface selected');
    equal(d.documentElement.dir, 'ltr', 'EN interface LTR');
    ok(d.getElementById('learning-title').textContent.includes('Build knowledge'), 'EN learning title');
    ok(d.getElementById('contact-status').textContent.includes('Nothing has been sent'), 'EN dynamic status translated');
    equal(d.querySelector('.post-title').textContent, originalTitle, 'article remains original after EN');
    dom.window.close();
  }

  // Pre-paint default, saved preference and invalid value.
  {
    const saved = boot({related: false, state: {ip_lang: 'ar', ip_theme: 'dark'}});
    equal(saved.d.documentElement.lang, 'ar', 'saved AR survives pre-paint and initialization');
    equal(saved.d.documentElement.dir, 'rtl', 'saved AR direction');
    equal(saved.d.documentElement.getAttribute('data-theme'), 'dark', 'saved dark theme');
    saved.dom.window.close();
    const invalid = boot({related: false, state: {ip_lang: 'de'}});
    equal(invalid.d.documentElement.lang, 'fr', 'invalid saved language falls back to FR');
    equal(invalid.d.documentElement.dir, 'ltr', 'invalid saved language falls back to LTR');
    invalid.dom.window.close();
  }

  // RT-08: native language, regional variant, preference priority and invalid value.
  for (const test of [
    {name: 'native AR', lang: 'ar', dir: 'rtl', expected: 'ar', expectedDir: 'rtl'},
    {name: 'native EN region', lang: 'en-GB', dir: 'ltr', expected: 'en', expectedDir: 'ltr'},
    {name: 'native FR', lang: 'fr', dir: 'ltr', expected: 'fr', expectedDir: 'ltr'},
    {name: 'unsupported native DE', lang: 'de', dir: 'ltr', expected: 'fr', expectedDir: 'ltr'},
    {name: 'saved EN overrides native AR', lang: 'ar', dir: 'rtl', state: {ip_lang: 'en'}, expected: 'en', expectedDir: 'ltr'},
    {name: 'invalid preference uses native EN', lang: 'en-US', dir: 'ltr', state: {ip_lang: 'de'}, expected: 'en', expectedDir: 'ltr'}
  ]) {
    const session = boot({related: false, state: test.state, before(w, d) {
      d.documentElement.setAttribute('lang', test.lang);
      d.documentElement.setAttribute('dir', test.dir);
    }});
    equal(session.d.documentElement.lang, test.expected, test.name + ': interface language');
    equal(session.d.documentElement.dir, test.expectedDir, test.name + ': interface direction');
    session.dom.window.close();
  }

  // A media-query failure affects only theme, never the native language/direction.
  {
    const session = boot({related: false, before(w, d) {
      d.documentElement.setAttribute('lang', 'en-US');
      d.documentElement.setAttribute('dir', 'ltr');
      w.matchMedia = () => { throw new Error('media unavailable'); };
    }});
    equal(session.d.documentElement.lang, 'en', 'media failure preserves native EN');
    equal(session.d.documentElement.dir, 'ltr', 'media failure preserves native LTR');
    equal(session.d.documentElement.getAttribute('data-theme'), 'light', 'media failure uses light theme');
    session.dom.window.close();
  }

  // Command palette: keyboard opening, filtering, action, theme and language.
  {
    const {dom, w, d} = boot({related: false});
    const trigger = d.querySelector('[data-open-command]');
    trigger.click();
    ok(d.getElementById('command-palette').hasAttribute('open'), 'command palette opens');
    equal(d.activeElement.id, 'command-input', 'command input focused');
    input(d, 'command-input', 'calculateurs');
    equal(d.querySelectorAll('#command-list .command-option').length, 1, 'command filtered');
    key(w, d.getElementById('command-input'), 'Enter');
    ok(!d.getElementById('command-palette').hasAttribute('open'), 'command closes after action');
    equal(d.activeElement.id, 'electronics-tools', 'fragment action moves focus to tools');
    trigger.click();
    input(d, 'command-input', 'thème');
    key(w, d.getElementById('command-input'), 'Enter');
    equal(d.documentElement.getAttribute('data-theme'), 'dark', 'theme command clicks native toggle');
    trigger.focus(); trigger.click();
    key(w, d.getElementById('command-input'), 'Escape');
    ok(!d.getElementById('command-palette').hasAttribute('open'), 'Escape closes palette');
    equal(d.activeElement, trigger, 'Escape restores trigger focus');
    trigger.click();
    const arCommand = d.querySelector('[data-command-id="ar"]');
    ok(arCommand, 'AR command rendered');
    arCommand.dispatchEvent(new w.MouseEvent('click', {bubbles: true}));
    equal(d.documentElement.lang, 'ar', 'language command changes interface');
    equal(d.documentElement.dir, 'rtl', 'language command changes direction');
    dom.window.close();
  }

  // Accessibility controls, local persistence and focus return.
  {
    const {dom, w, d} = boot({related: false});
    const trigger = d.querySelector('[data-open-a11y]');
    trigger.click();
    equal(d.getElementById('accessibility-panel').hidden, false, 'accessibility panel opens');
    d.getElementById('text-increase').click();
    equal(JSON.parse(w.localStorage.getItem('ip_a11y_v1')).scale, 1.1, 'text scale persisted');
    ok(d.documentElement.style.getPropertyValue('--reader-font-size').length > 0, 'text scale applied');
    d.getElementById('contrast-toggle').click();
    equal(d.documentElement.getAttribute('data-contrast'), 'high', 'high contrast applied');
    equal(d.getElementById('contrast-toggle').getAttribute('aria-pressed'), 'true', 'contrast pressed state');
    d.getElementById('motion-toggle').click();
    equal(d.documentElement.getAttribute('data-motion'), 'reduced', 'manual reduced motion applied');
    d.getElementById('a11y-reset').click();
    equal(JSON.parse(w.localStorage.getItem('ip_a11y_v1')).scale, 1, 'reset scale persisted');
    equal(d.documentElement.hasAttribute('data-contrast'), false, 'reset removes high contrast');
    equal(d.documentElement.hasAttribute('data-motion'), false, 'reset removes manual motion override');
    key(w, d, 'Escape');
    equal(d.getElementById('accessibility-panel').hidden, true, 'Escape closes accessibility panel');
    equal(d.activeElement, trigger, 'accessibility focus restored');
    dom.window.close();
  }

  // Native mega menu and confirmed-center filtering.
  {
    const {dom, w, d} = boot({related: false});
    const mega = d.getElementById('mega-menu');
    mega.open = true;
    key(w, d, 'Escape');
    equal(mega.open, false, 'Escape closes mega menu');
    equal(d.activeElement, mega.querySelector('summary'), 'mega menu focus restored to summary');
    input(d, 'center-filter', 'zzzz-no-center');
    equal(d.querySelector('[data-center]').hidden, true, 'center filter hides non-match');
    equal(d.getElementById('center-empty').hidden, false, 'center empty state shown');
    input(d, 'center-filter', 'agadir');
    equal(d.querySelector('[data-center]').hidden, false, 'real Agadir center matches');
    equal(d.getElementById('center-empty').hidden, true, 'center empty state cleared');
    dom.window.close();
  }

  // Calculator accuracy, units, zero guards and validation.
  {
    const {dom, d} = boot({related: false});
    setValue(d, 'ohm-input-a', 2); setValue(d, 'ohm-input-b', 3); submit(d, 'ohm-calculator');
    equal(d.getElementById('ohm-result').textContent, '6 V', 'Ohm voltage U=I*R');
    change(d, 'ohm-mode', 'current');
    setValue(d, 'ohm-input-a', 12); setValue(d, 'ohm-input-b', 3); submit(d, 'ohm-calculator');
    equal(d.getElementById('ohm-result').textContent, '4 A', 'Ohm current I=U/R');
    change(d, 'ohm-mode', 'resistance');
    setValue(d, 'ohm-input-a', 12); setValue(d, 'ohm-input-b', 3); submit(d, 'ohm-calculator');
    equal(d.getElementById('ohm-result').textContent, '4 Ω', 'Ohm resistance R=U/I');
    setValue(d, 'ohm-input-b', 0); submit(d, 'ohm-calculator');
    equal(d.getElementById('ohm-result').getAttribute('data-i18n'), 'calc_positive', 'zero denominator rejected');
    ok(!d.getElementById('ohm-result').textContent.includes('Infinity'), 'no infinite resistance result');
    change(d, 'ohm-mode', 'voltage');
    setValue(d, 'ohm-input-a', 0); setValue(d, 'ohm-input-b', 3); submit(d, 'ohm-calculator');
    equal(d.getElementById('ohm-result').textContent, '0 V', 'zero current valid for voltage');
    setValue(d, 'power-voltage', 230); setValue(d, 'power-current', 2); submit(d, 'power-calculator');
    equal(d.getElementById('power-result').textContent, '460 W', 'power P=U*I');
    setValue(d, 'power-current', -2); submit(d, 'power-calculator');
    equal(d.getElementById('power-result').getAttribute('data-i18n'), 'calc_invalid', 'negative power input rejected');
    setValue(d, 'power-current', ''); submit(d, 'power-calculator');
    equal(d.getElementById('power-result').getAttribute('data-i18n'), 'calc_required', 'empty power input rejected');
    setValue(d, 'resistance-r1', 10); setValue(d, 'resistance-r2', 20); submit(d, 'resistance-calculator');
    equal(d.getElementById('resistance-result').textContent, '30 Ω', 'series resistance sum');
    change(d, 'resistance-mode', 'parallel'); submit(d, 'resistance-calculator');
    const parallel = parseFloat(d.getElementById('resistance-result').textContent);
    ok(parallel > 6.666 && parallel < 6.667, 'parallel resistance product/sum');
    ok(d.getElementById('resistance-result').textContent.includes('Ω'), 'resistance unit shown');
    setValue(d, 'resistance-r2', 0); submit(d, 'resistance-calculator');
    equal(d.getElementById('resistance-result').getAttribute('data-i18n'), 'calc_positive', 'zero resistor rejected');
    setValue(d, 'battery-capacity', 3000); setValue(d, 'battery-current', 500); setValue(d, 'battery-efficiency', 80); submit(d, 'battery-calculator');
    equal(d.getElementById('battery-result').textContent, '4.8 h', 'battery estimate with efficiency');
    setValue(d, 'battery-efficiency', 101); submit(d, 'battery-calculator');
    equal(d.getElementById('battery-result').getAttribute('data-i18n'), 'calc_invalid', 'efficiency above 100 rejected');
    setValue(d, 'battery-efficiency', 0); submit(d, 'battery-calculator');
    equal(d.getElementById('battery-result').getAttribute('data-i18n'), 'calc_positive', 'zero efficiency rejected');
    dom.window.close();
  }

  // Bookmarks/history, removal, clear, translation and reload persistence.
  {
    const first = boot({related: false});
    const {dom, w, d} = first;
    equal(JSON.parse(w.localStorage.getItem('ip_history_v1')).length, 1, 'current article added to local history');
    equal(d.querySelectorAll('#history-list .reader-item').length, 1, 'history rendered');
    const toggle = d.querySelector('[data-bookmark-toggle]');
    toggle.click();
    equal(toggle.getAttribute('aria-pressed'), 'true', 'bookmark pressed state');
    equal(JSON.parse(w.localStorage.getItem('ip_bookmarks_v1')).length, 1, 'bookmark persisted');
    equal(d.querySelector('#bookmarks-list a').href, CURRENT, 'bookmark keeps real article URL');
    ok(d.getElementById('storage-status').textContent.includes('Favori enregistré'), 'bookmark success message');
    d.querySelector('#bookmarks-list [data-remove-url]').dispatchEvent(new w.MouseEvent('click', {bubbles: true}));
    equal(JSON.parse(w.localStorage.getItem('ip_bookmarks_v1')).length, 0, 'individual bookmark removal persisted');
    equal(d.getElementById('bookmarks-empty').hidden, false, 'bookmark empty state restored');
    toggle.click();
    d.getElementById('clear-bookmarks').click();
    equal(JSON.parse(w.localStorage.getItem('ip_bookmarks_v1')).length, 0, 'clear bookmarks persisted');
    toggle.click();
    const savedBookmarks = w.localStorage.getItem('ip_bookmarks_v1');
    const savedHistory = w.localStorage.getItem('ip_history_v1');
    d.querySelector('[data-lang="ar"]').click();
    ok(d.querySelector('[data-bookmark-label]').textContent.includes('إزالة'), 'bookmark action translated AR');
    ok(d.querySelector('#bookmarks-list [data-remove-url]').getAttribute('aria-label').includes('إزالة'), 'remove label translated AR');
    const restored = boot({related: false, state: {ip_bookmarks_v1: savedBookmarks, ip_history_v1: savedHistory}});
    equal(restored.d.querySelectorAll('#bookmarks-list .reader-item').length, 1, 'bookmark restored after reload fixture');
    equal(restored.d.querySelectorAll('#history-list .reader-item').length, 1, 'history restored after reload fixture');
    equal(restored.d.querySelector('[data-bookmark-toggle]').getAttribute('aria-pressed'), 'true', 'bookmark toggle restored');
    restored.d.getElementById('clear-history').click();
    equal(JSON.parse(restored.w.localStorage.getItem('ip_history_v1')).length, 0, 'clear history persisted');
    equal(restored.d.getElementById('history-empty').hidden, false, 'history empty state restored');
    restored.dom.window.close();
    dom.window.close();
  }

  // Untrusted local records are type-checked, URL-checked and rendered as text.
  {
    const malicious = [
      {id: 'bad', url: 'javascript:window.__xss=1', title: '<img src=x onerror=window.__xss=1>', timestamp: Date.now()},
      {id: 'safe', url: CURRENT, title: '<img src=x onerror=window.__xss=1> Maîtrisez le Diagnostic', timestamp: Date.now(), lang: 'fr', dir: 'ltr'}
    ];
    const {dom, w, d} = boot({related: false, state: {ip_bookmarks_v1: JSON.stringify(malicious)}});
    equal(d.querySelectorAll('#bookmarks-list .reader-item').length, 1, 'unsafe stored URL rejected');
    equal(d.querySelector('#bookmarks-list a').href, CURRENT, 'safe stored URL retained');
    equal(d.querySelector('#bookmarks-list img'), null, 'stored title cannot inject image');
    equal(d.querySelector('#bookmarks-list a[href^="javascript:"]'), null, 'no javascript bookmark URL');
    equal(w.__xss, undefined, 'stored XSS payload not executed');
    dom.window.close();
  }

  // Smart search: real fixture content, same-origin feed, empty state and XSS resistance.
  {
    const {dom, w, d, calls} = boot({related: false});
    input(d, 'smart-search-input', 'diagnostic');
    await new Promise(resolve => setTimeout(resolve, 340));
    await flush();
    ok(d.getElementById('smart-search-results').textContent.includes('Résultats affichés'), 'smart search success state');
    ok(d.querySelector('#smart-search-results a[href="' + CURRENT + '"]'), 'real diagnostic article found');
    ok(calls.some(call => call.url.startsWith(BASE + 'feeds/posts/default?') && call.url.includes('max-results=50')), 'same-origin 50-post feed requested');
    equal(d.querySelector('#smart-search-results img'), null, 'feed HTML cannot inject images');
    equal(d.querySelector('#smart-search-results script'), null, 'feed HTML cannot inject scripts');
    equal(d.querySelector('#smart-search-results a[href^="javascript:"]'), null, 'unsafe feed URL rejected');
    equal(w.__xss, undefined, 'feed XSS payload not executed');
    d.querySelector('[data-lang="ar"]').click();
    ok(d.querySelector('#smart-search-results .status-box').textContent.includes('النتائج'), 'search status translated after results');
    submit(d, 'smart-search-form');
    await flush();
    submit(d, 'smart-search-form');
    input(d, 'smart-search-input', 'zzzz-not-found');
    submit(d, 'smart-search-form');
    await flush();
    ok(d.getElementById('smart-search-results').textContent.length > 0, 'empty search has feedback');
    ok(d.querySelector('#smart-search-results a[href*="/search?q="]'), 'empty search offers native Blogger fallback');
    dom.window.close();
  }

  // Feed failure has an honest error and native fallback.
  {
    const failingFetch = () => Promise.resolve({ok: false, json: () => Promise.resolve({})});
    const {dom, d} = boot({related: false, fetch: failingFetch});
    input(d, 'smart-search-input', 'diagnostic');
    submit(d, 'smart-search-form');
    await flush();
    equal(d.querySelector('#smart-search-results .status-box').getAttribute('data-state'), 'error', 'feed failure shown as error');
    ok(d.querySelector('#smart-search-results a[href*="/search?q="]'), 'feed failure offers native search');
    dom.window.close();
  }

  // Related articles: label feed, current-item exclusion and safe rendering.
  {
    const {dom, w, d, calls} = boot({related: true});
    await flush(8);
    const links = [...d.querySelectorAll('#related-articles-list a')];
    ok(links.length >= 1, 'related articles rendered from fixture feed');
    ok(links.some(link => link.href === BASE + '2024/12/blog-post.html'), 'real related Arabic article suggested');
    ok(links.every(link => link.href !== CURRENT), 'current article excluded from related results');
    ok(calls.some(call => call.url.includes('/-/MAINTENANCE%20GSM') && call.url.includes('max-results=20')), 'label-specific 20-post feed requested');
    equal(d.getElementById('related-status').hidden, true, 'related loading status hidden after success');
    equal(d.querySelector('#related-articles-list img'), null, 'related feed cannot inject images');
    equal(d.querySelector('#related-articles-list script'), null, 'related feed cannot inject scripts');
    equal(w.__xss, undefined, 'related XSS payload not executed');
    d.querySelector('[data-lang="en"]').click();
    equal(d.getElementById('related-title').textContent, 'Articles related by labels and titles', 'related heading translated EN');
    dom.window.close();
  }

  // Article-scoped reading progress at controlled rectangles.
  {
    const {dom, w, d} = boot({related: false});
    Object.defineProperty(w, 'innerHeight', {value: 800, configurable: true});
    const article = d.querySelector('.post-single .entry-content');
    let top = 200;
    article.getBoundingClientRect = () => ({top, height: 1000, left: 0, right: 0, bottom: top + 1000, width: 600});
    w.dispatchEvent(new w.Event('scroll'));
    await new Promise(resolve => setTimeout(resolve, 30));
    equal(d.getElementById('reading-progress').getAttribute('aria-valuenow'), '0', 'progress zero at reading start');
    top = -400;
    w.dispatchEvent(new w.Event('scroll'));
    await new Promise(resolve => setTimeout(resolve, 30));
    equal(d.getElementById('reading-progress').getAttribute('aria-valuenow'), '100', 'progress 100 at article end');
    equal(d.getElementById('reading-progress-bar').style.transform, 'scaleX(1)', 'progress uses transform');
    dom.window.close();
  }

  // Contact preparation never claims transmission and encodes untrusted text.
  {
    const {dom, w, d} = boot({related: false});
    input(d, 'contact-message', 'Court');
    submit(d, 'contact-form');
    equal(d.getElementById('contact-confirmation').hidden, false, 'contact validation feedback visible');
    equal(d.getElementById('contact-status').getAttribute('data-i18n'), 'contact_invalid', 'short contact message rejected');
    equal(d.getElementById('contact-send-link').hidden, true, 'invalid message has no send link');
    const message = 'Bonjour <img src=x onerror=window.__xss=1> je souhaite des informations sur la formation.';
    input(d, 'contact-message', message);
    submit(d, 'contact-form');
    const link = d.getElementById('contact-send-link');
    equal(link.hidden, false, 'valid message prepares review link');
    equal(new URL(link.href).hostname, 'wa.me', 'contact link restricted to WhatsApp');
    ok(link.href.includes('%3Cimg'), 'message HTML encoded in WhatsApp URL');
    ok(d.getElementById('contact-status').textContent.includes('Rien n’a été envoyé'), 'contact does not claim sent');
    equal(d.querySelector('#contact-confirmation img'), null, 'contact message cannot inject HTML');
    ok(link.rel.includes('noopener') && link.rel.includes('noreferrer'), 'external contact link isolated');
    equal(w.__xss, undefined, 'contact XSS payload not executed');
    const keys = Object.keys(w.localStorage);
    ok(!keys.some(key => key.toLowerCase().includes('contact')), 'contact message not stored locally');
    dom.window.close();
  }

  // Pure helpers: normalization, entity text, URL allowlist and feed validation.
  {
    const {dom, w} = boot({related: false});
    const app = w.__app;
    equal(app.normalize('  Diagnostic   Avancé ’ GSM '), 'diagnostic avance gsm', 'accent/case/whitespace normalization');
    equal(app.htmlToText('<p>Diagnostic &amp; <strong>GSM</strong></p><script>bad()</script>'), 'Diagnostic & GSM', 'HTML converted to inert text');
    equal(app.safeContentUrl('javascript:alert(1)'), null, 'javascript URL blocked');
    equal(app.safeContentUrl('https://evil.example/post'), null, 'off-origin URL blocked');
    equal(app.safeContentUrl(CURRENT), CURRENT, 'real same-origin URL allowed');
    equal(app.formatNumber(4.8), '4.8', 'numeric formatting stable');
    dom.window.close();
  }

  // Minimal documents and blocked storage are non-fatal; supported native language is preserved.
  {
    const dom = new JSDOM('<!doctype html><html lang="en" dir="ltr"><head></head><body></body></html>', {url: BASE, runScripts: 'outside-only', pretendToBeVisual: true});
    const w = dom.window; media(w);
    w.fetch = () => { throw new Error('fetch must not run without modules'); };
    w.eval(scripts[0]); w.eval(scripts[1]); w.eval(scripts[2]);
    equal(w.document.documentElement.lang, 'en', 'minimal document preserves native EN');
    equal(w.document.documentElement.dir, 'ltr', 'minimal document defaults to LTR');
    dom.window.close();
  }
  {
    const {dom, d} = boot({related: false, before(w, document) {
      document.documentElement.setAttribute('lang', 'ar');
      document.documentElement.setAttribute('dir', 'rtl');
      Object.defineProperty(w, 'localStorage', {configurable: true, value: {
        getItem() { throw new Error('blocked'); },
        setItem() { throw new Error('blocked'); }
      }});
    }});
    equal(d.documentElement.lang, 'ar', 'blocked storage preserves native AR');
    equal(d.documentElement.dir, 'rtl', 'blocked storage preserves native RTL');
    equal(d.getElementById('storage-status').hidden, false, 'blocked storage has visible honest status');
    equal(d.getElementById('storage-status').getAttribute('data-i18n'), 'storage_error', 'blocked storage error key');
    dom.window.close();
  }

  if (process.env.INFOPHONE_DOM_REPORT) {
    fs.writeFileSync(process.env.INFOPHONE_DOM_REPORT, JSON.stringify({candidate: {bytes: Buffer.byteLength(xml), sha256: crypto.createHash('sha256').update(xml).digest('hex')}, suite: 'full-dom', passed, failed: 0, runtime: process.version}, null, 2));
  }
  console.log(`PASS ${passed} full DOM/i18n/calculator/feed/security assertions`);
})().catch(error => { console.error(error.stack || error); process.exit(1); });
