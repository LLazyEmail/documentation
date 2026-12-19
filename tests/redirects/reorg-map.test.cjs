// @ts-check
'use strict';

/**
 * Zero-dependency node:test checks for the reorganization redirect map
 * (redirects/reorg-map.js, wired into @docusaurus/plugin-client-redirects).
 *
 * Two layers:
 *   1. Static checks on the map itself (shape, duplicates, chains, path format).
 *   2. Build checks against ./build (only when a build exists, e.g. after
 *      "npm run build"; set REDIRECT_TESTS_REQUIRE_BUILD=1 to fail instead of
 *      skipping when ./build is missing).
 */

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const MAP_PATH = path.join(ROOT, 'redirects', 'reorg-map.js');
const BUILD_DIR = process.env.REDIRECT_TESTS_BUILD_DIR
  ? path.resolve(process.env.REDIRECT_TESTS_BUILD_DIR)
  : path.join(ROOT, 'build');

/** @type {Array<{from: string | string[], to: string}>} */
const redirects = require(MAP_PATH);

/** Expand "from" (string or string[]) into individual {from, to} pairs. */
function pairs(list) {
  const out = [];
  for (const entry of list) {
    const froms = Array.isArray(entry.from) ? entry.from : [entry.from];
    for (const from of froms) out.push({ from, to: entry.to });
  }
  return out;
}

const REFRESH_RE = /<meta http-equiv="refresh" content="0; url=([^"]*)"/;

