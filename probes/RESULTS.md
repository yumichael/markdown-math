# Observed rendering results

Checked November 12, 2026 against [README.md](README.md), initially published in commit f2e53c1. GitHub was inspected visually in Chrome on the public rendered file, including its generated math elements. The local comparison used the Markdown parser and math plugin bundled with installed VS Code 1.142.0, with KaTeX 0.16.21, to render the same Markdown source. The VS Code column records generated HTML checks; it is not a claim about every extension, notebook renderer, or editor mode.

| Test in README | GitHub rendered file | Installed VS Code parser and math plugin |
| --- | --- | --- |
| Inline math in prose | Renders | Renders |
| Inline math in level-two and level-three headings | Renders | Renders |
| Inline math in unordered and nested unordered lists | Renders | Renders |
| Inline math in ordered lists | Renders | Renders |
| Inline math in table headers and body cells | Renders | Renders |
| Inline math in a blockquote | Renders | Renders |
| Inline math inside bold text | Renders | Renders |
| Inline math inside the tested italic span | Remains literal | Renders |
| Top-level display equation | Renders | Renders |
| Display equation indented inside the tested list item | Remains literal | Renders |
| Operator-name command | Rejected: operatorname macro is not allowed | Renders |
| Roman-text command and the tested congruence | Render correctly | Render correctly |
| Aligned equations and matrix with standard double-backslash row separators | Row separators are altered; output is incorrect | Render correctly |
| Dollar-delimited inline math | Renders | Renders |
| GitHub backtick-in-dollar alternative | Renders | Backticks become formula content; not equivalent |
| Parenthesis and bracket delimiters without dollar signs | Remain ordinary text | Remain ordinary text |
| Math syntax inside a code span | Remains literal, as expected | Remains literal, as expected |
| Unescaped pipe inside a table formula | Table cell is split; formula is broken | Table cell is split; formula is broken |
| Absolute-value and divisibility commands avoiding a raw pipe | Render correctly | Render correctly |

These observations disprove a blanket restriction on inline math in headings, tables, or lists. They also show that success in VS Code does not establish GitHub compatibility. This finite probe is not an exhaustive catalogue of supported LaTeX commands or Markdown nesting combinations.

For shared documents, dollar-delimited inline math is usable in prose, lists, and table cells. Use commands such as `\lvert` and `\mid` to avoid the Markdown table separator. Plain-text headings remain a reasonable navigation convention, because anchors and outlines have their own handling of mathematical source. Keep complicated equations outside list indentation unless that exact layout has been checked on both renderers. Check both the Markdown structure and the mathematical output, including row breaks and scripts.

See the official [GitHub mathematical-expression documentation](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions), [VS Code Markdown documentation](https://code.visualstudio.com/docs/languages/markdown#_math-formula-rendering), and [VS Code math plugin](https://github.com/microsoft/vscode-markdown-it-katex). The current GitHub rendering observations above take precedence over assuming that every MathJax or LaTeX macro is available.

## Hyphen adjacency follow-up

The user clarified that the suspected punctuation was a hyphen. [HYPHENS.md](HYPHENS.md) tests each direction in matched headings and prose, with ASCII hyphen-minus, Unicode hyphen, nonbreaking hyphen, en dash, em dash, and Unicode minus sign. In all six variants, math followed by the punctuation and a word renders on GitHub. A word followed by the punctuation immediately before the opening math delimiter does not render. Putting that combination on both sides also fails. These failures occur in ordinary prose as well as headings. Adding whitespace before the opening math delimiter restores rendering in the tested control.

The installed VS Code parser renders all 18 hyphen/dash adjacency cases and their prose matches. The control with ordinary letters touching both dollar delimiters fails in both renderers. The formula containing an internal subtraction sign renders in both. Thus this observed GitHub failure depends on adjacency before the opening delimiter; it is not specific to headings or to the ASCII hyphen.

## Spaced hyphen prefix follow-up

Checked December 19, 2026 against the [spaced hyphen prefix probe](https://github.com/yumichael/markdown-math/blob/cb9b277a46a70fec21c002154529c4a1d6e5d148/probes/SPACED_HYPHENS.md). GitHub’s rendered file preview was inspected visually in Chrome and its accessible math elements were checked. The local comparison generated HTML using the project's pinned markdown-it 14.3.3, VS Code math plugin 1.1.2, and KaTeX 0.19.1; the VS Code preview UI was not inspected.

| Source | GitHub rendered file | Pinned local reference (generated HTML) |
| --- | --- | --- |
| `pre-$k$` | Remains literal | Renders |
| `pre- $k$` | Renders | Renders |
| `pre-$k$-post` | Remains literal | Renders |
| `pre- $k$-post` | Renders | Renders |
| `$k$-post` | Renders | Renders |

The space after the prefix hyphen is sufficient in both tested spaced forms. The hyphen remains visible, the variable renders as math, and a following hyphen can directly follow the closing dollar delimiter.

## Local reference revalidation

On December 19, 2026, the project's pinned markdown-it reference was upgraded from 14.3.3 to 15.1.1 with the same VS Code math plugin 1.1.2 and KaTeX 0.19.1. All automated compatibility fixtures in both validation modes, the spaced hyphen HTML rendering regression, the documentation checks, and the Git package installation test passed. This is a local automated revalidation; the earlier GitHub and VS Code rendering observations retain their original versions and methods.
