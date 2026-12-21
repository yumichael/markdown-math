# Automated Rendering Compatibility Probes

This document describes the automated rendering probe architecture, how to run probes and update baselines locally, and the boundaries of automated verification.

## Architecture

The probe system separates authored specifications, generated probe documents, platform baselines, and checker policy expectations into distinct layers:

- **Specifications (`probes/spec/`):** Declarative case definitions and systematic matrices across eight suites (delimiters, adjacency, Markdown contexts and combinations, Markdown/LaTeX collisions, LaTeX commands, LaTeX environments, Unicode notation, and false positives). Cases governed by `src/math-policy.mjs` carry an optional `policy` block (`kind`, `rules`, optional `fastRules`) so one rule covering a generated matrix is declared once.
- **Deterministic generator (`probes/build.mjs`):** Produces the committed manifest [probes/cases.json](cases.json) and sharded public Markdown documents under `probes/generated/`. Each case is bounded by plain-text paragraph sentinels (`PROBE_BEGIN <id>` / `PROBE_END <id>`), and each suite file begins and ends with positive and negative canaries (`PROBE_CANARY_START` / `PROBE_CANARY_END`). Unclosed and HTML-bleed syntax cases live in isolated single-case files so broken markup cannot bleed across cases. Root `npm test` verifies that `probes/cases.json` and `probes/generated/*.md` stay in sync with `probes/spec/`.
- **Isolated monitor package (`monitor/`):** Carries its own `monitor/package.json` and `monitor/package-lock.json` (not an npm workspace), keeping Playwright, `@vscode/test-electron`, and `linkedom` completely outside the distributed checker package and root CI installs.
- **Platform baselines (`probes/baselines/`):** Per-platform JSON records (`github.json`, `vscode.json`, `vscode-webview.json`, `local-reference.json`) keyed by stable case ID. Baselines record observed behavior independently of checker rules; monitoring runs never edit `GUIDE.md` or `src/math-policy.mjs`.

## Rendering targets and inspection

Four targets share one HTML and Presentation MathML analyzer (`monitor/src/analyze.mjs`):

1. **GitHub (`github`):** Playwright Chromium loads each public `https://github.com/<owner>/<repo>/blob/<ref>/probes/generated/<file>.md`, scrolls to hydrate every `<math-renderer>`, verifies file canaries, and inspects GitHub's native light-DOM `<math data-latex="...">` MathML, `.flash-error` banners, `<merror>` nodes, unexpanded command fallbacks, surrounding text, and table structure.
2. **Latest stable VS Code (`vscode`):** `@vscode/test-electron` launches latest stable VS Code using short temporary `--user-data-dir` and `--extensions-dir` paths in `os.tmpdir()` (avoiding the 103-character Unix socket limit), invokes `markdown.api.render` on every case, and records `vscode.version` plus the bundled KaTeX version from `vscode.markdown-math`.
3. **VS Code live Preview Webview smoke test (`vscode-webview`):** Playwright Electron launches the same VS Code binary with a helper extension that opens `markdown.showPreview` on a curated representative set, verifying that `katex.min.css` loads, all `.katex` boxes have nonzero dimensions, matrices keep their rows, and `.katex-error` displays for invalid LaTeX.
4. **Pinned local reference (`local-reference`):** Runs every case in-process through root `package.json`'s pinned `markdown-it`, `@vscode/markdown-it-katex`, and `katex` so upstream VS Code drift from `markdown-math --render` is immediately visible.

Each case is classified with a kebab-case status (`rendered`, `render-error`, `literal`, `structural-break`, `altered`, `infra-error`), a boolean `matchesExpectation`, math counts, display modes, `<mtable>` row/column dimensions, error messages, and normalized Presentation MathML preserving semantic attributes. Diffing separates meaningful deltas (regressions, compatibility improvements, behavioral changes) from informational inferred-`<mrow>` grouping shifts and infrastructure failures.

## Local usage

Install the isolated monitor dependencies once (requires Node.js 24.5 or newer for `@vscode/test-electron`):

```sh
npm --prefix monitor ci
./monitor/node_modules/.bin/playwright install chromium
npm --prefix monitor test
```

Run probes and inspect the report:

```sh
./monitor/bin/run-probes.mjs --platform vscode,vscode-webview,local-reference
./monitor/bin/run-probes.mjs --platform github --ref COMMIT_SHA
```

To refresh committed baselines after reviewing the diagnostic report and artifacts in `monitor/out/`:

```sh
./monitor/bin/run-probes.mjs --platform all --ref COMMIT_SHA --update-baselines
```

To compare committed baselines against `checkMath(..., { render: true })` (highlighting unchecked incompatibilities, potentially obsolete compatibility rules, and VS Code vs. local-reference drift):

```sh
./monitor/bin/audit-policy.mjs
```

After editing `probes/spec/`, regenerate the manifest and public Markdown files:

```sh
./probes/build.mjs
```

## Updating the policy and probes

Keep [probes/spec/](spec/index.mjs) and the generated [probes/cases.json](cases.json) as the machine-readable probe catalog, with checker policy expectations attached to policy-governed cases and checker-only tests in [tests/fixtures/math-cases.json](../tests/fixtures/math-cases.json). Platform observations live separately under `probes/baselines/` and distinguish observed rendering behavior from writing conventions, regression cases, and local syntax failures.

To test a new command, syntax collision, or Markdown context, add a minimal case in `probes/spec/`, regenerate `probes/cases.json` and `probes/generated/` with `./probes/build.mjs`, and verify it with the monitor against latest stable VS Code and GitHub’s public rendered file view at a fixed commit. Inspect mathematical structure and meaning as well as visual output where relevant, review `./monitor/bin/audit-policy.mjs` before changing [GUIDE.md](../GUIDE.md) or [src/math-policy.mjs](../src/math-policy.mjs), and run `npm test` after updating the checker, specs, fixtures, or renderer dependencies. Automated rendering monitors stay isolated in `monitor/` and outside pre-commit and fast PR CI.

## Monthly workflow and inactive-repository scheduling

[.github/workflows/probe-monitor.yml](../.github/workflows/probe-monitor.yml) runs on an off-peak monthly schedule (`17 7 3 * *`) and supports manual `workflow_dispatch`. It writes a Markdown summary to `$GITHUB_STEP_SUMMARY`, uploads `monitor/out` (including HTML snippets and screenshots for changed or failed cases) as a workflow artifact, and manages two separate rolling issues via `monitor/bin/notify-issue.mjs`:

- `probe-monitor`: Deduplicated by a SHA-256 fingerprint of sorted meaningful deltas so unchanged findings do not open duplicate issues or repeat comments across months.
- `probe-infra`: Separate tracking path for network, canary, or runner failures so infrastructure issues are never misreported as rendering regressions.

GitHub automatically disables `schedule` workflows in public repositories after 60 days without commits. To keep `main` free of synthetic commits while maintaining repository activity and a compact monthly audit trail, the workflow's `record-history` job pushes a minimal JSON summary (`latest.json` and `runs/YYYY-MM.json`) to a dedicated orphan `probe-history` branch.

## Limitations of automated rendering verification

Automated DOM and MathML inspection catches delimiter failures, literal fallbacks, macro rejections, parse errors, table splits, stripped backslashes, and missing matrix rows without brittle pixel diffs, but it cannot establish everything:

- **Visual typography and layout:** Glyph clipping, font loading glitches on GitHub, overlapping accents, dark-mode contrast issues, and horizontal overflow are not detected by MathML inspection. Diagnostic screenshots are retained on failures for manual triage.
- **VS Code `markdown.api.render` vs. full Preview UI:** The full 595-case VS Code suite runs through `markdown.api.render`, which exercises VS Code's exact bundled Markdown and KaTeX pipeline but not per-case Webview layout or CSS. The live `vscode-webview` smoke test covers only a small representative subset.
- **GitHub surface coverage:** Probes test public repository blob file views (`github.com/<owner>/<repo>/blob/<ref>/...`), which can differ from Issues, Pull Request comments, Discussions, Wikis, Gists, and mobile apps.
- **GitHub unversioned DOM and runner availability:** GitHub does not publish a versioned rendering API for blob views; markup changes or runner rate limiting can require occasional selector maintenance or retries (surfaced as `infra-error`).
- **Finite probe boundary:** The generated catalog systematically samples key syntax classes and commands, not all of LaTeX, MathJax, KaTeX, or arbitrary nesting depths.