function decodeSafe(p) {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

function normalize(p) {
  const [pathname] = decodeSafe(p).split('#');
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

/**
 * Locate the built HTML file(s) for a route, trying both the literal and the
 * percent-encoded spelling (Docusaurus emits e.g. "Email%20Templates/").
 */
function candidates(route) {
  const pathname = normalize(route);
  const variants = new Set([pathname, encodeURI(pathname)]);
  const files = [];
  for (const v of variants) {
    const base = path.join(BUILD_DIR, v);
    for (const f of [base + '.html', path.join(base, 'index.html')]) {
      if (fs.existsSync(f) && fs.statSync(f).isFile() && !files.includes(f)) files.push(f);
    }
  }
  return files;
}

/** Classify a route in the build: 'page', 'redirect', or 'missing'. */
function classify(route) {
  const files = candidates(route);
  if (files.length === 0) return { kind: 'missing', pages: [], targets: [] };
  const pages = [];
  const targets = [];
  for (const f of files) {
    const m = fs.readFileSync(f, 'utf8').match(REFRESH_RE);
    if (m) targets.push(m[1]);
    else pages.push(f);
  }
  return { kind: pages.length > 0 ? 'page' : 'redirect', pages, targets };
}

const docId = (f) => (fs.readFileSync(f, 'utf8').match(/docs-doc-id-([^"\s]+)/) || [])[1];

describe('redirects/reorg-map.js (static)', () => {
  it('exports a non-empty array', () => {
    assert.ok(Array.isArray(redirects), 'module.exports must be an array');
    assert.ok(redirects.length > 0, 'redirect map should not be empty');
  });

  it('every entry has a string "to" and a string or string[] "from"', () => {
    redirects.forEach((entry, i) => {
      assert.ok(entry !== null && typeof entry === 'object', 'entry #' + i + ' must be an object');
      assert.equal(typeof entry.to, 'string', 'entry #' + i + ': "to" must be a string');
      const okFrom =
        typeof entry.from === 'string' ||
        (Array.isArray(entry.from) && entry.from.length > 0 && entry.from.every((f) => typeof f === 'string'));
      assert.ok(okFrom, 'entry #' + i + ': "from" must be a string or non-empty string[]');
    });
  });

  it('all paths are site-absolute internal routes', () => {
    for (const { from, to } of pairs(redirects)) {
      for (const p of [from, to]) {
        assert.ok(p.startsWith('/') && !p.startsWith('//'), p + ' must be a site-absolute path');
        assert.ok(!/[\t\r\n]/.test(p), 'unexpected whitespace in ' + JSON.stringify(p));
        assert.ok(!p.includes('?'), p + ' must not contain a query string');
      }
      assert.ok(from.startsWith('/docs'), 'from ' + from + ' should be under /docs');
      assert.ok(/^\/(docs|blog)(\/|$)|^\/$/.test(to), 'to ' + to + ' should be an internal route');
    }
  });

  it('has no exact duplicate "from" paths', () => {
    // Both the percent-encoded and the literal spelling of a spaced path are
    // registered on purpose (e.g. "/docs/Email%20Templates" and
    // "/docs/Email Templates"), so only identical strings count as duplicates.
    const seen = new Set();
    for (const { from } of pairs(redirects)) {
      assert.ok(!seen.has(from), 'duplicate from path: ' + from);
      seen.add(from);
    }
  });

  it('percent-encoded and literal spellings of the same "from" agree on "to"', () => {
    const byDecoded = new Map();
    for (const { from, to } of pairs(redirects)) {
      const key = normalize(from);
      if (byDecoded.has(key)) {
        assert.equal(normalize(to), normalize(byDecoded.get(key).to), from + ' and ' + byDecoded.get(key).from + ' disagree on "to"');
      } else {
        byDecoded.set(key, { from, to });
      }
    }
  });

  it('never redirects a path to itself', () => {
    for (const { from, to } of pairs(redirects)) {
      assert.notEqual(normalize(from), normalize(to), 'self-redirect: ' + from);
    }
  });

  it('has no redirect chains (a "to" that is itself a "from")', () => {
    const froms = new Set(pairs(redirects).map(({ from }) => normalize(from)));
    for (const { from, to } of pairs(redirects)) {
      assert.ok(!froms.has(normalize(to)), 'chain: ' + from + ' -> ' + to + ', which is itself redirected');
    }
  });

  it('is wired into docusaurus.config.js via the client-redirects plugin', () => {
    const cfg = fs.readFileSync(path.join(ROOT, 'docusaurus.config.js'), 'utf8');
    assert.match(cfg, /@docusaurus\/plugin-client-redirects/);
    assert.match(cfg, /require\(['"]\.\/redirects\/reorg-map['"]\)/);
  });
});

const buildExists = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const requireBuild = process.env.REDIRECT_TESTS_REQUIRE_BUILD === '1';

describe(
  'redirects/reorg-map.js (against ./build)',
  { skip: !buildExists && !requireBuild ? 'no ./build; run "npm run build" first' : false },
  () => {
    before(() => {
      assert.ok(buildExists, BUILD_DIR + ' not found; run "npm run build" first');
    });

    it('every "to" resolves to a real built page (not missing, not another redirect)', () => {
      const bad = [];
      for (const { from, to } of pairs(redirects)) {
        const c = classify(to);
        if (c.kind !== 'page') bad.push(from + ' -> ' + to + ' (' + c.kind + ')');
      }
      assert.deepEqual(bad, [], 'redirect targets that are not real pages');
    });

    it('every "from" has a generated redirect stub pointing at "to", or is a legacy alias page', () => {
      const bad = [];
      for (const { from, to } of pairs(redirects)) {
        const c = classify(from);
        if (c.kind === 'missing') {
          bad.push(from + ': no redirect stub or page in build');
        } else if (c.kind === 'redirect') {
          for (const t of c.targets) {
            if (normalize(t) !== normalize(to)) bad.push(from + ': stub goes to ' + t + ', map says ' + to);
          }
        }
      }
      assert.deepEqual(bad, [], 'redirect stubs missing or pointing elsewhere');
    });

    it('a "from" still served as a real page (legacy alias) is the same document as its "to"', () => {
      // Some legacy routes are intentionally still served as real pages through a
      // front-matter slug (e.g. /docs/React-Design-System). In that case no
      // redirect stub is emitted, so the page itself must be the same doc.
      const bad = [];
      for (const { from, to } of pairs(redirects)) {
        const c = classify(from);
        if (c.kind !== 'page') continue;
        const toIds = new Set(classify(to).pages.map(docId));
        for (const f of c.pages) {
          const id = docId(f);
          if (!id || !toIds.has(id)) {
            bad.push(from + ' is a real page (doc ' + id + ') but ' + to + ' is a different doc');
          }
        }
      }
      assert.deepEqual(bad, [], 'legacy alias routes serving a different document');
    });
  },
);
