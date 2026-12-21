# Writing mathematics in Markdown

Use this guide for mathematical Markdown intended to render cleanly in both GitHub’s rendered file view and VS Code’s built-in Markdown preview (with `markdown.math.enabled` enabled). Notebook renderers and third-party preview extensions need their own checks.

## Compatibility rules

These rules prevent syntax that fails to render, stays literal, or renders differently between GitHub and VS Code.

- **Delimiters and spacing:** Write inline math with `$...$` and display math with `$$...$$`, not `\(...\)`, `\[...\]`, or nested `$` inside math (such as `$\text{if $x>0$}$`). Keep each inline expression on one source line (wrapped lines starting with block markers such as `+ ` or `- ` break parsing on both platforms), and do not put a leading space or tab immediately after an opening `$`. Before an opening `$`, use start-of-line, whitespace, `(`, or bold/strikethrough delimiters (`**`, `__`, `~~`); preserve a semantically meaningful hyphen by adding a space after it (`pre- $k$`, not `pre-$k$`). Leave whitespace or punctuation between a closing `$` and a following letter, digit, or underscore (`values of $M$`, not `$M$s`; `$M$-selection` works in both renderers). Separate consecutive expressions with whitespace (`$x$ $y$`, not `$x$$y$` or `$x$,$y$`), and avoid an escaped backslash immediately before an opening `$` (`\\$x^2$`).
- **Display boundaries:** Place display `$$...$$` blocks as standalone blocks (at top level or inside blockquotes and GitHub admonitions), separated from surrounding prose by blank lines before and after. Do not embed `$$...$$` inline inside a paragraph, list item, or table cell, where GitHub renders it as inline math while VS Code renders it as display. Do not put blank lines inside a display block, and avoid formula lines starting with `=`, `---`, list markers (`- `, `* `, `+ `), `>`, or `# ` because Markdown parses them as block syntax.
- **Supported and unsupported contexts:** Inline math works in ordinary prose, list items, table cells, blockquotes, GitHub admonitions, and bold or strikethrough text. Keep all math outside italic spans (`*...*`, `_..._`), Markdown link labels, footnotes, inline HTML tags, and raw HTML blocks (such as `<details>`, `<table>`, and `<div>`). Keep display `$$` blocks outside lists as well.
- **Tables:** Never put a raw pipe `|` inside table math; use `\lvert`, `\rvert`, or `\mid` instead.
- **Row breaks and Markdown collisions:** In multiline display environments inside `$$...$$`, place `\\` row breaks at the end of a source line. Avoid `\\` inside inline math, mid-line `\\` (including optional spacing such as `\\[4pt]`), and `\\\\`; rewrite inline cases or use `(x,y)^{\mathsf T}` for compact vectors. Avoid GitHub-stripped Markdown backslash escapes inside math (`\{`, `\}`, `\%`, `\$`, `\&`, `\#`, `\_`); use `\lbrace` and `\rbrace` for braces. Avoid backticks, raw `~` (use `\sim`, `\tilde`, or `\,`), tight `*` pairs or `**`, emphasis-flanking `*` across multiple inline formulas in one paragraph (such as `$a^*$ and $b^*$`; spaced `$a * b$ and $c * d$` is safe), HTML-tag lookalikes (`<...>`), HTML entities (`&amp;`, `&lt;`), Markdown links, and bare URLs inside math.
- **Commands and environments:** Use `\mathrm{ord}` instead of `\operatorname{ord}`. Avoid commands, macros, and environments rejected by either renderer, including `\bm`, `\phantom`, `\hphantom`, `\vphantom`, `\newcommand`, `\renewcommand`, `\def`, `\gdef`, `\DeclareMathOperator`, `\label`, `\ref`, `\eqref` (`\tag` works in both), `\ce`, `multline*`, `\slashed`, `\htmlClass`, `\htmlStyle`, `\href`, `\url`, and `\includegraphics`.
- **Literal dollar signs and non-math prose:** Escape standalone currency amounts as `\$` (for example, `\$5` or `\$5 to \$10`). Wrap literal `$...$` math syntax, shell variables or command substitutions (`$HOME`, `${VAR}`, `$(cmd)`), and bare `$` symbols in inline code spans; GitHub unescapes `\$` before scanning for math (so `\$` only stays literal when math-delimiter rules prevent pairing, such as before digits or letters, while paired `\$x^2\$`, mixed `\$x$`, or `\$(cmd)` render as math), and multiple bare `$` signs on one line can pair as math in one or both renderers.

## Style conventions

These conventions render on both platforms and keep source Markdown uniform, readable, and predictable to navigate.

- Use LaTeX for mathematical notation in prose, such as $M=2^m$ and $\nu_2(q)$.
- Use plain text or Unicode notation in headings for predictable anchors and outline navigation.
- Keep inline expressions nonempty and without trailing or Unicode whitespace immediately inside the delimiters; avoid empty `$$` tokens in prose.
- Put unindented `$$` delimiters on their own lines (or a bare `> $$` delimiter line inside blockquotes) rather than same-line `$$x^2$$` or fenced `math` blocks; reserve code spans and code fences for source examples and actual code.
- Use plain `$...$` rather than GitHub’s `` $`...`$ `` syntax, and prefer `\lvert`, `\rvert`, or `\mid` over Markdown-escaped `\|` inside table math to avoid ambiguity with LaTeX norms.

For example, in tables and display blocks:

| Quantity         | Condition |
| ---------------- | --------- |
| $\lvert x\rvert$ | $a\mid b$ |

$$
H(z)=\widetilde G\!\left((z-N)^2\right).
$$

## Scope and references

These rules reflect bounded observations against GitHub’s public rendered file view and VS Code’s built-in Markdown preview, not an exhaustive LaTeX specification. A successful local KaTeX render does not guarantee GitHub compatibility, and automated checking does not establish mathematical correctness.

For platform-specific syntax and command support, consult the [GitHub math documentation](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions), [VS Code math documentation](https://code.visualstudio.com/docs/languages/markdown#_math-formula-rendering), and [VS Code math plugin](https://github.com/microsoft/vscode-markdown-it-katex). To check most of these rules automatically (including local KaTeX validation with `--render`), see the [checker usage and diagnostics](README.md#usage).
