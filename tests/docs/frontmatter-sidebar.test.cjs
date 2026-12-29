// Integrity checks for documentation front matter, sidebar categories, and navigation.
//
// Run from the repository root after `npm ci`:
//   node --test tests/docs/frontmatter-sidebar.test.cjs
//
// These checks read the source files and do not require a site build.
// Content can be moved or archived without updating this file, because the
// checks do not depend on particular documents or fixed document counts.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const root = path.resolve(__dirname, '../..');
const config = require(path.join(root, 'docusaurus.config.js'));
const sidebars = require(path.join(root, 'sidebars.js'));
const docsPlugin = createRequire(require.resolve('@docusaurus/plugin-content-docs'))('@docusaurus/plugin-content-docs/lib/docs.js');
const getSlug = require('@docusaurus/plugin-content-docs/lib/slug.js').default;
const { DefaultNumberPrefixParser, stripPathNumberPrefixes } = require('@docusaurus/plugin-content-docs/lib/numberPrefix.js');
const yaml = createRequire(require.resolve('@docusaurus/utils'))('js-yaml');

const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date);
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const nonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const label = (value) => nonEmptyString(value) || (typeof value === 'number' && Number.isFinite(value));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : entry.isFile() ? [full] : [];
  }).sort();
}

function normalizeRoute(route) {
  const decoded = decodeURI(route.split(/[?#]/)[0]);
  const parts = decoded.split('/').filter(Boolean);
  return '/' + parts.join('/');
}

function parseFrontMatter(source, file) {
  const text = source.replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/);
  if (!/^---\s*$/.test(lines[0])) {
    return { data: {}, content: text };
  }
  const end = lines.findIndex((line, index) => index > 0 && /^---\s*$/.test(line));
  assert.notEqual(end, -1, `${file}: front matter has no closing --- delimiter`);
  let data;
  try {
    data = yaml.load(lines.slice(1, end).join('\n'));
  } catch (error) {
    throw new Error(`${file}: invalid YAML front matter: ${error.message}`, { cause: error });
  }
  if (data === undefined || data === null) data = {};
  assert.ok(isObject(data), `${file}: front matter must be a mapping`);
  return { data, content: lines.slice(end + 1).join('\n') };
}

function assertUnique(entries, description) {
  const seen = new Map();
  const errors = [];
  for (const [key, file] of entries) {
    if (seen.has(key)) {
      errors.push(`${description} "${key}" is shared by ${seen.get(key)} and ${file}`);
    } else {
      seen.set(key, file);
    }
  }
  assert.deepEqual(errors, []);
}

const preset = config.presets.find((entry) => (Array.isArray(entry) ? entry[0] : entry) === 'classic');
const docsOptions = (Array.isArray(preset) && preset[1] && preset[1].docs) || {};
const docsRoot = path.resolve(root, docsOptions.path || 'docs');
const routeBase = docsOptions.routeBasePath ?? 'docs';
const files = walk(docsRoot);
const relative = (file) => path.relative(docsRoot, file).split(path.sep).join('/');

// Files and directories starting with _ are partials or metadata in Docusaurus.
const docFiles = files.filter((file) => {
  const rel = relative(file);
  return /\.(md|mdx)$/.test(rel) && !rel.split('/').some((part) => part.startsWith('_'));
});

let cachedDocs;
function getDocs() {
  if (cachedDocs) return cachedDocs;
  cachedDocs = docFiles.map((file) => {
    const source = relative(file);
    const { data, content } = parseFrontMatter(fs.readFileSync(file, 'utf8'), `docs/${source}`);
    return { source, data, content };
  });
  return cachedDocs;
}

let cachedRoutes;
function getRoutes() {
  if (cachedRoutes) return cachedRoutes;
  cachedRoutes = getDocs().map(({ source, data }) => {
    const sourceDirName = path.posix.dirname(source);
    const fileName = path.posix.basename(source, path.posix.extname(source));
    const parsePrefixes = data.parse_number_prefixes !== false;
    const baseID = data.id ?? (parsePrefixes ? DefaultNumberPrefixParser(fileName).filename : fileName);
    const dirID = parsePrefixes ? stripPathNumberPrefixes(sourceDirName, DefaultNumberPrefixParser) : sourceDirName;
    const id = sourceDirName === '.' ? baseID : `${dirID}/${baseID}`;
    let slug;
    try {
      slug = getSlug({
        baseID,
        frontMatterSlug: data.slug,
        source,
        sourceDirName,
        stripDirNumberPrefixes: parsePrefixes,
        numberPrefixParser: DefaultNumberPrefixParser,
      });
    } catch (error) {
      throw new Error(`docs/${source}: ${error.message}`, { cause: error });
    }
    const permalink = normalizeRoute(`/${routeBase}/${slug}`);
    return { source, data, id, permalink };
  });
  return cachedRoutes;
}

test('front matter parser accepts mappings and rejects malformed metadata', () => {
  assert.deepEqual(parseFrontMatter('# No front matter\n', 'plain.md'), {
    data: {},
    content: '# No front matter\n',
  });
  assert.deepEqual(parseFrontMatter('---\r\ntitle: Example\r\n---\r\nBody', 'valid.md'), {
    data: { title: 'Example' },
    content: 'Body',
  });
  assert.throws(() => parseFrontMatter('---\ntitle: Unclosed\nBody', 'unclosed.md'), /closing/);
  assert.throws(() => parseFrontMatter('---\n- item\n---\nBody', 'list.md'), /mapping/);
  assert.throws(() => parseFrontMatter('---\ntitle: A\ntitle: B\n---\nBody', 'duplicate.md'), /invalid YAML/);
});

test('documentation front matter is valid and uses supported field types', () => {
  const docs = getDocs();
  assert.ok(docs.length > 0, 'expected at least one documentation page');
  const errors = [];
  for (const { source, data } of docs) {
    const check = (key, valid, expected) => {
      if (has(data, key) && !valid(data[key])) {
        errors.push(`docs/${source}: ${key} should be ${expected}; got ${JSON.stringify(data[key])}`);
      }
    };
    check('id', (v) => nonEmptyString(v) && !v.includes('/'), 'a non-empty string without slashes');
    check('title', label, 'a non-empty title');
    check('description', nonEmptyString, 'a non-empty string');
    check('sidebar_label', label, 'a non-empty sidebar label');
    check('sidebar_position', (v) => typeof v === 'number' && Number.isFinite(v), 'a finite number');
    check('slug', nonEmptyString, 'a non-empty string');
    for (const key of ['draft', 'unlisted', 'hide_table_of_contents', 'hide_title', 'sidebar_hidden']) {
      check(key, (v) => typeof v === 'boolean', 'a boolean');
    }
    check('tags', (v) => Array.isArray(v) && v.every((tag) => nonEmptyString(tag) || (isObject(tag) && nonEmptyString(tag.label))), 'an array of tags');
    check('keywords', (v) => Array.isArray(v) && v.every(nonEmptyString), 'an array of non-empty strings');
    check('image', (v) => v === null || nonEmptyString(v), 'a non-empty image path or null');
  }
  assert.deepEqual(errors, []);
});

test('documentation pages have unique IDs and public URLs', () => {
  const routes = getRoutes();
  assertUnique(routes.map((doc) => [doc.id, doc.source]), 'document ID');
  const published = routes.filter((doc) => !doc.data.draft);
  // URL paths are case-sensitive; legacy aliases may differ only by letter case.
  assertUnique(published.map((doc) => [doc.permalink, doc.source]), 'document URL');
});

test('sidebar entries refer to existing documentation and directories', () => {
  const ids = new Set(getRoutes().map((doc) => doc.id));
  assert.ok(isObject(sidebars) && Object.keys(sidebars).length > 0, 'expected configured sidebars');

  function visit(items, location) {
    assert.ok(Array.isArray(items), `${location}: sidebar items must be an array`);
    items.forEach((item, index) => {
      const here = `${location}[${index}]`;
      if (typeof item === 'string') {
        assert.ok(ids.has(item), `${here}: unknown document ID "${item}"`);
        return;
      }
      assert.ok(isObject(item), `${here}: sidebar item must be a string or object`);
      switch (item.type || 'doc') {
        case 'doc':
        case 'ref':
          assert.ok(ids.has(item.id), `${here}: unknown document ID "${item.id}"`);
          break;
        case 'autogenerated': {
          assert.ok(nonEmptyString(item.dirName), `${here}: autogenerated sidebar needs dirName`);
          const dir = path.resolve(docsRoot, item.dirName);
          const rel = path.relative(docsRoot, dir);
          assert.ok(rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel), `${here}: directory is outside docs`);
          assert.ok(fs.existsSync(dir) && fs.statSync(dir).isDirectory(), `${here}: missing directory "${item.dirName}"`);
          break;
        }
        case 'category':
          assert.ok(nonEmptyString(item.label), `${here}: category needs a label`);
          if (item.link && item.link.type === 'doc') {
            assert.ok(ids.has(item.link.id), `${here}: unknown linked document "${item.link.id}"`);
          }
          if (item.items !== undefined) visit(item.items, `${here}.items`);
          break;
        case 'link':
          assert.ok(nonEmptyString(item.label) && nonEmptyString(item.href), `${here}: link needs a label and href`);
          break;
        case 'html':
          assert.equal(typeof item.value, 'string', `${here}: HTML item needs a value`);
          break;
        default:
          assert.fail(`${here}: unsupported sidebar item type "${item.type}"`);
      }
    });
  }
  for (const [name, items] of Object.entries(sidebars)) visit(items, name);

  assert.equal(
    fs.realpathSync(docsOptions.sidebarPath),
    fs.realpathSync(path.join(root, 'sidebars.js')),
    'Docusaurus should load the repository sidebar configuration',
  );
});

test('sidebar category metadata is valid and describes directories containing documents', () => {
  const categories = files.filter((file) => /^_category_\.(json|ya?ml)$/.test(path.basename(file)));
  for (const file of categories) {
    const name = `docs/${relative(file)}`;
    const raw = fs.readFileSync(file, 'utf8');
    const data = file.endsWith('.json') ? JSON.parse(raw) : yaml.load(raw);
    assert.ok(isObject(data), `${name}: category metadata must be a mapping`);
    if (has(data, 'label')) assert.ok(nonEmptyString(data.label), `${name}: label must be a non-empty string`);
    if (has(data, 'position')) {
      assert.ok(typeof data.position === 'number' && Number.isFinite(data.position), `${name}: position must be a finite number`);
    }
    for (const key of ['collapsed', 'collapsible']) {
      if (has(data, key)) assert.equal(typeof data[key], 'boolean', `${name}: ${key} must be a boolean`);
    }
    const dir = path.dirname(file);
    assert.ok(docFiles.some((doc) => doc.startsWith(dir + path.sep)),
      `${name}: category contains no documentation pages`);
    if (data.link && data.link.type === 'doc') {
      assert.ok(getRoutes().some((doc) => doc.id === data.link.id), `${name}: unknown linked document "${data.link.id}"`);
    }
  }

  const indexes = new Map();
  for (const doc of getDocs()) {
    const dir = path.posix.dirname(doc.source);
    if (!doc.data.slug && !doc.data.draft && docsPlugin.isCategoryIndex(docsPlugin.toCategoryIndexMatcherParam({ source: doc.source, sourceDirName: dir }))) {
      if (!indexes.has(dir)) indexes.set(dir, []);
      indexes.get(dir).push(doc.source);
    }
  }
  const duplicates = [...indexes].filter(([, entries]) => entries.length > 1)
    .map(([dir, entries]) => `docs/${dir}: ${entries.join(', ')}`);
  assert.deepEqual(duplicates, [], 'each directory should have at most one automatic index page');
});

test('document sidebar and pagination references point to existing entries', () => {
  const routes = getRoutes();
  const ids = new Set(routes.map((doc) => doc.id));
  for (const { source, data } of routes) {
    if (has(data, 'displayed_sidebar')) {
      assert.ok(has(sidebars, data.displayed_sidebar), `docs/${source}: unknown sidebar "${data.displayed_sidebar}"`);
    }
    for (const key of ['pagination_prev', 'pagination_next']) {
      if (has(data, key) && data[key] !== null) {
        assert.ok(ids.has(data[key]), `docs/${source}: ${key} refers to unknown document "${data[key]}"`);
      }
    }
  }
});

test('navbar and footer link to existing documentation and sidebars', () => {
  const docs = new Map(getRoutes().filter((doc) => !doc.data.draft).map((doc) => [doc.permalink, doc]));
  const redirects = new Set();
  for (const plugin of config.plugins || []) {
    if (Array.isArray(plugin) && plugin[0] === '@docusaurus/plugin-client-redirects') {
      for (const redirect of plugin[1].redirects || []) {
        for (const from of [].concat(redirect.from)) redirects.add(normalizeRoute(from));
      }
    }
  }
  const sidebarBase = normalizeRoute(`/${routeBase}`);

  function visit(items, location) {
    for (const item of items || []) {
      if (item.items) visit(item.items, location);
      if (item.type === 'docSidebar') {
        assert.ok(has(sidebars, item.sidebarId), `${location}: unknown sidebar "${item.sidebarId}"`);
      }
      if (item.type === 'doc') {
        assert.ok(getRoutes().some((doc) => doc.id === item.docId && !doc.data.draft),
          `${location}: unknown document "${item.docId}"`);
      }
      const link = item.to || item.href;
      if (typeof link !== 'string') continue;
      let local = link;
      if (/^https?:\/\//.test(link)) {
        const url = new URL(link);
        if (url.origin !== new URL(config.url).origin) continue;
        local = url.pathname;
      }
      if (!local.startsWith('/') || local.startsWith('//')) continue;
      const route = normalizeRoute(local);
      if (route.startsWith(sidebarBase === '/' ? '/' : sidebarBase + '/') && route !== sidebarBase) {
        assert.ok(docs.has(route) || redirects.has(route), `${location}: "${link}" does not match a documentation page`);
      }
    }
  }
  visit(config.themeConfig.navbar.items, 'navbar');
  visit(config.themeConfig.footer.links, 'footer');
});

test('site configuration references existing local assets and a valid default locale', () => {
  assert.ok(config.i18n.locales.includes(config.i18n.defaultLocale), 'default locale must be enabled');
  assert.equal(new Set(config.i18n.locales).size, config.i18n.locales.length, 'locales must be unique');
  assert.equal(new URL(config.url).protocol, 'https:', 'site URL should use HTTPS');
  assert.ok(config.baseUrl.startsWith('/') && config.baseUrl.endsWith('/'), 'baseUrl must start and end with /');

  const staticDirs = config.staticDirectories || ['static'];
  const assets = [
    ['favicon', config.favicon],
    ['navbar logo', config.themeConfig.navbar.logo && config.themeConfig.navbar.logo.src],
    ['navbar dark logo', config.themeConfig.navbar.logo && config.themeConfig.navbar.logo.srcDark],
    ['social image', config.themeConfig.image],
  ];
  for (const [name, asset] of assets) {
    if (!asset || /^https?:\/\//.test(asset)) continue;
    assert.ok(
      staticDirs.some((dir) => fs.existsSync(path.join(root, dir, asset.replace(/^\//, '')))),
      `${name}: missing static asset "${asset}"`,
    );
  }
  const styles = (preset && preset[1] && preset[1].theme && preset[1].theme.customCss) || [];
  for (const style of [].concat(styles)) {
    assert.ok(fs.existsSync(path.resolve(root, style)), `missing custom stylesheet "${style}"`);
  }
});
