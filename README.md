# Markdown math

Writing mathematical expressions in Markdown that work in both GitHub’s rendered file view and VS Code’s built-in Markdown preview.

- [Writing guide](GUIDE.md): use these rules when writing or reviewing mathematical Markdown.
- [Rendering compatibility probes](probes/README.md) and [probe catalog](probes/cases.json): machine-readable rendering probe suite, generated public Markdown probes under `probes/generated/`, platform baselines under `probes/baselines/`, and monthly GitHub/VS Code monitoring.
- [Checker tests](tests/math-policy.test.mjs) and [checker-only fixtures](tests/fixtures/math-cases.json): executable policy tests combining probe-backed policy cases with checker-only syntax and regression cases.

## Installation

Requires Node.js 22.12 or newer and npm. First include this override in the consuming repository's root `package.json`, merging it with any existing overrides:

```json
{
  "overrides": {
    "@vscode/markdown-it-katex": {
      "katex": "0.19.1"
    }
  }
}
```

The VS Code plugin declares a dependency on KaTeX 0.16, but the checker uses the patched KaTeX version pinned in [package.json](package.json). npm applies overrides only from the root project, so consumers must carry this one override and update it with the package if the pinned KaTeX version changes. The checker rejects a mismatched renderer installation rather than silently using a different version. The package supplies all renderer dependencies; consumers do not need to declare them separately. Install as a development dependency from GitHub, replacing `COMMIT_SHA` with the desired full commit hash:

```sh
npm install --save-dev "git+https://github.com/yumichael/markdown-math.git#COMMIT_SHA"
```

Commit the resulting lockfile. No registry publication is required. Use the installed command, not an unpinned network invocation.

## Usage

Check one or more explicit file paths in a single process:

```sh
npm exec --no -- markdown-math README.md docs/report.md
npm exec --no -- markdown-math --render README.md docs/report.md
```

By default, the checker runs compatibility rules without rendering equations. Add `--render` to also catch invalid or unsupported formulas with KaTeX. Neither mode requires network access or a browser after installation. A document without potential math delimiters skips parser loading.

For stdin, use `-` for a single document, or `--stdin-batch` for an array of objects with string fields `path` and `source`. Labels need not refer to files on disk. For example:

```sh
git show :docs/report.md | npm exec --no -- markdown-math -
printf '%s' '[{"path":"report.md","source":"Take $x^2$."}]' |
  npm exec --no -- markdown-math --stdin-batch
```

Diagnostics use `path:line: [RULE] message` on stderr. Exit status is 0 for no violations, 1 for violations, and 2 for invocation or input errors.

### JavaScript API

```js
import { checkMath, RULES } from 'markdown-math';

const issues = checkMath('Take $x^2$.', { render: true });
// Each issue has { line, rule, message }; line numbers are one-based.
// RULES maps each rule ID to { kind: 'compat' | 'style' | 'render', summary }.
```

The default `render` option is false. A caller can reuse the same parser and rendering cache across documents. The checker is read-only and does not select files or format Markdown.

### Repository integration

Reference the [writing guide](https://github.com/yumichael/markdown-math/blob/main/GUIDE.md) from repository agent instructions. For pre-commit, select staged Markdown and pass indexed content to the checker in one process, skipping the checker if no relevant files are staged. For CI, select all maintained Markdown and enable rendering. Keep file selection, Git reads, Markdown formatting, and link checks in the consuming repository. Exclude intentional rendering probes.

## Diagnostics

| Rule | Kind | Meaning |
| --- | --- | --- |
| `delimiters` | compat | Unsupported, unclosed, directly adjacent, or leading-whitespace math delimiters, or paired non-currency `\$...\$` |
| `delimiter-adjacency` | compat | Invalid character touching an opening or closing math delimiter |
| `unsupported-context` | compat | Math inside an incompatible Markdown or HTML context |
| `display-boundaries` | compat | Missing blank lines around `$$`, blank lines or block triggers inside `$$`, or inline-embedded `$$` |
| `markdown-collision` | compat | Markdown syntax inside math that alters or breaks rendering |
| `unsupported-command` | compat | LaTeX command or macro rejected by GitHub or VS Code |
| `inline-style` | style | Trailing or Unicode interior whitespace, multiline inline, empty, or backtick-delimiter convention |
| `display-style` | style | Display math layout and fenced `math` convention |
| `plain-heading` | style | Plain text or Unicode in headings for stable anchors |
| `table-pipe` | style | Avoid Markdown-escaped pipes inside table math |
| `katex-render` | render | Local KaTeX rendering error (`--render`) |

Markdown parsing can expose a broken table formula as a delimiter error. Successful validation does not establish mathematical correctness or guarantee identical rendering on GitHub and VS Code.

The local reference uses the exact dependency versions recorded in [package.json](package.json) and the [fixtures](tests/fixtures/math-cases.json). The npm override keeps the plugin and the checker on the same patched KaTeX version. This reference does not reproduce either platform exactly. Platform baselines in `probes/baselines/` record the renderer versions observed on GitHub and VS Code.

## Development

```sh
npm ci
npm test
npm run check:docs
npm run test:package
```

The package smoke test installs a temporary Git snapshot in an isolated consumer with only the documented renderer override and verifies both the initial installation and a locked npm ci. The CI workflow runs the same test. Probes under `probes/` intentionally violate the policy and are outside automated document checks. Follow [probes/README.md](probes/README.md#updating-the-policy-and-probes) when extending the supported subset or updating policy rules.

The initial checker and executable fixtures were extracted from [rug](https://github.com/yumichael/rug/tree/1a207caed508b0cebe56a9d9ec98f0c1cfe58ba4).
