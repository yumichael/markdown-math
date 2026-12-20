# Writing mathematics in Markdown

Use this policy for mathematical Markdown intended to render in both supported views. It targets GitHub’s rendered file view and VS Code’s built-in Markdown preview with `markdown.math.enabled` enabled. Notebook renderers and third-party preview extensions need their own checks.

## Writing rules

Write inline mathematics with `$...$`, including in ordinary prose, list items, and table cells. Keep each expression on one source line, with no whitespace immediately inside the delimiters. Use LaTeX for mathematical notation in prose, such as $M=2^m$ and $\nu_2(q)$.

Put whitespace before an opening math delimiter when it follows a word or hyphen. Preserve a semantically meaningful hyphen and insert a space after it: write `pre- $k$`, rather than `pre-$k$`. Leave whitespace between a closing delimiter and a following letter or digit: write `values of $M$`, rather than `$M$s`. A hyphen after a closing delimiter, as in `$M$-selection`, worked in the tested renderers. Ordinary punctuation such as commas and parentheses can touch the delimiters. Escape literal dollar signs as `\$`.

Use plain text or Unicode notation in headings. This is a writing convention for predictable anchors and navigation; the tested GitHub headings did render inline math.

Keep math outside italic spans. Bold spans containing math worked in the compatibility probe. In tables, use `\lvert`, `\rvert`, or `\mid` instead of a raw pipe, including a Markdown-escaped pipe, inside an equation. For example:

| Quantity         | Condition |
| ---------------- | --------- |
| $\lvert x\rvert$ | $a\mid b$ |

Place display equations at the top level, separated from prose by blank lines. Put unindented `$$` delimiters on their own lines, without blank lines inside the formula. Keep the formula on one source line where practical; a standalone `=` can become a Markdown heading. Move displays outside lists and blockquotes.

$$
H(z)=\widetilde G\!\left((z-N)^2\right).
$$

Use `\mathrm{ord}` instead of `\operatorname{ord}`. Rewrite equations requiring `\\` row breaks as separate equations or conditions. For coordinate columns, `(x,y)^{\mathsf T}` avoids a matrix row break. Check that rewritten cases still cover exactly the original conditions.

Use dollar delimiters, rather than `\(...\)`, `\[...\]`, or GitHub’s backtick-in-dollar alternative. Reserve code spans and code fences for source examples and actual code; write ordinary equations as visible math rather than fenced `math` blocks.

## What the compatibility evidence establishes

The public [rendering probe and results](https://github.com/yumichael/markdown-math/blob/d4987cdb795ca743fd60dc50eac41bd40aa019ed/RESULTS.md) record observations from November 12, 2026. GitHub’s public rendered files were inspected visually. The VS Code comparison used the parser and math plugin bundled with VS Code 1.142.0 and KaTeX 0.16.21 to generate HTML; it did not verify the editor’s preview UI. The [hyphen probe](https://github.com/yumichael/markdown-math/blob/d4987cdb795ca743fd60dc50eac41bd40aa019ed/HYPHENS.md) includes both adjacency directions in headings and prose.

Inline math rendered in prose, headings, table headers and cells, unordered and ordered lists, nested lists, blockquotes, and bold text. These contexts are not blanket limitations. The tested italic span and list-indented display remained literal on GitHub. GitHub rejected `\operatorname`, altered tested double-backslash row breaks, and failed to render math immediately preceded by a word and hyphen. Math followed by a hyphen and word rendered. A [follow-up probe](https://github.com/yumichael/markdown-math/blob/cb9b277a46a70fec21c002154529c4a1d6e5d148/probes/SPACED_HYPHENS.md) confirmed that inserting a space after a prefix hyphen restores GitHub rendering, even when the formula is followed immediately by a hyphen and word. Raw pipes split table cells in both parsers.

These are bounded observations, not an exhaustive LaTeX support specification. Consult the official [GitHub math documentation](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions), [VS Code math documentation](https://code.visualstudio.com/docs/languages/markdown#_math-formula-rendering), and [VS Code math plugin](https://github.com/microsoft/vscode-markdown-it-katex) when extending the supported subset. A successful local KaTeX render does not establish GitHub compatibility.

## Validation

Use the [checker](README.md#usage) for the known compatibility rules, optionally with local KaTeX syntax validation. Consult the table of diagnostics in the README for their meanings. The checker is not an exhaustive test of platform compatibility or mathematical correctness.

## Tracking the boundary

Keep [probes/spec/](probes/spec/index.mjs) and the generated [probes/cases.json](probes/cases.json) as the machine-readable probe catalog, with checker policy expectations attached to policy-governed cases and checker-only tests in [tests/fixtures/math-cases.json](tests/fixtures/math-cases.json). Platform observations live separately under `probes/baselines/` and distinguish observed rendering behavior from writing conventions, regression cases, and local syntax failures. Run `npm test` after changing the checker, specs, fixtures, or renderer dependencies.

For a new command or Markdown context, add a minimal case in `probes/spec/`, regenerate `probes/cases.json` and `probes/generated/` via `./probes/build.mjs`, and verify it with the automated monitor ([probes/MONITORING.md](probes/MONITORING.md)) against latest stable VS Code and GitHub’s public rendered file view at a fixed commit. Inspect mathematical structure and meaning as well as visual output where relevant, and review the policy-vs-reality audit before updating the guide or checker rules. Automated rendering monitors stay isolated in `monitor/` and outside pre-commit and fast PR CI.
