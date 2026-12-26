/* Dependency-free Node.js DOM-mock suite. Mocks are not a real browser DOM. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const templatePath = path.join(__dirname, '..', 'werlist99 personl.xml');
const template = fs.readFileSync(templatePath, 'utf8');
const functionStart = 'function buildTOC(){';
const functionEnd = '\nfunction updateCopyButtons(){';
const functionStartIndex = template.indexOf(functionStart);
const functionEndIndex = template.indexOf(functionEnd, functionStartIndex);
if (functionStartIndex < 0 || functionEndIndex < 0) throw new Error('Could not extract buildTOC() from the current XML template');
const source = template.slice(functionStartIndex, functionEndIndex);

class MiniText {
  constructor(value) { this.nodeType = 3; this.nodeValue = String(value); this.parentNode = null; }
  get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
}

class MiniClassList {
  constructor(element) { this.element = element; }
  _tokens() { return String(this.element.getAttribute('class') || '').split(/\s+/).filter(Boolean); }
  contains(token) { return this._tokens().indexOf(token) !== -1; }
  add(token) {
    const tokens = this._tokens();
    if (tokens.indexOf(token) === -1) { tokens.push(token); this.element.setAttribute('class', tokens.join(' ')); this.element.classMutations++; }
  }
  remove(token) {
    const tokens = this._tokens();
    const next = tokens.filter((value) => value !== token);
    if (next.length !== tokens.length) { this.element.setAttribute('class', next.join(' ')); this.element.classMutations++; }
  }
  toggle(token, force) {
    const present = this.contains(token);
    const shouldAdd = arguments.length > 1 ? !!force : !present;
    if (shouldAdd && !present) this.add(token);
    else if (!shouldAdd && present) this.remove(token);
    return shouldAdd;
  }
}

function matchesSingle(element, selector) {
  selector = selector.trim();
  if (!selector) return false;
  if (/^(ul|ol|nav) a\[href\^="#"\]$/i.test(selector)) {
    if (element.tagName !== 'A' || !(element.getAttribute('href') || '').startsWith('#')) return false;
    const containerTag = selector.match(/^(ul|ol|nav)/i)[1].toUpperCase();
    for (let parent = element.parentElement; parent; parent = parent.parentElement) if (parent.tagName === containerTag) return true;
    return false;
  }
  if (selector === '[data-manual-toc="true"]') return element.getAttribute('data-manual-toc') === 'true';
  if (selector === '[data-toc-generated="true"]') return element.getAttribute('data-toc-generated') === 'true';
  if (selector === '[id]') return element.hasAttribute('id');
  if (selector === 'a[href^="#"]') return element.tagName === 'A' && (element.getAttribute('href') || '').startsWith('#');
  if (selector[0] === '.') return element.classList.contains(selector.slice(1));
  return element.tagName === selector.toUpperCase();
}
function matchesSelector(element, selector) {
  return selector.split(',').some((part) => matchesSingle(element, part));
}

class MiniElement {
  constructor(tagName, attrs = {}, text = '') {
    this.nodeType = 1;
    this.tagName = String(tagName).toUpperCase();
    this._attrs = Object.create(null);
    this.childNodes = [];
    this.parentNode = null;
    this._text = String(text);
    this.hidden = false;
    this.open = false;
    this.classMutations = 0;
    this.attributeMutations = 0;
    this._rect = { top: 100, bottom: 140, left: 0, right: 100, width: 100, height: 40 };
    Object.keys(attrs).forEach((key) => this.setAttribute(key, attrs[key]));
    this.classList = new MiniClassList(this);
  }
  get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
  get className() { return this.getAttribute('class') || ''; }
  set className(value) { this.setAttribute('class', value); }
  get firstChild() { return this.childNodes.length ? this.childNodes[0] : null; }
  get children() { return this.childNodes.filter((node) => node.nodeType === 1); }
  get nextElementSibling() {
    if (!this.parentNode) return null;
    const siblings = this.parentNode.childNodes;
    const start = siblings.indexOf(this);
    for (let i = start + 1; i < siblings.length; i++) if (siblings[i].nodeType === 1) return siblings[i];
    return null;
  }
  getAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name) ? this._attrs[name] : null; }
  hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name); }
  setAttribute(name, value) { this._attrs[name] = String(value); this.attributeMutations++; }
  removeAttribute(name) { if (this.hasAttribute(name)) { delete this._attrs[name]; this.attributeMutations++; } }
  appendChild(node) {
    if (node.parentNode) node.parentNode.removeChild(node);
    this._text = '';
    this.childNodes.push(node);
    node.parentNode = this;
    return node;
  }
  removeChild(node) {
    const index = this.childNodes.indexOf(node);
    if (index < 0) throw new Error('not a child');
    this.childNodes.splice(index, 1);
    node.parentNode = null;
    return node;
  }
  get textContent() { return this._text + this.childNodes.map((node) => node.nodeType === 3 ? node.nodeValue : node.textContent).join(''); }
  set textContent(value) {
    this.childNodes.slice().forEach((node) => this.removeChild(node));
    this._text = String(value);
  }
  querySelectorAll(selector) {
    const found = [];
    const walk = (node) => {
      for (const child of node.childNodes) {
        if (child.nodeType !== 1) continue;
        if (matchesSelector(child, selector)) found.push(child);
        walk(child);
      }
    };
    walk(this);
    return found;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  getBoundingClientRect() { return Object.assign({}, this._rect); }
}

function makeWindow() {
  const listeners = Object.create(null);
  const rafs = new Map();
  const timers = new Map();
  let nextId = 1;
  const win = {
    innerHeight: 1000,
    listeners,
    rafs,
    timers,
    canceledFrames: [],
    added: [],
    requestCount: 0,
    addEventListener(type, handler, options) {
      (listeners[type] || (listeners[type] = [])).push({ handler, options });
      this.added.push({ type, handler, options });
    },
    removeEventListener(type, handler, options) {
      const list = listeners[type] || [];
      const capture = typeof options === 'boolean' ? options : !!(options && options.capture);
      const index = list.findIndex((entry) => entry.handler === handler && !!(typeof entry.options === 'boolean' ? entry.options : entry.options && entry.options.capture) === capture);
      if (index !== -1) list.splice(index, 1);
    },
    fire(type) { (listeners[type] || []).slice().forEach((entry) => entry.handler({ type })); },
    requestAnimationFrame(callback) { const id = nextId++; this.requestCount++; rafs.set(id, callback); return id; },
    cancelAnimationFrame(id) { this.canceledFrames.push(id); rafs.delete(id); },
    setTimeout(callback) { const id = nextId++; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
    flushFrames() { const current = Array.from(rafs.entries()); current.forEach(([id, callback]) => { if (rafs.has(id)) { rafs.delete(id); callback(16); } }); },
    flushTimers() { const current = Array.from(timers.entries()); current.forEach(([id, callback]) => { if (timers.has(id)) { timers.delete(id); callback(); } }); },
    listenerCount(type) { return (listeners[type] || []).length; }
  };
  return win;
}

function makeScenario(options = {}) {
  const root = new MiniElement('html');
  root.clientHeight = 1000;
  const box = new MiniElement('details', { id: 'tocBox' });
  box.hidden = true;
  const summary = new MiniElement('summary');
  summary.textContent = 'Contents';
  const list = new MiniElement('nav', { id: 'tocList' });
  box.appendChild(summary);
  box.appendChild(list);
  root.appendChild(box);
  const body = options.body === false ? null : new MiniElement('article', { id: 'postBody' });
  if (body) root.appendChild(body);
  const headingNodes = [];
  (options.headings || []).forEach((item) => {
    const heading = new MiniElement(item.tag || 'h2', item.id === undefined ? {} : { id: item.id }, item.text || '');
    heading._rect = { top: item.top === undefined ? 100 : item.top, bottom: (item.top === undefined ? 100 : item.top) + 40, left: 0, right: 300, width: 300, height: 40 };
    if (item.parent) item.parent.appendChild(heading);
    else if (body) body.appendChild(heading);
    headingNodes.push(heading);
  });
  const otherNodes = [];
  (options.otherNodes || []).forEach((node) => { root.appendChild(node); otherNodes.push(node); });
  const document = {
    documentElement: root,
    createElement(tag) { return new MiniElement(tag); },
    getElementById(id) { return root.querySelectorAll('[id]').find((node) => node.getAttribute('id') === id) || null; },
    querySelectorAll(selector) { return root.querySelectorAll(selector); }
  };
  const window = makeWindow();
  const context = vm.createContext({ document, window });
  vm.runInContext(source + '\nthis.buildTOC = buildTOC;', context, { filename: 'buildTOC.js' });
  return { root, box, summary, list, body, headings: headingNodes, document, window, context, buildTOC: context.buildTOC, otherNodes };
}

function anchors(list) { return list.querySelectorAll('a'); }
function attrSnapshot(element) { return JSON.stringify(element._attrs); }
const results = [];
function pass(name, test) {
  try {
    test();
    results.push({ status: 'PASS', name });
    console.log('PASS MOCK: ' + name);
  } catch (error) {
    results.push({ status: 'FAIL', name, error: error && error.message ? error.message : String(error) });
    console.error('FAIL MOCK: ' + name + ' — ' + (error && error.message ? error.message : String(error)));
  }
}

pass('empty article hides empty generated TOC without listeners', () => {
  const s = makeScenario();
  s.buildTOC();
  assert.strictEqual(s.box.hidden, true);
  assert.strictEqual(s.box.open, false);
  assert.strictEqual(anchors(s.list).length, 0);
  assert.strictEqual(s.window.listenerCount('scroll'), 0);
});

pass('one heading and nested H2/H3 render once with level class and safe text', () => {
  const s = makeScenario({ headings: [
    { tag: 'h2', id: 'intro', text: 'Introduction', top: 100 },
    { tag: 'h3', id: 'nested', text: '<Arabic مرحبا> & French été', top: 340 }
  ] });
  s.buildTOC();
  const links = anchors(s.list);
  assert.strictEqual(links.length, 2);
  assert.strictEqual(links[0].textContent, 'Introduction');
  assert.strictEqual(links[1].textContent, '<Arabic مرحبا> & French été');
  assert.strictEqual(links[1].className, 'lvl-3');
  assert.strictEqual(links[0].getAttribute('data-toc-generated'), 'true');
  assert.strictEqual(s.box.hidden, false);
});

pass('unique and reserved-character IDs retain targets and encode generated fragments', () => {
  const raw = "id with/&?#!'()*";
  const s = makeScenario({ headings: [{ tag: 'h2', id: raw, text: 'العربية', top: 100 }] });
  s.buildTOC();
  const link = anchors(s.list)[0];
  assert.strictEqual(s.headings[0].getAttribute('id'), raw);
  assert.strictEqual(link.getAttribute('href'), '#id%20with%2F%26%3F%23%21%27%28%29%2A');
  assert.strictEqual(link.textContent, 'العربية');
});

pass('ordinary Table of Contents title without a link-list keeps generated TOC', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'contents', text: 'Table of Contents', top: 100 }] });
  s.buildTOC();
  assert.strictEqual(anchors(s.list).length, 1);
  assert.strictEqual(s.box.hidden, false);
});

pass('legacy title-plus-two-fragment-links heuristic is preserved', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'toc-title', text: 'Contents', top: 100 }] });
  const list = new MiniElement('ul');
  list.appendChild(new MiniElement('a', { href: '#section-a' }, 'Section A'));
  list.appendChild(new MiniElement('a', { href: '#section-b' }, 'Section B'));
  s.body.appendChild(list);
  const section = new MiniElement('h2', { id: 'section-a' }, 'Section A');
  section._rect.top = 400; section._rect.bottom = 440;
  s.body.appendChild(section);
  const secondSection = new MiniElement('h2', { id: 'section-b' }, 'Section B');
  s.body.appendChild(secondSection);
  s.buildTOC();
  assert.strictEqual(anchors(s.list).length, 0);
  assert.strictEqual(s.box.hidden, true);
  assert.strictEqual(s.body.querySelectorAll('a[href^="#"]').length, 2);
});

pass('strict ownership removes marked generated nodes only and preserves unmarked content', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'new', text: 'New', top: 100 }] });
  const oldGenerated = new MiniElement('a', { href: '#old', 'data-toc-generated': 'true', class: 'active', 'aria-current': 'location' }, 'Old generated');
  const manual = new MiniElement('a', { href: '#manual', class: 'keep active', 'aria-current': 'page', 'data-author': 'unchanged' }, 'Manual link');
  const manualBefore = attrSnapshot(manual);
  s.list.appendChild(oldGenerated);
  s.list.appendChild(manual);
  s.buildTOC();
  assert.strictEqual(oldGenerated.parentNode, null);
  assert.strictEqual(manual.parentNode, s.list);
  assert.strictEqual(attrSnapshot(manual), manualBefore);
  assert.deepStrictEqual(anchors(s.list), [manual]);
  assert.strictEqual(s.box.hidden, false);
  assert.strictEqual(s.box.open, true);
  assert.strictEqual(s.window.listenerCount('scroll'), 0);
});

pass('marked wrapper with unmarked descendant is preserved instead of deleting unowned elements', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'candidate', text: 'Candidate', top: 100 }] });
  const markedWrapper = new MiniElement('div', { 'data-toc-generated': 'true' });
  const unmarkedChild = new MiniElement('a', { href: '#keep-child', 'data-author': 'keep' }, 'Unmarked nested child');
  markedWrapper.appendChild(unmarkedChild);
  s.list.appendChild(markedWrapper);
  s.buildTOC();
  assert.strictEqual(markedWrapper.parentNode, s.list);
  assert.strictEqual(unmarkedChild.parentNode, markedWrapper);
  assert.strictEqual(unmarkedChild.getAttribute('data-author'), 'keep');
  assert.strictEqual(anchors(s.list).length, 1);
  assert.strictEqual(s.box.hidden, false);
});

pass('explicit manual TOC in tocList survives; container opens and aria-hidden is cleared', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'would-be', text: 'Generated candidate', top: 100 }] });
  s.list.setAttribute('data-manual-toc', 'true');
  s.box.setAttribute('aria-hidden', 'true');
  const manual = new MiniElement('a', { href: '#manual', rel: 'bookmark', 'aria-label': 'Keep label' }, 'Manual');
  const before = attrSnapshot(manual);
  const stale = new MiniElement('a', { href: '#stale', 'data-toc-generated': 'true' }, 'Stale');
  s.list.appendChild(manual);
  s.list.appendChild(stale);
  s.buildTOC();
  assert.strictEqual(stale.parentNode, null);
  assert.strictEqual(manual.parentNode, s.list);
  assert.strictEqual(attrSnapshot(manual), before);
  assert.strictEqual(s.box.hidden, false);
  assert.strictEqual(s.box.open, true);
  assert.strictEqual(s.box.getAttribute('aria-hidden'), null);
  assert.strictEqual(anchors(s.list).length, 1);
  assert.strictEqual(s.window.listenerCount('scroll'), 0);
});

pass('manual TOC elsewhere inside tocBox remains visible and suppresses generation', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'article-heading', text: 'Article heading', top: 100 }] });
  const wrapper = new MiniElement('div', { class: 'manual-toc' });
  const manual = new MiniElement('a', { href: '#manual-box', title: 'Keep title' }, 'Manual box TOC');
  wrapper.appendChild(manual);
  s.box.appendChild(wrapper);
  s.buildTOC();
  assert.strictEqual(wrapper.parentNode, s.box);
  assert.strictEqual(manual.parentNode, wrapper);
  assert.strictEqual(anchors(s.list).length, 0);
  assert.strictEqual(s.box.hidden, false);
  assert.strictEqual(s.box.open, true);
});

pass('unmarked in-page link inside summary is treated as ambiguous box navigation', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'candidate-summary', text: 'Candidate', top: 100 }] });
  const summaryLink = new MiniElement('a', { href: '#manual-summary' }, 'Manual summary link');
  s.summary.appendChild(summaryLink);
  s.buildTOC();
  assert.strictEqual(summaryLink.parentNode, s.summary);
  assert.strictEqual(anchors(s.list).length, 0);
  assert.strictEqual(s.box.hidden, false);
  assert.strictEqual(s.box.open, true);
});

pass('separate manual TOC in article hides only generated box and preserves article nodes', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'article-heading', text: 'Article heading', top: 100 }] });
  const manual = new MiniElement('nav', { 'data-manual-toc': 'true' });
  const link = new MiniElement('a', { href: '#article-heading', class: 'manual-link', 'aria-current': 'page' }, 'Manual article TOC');
  manual.appendChild(link);
  s.body.appendChild(manual);
  const before = s.body.childNodes.slice();
  s.buildTOC();
  assert.strictEqual(s.box.hidden, true);
  assert.strictEqual(s.box.open, false);
  assert.deepStrictEqual(s.body.childNodes, before);
  assert.strictEqual(link.parentNode, manual);
  assert.strictEqual(link.getAttribute('aria-current'), 'page');
  assert.strictEqual(anchors(s.list).length, 0);
});

pass('duplicate heading IDs and non-heading collisions preserve non-heading priority', () => {
  const collision = new MiniElement('div', { id: 'shared' }, 'non-heading target');
  const s = makeScenario({ headings: [
    { tag: 'h2', id: 'duplicate', text: 'First duplicate', top: 100 },
    { tag: 'h3', id: 'duplicate', text: 'Second duplicate', top: 300 },
    { tag: 'h2', id: 'shared', text: 'Colliding heading', top: 500 }
  ], otherNodes: [collision] });
  s.buildTOC();
  assert.strictEqual(s.headings[0].getAttribute('id'), 'duplicate');
  assert.notStrictEqual(s.headings[1].getAttribute('id'), 'duplicate');
  assert.strictEqual(collision.getAttribute('id'), 'shared');
  assert.notStrictEqual(s.headings[2].getAttribute('id'), 'shared');
  assert.deepStrictEqual(anchors(s.list).map((link) => link.getAttribute('href')), s.headings.map((heading) => '#' + encodeURIComponent(heading.getAttribute('id'))));
});

pass('active tracking uses the 22% line, handles forward/back/rapid scrolling and coalesces frames', () => {
  const s = makeScenario({ headings: [
    { tag: 'h2', id: 'a', text: 'A', top: 100 },
    { tag: 'h2', id: 'b', text: 'B', top: 260 },
    { tag: 'h3', id: 'c', text: 'C', top: 450 }
  ] });
  s.buildTOC();
  assert.strictEqual(s.window.rafs.size, 1);
  assert.strictEqual(s.window.listenerCount('scroll'), 1);
  assert.strictEqual(s.window.listenerCount('resize'), 1);
  assert.strictEqual(s.window.listenerCount('hashchange'), 1);
  assert.strictEqual(s.window.listenerCount('pageshow'), 1);
  assert.strictEqual(s.window.listeners.scroll[0].options.passive, true);
  s.window.flushFrames();
  let links = anchors(s.list);
  assert.strictEqual(links[0].getAttribute('aria-current'), 'location');
  assert.strictEqual(links[1].getAttribute('aria-current'), null);
  const requestBefore = s.window.requestCount;
  for (let i = 0; i < 8; i++) s.window.fire('scroll');
  assert.strictEqual(s.window.requestCount - requestBefore, 1);
  assert.strictEqual(s.window.rafs.size, 1);
  s.headings[0]._rect.top = -900; s.headings[0]._rect.bottom = -860;
  s.headings[1]._rect.top = -350; s.headings[1]._rect.bottom = -310;
  s.headings[2]._rect.top = 180; s.headings[2]._rect.bottom = 220;
  s.window.flushFrames();
  links = anchors(s.list);
  assert.strictEqual(links[2].getAttribute('aria-current'), 'location');
  s.headings[0]._rect.top = -20; s.headings[0]._rect.bottom = 20;
  s.headings[1]._rect.top = 150; s.headings[1]._rect.bottom = 190;
  s.headings[2]._rect.top = 500; s.headings[2]._rect.bottom = 540;
  s.window.fire('scroll'); s.window.flushFrames();
  assert.strictEqual(links[1].getAttribute('aria-current'), 'location');
  const classWrites = links.reduce((sum, link) => sum + link.classMutations, 0);
  const ariaWrites = links.reduce((sum, link) => sum + link.attributeMutations, 0);
  s.window.fire('resize'); s.window.flushFrames();
  assert.strictEqual(links.reduce((sum, link) => sum + link.classMutations, 0), classWrites);
  assert.strictEqual(links.reduce((sum, link) => sum + link.attributeMutations, 0), ariaWrites);
  s.window.fire('hashchange'); s.window.fire('pageshow');
  assert.strictEqual(s.window.rafs.size, 1);
  s.window.flushFrames();
});

pass('legacy observer is disconnected, repeated initialization replaces handlers, early return cancels frame', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'a', text: 'A', top: 100 }] });
  let disconnects = 0;
  const oldObserver = { disconnect() { disconnects++; } };
  s.buildTOC._observer = oldObserver;
  s.box._tocObserver = oldObserver;
  s.buildTOC();
  assert.strictEqual(disconnects, 1);
  s.window.flushFrames();
  s.window.fire('scroll');
  const pending = Array.from(s.window.rafs.keys())[0];
  s.buildTOC();
  assert.ok(s.window.canceledFrames.indexOf(pending) !== -1);
  assert.strictEqual(s.window.listenerCount('scroll'), 1);
  assert.strictEqual(s.window.listenerCount('resize'), 1);
  assert.strictEqual(s.window.listenerCount('hashchange'), 1);
  assert.strictEqual(s.window.listenerCount('pageshow'), 1);
  assert.strictEqual(anchors(s.list).length, 1);
  s.root.removeChild(s.body);
  const pendingNext = Array.from(s.window.rafs.keys())[0];
  s.buildTOC();
  assert.ok(s.window.canceledFrames.indexOf(pendingNext) !== -1);
  assert.strictEqual(s.window.listenerCount('scroll'), 0);
  assert.strictEqual(s.window.listenerCount('resize'), 0);
  assert.strictEqual(s.window.listenerCount('hashchange'), 0);
  assert.strictEqual(s.window.listenerCount('pageshow'), 0);
  assert.strictEqual(s.window.rafs.size, 0);
  assert.strictEqual(anchors(s.list).length, 0);
});

pass('anchor hrefs remain native links without IntersectionObserver', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'fragment target', text: 'Target', top: 100 }] });
  assert.strictEqual('IntersectionObserver' in s.window, false);
  s.buildTOC();
  const link = anchors(s.list)[0];
  assert.strictEqual(link.getAttribute('href'), '#fragment%20target');
  assert.strictEqual(link.getAttribute('data-toc-generated'), 'true');
  assert.strictEqual(s.headings[0].getAttribute('id'), 'fragment target');
});

pass('activation uses exactly 22% and resize recomputes against the new viewport height', () => {
  const s = makeScenario({ headings: [
    { tag: 'h2', id: 'before-line', text: 'Before line', top: 100 },
    { tag: 'h2', id: 'on-line', text: 'On line', top: 220 },
    { tag: 'h2', id: 'after-line', text: 'After line', top: 221 }
  ] });
  s.buildTOC(); s.window.flushFrames();
  let links = anchors(s.list);
  assert.strictEqual(links[1].getAttribute('aria-current'), 'location');
  s.window.innerHeight = 800; s.document.documentElement.clientHeight = 800;
  s.window.fire('resize'); s.window.flushFrames();
  assert.strictEqual(links[0].getAttribute('aria-current'), 'location');
});

pass('unmarked unknown tocBox content is preserved and suppresses generation', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'candidate', text: 'Candidate', top: 100 }] });
  const unknown = new MiniElement('div', { 'data-author-content': 'keep' }, 'Unmarked custom box content');
  s.box.appendChild(unknown);
  s.buildTOC();
  assert.strictEqual(unknown.parentNode, s.box);
  assert.strictEqual(anchors(s.list).length, 0);
  assert.strictEqual(s.box.hidden, false);
  assert.strictEqual(s.box.open, true);
});

pass('timeout fallback coalesces updates and is cancelled on reinitialization', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'fallback', text: 'Fallback', top: 100 }] });
  s.window.requestAnimationFrame = undefined;
  s.window.cancelAnimationFrame = undefined;
  s.buildTOC();
  assert.strictEqual(s.window.timers.size, 1);
  for (let i = 0; i < 5; i++) s.window.fire('scroll');
  assert.strictEqual(s.window.timers.size, 1);
  const pending = Array.from(s.window.timers.keys())[0];
  s.buildTOC();
  assert.strictEqual(s.window.timers.has(pending), false);
  assert.strictEqual(s.window.timers.size, 1);
  s.window.flushTimers();
  assert.strictEqual(anchors(s.list)[0].getAttribute('aria-current'), 'location');
});

pass('manual-only marker nested inside generated wrapper is preserved', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'manual-nested-target', text: 'Candidate', top: 100 }] });
  const wrapper = new MiniElement('div', { 'data-toc-generated': 'true' });
  const manual = new MiniElement('nav', { 'data-manual-toc': 'true' });
  const link = new MiniElement('a', { href: '#manual-nested-target', 'data-author': 'keep' }, 'Manual nested link');
  manual.appendChild(link);
  wrapper.appendChild(manual);
  s.list.appendChild(wrapper);
  s.buildTOC();
  assert.strictEqual(wrapper.parentNode, s.list);
  assert.strictEqual(manual.parentNode, wrapper);
  assert.strictEqual(link.parentNode, manual);
  assert.strictEqual(s.box.hidden, false);
});

pass('conflicting manual and generated ownership markers preserve the manual node', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'conflicting-target', text: 'Candidate', top: 100 }] });
  const wrapper = new MiniElement('div', { 'data-toc-generated': 'true' });
  const manualLink = new MiniElement('a', {
    href: '#conflicting-target',
    'data-manual-toc': 'true',
    'data-toc-generated': 'true'
  }, 'Manual link with conflicting ownership');
  wrapper.appendChild(manualLink);
  s.list.appendChild(wrapper);
  s.buildTOC();
  assert.ok(wrapper.parentNode === s.list, 'ambiguous generated wrapper must be retained');
  assert.ok(manualLink.parentNode === wrapper, 'manual marker must prevent deletion');
});

pass('ordinary Contents section with unrelated fragment links does not suppress generated TOC', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'contents-unrelated', text: 'Contents', top: 100 }] });
  const unrelatedList = new MiniElement('ul');
  unrelatedList.appendChild(new MiniElement('a', { href: '#unrelated-a' }, 'Unrelated A'));
  unrelatedList.appendChild(new MiniElement('a', { href: '#unrelated-b' }, 'Unrelated B'));
  s.body.appendChild(unrelatedList);
  s.body.appendChild(new MiniElement('h2', { id: 'real-section' }, 'Real article section'));
  s.buildTOC();
  assert.strictEqual(anchors(s.list).length, 2, 'article headings should still get generated links');
  assert.strictEqual(s.box.hidden, false);
});

pass('manual ownership precedence preserves marked nodes, manual descendants, and generated ancestors', () => {
  const s = makeScenario({ headings: [{ tag: 'h2', id: 'ownership-candidate', text: 'Candidate', top: 100 }] });
  const stale = new MiniElement('a', { href: '#stale', 'data-toc-generated': 'true' }, 'Owned stale node');
  const manualNode = new MiniElement('a', {
    href: '#ownership-candidate',
    'data-manual-toc': 'true',
    'data-toc-generated': 'true',
    'data-author': 'keep-node'
  }, 'Direct manual node');
  const manualAncestor = new MiniElement('nav', { class: 'manual-toc', 'data-author': 'keep-ancestor' });
  const generatedDescendant = new MiniElement('a', {
    href: '#ownership-candidate',
    'data-manual-toc': 'true',
    'data-toc-generated': 'true',
    'data-author': 'keep-descendant'
  }, 'Manual descendant with conflicting marker inside manual ancestor');
  manualAncestor.appendChild(generatedDescendant);
  const generatedAncestor = new MiniElement('div', { 'data-toc-generated': 'true' });
  const manualDescendant = new MiniElement('a', {
    href: '#ownership-candidate',
    class: 'manual-toc',
    'data-toc-generated': 'true',
    'data-author': 'keep-nested-manual'
  }, 'Manual descendant with conflicting marker');
  generatedAncestor.appendChild(manualDescendant);
  [stale, manualNode, manualAncestor, generatedAncestor].forEach((node) => s.list.appendChild(node));
  const manualNodeBefore = attrSnapshot(manualNode);
  const ancestorBefore = attrSnapshot(manualAncestor);
  const generatedDescendantBefore = attrSnapshot(generatedDescendant);
  const manualDescendantBefore = attrSnapshot(manualDescendant);
  s.buildTOC();
  assert.strictEqual(stale.parentNode, null, 'generated-only node is still removed');
  assert.strictEqual(manualNode.parentNode, s.list, 'manual marker wins on the node itself');
  assert.strictEqual(attrSnapshot(manualNode), manualNodeBefore);
  assert.strictEqual(manualAncestor.parentNode, s.list, 'manual ancestor remains');
  assert.strictEqual(attrSnapshot(manualAncestor), ancestorBefore);
  assert.strictEqual(generatedDescendant.parentNode, manualAncestor, 'generated-marked descendant inside manual container remains');
  assert.strictEqual(attrSnapshot(generatedDescendant), generatedDescendantBefore);
  assert.strictEqual(generatedAncestor.parentNode, s.list, 'generated ancestor is retained around manual descendant');
  assert.strictEqual(manualDescendant.parentNode, generatedAncestor);
  assert.strictEqual(attrSnapshot(manualDescendant), manualDescendantBefore);
  assert.strictEqual(anchors(s.list).length, 3, 'manual/ambiguous content suppresses automatic duplicate generation');
  assert.strictEqual(s.box.hidden, false);
  assert.strictEqual(s.box.open, true);
});

pass('genuine legacy TOC resolves unique article headings and normalized labels', () => {
  const s = makeScenario({ headings: [
    { tag: 'h2', id: 'legacy-title', text: 'Contents' },
    { tag: 'h2', id: 'section-a', text: 'Section A' },
    { tag: 'h3', id: 'section-b', text: 'Section B' }
  ] });
  const legacy = new MiniElement('ul');
  const linkA = new MiniElement('a', { href: '#section-a' }, '1. Section A');
  const linkB = new MiniElement('a', { href: '#section-b' }, '1.1 — Section B');
  legacy.appendChild(linkA);
  legacy.appendChild(linkB);
  s.body.removeChild(s.headings[1]);
  s.body.removeChild(s.headings[2]);
  s.body.appendChild(legacy);
  s.body.appendChild(s.headings[1]);
  s.body.appendChild(s.headings[2]);
  const originalIDs = s.headings.map((heading) => heading.getAttribute('id'));
  s.buildTOC();
  assert.strictEqual(anchors(s.list).length, 0, 'genuine legacy TOC suppresses generated duplicate links');
  assert.strictEqual(s.box.hidden, true);
  assert.deepStrictEqual(s.body.querySelectorAll('a[href^="#"]'), [linkA, linkB]);
  assert.deepStrictEqual(s.headings.map((heading) => heading.getAttribute('id')), originalIDs);
  assert.strictEqual(linkA.parentNode, legacy);
  assert.strictEqual(linkB.parentNode, legacy);
});

pass('legacy title with valid targets but mismatched labels is not treated as a manual TOC', () => {
  const s = makeScenario({ headings: [
    { tag: 'h2', id: 'mismatch-title', text: 'Contents' },
    { tag: 'h2', id: 'chapter-one', text: 'Chapter One' },
    { tag: 'h2', id: 'chapter-two', text: 'Chapter Two' }
  ] });
  const unrelated = new MiniElement('ul');
  unrelated.appendChild(new MiniElement('a', { href: '#chapter-one' }, 'Unrelated label A'));
  unrelated.appendChild(new MiniElement('a', { href: '#chapter-two' }, 'Unrelated label B'));
  s.body.removeChild(s.headings[1]);
  s.body.removeChild(s.headings[2]);
  s.body.appendChild(unrelated);
  s.body.appendChild(s.headings[1]);
  s.body.appendChild(s.headings[2]);
  s.buildTOC();
  assert.strictEqual(anchors(s.list).length, 3, 'mismatched labels do not suppress generated TOC');
  assert.strictEqual(s.box.hidden, false);
  assert.deepStrictEqual(s.body.querySelectorAll('a[href^="#"]'), unrelated.querySelectorAll('a[href^="#"]'));
});

const passed = results.filter((result) => result.status === 'PASS').length;
const failed = results.filter((result) => result.status === 'FAIL').length;
console.log('MOCK SUMMARY: ' + passed + '/' + results.length + ' passed; ' + failed + ' failed. No real DOM/browser/Blogger runtime was exercised.');
if (failed) process.exitCode = 1;
