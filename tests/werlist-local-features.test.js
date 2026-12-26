#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const xml = fs.readFileSync(path.join(__dirname, '../deliverables/werlist99 personl.xml'), 'utf8');

// Keep this test dependency-free: pull the main theme script body from its Blogger CDATA wrapper.
const start = xml.indexOf('var GH_USER');
assert.notEqual(start, -1, 'installable main script is present');
const cdataOpen = xml.lastIndexOf('<![CDATA[', start) + '<![CDATA['.length;
const cdataClose = xml.indexOf(']]>', cdataOpen);
assert.ok(cdataOpen >= '<![CDATA['.length && cdataClose > cdataOpen);
const source = xml.slice(cdataOpen, cdataClose);

function between(a, b) {
  const begin = source.indexOf(a);
  assert.notEqual(begin, -1, `missing ${a}`);
  const end = source.indexOf(b, begin + a.length);
  assert.notEqual(end, -1, `missing ${b}`);
  return source.slice(begin, end);
}

const collectionAndSaved = between(
  'function normalizeSavedCollectionName(value){',
  '\nfunction loadSavedCollections(){',
);
const historyNormalizer = between(
  'function normalizeHistoryItem(item){',
  '\nfunction loadReadingHistory(){',
);
const localPostUrl = between(
  'function normalizeLocalPostUrl(value){',
  '\nfunction normalizeLocalImageUrl(value){',
);
const localImageUrl = between(
  'function normalizeLocalImageUrl(value){',
  '\nfunction validLocalDate(value){',
);
const dateValidator = between(
  'function validLocalDate(value){',
  '\nfunction validateVisitorLocalData(data){',
);
const visitorValidator = between(
  'function validateVisitorLocalData(data){',
  '\nfunction buildVisitorLocalData(){',
);

const helpers = new Function('location', 'COLLECTION_LIMIT', 'HISTORY_LIMIT', 'LOCAL_DATA_FORMAT', 'LOCAL_DATA_VERSION', `
  ${localPostUrl}
  ${localImageUrl}
  ${dateValidator}
  function savedArticleUrl(value) {
    try {
      const url = new URL(String(value || ''), location.href);
      if (url.origin !== location.origin || url.username || url.password) return '';
      url.hash = '';
      url.searchParams.delete('m');
      return url.href;
    } catch (error) { return ''; }
  }
  function safeHttpsUrl(value) {
    try { const url = new URL(String(value || '')); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; }
    catch (error) { return ''; }
  }
  ${collectionAndSaved}
  ${historyNormalizer}
  ${visitorValidator}
  return { normalizeSavedCollectionName, normalizeSavedPost, normalizeHistoryItem, validateVisitorLocalData };
`)(
  { href: 'https://blog.example.test/story', origin: 'https://blog.example.test', hostname: 'blog.example.test', port: '' },
  20,
  50,
  'werlist-local-data',
  1,
);

assert.equal(helpers.normalizeSavedCollectionName('  Read   later  '), 'Read later');
assert.equal(helpers.normalizeSavedCollectionName('__all__'), '', 'filter sentinel is not a collection name');
const legacySaved = helpers.normalizeSavedPost({
  title: '  Original article  ',
  url: 'https://blog.example.test/story?m=1#section',
  date: '2026-11-01T12:00:00.000Z',
  progress: 40,
  status: 'reading',
});
assert.deepEqual(
  { collection: legacySaved.collection, progress: legacySaved.progress, status: legacySaved.status, url: legacySaved.url },
  { collection: '', progress: 40, status: 'reading', url: 'https://blog.example.test/story' },
  'existing saved items normalize as unfiled without losing progress',
);
assert.equal(helpers.normalizeSavedPost({ title: 'External', url: 'https://outside.example/story' }), null);
assert.equal(
  helpers.normalizeHistoryItem({ title: 'Visit', url: 'https://blog.example.test/story?m=0', date: '2026-12-01T00:00:00.000Z' }).url,
  'https://blog.example.test/story',
);

const legacyExport = {
  format: 'werlist-local-data',
  version: 1,
  exportedAt: '2026-12-01T00:00:00.000Z',
  savedArticles: [{ title: 'Old bookmark', url: 'https://blog.example.test/old', date: '2026-11-01T00:00:00.000Z' }],
  settings: { theme: 'dark', language: 'ar', postFontSize: 100, lowData: false },
};
const oldData = helpers.validateVisitorLocalData(legacyExport);
assert.deepEqual(oldData.collections, []);
assert.deepEqual(oldData.readingHistory, []);
assert.equal(oldData.settings.focusMode, false, 'legacy v1 backups default new preferences safely');

const portableData = helpers.validateVisitorLocalData({
  ...legacyExport,
  collections: ['Windows'],
  savedArticles: [{ ...legacyExport.savedArticles[0], collection: 'Windows', status: 'reading', progress: 15 }],
  readingHistory: [{ title: 'Recent visit', url: 'https://blog.example.test/recent', date: '2026-11-21T00:00:00.000Z' }],
  settings: { ...legacyExport.settings, focusMode: true },
});
assert.equal(portableData.savedArticles[0].collection, 'Windows');
assert.equal(portableData.savedArticles[0].progress, 15);
assert.equal(portableData.readingHistory.length, 1);
assert.equal(portableData.settings.focusMode, true);

assert.throws(() => helpers.validateVisitorLocalData({
  ...legacyExport,
  readingHistory: [{ title: 'Remote', url: 'https://outside.example/post', date: '2026-11-21T00:00:00.000Z' }],
}), /history-url/);
assert.throws(() => helpers.validateVisitorLocalData({
  ...legacyExport,
  collections: Array.from({ length: 21 }, (_, i) => `Collection ${i + 1}`),
}), /collections/);
assert.throws(() => helpers.validateVisitorLocalData({
  ...legacyExport,
  readingHistory: Array.from({ length: 51 }, (_, i) => ({
    title: `Visit ${i}`, url: `https://blog.example.test/post-${i}`, date: '2026-11-21T00:00:00.000Z',
  })),
}), /history/);

console.log('Local collections/history normalization and v1 data compatibility checks passed.');
