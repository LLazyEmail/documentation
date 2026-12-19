# Tests

Zero-dependency tests for this repository, run with Node's built-in test runner
(node:test, Node >= 22). No extra packages are needed.

## Redirect map tests (tests/redirects/)

redirects/reorg-map.js holds the client-side redirects for the documentation
reorganization (#342). docusaurus.config.js loads it through
@docusaurus/plugin-client-redirects. These tests guard the map against
regressions:

Static checks (no build needed):

- the module exports a non-empty array of { from, to } entries;
- every path is site-absolute, and "from" paths live under /docs;
- no exact duplicate "from" paths;
- when both the percent-encoded and the literal spelling of a spaced "from" are
  registered, they point at the same "to";
- no self-redirects and no chains (a "to" that is itself redirected);
- docusaurus.config.js still loads the map through the client-redirects plugin.

Build checks (need ./build):

- every "to" resolves to a real built page, not a missing route or another redirect stub;
- every "from" has a generated redirect stub (meta http-equiv="refresh") that points at the declared "to";
- if a "from" route is still served as a real page (a legacy alias kept through a
  front-matter slug, e.g. /docs/React-Design-System and
  /docs/React-Design-System/Table repository), it must be the same document as "to".

Without ./build, the build checks are skipped. Set
REDIRECT_TESTS_REQUIRE_BUILD=1 to make a missing build fail instead (CI does this).
REDIRECT_TESTS_BUILD_DIR overrides the build directory.

## Running

    npm ci
    npm test                       # static checks (build checks skipped if ./build is missing)
    npm run build
    npm run test:redirects:build   # static + build checks

CI runs them in .github/workflows/redirect-tests.yml.
