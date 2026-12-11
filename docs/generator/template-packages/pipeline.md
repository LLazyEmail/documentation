---
id: pipeline
title: Template pipeline and the live gallery
description: How an email template goes from source to rendered HTML to the public gallery.
sidebar_label: Pipeline and gallery
sidebar_position: 5
---

This page connects the [template packages](./index.md) to the place where visitors can see the result: the
[free email templates gallery](https://llazyemail.github.io/free-email-templates-to-try/).
Facts were checked against the repositories on 11 December 2026 (Europe/Kyiv). Where a repository and this page
disagree, the repository wins.

## The flow

```text
template catalogs                  engine                         output                 showcase
(_playing_with_lit,        ->  render-template                ->  rendered HTML     ->  gallery site
 postmark-transactional-        template-runtime-display          (+ manifest.json)      (free-email-templates-to-try,
 template-simple,               generate-template (run/writeAll)                          GitHub Pages)
 hn_email_template,             markup-generator (writes files)
 nomoretogo_email_template)
```

| Step | What happens | Where |
| --- | --- | --- |
| 1. Catalog | A template repository exports a catalog: template ids, a `render` function and a sample payload. | [_playing_with_lit](https://github.com/LLazyEmail/_playing_with_lit), [postmark-transactional-template-simple](https://github.com/LLazyEmail/postmark-transactional-template-simple), [hn_email_template](https://github.com/LLazyEmail/hn_email_template) |
| 2. Render | `generate-template` calls each `render`. Renderers may use `render-template` and `template-runtime-display` for the email shell and checks. | [generate-template](https://github.com/LLazyEmail/generate-template) |
| 3. Write | `markup-generator` writes the HTML to disk. | [markup-generator](https://github.com/LLazyEmail/markup-generator) |
| 4. Show | The gallery lists templates with size and, in later milestones, screenshots, credits and a section of generated emails. | [free-email-templates-to-try](https://github.com/LLazyEmail/free-email-templates-to-try) |

## What the gallery shows today

- A catalog of the collected third-party HTML templates in 8 categories, each with a preview link and a source link.
- Planned and tracked in the roadmap issue
  [free-email-templates-to-try#17](https://github.com/LLazyEmail/free-email-templates-to-try/issues/17): file size and a Gmail clipping flag,
  screenshots, credits for every template, and a "Built with our generator" page. The generated section is not live yet.

The gallery only consumes HTML files, so it does not need access to the `@llazyemail` packages.

## Test fixture

`nomoretogo_email_template` is kept as a test fixture for the generator. It is not being archived.

## Related

- [Template packages overview](./index.md) for install notes (GitHub Packages) and where facts live.
- The older markdown-to-email modules are listed in the [Modules Index](../../modules-index.md), which now marks them as legacy.
