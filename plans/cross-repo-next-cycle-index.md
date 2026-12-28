# Cross-repo next-cycle execution index

Snapshot: **2026-12-29**, Kyiv time (UTC+2).

This index collects the next-cycle execution plans for 24 repositories. Each linked plan holds the full merge queue and the decisions for Arthur. Statuses below are a snapshot; recheck live GitHub state before acting. This file is outside `docs/` and does not affect the Docusaurus sidebar or build. It is independent of [documentation #399](https://github.com/LLazyEmail/documentation/pull/399).

## 1. Org-wide items needing Arthur's action first

1. **Rotate exposed passwords.** [documentation #388](https://github.com/LLazyEmail/documentation/issues/388) is open: rotate the Indie Hackers and DEV passwords that remain in git history, then confirm in the issue without posting secrets. This blocks publishing the documentation article from [content-marketing #102](https://github.com/LLazyEmail/content-marketing/pull/102), tracked in [content-marketing #111](https://github.com/LLazyEmail/content-marketing/issues/111).
2. **Configure Actions secrets.**
   - `AUTO_REBASE_TOKEN`: not configured at the `LLazyEmail` organization level or in the repositories checked for this index, including the callers of `LLazyEmail/pr-rebase`. The reusable workflow falls back to `GITHUB_TOKEN`; a dedicated token lets updated PRs re-run CI.
   - `RELEASE_PIN_TOKEN`: missing on `LLazyEmail/pr-rebase` ([#5](https://github.com/LLazyEmail/pr-rebase/issues/5)) and `LLazyEmail/documentation-actions`. As a result, `pr-rebase` `v1.0.0`/`v1` and `documentation-actions` `v2.21.1`/`v2` still reference internal actions at `@main`. Configure the token before the next release of each.
3. **Private `LLazyEmail/v-school` media and settings.** Review the open issues [#56](https://github.com/LLazyEmail/v-school/issues/56) (missing media), [#26](https://github.com/LLazyEmail/v-school/issues/26) (replacement image), [#27](https://github.com/LLazyEmail/v-school/issues/27) (large file decision), and [#41](https://github.com/LLazyEmail/v-school/issues/41) (`AUTO_REBASE_TOKEN`).
4. **Security and publishing.**
   - `LLazyEmail/markdown-regex` [Dependabot alert #277](https://github.com/LLazyEmail/markdown-regex/security/dependabot/277): open, critical, `vite@8.3.5`. [PR #478](https://github.com/LLazyEmail/markdown-regex/pull/478) bumps Vite to 8.4.4, but currently conflicts with its base branch and fails the "Add patch changeset" check; fix both before merging.
   - `LLazyEmail/template-runtime-display` Dependabot alerts [#7](https://github.com/LLazyEmail/template-runtime-display/security/dependabot/7), [#8](https://github.com/LLazyEmail/template-runtime-display/security/dependabot/8), [#9](https://github.com/LLazyEmail/template-runtime-display/security/dependabot/9), and [#10](https://github.com/LLazyEmail/template-runtime-display/security/dependabot/10) are open: `cross-spawn` (one critical, two high) and `minimatch` (low). Draft [PR #108](https://github.com/LLazyEmail/template-runtime-display/pull/108) updates both packages and is green.
   - `LLazyEmail/_trying_simple_tags` [PR #183](https://github.com/LLazyEmail/_trying_simple_tags/pull/183): green draft that fixes the 401 during install in `npm-publish.yml`, unblocking publication of `6.1.0`.

## 2. All 24 next-cycle execution plan draft PRs

All 24 plan PRs are open drafts and `MERGEABLE`/`CLEAN`. All report successful CI except the private `LLazyEmail/gh` plan, which reports no checks.

### Core email pipeline (flagship)

| Repository                              | Plan PR                                                                 | Notes                                                                                                                                                                                                                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LLazyEmail/template-runtime-display`   | [#107](https://github.com/LLazyEmail/template-runtime-display/pull/107) | Dependency security fix in [#108](https://github.com/LLazyEmail/template-runtime-display/pull/108).                                                                                                                                                                        |
| `LLazyEmail/generate-template`          | [#116](https://github.com/LLazyEmail/generate-template/pull/116)        | Includes decisions on auto-rebase pinning and integration with the gallery.                                                                                                                                                                                                |
| `LLazyEmail/render-template`            | [#59](https://github.com/LLazyEmail/render-template/pull/59)            | First decision: whether to release 0.3.1.                                                                                                                                                                                                                                  |
| `LLazyEmail/markup-generator`           | [#374](https://github.com/LLazyEmail/markup-generator/pull/374)         | [#373](https://github.com/LLazyEmail/markup-generator/pull/373) (real-world fixtures) is green and clean; the plan proposes merging it first.                                                                                                                              |
| `LLazyEmail/generator-markdown-to-html` | [#55](https://github.com/LLazyEmail/generator-markdown-to-html/pull/55) | **Warning:** [#52](https://github.com/LLazyEmail/generator-markdown-to-html/pull/52) and [#51](https://github.com/LLazyEmail/generator-markdown-to-html/pull/51) merge without a text conflict but fail a test together.                                                   |
| `LLazyEmail/markdown-regex`             | [#494](https://github.com/LLazyEmail/markdown-regex/pull/494)           | Critical Vite alert; its fix [#478](https://github.com/LLazyEmail/markdown-regex/pull/478) needs conflict and CI fixes.                                                                                                                                                    |
| `LLazyEmail/_trying_simple_tags`        | [#182](https://github.com/LLazyEmail/_trying_simple_tags/pull/182)      | Publish fix [#183](https://github.com/LLazyEmail/_trying_simple_tags/pull/183); 16 other green PRs in the merge queue. Merge [#172](https://github.com/LLazyEmail/_trying_simple_tags/pull/172) before [#158](https://github.com/LLazyEmail/_trying_simple_tags/pull/158). |
| `LLazyEmail/_playing_with_lit`          | [#223](https://github.com/LLazyEmail/_playing_with_lit/pull/223)        | Proposed merge order: #216 → #199 → #219 → #220 → #222 → #215.                                                                                                                                                                                                             |

### Templates and flagship gallery

| Repository                               | Plan PR                                                                  | Notes                                                                                                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LLazyEmail/free-email-templates-to-try` | [#23](https://github.com/LLazyEmail/free-email-templates-to-try/pull/23) | Proposed merge order: #18 → #19 → #20 → #21 → #22.                                                                                                                                           |
| `LLazyEmail/nomoretogo_email_template`   | [#666](https://github.com/LLazyEmail/nomoretogo_email_template/pull/666) | [#664](https://github.com/LLazyEmail/nomoretogo_email_template/pull/664) and [#640](https://github.com/LLazyEmail/nomoretogo_email_template/pull/640) are green and clean; merge #664 first. |
| `LLazyEmail/hn_email_template`           | [#373](https://github.com/LLazyEmail/hn_email_template/pull/373)         | Proposed merge order: #369 → #370 → #371 → #372.                                                                                                                                             |
| `atherdon/remix-nmtg-template`           | [#4](https://github.com/atherdon/remix-nmtg-template/pull/4)             | Decisions cover Dependabot, a lockfile, auto-rebase, and exporting `HeadStyles`.                                                                                                             |

### Editors

| Repository                                 | Plan PR                                                                    | Notes                                                                                                                                                                                                              |
| ------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `LLazyEmail/email-template-editor-reactjs` | [#80](https://github.com/LLazyEmail/email-template-editor-reactjs/pull/80) | **Warning:** [#75](https://github.com/LLazyEmail/email-template-editor-reactjs/pull/75) fails typecheck and 9 tests on current `master`.                                                                           |
| `LLazyEmail/email-template-editor-nodejs`  | [#15](https://github.com/LLazyEmail/email-template-editor-nodejs/pull/15)  | **Warning:** [#8](https://github.com/LLazyEmail/email-template-editor-nodejs/pull/8)–[#12](https://github.com/LLazyEmail/email-template-editor-nodejs/pull/12) predate the Postgres and authentication migrations. |

### Shared automation and infrastructure

| Repository                         | Plan PR                                                              | Notes                                                       |
| ---------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------- |
| `LLazyEmail/pr-rebase`             | [#6](https://github.com/LLazyEmail/pr-rebase/pull/6)                 | Release pinning and rollout of auto-rebase to callers.      |
| `LLazyEmail/documentation-actions` | [#229](https://github.com/LLazyEmail/documentation-actions/pull/229) | Per-release pinning and compatibility for existing callers. |

### Docs, content, and sites

| Repository                           | Plan PR                                                                | Notes                                                                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `LLazyEmail/documentation`           | [#399](https://github.com/LLazyEmail/documentation/pull/399)           | Five independent draft PRs #394–#398; password rotation tracked in #388.                                                          |
| `LLazyEmail/content-marketing`       | [#220](https://github.com/LLazyEmail/content-marketing/pull/220)       | Hold the documentation article until password rotation is confirmed.                                                              |
| `LLazyEmail/awesome-email-marketing` | [#609](https://github.com/LLazyEmail/awesome-email-marketing/pull/609) | **Warning:** do not merge [#572](https://github.com/LLazyEmail/awesome-email-marketing/pull/572); its entry is already on `main`. |
| `LLazyEmail/awesome-newsletters`     | [#154](https://github.com/LLazyEmail/awesome-newsletters/pull/154)     | Held workflow runs on #146, #152, and #151 await Arthur's approval.                                                               |
| `LLazyEmail/v-school`                | [#71](https://github.com/LLazyEmail/v-school/pull/71)                  | Private repository; see section 1.                                                                                                |
| `LLazyEmail/gh`                      | [#58](https://github.com/LLazyEmail/gh/pull/58)                        | Private repository.                                                                                                               |

### Personal forks (`atherdon`)

| Repository              | Plan PR                                                   | Notes                                                                                      |
| ----------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `atherdon/fuck-ecoflow` | [#258](https://github.com/atherdon/fuck-ecoflow/pull/258) | Merge queue #232–#257; put [#233](https://github.com/atherdon/fuck-ecoflow/pull/233) last. |
| `atherdon/assemblya`    | [#136](https://github.com/atherdon/assemblya/pull/136)    | Proposed order: #134 → #133 → #132, then Renovate #131 → #135 → #130 → #129 → #126.        |

## 3. Top "do not merge as-is" traps

- **`LLazyEmail/awesome-email-marketing` [#572](https://github.com/LLazyEmail/awesome-email-marketing/pull/572):** green and clean, but the original [#568](https://github.com/LLazyEmail/awesome-email-marketing/pull/568) already added Autentify Verify to `main`. Merging #572 would add a duplicate README entry. The plan asks Arthur whether to close it as a duplicate.
- **`LLazyEmail/email-template-editor-nodejs` [#8](https://github.com/LLazyEmail/email-template-editor-nodejs/pull/8)–[#12](https://github.com/LLazyEmail/email-template-editor-nodejs/pull/12):** their successful checks date from 2026-12-19, before the Postgres and authentication migrations. Docs and tests still refer to the removed JSON file store, and #9 conflicts with `main`. Update each for v4 and rerun CI before merging.
- **`LLazyEmail/email-template-editor-reactjs` [#75](https://github.com/LLazyEmail/email-template-editor-reactjs/pull/75):** GitHub shows green checks from before the React Query change, but merged onto current `master` it fails typecheck and 9 tests. Update its tests to the current `TemplateTree` API first.
- **`LLazyEmail/generator-markdown-to-html` [#52](https://github.com/LLazyEmail/generator-markdown-to-html/pull/52) and [#51](https://github.com/LLazyEmail/generator-markdown-to-html/pull/51):** no textual conflict, but #52 applies `linkAttributes` to reference-style links while a test in #51 expects the old behavior. Combined, one test fails. Merge #52 first, then update that test in #51.
- **`atherdon/fuck-ecoflow` [#233](https://github.com/atherdon/fuck-ecoflow/pull/233):** mergeable, but its Ukrainian translation check has been in progress since 2026-12-29 00:10 (Kyiv time, UTC+2). Merge it last, after that check passes; cancel and rerun the workflow if it remains stuck.

## 4. Next-cycle execution cadence for agents

1. **Watch for decisions.** During weekday follow-ups (roughly 09:00–19:00 Kyiv time), check each plan PR for Arthur's checked boxes and comments. Some plans use checkboxes; others ask for a numbered reply such as "1 yes, 2 no". Read both the plan file and the PR conversation.
2. **Act only on explicit answers.** Execute approved items. Skip declined items and leave unanswered or ambiguous items untouched. A recommendation in a plan is not approval. Independent approved items can start without waiting for the rest of that repository's decisions.
3. **Reuse the existing work.** Read the repository's `AGENTS.md` and its plan, and continue with the agent already handling that repository when possible. Recheck open PRs, issues, and CI, because this index and the plans are snapshots.
4. **Prioritize.** Handle the security and publishing items in section 1 first, then shared automation that other repositories depend on, then each repository's approved merge queue and milestones.
5. **Prepare small changes.** Group edits that touch the same files into one PR. Open draft PRs against the default branch, mark dependencies with a "merge after" note, and update the README or docs alongside the change. Keep open PRs up to date with the default branch.
6. **Verify before reporting.** Check the traps in section 3, run the repository's checks, and wait for CI. When two PRs interact, test them together. Do not merge or close PRs without Arthur's approval.
7. **Report once per cycle.** Present one ordered list of PRs ready to merge, with unresolved decisions and blockers first. Ping Arthur only when a PR is ready to merge, something is blocked on him, or the work is finished; put other updates in the regular digest.
8. **Finish each plan.** Record completed and declined items in the repository's plan or tracking issue. A repository's cycle is complete when its approved work is merged, explicitly abandoned, or taken back by Arthur.
