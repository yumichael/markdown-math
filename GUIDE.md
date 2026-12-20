# Writing mathematics in Markdown

Use this policy for mathematical Markdown intended to render in both supported views. It targets GitHub’s rendered file view and VS Code’s built-in Markdown preview with `markdown.math.enabled` enabled. Notebook renderers and third-party preview extensions need their own checks.

## Writing rules

Write inline mathematics with `$...$`, including in ordinary prose, list items, table cells, blockquotes, and bold or strikethrough text. Keep each expression on one source line, with no whitespace immediately inside the delimiters, and avoid empty delimiters. Use LaTeX for mathematical notation in prose, such as $M=2^m$ and $\nu_2(q)$.

An opening `$` must follow start-of-line, whitespace, or `(`. Preserve a semantically meaningful hyphen and insert a space after it: write `pre- $k$` rather than `pre-$k$`. Leave whitespace or punctuation between a closing `$` and a following letter, digit, or underscore: write `values of $M$` rather than `$M$s`, and separate consecutive expressions as `$x$ $y$` rather than `$x$$y$`. A hyphen after a closing delimiter, as in `$M$-selection`, works in both renderers. Escape standalone currency dollar signs as `\$`, and wrap literal `$...$` math syntax in inline code spans because GitHub renders paired `\$x^2\$` as math.

Use plain text or Unicode notation in headings for predictable anchors and navigation.

Keep math outside italic spans, Markdown link labels, footnotes, inline HTML tags, and raw HTML blocks such as `<details>`. In tables, use `\lvert`, `\rvert`, or `\mid` instead of a raw or Markdown-escaped pipe inside an equation. For example:

| Quantity         | Condition |
| ---------------- | --------- |
| $\lvert x\rvert$ | $a\mid b$ |

Place display equations at the top level, separated from surrounding prose by blank lines before and after. Put unindented `$$` delimiters on their own lines, without blank lines inside the formula, and avoid lines starting with `=`, `---`, `- `, `> `, or `# ` inside display math because Markdown parses them as block syntax. Move displays outside lists, blockquotes, footnotes, and HTML blocks.

$$
H(z)=\widetilde G\!\left((z-N)^2\right).
$$

In multiline display environments inside `$$...$$`, place `\\` row breaks at the end of a source line. Avoid `\\` inside inline math, mid-line `\\` (including optional spacing such as `\\[4pt]`), and `\\\\`; rewrite inline cases or use `(x,y)^{\mathsf T}` for compact vectors. Avoid GitHub-stripped backslash escapes inside math (`\{`, `\}`, `\%`, `\$`, `\&`, `\#`, `\_`); use `\lbrace` and `\rbrace` for braces. Avoid backticks, raw `~`, tight `*` or `**`, unpaired `*` across multiple inline formulas in one paragraph, HTML tag lookalikes (`<...>`), Markdown links, and bare URLs inside math. Use `\mathrm{ord}` instead of `\operatorname{ord}`, and avoid commands or macros rejected by either renderer (such as `\bm`, `\phantom`, `\newcommand`, `\def`, `\DeclareMathOperator`, `\slashed`, `\htmlClass`, `\htmlStyle`, `\href`, `\url`, and `\includegraphics`).

Use dollar delimiters rather than `\(...\)`, `\[...\]`, or GitHub’s `` $`...`$ `` syntax. Reserve code spans and code fences for source examples and actual code; write ordinary equations as display math rather than fenced `math` blocks.

## What the compatibility evidence establishes

The [probe catalog](probes/cases.json), generated Markdown probes under `probes/generated/`, and committed platform baselines under `probes/baselines/` record automated rendering observations against GitHub’s public rendered file view, latest stable VS Code (`markdown.api.render` and a live Preview Webview smoke test), and the repository’s pinned local reference.

Inline math rendered in prose, headings, table headers and cells, lists, blockquotes, and bold or strikethrough text. Italic spans, Markdown link labels, footnotes, inline HTML, and displays nested inside lists or `<details>` failed or stayed literal on at least one platform. GitHub also rejected opening `$` attached to preceding characters other than whitespace or `(`, stripped GFM backslash escapes (`\{`, `\}`, `\%`, `\$`, `\&`, `\#`, `\_`) inside math, altered inline or mid-line `\\` row breaks while rendering end-of-line `\\` inside multiline `$$...$$` environments, rendered paired `\$...\$` as math, and rejected commands such as `\operatorname`, `\bm`, and `\phantom`. Raw pipes broke table cells in both parsers, and tight display blocks or block-trigger lines inside `$$...$$` broke parsing.

These are bounded observations, not an exhaustive LaTeX support specification. Consult the official [GitHub math documentation](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions), [VS Code math documentation](https://code.visualstudio.com/docs/languages/markdown#_math-formula-rendering), and [VS Code math plugin](https://github.com/microsoft/vscode-markdown-it-katex) when extending the supported subset. A successful local KaTeX render does not establish GitHub compatibility.

## Validation

Use the [checker](README.md#usage) for the known compatibility rules, optionally with local KaTeX syntax validation. Consult the table of diagnostics in the README for their meanings. The checker is not an exhaustive test of platform compatibility or mathematical correctness.

## Tracking the boundary

Keep [probes/spec/](probes/spec/index.mjs) and the generated [probes/cases.json](probes/cases.json) as the machine-readable probe catalog, with checker policy expectations attached to policy-governed cases and checker-only tests in [tests/fixtures/math-cases.json](tests/fixtures/math-cases.json). Platform observations live separately under `probes/baselines/` and distinguish observed rendering behavior from writing conventions, regression cases, and local syntax failures. Run `npm test` after changing the checker, specs, fixtures, or renderer dependencies.

For a new command or Markdown context, add a minimal case in `probes/spec/`, regenerate `probes/cases.json` and `probes/generated/` via `./probes/build.mjs`, and verify it with the automated monitor ([probes/README.md](probes/README.md)) against latest stable VS Code and GitHub’s public rendered file view at a fixed commit. Inspect mathematical structure and meaning as well as visual output where relevant, and review the policy-vs-reality audit before updating the guide or checker rules. Automated rendering monitors stay isolated in `monitor/` and outside pre-commit and fast PR CI.
