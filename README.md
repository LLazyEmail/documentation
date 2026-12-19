# LLazyEmail Documentation

[![Deploy to GitHub Pages](https://github.com/LLazyEmail/documentation/actions/workflows/deploy.yml/badge.svg)](https://github.com/LLazyEmail/documentation/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Docusaurus documentation site for LLazyEmail.

- **Live site:** https://docs.llazyemail.com (also https://llazyemail.github.io/documentation/)
- **Contributing:** [CONTRIBUTING.md](./CONTRIBUTING.md)
- **Agents:** [AGENTS.md](./AGENTS.md)

## Table of contents

- [Website](#website)
- [Sister repositories](#sister-repositories)
- [Arthur Tkachenko articles](#arthur-tkachenko-articles)
- [LinkedIn](#linkedin-page-of-llazyemail)

## Website

This website is built using [Docusaurus](https://docusaurus.io/) 3.x (shared foundation with sibling awesome-list sites).

### Installation

```
$ npm ci
```

### Local Development

```
$ npm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

### Build

```
$ npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

Build warnings to watch for: `npm run build` prints `Docusaurus found broken anchors!` when an in-page link (`#...`) points to an id that does not exist. Two things commonly cause this here:

- **H1 headings get no anchor id.** Docusaurus only adds ids to `h2`–`h6`, so a table-of-contents link to a `# Heading` section is reported as broken. Use `##` for section headings that are linked from a table of contents.
- **The table-of-contents anchor does not match the generated id.** Heading ids are lowercased, and punctuation such as `.`, `'`, `@`, and quotes is dropped. Issue numbers written as links (`[#970](...)`) are not part of the id. Point the table-of-contents link at the id shown in the built HTML instead.

Custom heading ids (`{#custom-id}`) are not an option in this repo: `.md` files are parsed as MDX, and `{#...}` fails the build with an MDX parse error. Raw HTML anchors such as `<a id="...">` do render, but the broken-anchor check does not count them.

As of this note, the table-of-contents anchors on the improvements, error-handling, project-diagram packages, React tasks, and DevOps tasks pages build without broken-anchor warnings.

### Deployment

Using SSH:

```
$ USE_SSH=true npm run deploy
```

Not using SSH:

```
$ GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

> Legacy note: an old SES login URL previously listed here was removed from active docs guidance; do not commit credentials. See [SECURITY.md](./SECURITY.md).

## CI / GitHub Actions

All workflows live in [`.github/workflows/`](./.github/workflows). Three of them call shared reusable workflows from [documentation-actions](https://github.com/LLazyEmail/documentation-actions). Test deployment and build-images use the short aliases `reusable-test-deploy` and `reusable-image-check`; deploy already uses `reusable-pages-deploy`. Each alias accepts the same inputs as the long name, and the pin stays `@v2`.

| Workflow | File | Runs on | What it does |
| --- | --- | --- | --- |
| Test deployment | `test-deploy.yml` | PRs to `main` | `npm ci` and a full Docusaurus build on Node 22, so broken pages, links or MDX fail the PR before merge. |
| Build images | `build-images.yml` | PRs, manual | Builds the site and checks that every image it references exists in the build output. |
| Deploy to GitHub Pages | `deploy.yml` | Push to `main` | Builds the site and publishes `./build` to the `gh-pages` branch with the `docs.llazyemail.com` custom domain (CNAME). Manual `npm run deploy` (above) is only a fallback. |
| CodeQL | `codeql.yml` | Push and PRs to `main`, plus weekly (Wednesday 03:17 UTC) | GitHub code scanning for JavaScript; findings show under Security → Code scanning. |

There are no scheduled reports in this repo; the weekly link-check and open-PR reports run in the sister repositories below.

## Sister repositories

- [Awesome Email Marketing](https://github.com/LLazyEmail/awesome-email-marketing)
- [Awesome Newsletters](https://github.com/LLazyEmail/awesome-newsletters)
- [documentation-actions](https://github.com/LLazyEmail/documentation-actions) — shared GitHub Actions for the docs sites

## Arthur Tkachenko articles

* [https://hackernoon.com/5-reasons-why-newsletters-should-be-part-of-your-business-strategy](https://hackernoon.com/5-reasons-why-newsletters-should-be-part-of-your-business-strategy)
* [https://hackernoon.com/organizing-an-advanced-structure-for-html-email-template](https://hackernoon.com/organizing-an-advanced-structure-for-html-email-template)
* [https://hackernoon.com/how-i-started-to-build-react-components-for-email-templates](https://hackernoon.com/how-i-started-to-build-react-components-for-email-templates)
* [https://hackernoon.com/introducing-a-simple-npm-module-with-email-templates](https://hackernoon.com/introducing-a-simple-npm-module-with-email-templates)
* [https://hackernoon.com/glossary-for-non-technies](https://hackernoon.com/glossary-for-non-technies)
* [https://hackernoon.com/email-marketing-and-how-to-curate-an-effective-business-newsletter](https://hackernoon.com/email-marketing-and-how-to-curate-an-effective-business-newsletter)
* [https://hackernoon.com/exploring-substack-for-building-your-newsletter](https://hackernoon.com/exploring-substack-for-building-your-newsletter)
* [https://hackernoon.com/building-a-design-system-for-email-templates-react](https://hackernoon.com/building-a-design-system-for-email-templates-react)
* [https://hackernoon.com/together4victory-list-of-email-marketing-tools](https://hackernoon.com/together4victory-list-of-email-marketing-tools)
* [https://hackernoon.com/cool-newsletters-for-developers-part-1](https://hackernoon.com/cool-newsletters-for-developers-part-1)
* [https://hackernoon.com/cool-resources-for-sending-emails](https://hackernoon.com/cool-resources-for-sending-emails)

## LinkedIn page of LLazyEmail

[LinkedIn company page](https://www.linkedin.com/company/llazyemail/)
