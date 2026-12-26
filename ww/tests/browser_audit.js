/* Development-only real-Chromium audit. Not a Blogger render or certification. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const {execFileSync} = require('child_process');

const ROOT = path.join(__dirname, '..');
const XML = path.join(ROOT, 'infophone-professional-template.xml');
const MODULES = process.env.INFOPHONE_BROWSER_MODULES || path.join(os.tmpdir(), 'infophone-browser', 'node_modules');
const {chromium: playwright} = require(path.join(MODULES, 'playwright-core'));
const chromium = require(path.join(MODULES, '@sparticuz/chromium'));
const axeSource = fs.readFileSync(path.join(MODULES, 'axe-core', 'axe.min.js'), 'utf8');
const xml = fs.readFileSync(XML, 'utf8');
const feedFixture = fs.readFileSync(path.join(__dirname, 'fixtures', 'feed.json'), 'utf8');
const fixturePath = process.env.INFOPHONE_FIXTURE || path.join(os.tmpdir(), 'infophone-full-fixture.html');
execFileSync('python3', [path.join(__dirname, 'build_fixture.py'), fixturePath], {stdio: 'inherit'});
const fixture = fs.readFileSync(fixturePath, 'utf8');
const scripts = [...xml.matchAll(/<script\b[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/script>/g)].map(match => match[1]);
const skin = xml.match(/<b:skin\b[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/b:skin>/)[1];
const variables = {};
for (const match of skin.matchAll(/<Variable\b[^>]*>/g)) {
  const tag = match[0];
  const name = tag.match(/\bname="([^"]+)"/);
  const value = tag.match(/\bdefault="([^"]*)"/);
  if (name && value) variables[name[1]] = value[1];
}
const css = skin.replace(/\$\(([^)]+)\)/g, (_, name) => variables[name] || '');
const BASE = 'https://formationmaintenancegsm-infophone.blogspot.com/';
const CURRENT = BASE + '2025/05/maitrisez-le-diagnostic-avance-des.html';
const report = {
  candidate: {bytes: fs.statSync(XML).size, sha256: crypto.createHash('sha256').update(fs.readFileSync(XML)).digest('hex')},
  browser: null,
  axeVersion: null,
  assertions: [],
  axe: [],
  failures: [],
  skipped: [],
  limitations: [
    'Local fixture with native-style wrappers; not rendered by Blogger servers.',
    'Feeds and native post/label/popular/featured data are explicit representatives.',
    'commentPicker, moderation, Blogger acceptance, production metadata and real publications are not tested.',
    'No WhatsApp message is sent and no external request is allowed.',
    'axe and layout checks are not a WCAG certification, screen-reader test, Lighthouse run or Core Web Vitals measurement.',
    'Fixture byte/gzip sizes are local diagnostics, not production network or Core Web Vitals measurements.'
  ]
};
let passed = 0;

function ok(condition, message, detail) {
  if (!condition) throw new Error(message + (detail === undefined ? '' : ': ' + JSON.stringify(detail)));
  passed++;
  report.assertions.push(message);
}
function equal(actual, expected, message) { ok(Object.is(actual, expected), message, {actual, expected}); }
function near(actual, expected, tolerance, message) { ok(Math.abs(actual - expected) <= tolerance, message, {actual, expected, tolerance}); }
async function run(name, callback) {
  try { await callback(); console.log('PASS', name); }
  catch (error) { report.failures.push({name, message: error.message}); console.error('FAIL', name, error.message); }
}

function makeHtml(config = {}) {
  for (const script of scripts) ok(!/<\/script/i.test(script), 'Inline script can be embedded safely in fixture');
  let html = fixture.replace('</head>', `<script>${scripts[0]}</script><style>${css}</style></head>`);
  if (config.nativeLang) {
    const nativeDir = config.nativeDir || 'ltr';
    html = html.replace('<html lang="fr" dir="ltr">', `<html lang="${config.nativeLang}" dir="${nativeDir}">`);
  }
  const output = html.replace('</body>', `<script>${scripts[1]}</script><script>${scripts[2]}</script></body>`);
  if (!config.nativeLang && !report.fixture) {
    report.fixture = {
      bytes: Buffer.byteLength(output),
      gzipBytes: zlib.gzipSync(output, {level: 9}).length,
      sha256: crypto.createHash('sha256').update(output).digest('hex'),
      note: 'Local wrapped fixture diagnostic only; not a Blogger response or production transfer measurement.'
    };
  }
  return output;
}

async function openPage(browser, config = {}) {
  const context = await browser.newContext({
    viewport: {width: config.width || 1440, height: config.height || 900},
    reducedMotion: config.systemReduced ? 'reduce' : 'no-preference',
    javaScriptEnabled: config.javaScript !== false
  });
  if (config.clipboard) await context.grantPermissions(['clipboard-read', 'clipboard-write'], {origin: BASE});
  const state = {};
  if (config.lang) state.ip_lang = config.lang;
  if (config.theme) state.ip_theme = config.theme;
  if (config.a11y) state.ip_a11y_v1 = JSON.stringify(config.a11y);
  if (Object.keys(state).length) {
    await context.addInitScript(values => {
      try {
        for (const [key, value] of Object.entries(values)) {
          if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
        }
      } catch (error) {}
    }, state);
  }
  if (config.blockStorage || config.mediaFailure) {
    await context.addInitScript(options => {
      if (options.blockStorage) {
        Object.defineProperty(window, 'localStorage', {configurable: true, value: {
          getItem() { throw new Error('Blocked storage fixture'); },
          setItem() { throw new Error('Blocked storage fixture'); }
        }});
      }
      if (options.mediaFailure) {
        Object.defineProperty(window, 'matchMedia', {configurable: true, value() { throw new Error('Blocked media fixture'); }});
      }
    }, {blockStorage: !!config.blockStorage, mediaFailure: !!config.mediaFailure});
  }
  const page = await context.newPage();
  const errors = [], external = [], feedCalls = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const url = route.request().url();
    if (url === BASE) return route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: makeHtml(config)});
    if (url === BASE + 'favicon.ico') return route.fulfill({status: 204, body: ''});
    if (url.startsWith(BASE + 'feeds/posts/default')) {
      feedCalls.push(url);
      if (config.feedFailure) return route.fulfill({status: 500, contentType: 'application/json', body: '{}'});
      const parsed = new URL(url);
      const data = JSON.parse(feedFixture);
      let entries = data.feed.entry;
      if (parsed.pathname.includes('/-/')) {
        const label = decodeURIComponent(parsed.pathname.split('/-/')[1]);
        entries = entries.filter(entry => (entry.category || []).some(category => category.term === label));
      }
      return route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({feed: {entry: entries}})});
    }
    if (/^https?:/i.test(url)) external.push(url);
    return route.abort();
  });
  await page.goto(BASE, {waitUntil: 'load'});
  await page.waitForTimeout(140);
  return {context, page, errors, external, feedCalls};
}

async function axe(page, label) {
  await page.evaluate(axeSource);
  const result = await page.evaluate(async () => {
    const output = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']}});
    return {
      violations: output.violations.map(item => ({id: item.id, impact: item.impact, nodes: item.nodes.map(node => ({target: node.target, summary: node.failureSummary}))})),
      incomplete: output.incomplete.map(item => ({id: item.id, nodes: item.nodes.map(node => ({target: node.target, html: node.html, summary: node.failureSummary}))})),
      version: axe.version
    };
  });
  report.axeVersion = result.version;
  report.axe.push({label, violations: result.violations, incomplete: result.incomplete});
  equal(result.violations.length, 0, label + ': no axe WCAG A/AA violations');
}

async function metrics(page) {
  return page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
    const visible = node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
    };
    const smallButtons = [...document.querySelectorAll('button')].filter(node => {
      if (!visible(node)) return false;
      const rect = node.getBoundingClientRect();
      return rect.width < 43.5 || rect.height < 43.5;
    }).map(node => ({id: node.id, className: node.className, width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height}));
    const header = document.querySelector('.site-header').getBoundingClientRect();
    const empty = document.getElementById('HTML17');
    const emptyRect = empty.getBoundingClientRect();
    const emptyStyle = getComputedStyle(empty);
    return {
      ids,
      duplicateIds: [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))],
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      smallButtons,
      mainCount: document.querySelectorAll('main').length,
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      theme: document.documentElement.getAttribute('data-theme'),
      contrast: document.documentElement.getAttribute('data-contrast'),
      motion: document.documentElement.getAttribute('data-motion'),
      headerHeight: header.height,
      navVariable: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')),
      nativePadding: ['.topbar-section', '.header-section', '.nav-section', '.home-section'].map(selector => getComputedStyle(document.querySelector(selector)).paddingTop),
      nestedWidgetCards: document.querySelectorAll('.sidebar .widget .widget').length,
      emptyMonetization: {height: emptyRect.height, padding: emptyStyle.padding, background: emptyStyle.backgroundColor, border: emptyStyle.borderTopWidth},
      imagesMissingAlt: [...document.images].filter(image => !image.hasAttribute('alt')).length,
      imagesMissingDimensions: [...document.images].filter(image => !image.getAttribute('width') || !image.getAttribute('height')).length,
      readerFontSize: getComputedStyle(document.documentElement).getPropertyValue('--reader-font-size')
    };
  });
}

async function baseAudit(browser, config) {
  await run('matrix/' + config.name, async () => {
    const session = await openPage(browser, config);
    try {
      const {page, errors, external} = session;
      const value = await metrics(page);
      equal(value.duplicateIds.length, 0, config.name + ': rendered fixture IDs unique');
      ok(value.overflow <= 1, config.name + ': no horizontal overflow', value.overflow);
      equal(value.smallButtons.length, 0, config.name + ': visible button targets at least 44px', value.smallButtons);
      equal(value.mainCount, 1, config.name + ': one main landmark');
      equal(value.lang, config.lang || 'fr', config.name + ': interface language');
      equal(value.dir, config.lang === 'ar' ? 'rtl' : 'ltr', config.name + ': interface direction');
      equal(value.theme, config.theme || 'light', config.name + ': color theme');
      equal(value.contrast, config.a11y && config.a11y.contrast ? 'high' : null, config.name + ': contrast preference');
      equal(value.motion, config.a11y && config.a11y.reduced ? 'reduced' : null, config.name + ': motion preference');
      near(value.navVariable, value.headerHeight, 1.5, config.name + ': anchor variable matches sticky header');
      ok(value.nativePadding.every(padding => padding === '0px'), config.name + ': native section wrappers have no editorial padding', value.nativePadding);
      equal(value.nestedWidgetCards, 0, config.name + ': no nested sidebar widget cards');
      equal(value.emptyMonetization.height, 0, config.name + ': empty monetization wrapper has no box');
      equal(value.emptyMonetization.padding, '0px', config.name + ': empty monetization has no card padding');
      equal(value.imagesMissingAlt, 0, config.name + ': fixture images have alternatives');
      equal(value.imagesMissingDimensions, 0, config.name + ': fixture images reserve dimensions');
      if (config.a11y && config.a11y.scale !== 1) ok(parseFloat(value.readerFontSize) > 16, config.name + ': reader text scale applied', value.readerFontSize);
      equal(errors.length, 0, config.name + ': no browser runtime errors', errors);
      equal(external.length, 0, config.name + ': no unexpected external requests', external);
      await axe(page, config.name);
    } finally { await session.context.close(); }
  });
}

async function interactionAudits(browser) {
  await run('keyboard/skip-link-and-command-dialog', async () => {
    const session = await openPage(browser, {width: 1440, height: 900, lang: 'fr'});
    try {
      const {page, errors} = session;
      await page.keyboard.press('Tab');
      equal(await page.evaluate(() => document.activeElement.className), 'skip-link', 'First Tab reaches skip link');
      ok(await page.evaluate(() => document.activeElement.getBoundingClientRect().x >= 0), 'Focused skip link becomes visible');
      await page.keyboard.press('Enter');
      equal(await page.evaluate(() => document.activeElement.id), 'main-content', 'Skip link focuses main');
      const trigger = page.locator('[data-open-command]');
      equal(await page.locator('#command-palette').count(), 1, 'Command trigger has one unique aria-controls target');
      equal(await trigger.getAttribute('aria-controls'), 'command-palette', 'Command trigger aria-controls matches the dialog ID');
      await trigger.click();
      equal(await page.locator('#command-palette').evaluate(node => node.hasAttribute('open')), true, 'Command dialog opens');
      equal(await page.evaluate(() => document.activeElement.id), 'command-input', 'Command input receives focus');
      await page.locator('#command-input').focus();
      await page.keyboard.press('Tab');
      equal(await page.evaluate(() => document.activeElement.hasAttribute('data-close-command')), true, 'Tab wraps from last to first dialog control');
      await page.keyboard.press('Shift+Tab');
      equal(await page.evaluate(() => document.activeElement.id), 'command-input', 'Shift+Tab wraps back to input');
      const before = await page.locator('#command-input').getAttribute('aria-activedescendant');
      await page.keyboard.press('ArrowDown');
      const after = await page.locator('#command-input').getAttribute('aria-activedescendant');
      ok(before !== after, 'Arrow keys move active command');
      await axe(page, 'command-dialog-open');
      await page.keyboard.press('Escape');
      equal(await page.locator('#command-palette').evaluate(node => node.hasAttribute('open')), false, 'Escape closes command dialog');
      equal(await page.evaluate(() => document.activeElement.hasAttribute('data-open-command')), true, 'Escape restores command trigger focus');
      await page.keyboard.press('Control+k');
      equal(await page.locator('#command-palette').evaluate(node => node.hasAttribute('open')), true, 'Ctrl+K opens command dialog');
      await page.keyboard.press('Control+k');
      equal(await page.locator('#command-palette').evaluate(node => node.hasAttribute('open')), false, 'Ctrl+K closes command dialog');
      equal(errors.length, 0, 'Keyboard interactions produce no runtime errors', errors);
    } finally { await session.context.close(); }
  });

  await run('keyboard/mobile-menu-and-mega-menu', async () => {
    const session = await openPage(browser, {width: 360, height: 800, lang: 'fr'});
    try {
      const {page, errors} = session;
      await page.locator('#menu-toggle').click();
      equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'true', 'Mobile menu expands');
      ok(await page.locator('#primary-nav').isVisible(), 'Mobile navigation becomes visible');
      await page.locator('#mega-menu summary').click();
      equal(await page.locator('#mega-menu').evaluate(node => node.open), true, 'Mega menu opens inside mobile navigation');
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'Open mobile mega menu does not overflow');
      await axe(page, 'mobile-menu-and-mega-open');
      await page.keyboard.press('Escape');
      equal(await page.locator('#mega-menu').evaluate(node => node.open), false, 'First Escape closes mega menu');
      equal(await page.locator('#primary-nav').evaluate(node => node.classList.contains('open')), true, 'First Escape keeps parent mobile menu open');
      equal(await page.evaluate(() => document.activeElement.tagName), 'SUMMARY', 'First Escape restores mega summary focus');
      await page.keyboard.press('Escape');
      equal(await page.locator('#primary-nav').evaluate(node => node.classList.contains('open')), false, 'Second Escape closes mobile menu');
      equal(await page.evaluate(() => document.activeElement.id), 'menu-toggle', 'Second Escape restores menu button focus');
      equal(errors.length, 0, 'Mobile keyboard interactions produce no runtime errors', errors);
    } finally { await session.context.close(); }
  });

  await run('accessibility/panel-persistence-and-reset', async () => {
    const session = await openPage(browser, {width: 1024, height: 900, lang: 'en'});
    try {
      const {page, errors} = session;
      const trigger = page.locator('[data-open-a11y]');
      await trigger.click();
      equal(await page.locator('#accessibility-panel').evaluate(node => node.hidden), false, 'Accessibility panel opens');
      equal(await page.evaluate(() => document.activeElement.hasAttribute('data-close-a11y')), true, 'Accessibility close button receives focus');
      await page.locator('#text-increase').click();
      await page.locator('#text-increase').click();
      await page.locator('#contrast-toggle').click();
      await page.locator('#motion-toggle').click();
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ip_a11y_v1')));
      equal(saved.scale, 1.2, 'Text scale persisted');
      equal(saved.contrast, true, 'Contrast preference persisted');
      equal(saved.reduced, true, 'Reduced-motion preference persisted');
      equal(await page.locator('html').getAttribute('data-contrast'), 'high', 'High contrast applied');
      equal(await page.locator('html').getAttribute('data-motion'), 'reduced', 'Manual reduced motion applied');
      await axe(page, 'accessibility-panel-high-contrast');
      await page.locator('#a11y-reset').click();
      equal(await page.locator('html').getAttribute('data-contrast'), null, 'Reset removes high contrast');
      equal(await page.locator('html').getAttribute('data-motion'), null, 'Reset removes manual motion override');
      await page.keyboard.press('Escape');
      equal(await page.locator('#accessibility-panel').evaluate(node => node.hidden), true, 'Escape closes accessibility panel');
      equal(await page.evaluate(() => document.activeElement.hasAttribute('data-open-a11y')), true, 'Accessibility trigger focus restored');
      equal(errors.length, 0, 'Accessibility interactions produce no runtime errors', errors);
    } finally { await session.context.close(); }
  });
}

async function contentAudit(browser) {
  await run('content/search-related-contact-calculators-bookmarks', async () => {
    const session = await openPage(browser, {width: 1440, height: 900, lang: 'fr'});
    try {
      const {page, errors, external, feedCalls} = session;
      await page.locator('#smart-search-input').fill('diagnostic');
      await page.waitForFunction(() => document.querySelectorAll('#smart-search-results a').length > 0);
      ok(await page.locator('#smart-search-results a[href="' + CURRENT + '"]').count() > 0, 'Real Chromium smart search finds fixture publication');
      equal(await page.locator('#smart-search-results img, #smart-search-results script').count(), 0, 'Search feed cannot inject active HTML');
      equal(await page.evaluate(() => window.__xss), undefined, 'Search XSS fixture does not execute');
      ok(feedCalls.every(url => url.startsWith(BASE + 'feeds/posts/default')), 'All feed calls remain on configured origin');
      await page.locator('#related-articles').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('#related-articles-list .related-card').length > 0);
      ok(await page.locator('#related-articles-list .related-card').count() > 0, 'Lazy related articles render in Chromium');
      equal(await page.locator('#related-articles-list a[href="' + CURRENT + '"]').count(), 0, 'Current article excluded from related results');
      equal(await page.locator('#related-articles-list img, #related-articles-list script').count(), 0, 'Related feed cannot inject active HTML');
      equal(await page.evaluate(() => window.__xss), undefined, 'Related XSS fixture does not execute');
      await page.locator('#contact-message').fill('Bonjour <img src=x onerror=window.__xss=1> je souhaite des informations sur la formation.');
      await page.locator('#contact-form button[type="submit"]').click();
      equal(await page.locator('#contact-send-link').evaluate(node => new URL(node.href).hostname), 'wa.me', 'Contact review link restricted to WhatsApp');
      ok((await page.locator('#contact-send-link').getAttribute('href')).includes('%3Cimg'), 'Contact HTML is URL encoded');
      ok((await page.locator('#contact-status').textContent()).includes('Rien n’a été envoyé'), 'Contact does not claim transmission');
      equal(await page.evaluate(() => Object.keys(localStorage).some(key => key.toLowerCase().includes('contact'))), false, 'Contact message is not stored');
      equal(await page.evaluate(() => window.__xss), undefined, 'Contact XSS fixture does not execute');
      await page.locator('#ohm-input-a').fill('2');
      await page.locator('#ohm-input-b').fill('3');
      await page.locator('#ohm-calculator button[type="submit"]').click();
      equal(await page.locator('#ohm-result').textContent(), '6 V', 'Ohm calculator works in Chromium');
      await page.locator('[data-bookmark-toggle]').click();
      equal(await page.evaluate(() => JSON.parse(localStorage.getItem('ip_bookmarks_v1')).length), 1, 'Bookmark persisted in Chromium');
      await page.reload({waitUntil: 'load'});
      equal(await page.locator('[data-bookmark-toggle]').getAttribute('aria-pressed'), 'true', 'Bookmark survives real reload');
      equal(await page.locator('#bookmarks-list .reader-item').count(), 1, 'Bookmark list restored after reload');
      equal(await page.evaluate(() => JSON.parse(localStorage.getItem('ip_history_v1')).length), 1, 'History deduplicates current article on reload');
      equal(external.length, 0, 'Content interactions send no unexpected external request', external);
      equal(errors.length, 0, 'Content interactions produce no runtime errors', errors);
      await axe(page, 'dynamic-content-after-reload');
    } finally { await session.context.close(); }
  });

  await run('content/real-clipboard', async () => {
    const session = await openPage(browser, {width: 1280, height: 900, lang: 'fr', clipboard: true});
    try {
      const {page, errors} = session;
      await page.locator('[data-share="copy"]').click();
      await page.waitForFunction(() => document.getElementById('share-feedback').textContent.includes('copié'));
      equal(await page.evaluate(() => navigator.clipboard.readText()), CURRENT, 'Real browser clipboard contains canonical fixture URL');
      equal(errors.length, 0, 'Clipboard interaction produces no runtime errors', errors);
    } finally { await session.context.close(); }
  });
}

async function anchorAudits(browser) {
  for (const config of [
    {width: 1440, lang: 'fr'}, {width: 1280, lang: 'en'}, {width: 1024, lang: 'fr'},
    {width: 768, lang: 'ar'}, {width: 360, lang: 'fr'}
  ]) {
    await run(`anchors/${config.width}-${config.lang}`, async () => {
      const session = await openPage(browser, {...config, height: 900, systemReduced: true});
      try {
        const {page, errors} = session;
        await page.locator('[data-open-command]').click();
        await page.locator('[data-command-id="tools"]').click();
        await page.waitForTimeout(500);
        const value = await page.evaluate(() => {
          const header = document.querySelector('.site-header').getBoundingClientRect();
          const target = document.getElementById('electronics-tools').getBoundingClientRect();
          return {gap: target.top - header.bottom, active: document.activeElement.id, hash: location.hash, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth};
        });
        near(value.gap, 16, 2, `${config.width}/${config.lang}: target remains below sticky header after async related render`);
        equal(value.active, 'electronics-tools', `${config.width}/${config.lang}: fragment target focused`);
        equal(value.hash, '#electronics-tools', `${config.width}/${config.lang}: fragment URL updated`);
        ok(value.overflow <= 1, `${config.width}/${config.lang}: no overflow after navigation`, value.overflow);
        equal(errors.length, 0, `${config.width}/${config.lang}: no anchor runtime errors`, errors);
      } finally { await session.context.close(); }
    });
  }
}

async function nativeLanguageAudits(browser) {
  for (const config of [
    {name: 'ar-native', nativeLang: 'ar', nativeDir: 'rtl', expectedLang: 'ar', expectedDir: 'rtl'},
    {name: 'en-region-native', nativeLang: 'en-GB', nativeDir: 'ltr', expectedLang: 'en', expectedDir: 'ltr'},
    {name: 'saved-en-overrides-ar', nativeLang: 'ar', nativeDir: 'rtl', lang: 'en', expectedLang: 'en', expectedDir: 'ltr'},
    {name: 'invalid-preference-uses-en', nativeLang: 'en-US', nativeDir: 'ltr', lang: 'de', expectedLang: 'en', expectedDir: 'ltr'},
    {name: 'ar-blocked-storage', nativeLang: 'ar', nativeDir: 'rtl', blockStorage: true, expectedLang: 'ar', expectedDir: 'rtl'},
    {name: 'en-media-failure', nativeLang: 'en-US', nativeDir: 'ltr', mediaFailure: true, expectedLang: 'en', expectedDir: 'ltr'}
  ]) {
    await run(`native/${config.name}`, async () => {
      const session = await openPage(browser, {...config, width: 360, height: 800});
      try {
        const {page, errors, external} = session;
        equal(await page.locator('html').getAttribute('lang'), config.expectedLang, `${config.name}: native/preference language in Chromium`);
        equal(await page.locator('html').getAttribute('dir'), config.expectedDir, `${config.name}: native/preference direction in Chromium`);
        equal(await page.locator('html').getAttribute('data-theme'), 'light', `${config.name}: safe light theme`);
        if (config.blockStorage) {
          equal(await page.locator('#storage-status').evaluate(node => node.hidden), false, 'Blocked storage has a visible status');
          equal(await page.locator('#storage-status').getAttribute('data-state'), 'error', 'Blocked storage status is an error');
        }
        equal(external.length, 0, `${config.name}: no unexpected external request`, external);
        equal(errors.length, 0, `${config.name}: no runtime errors`, errors);
      } finally { await session.context.close(); }
    });
  }
}

async function noJavaScriptAudit(browser) {
  await run('no-js/mobile-fallback', async () => {
    const session = await openPage(browser, {width: 360, height: 800, javaScript: false});
    try {
      const {page, errors, external, feedCalls} = session;
      const value = await page.evaluate(() => {
        const display = selector => getComputedStyle(document.querySelector(selector)).display;
        return {
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          main: display('main'),
          article: display('.post-single'),
          nav: display('#primary-nav'),
          menu: display('#menu-toggle'),
          theme: display('#theme-toggle'),
          command: display('#command-palette'),
          contact: display('#contact-form'),
          smartSearch: display('.smart-search'),
          calculator: display('#ohm-calculator'),
          formula: display('#ohm-formula'),
          calculatorInput: display('#ohm-input-a'),
          calculatorButton: display('#ohm-calculator button'),
          calculatorOutput: display('#ohm-result'),
          relatedStatus: display('#related-status'),
          relatedList: display('#related-articles-list'),
          copy: display('[data-share="copy"]'),
          social: display('[data-share="whatsapp"]'),
          text: document.body.textContent,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
        };
      });
      equal(value.lang, 'fr', 'No-JS fixture retains default FR');
      equal(value.dir, 'ltr', 'No-JS fixture retains default LTR');
      ok(value.main !== 'none' && value.article !== 'none', 'No-JS main article remains visible');
      equal(value.nav, 'flex', 'No-JS navigation remains visible');
      ok(value.menu === 'none' && value.theme === 'none' && value.command === 'none', 'No-JS inactive header commands hidden');
      ok(value.contact === 'none' && value.smartSearch === 'none', 'No-JS dynamic forms hidden');
      ok(value.calculator !== 'none' && value.formula !== 'none', 'No-JS calculator formulas remain visible');
      ok(value.calculatorInput === 'none' && value.calculatorButton === 'none' && value.calculatorOutput === 'none', 'No-JS inactive calculator controls hidden');
      ok(value.relatedStatus === 'none' && value.relatedList === 'none', 'No-JS fictitious related loading hidden');
      equal(value.copy, 'none', 'No-JS clipboard button hidden');
      ok(value.social !== 'none', 'No-JS social anchor remains available');
      ok(value.text.includes('Les calculateurs nécessitent JavaScript') && value.text.includes('Les formules restent visibles'), 'No-JS calculator explanation matches actual fallback');
      ok(value.overflow <= 1, 'No-JS mobile fallback has no horizontal overflow', value.overflow);
      equal(feedCalls.length, 0, 'No-JS fixture makes no feed request');
      equal(external.length, 0, 'No-JS fixture makes no external request', external);
      equal(errors.length, 0, 'No-JS fixture has no runtime errors', errors);
      report.skipped.push({name: 'no-js-mobile-axe', reason: 'axe injection requires script execution and destroyed the no-JS evaluation context; computational no-JS checks passed, manual accessibility review remains'});
    } finally { await session.context.close(); }
  });
}

(async () => {
  let browser;
  try {
    const lambdafs = require(path.join(MODULES, '@sparticuz/chromium/build/cjs/lambdafs.cjs'));
    await lambdafs.inflate(path.join(MODULES, '@sparticuz/chromium/bin/al2023.tar.br'));
    const libraryPath = path.join(os.tmpdir(), 'al2023', 'lib');
    browser = await playwright.launch({
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
      executablePath: process.env.CHROMIUM_EXECUTABLE || await chromium.executablePath(),
      headless: true,
      env: {...process.env, LD_LIBRARY_PATH: libraryPath + (process.env.LD_LIBRARY_PATH ? ':' + process.env.LD_LIBRARY_PATH : '')}
    });
    report.browser = browser.version();
    const configs = [
      {name: 'desktop-fr-light', width: 1440, height: 1000, lang: 'fr'},
      {name: 'laptop-en-dark', width: 1280, height: 900, lang: 'en', theme: 'dark'},
      {name: 'tablet-fr-light', width: 1024, height: 900, lang: 'fr'},
      {name: 'tablet-ar-dark', width: 768, height: 1024, lang: 'ar', theme: 'dark'},
      {name: 'mobile-fr-light', width: 360, height: 800, lang: 'fr'},
      {name: 'mobile-ar-light', width: 360, height: 800, lang: 'ar'},
      {name: 'desktop-high-contrast', width: 1440, height: 1000, lang: 'en', a11y: {scale: 1.2, contrast: true, reduced: true}},
      {name: 'mobile-dark-high-contrast-large-text', width: 360, height: 800, lang: 'ar', theme: 'dark', a11y: {scale: 1.6, contrast: true, reduced: true}},
      {name: 'small-reflow-large-text', width: 320, height: 800, lang: 'en', a11y: {scale: 1.3, contrast: false, reduced: false}}
    ];
    for (const config of configs) await baseAudit(browser, config);
    await interactionAudits(browser);
    await contentAudit(browser);
    await anchorAudits(browser);
    await nativeLanguageAudits(browser);
    await noJavaScriptAudit(browser);
  } catch (error) {
    report.failures.push({name: 'harness', message: error.stack || error.message});
  } finally {
    if (browser) await browser.close();
    report.passed = passed;
    report.failed = report.failures.length;
    const destination = process.env.INFOPHONE_BROWSER_REPORT || path.join(os.tmpdir(), 'infophone-browser-report.json');
    fs.writeFileSync(destination, JSON.stringify(report, null, 2));
    console.log(`Browser report: ${destination}`);
  }
  if (report.failures.length) {
    console.error(`FAIL ${report.failures.length} browser groups; ${passed} assertions passed`);
    process.exit(1);
  }
  console.log(`PASS ${passed} real-Chromium assertions; ${report.axe.length} axe states; ${report.browser}`);
})().catch(error => { console.error(error); process.exit(1); });
