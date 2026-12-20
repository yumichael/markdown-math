import { displayMathExpect, inlineMathExpect, makeCase } from './helpers.mjs';

const suite = 'contexts';

export function buildContextsCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // Headings (all 6 ATX levels + Setext)
  for (let level = 1; level <= 6; level++) {
    add({
      id: `ctx.heading.h${level}`,
      title: `ATX level-${level} heading with inline math`,
      source: level === 2 ? '## Take $H$' : `${'#'.repeat(level)} Heading $x^2+\\alpha$`,
      expect: inlineMathExpect({
        container: `h${level}`,
        textContains: level === 2 ? ['H'] : ['x', '2', 'α'],
      }),
      policy: level === 2 ? { kind: 'convention', rules: ['MATH009'] } : undefined,
      historicalRef: level === 2 || level === 3 ? 'probes/README.md' : undefined,
    });
  }
  add({
    id: 'ctx.heading.h3-subscripts',
    title: 'Level-three heading with subscripts',
    source: '### Heading with subscripts $a_n+b_n$',
    expect: inlineMathExpect({ container: 'h3', mathmlTags: ['msub'], textContains: ['a', 'n', 'b'] }),
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.heading.setext-h1',
    title: 'Setext level-one heading with inline math',
    source: 'Setext heading $x^2 + \\tau$\n===',
    expect: inlineMathExpect({ container: 'h1', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.heading.setext-h2',
    title: 'Setext level-two heading with inline math',
    source: 'Setext subheading $x^2 + \\tau$\n---',
    expect: inlineMathExpect({ container: 'h2', textContains: ['x', '2', 'τ'] }),
  });

  // Emphasis & inline formatting
  add({
    id: 'ctx.bold.star',
    title: 'Inline math inside asterisk bold span',
    source: '**Take $x^2$.**',
    expect: inlineMathExpect({ container: 'strong', mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.bold.underscore',
    title: 'Inline math inside underscore bold span',
    source: '__Take $x^2$.__',
    expect: inlineMathExpect({ container: 'strong', mathmlTags: ['msup'], textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.bold.math-only',
    title: 'Bold delimiters directly wrapping inline math',
    source: '**$x^2 + \\tau$**',
    expect: inlineMathExpect({ container: 'strong', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.italic.star',
    title: 'Inline math inside asterisk italic span',
    source: '*Take $x^2$.*',
    expect: inlineMathExpect({ container: 'em', mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: ['MATH006'] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.italic.underscore',
    title: 'Inline math inside underscore italic span',
    source: '_Take $x^2$._',
    expect: inlineMathExpect({ container: 'em', mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'regression', rules: ['MATH006'] },
  });
  add({
    id: 'ctx.italic.math-only',
    title: 'Italic delimiters directly wrapping inline math',
    source: '*$x^2 + \\tau$*',
    expect: inlineMathExpect({ container: 'em', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.italic.subscript-inside-underscore',
    title: 'Subscripted math inside underscore italic span',
    source: '_Formula $a_n + b_n$ here._',
    expect: inlineMathExpect({ container: 'em', textContains: ['a', 'n', 'b'] }),
  });
  add({
    id: 'ctx.bold-italic.star',
    title: 'Inline math inside bold-italic triple asterisk span',
    source: '***Take $x^2 + \\tau$.***',
    expect: inlineMathExpect({ container: 'strong', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.bold-italic.mixed',
    title: 'Inline math inside bold wrapping italic span',
    source: '**Bold and _italic $x^2$_**',
    expect: inlineMathExpect({ container: 'em', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.strikethrough',
    title: 'Inline math inside strikethrough span',
    source: '~~Take $x^2 + \\tau$.~~',
    expect: inlineMathExpect({ container: 'del, s', textContains: ['x', '2', 'τ'] }),
  });

  // Lists (unordered, nested, ordered, task, loose)
  add({
    id: 'ctx.list.unordered-nested',
    title: 'Unordered and nested unordered lists',
    source: '- Take $x^2$.\n  - Take $y^2$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], container: 'li', textContains: ['x', 'y'] },
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.list.ordered',
    title: 'Ordered list with inline math',
    source: '1. Take $x^2$.',
    expect: inlineMathExpect({ container: 'li', textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.list.ordered-nested',
    title: 'Nested ordered list with inline math',
    source: '1. Outer $x^2$.\n   1. Inner $\\nu_2(p)$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], container: 'li', textContains: ['x', 'ν'] },
  });
  add({
    id: 'ctx.list.task',
    title: 'Task list with inline math',
    source: '- [x] Checked $x^2 + \\tau$\n- [ ] Unchecked $a_n$',
    expect: { mathCount: 2, display: ['inline', 'inline'], container: 'li', textContains: ['τ', 'a'] },
  });
  add({
    id: 'ctx.list.display-indented',
    title: 'Display math indented inside list item',
    source: '- Item\n\n  $$\n  x^2\n  $$',
    expect: displayMathExpect({ container: 'li', mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: ['MATH007'] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.list.display-indented-4',
    title: 'Display math indented 4 spaces in ordered list item',
    source: '1. Item\n\n    $$\n    x^2 + \\tau\n    $$',
    expect: displayMathExpect({ container: 'li', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.list.display-same-line',
    title: 'Single-line display math inside list item',
    source: '- Item $$x^2 + \\tau$$',
    expect: displayMathExpect({ container: 'li', textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['MATH007'] },
  });

  // Blockquotes & GitHub admonitions
  add({
    id: 'ctx.blockquote.inline',
    title: 'Inline math in blockquote',
    source: '> Take $x^2$.',
    expect: inlineMathExpect({ container: 'blockquote', textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.blockquote.nested-inline',
    title: 'Inline math in nested blockquote',
    source: '> Outer $x^2$.\n>\n> > Inner $y^2 + \\tau$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], container: 'blockquote', textContains: ['x', 'y', 'τ'] },
  });
  add({
    id: 'ctx.blockquote.display',
    title: 'Display math inside blockquote',
    source: '> Formula:\n>\n> $$\n> x^2 + \\tau\n> $$',
    expect: displayMathExpect({ container: 'blockquote', textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['MATH007'] },
  });
  add({
    id: 'ctx.blockquote.display-same-line',
    title: 'Single-line display math inside blockquote',
    source: '> $$x^2 + \\tau$$',
    expect: displayMathExpect({ container: 'blockquote', textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['MATH007'] },
  });
  add({
    id: 'ctx.admonition.note-inline',
    title: 'Inline math in GitHub NOTE admonition',
    source: '> [!NOTE]\n> The period is $\\tau = 2\\eta$.',
    expect: inlineMathExpect({ textContains: ['τ', '2', 'η'] }),
  });
  add({
    id: 'ctx.admonition.warning-display',
    title: 'Display math in GitHub WARNING admonition',
    source: '> [!WARNING]\n>\n> $$\n> x^2 + \\tau\n> $$',
    expect: displayMathExpect({ textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['MATH007'] },
  });

  // Tables
  add({
    id: 'ctx.table.header-and-cells',
    title: 'Table header and body cells with inline math',
    source: '| $x^2$ | Condition |\n| --- | --- |\n| $\\lvert x\\rvert$ | $a\\mid b$ |',
    expect: {
      mathCount: 3,
      display: ['inline', 'inline', 'inline'],
      container: 'table',
      tableRows: 1,
      tableCols: 2,
      textContains: ['x', 'a', 'b'],
    },
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'ctx.table.aligned-columns',
    title: 'Table with left/center/right alignment and math',
    source: '| Left | Center | Right |\n| :--- | :---: | ---: |\n| $a_1$ | $b_2$ | $c_3$ |',
    expect: { mathCount: 3, container: 'table', tableRows: 1, tableCols: 3, textContains: ['a', 'b', 'c'] },
  });
  add({
    id: 'ctx.table.display-in-cell',
    title: 'Double-dollar math inside table cell',
    source: '| Cell |\n| --- |\n| $$x^2$$ |',
    expect: displayMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x', '2'] }),
    policy: { kind: 'convention', rules: ['MATH007'] },
  });

  // Links & images
  add({
    id: 'ctx.link.inline-label',
    title: 'Inline math inside Markdown link label',
    source: 'See [formula $x^2 + \\tau$](https://example.com).',
    expect: inlineMathExpect({ container: 'a', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.link.label-math-only',
    title: 'Link whose entire label is inline math',
    source: '[$x^2$](https://example.com)',
    expect: inlineMathExpect({ container: 'a', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.link.reference',
    title: 'Reference-style link containing inline math',
    source: 'See [result $x^2$][ctx-ref-1].\n\n[ctx-ref-1]: https://example.com',
    expect: inlineMathExpect({ container: 'a', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.link.url-with-dollars',
    title: 'Link URL containing dollar signs next to inline math',
    source: 'Visit [docs](https://example.com/$a$/$b$) for $x^2$.',
    expect: inlineMathExpect({ textContains: ['x', '2'] }),
  });

  // Footnotes (unique footnote IDs so GitHub's bottom <section class="footnotes"> maps back cleanly)
  add({
    id: 'ctx.footnote.inline',
    title: 'Inline math inside footnote definition',
    source: 'Statement with note[^fn-ctx-inline].\n\n[^fn-ctx-inline]: Footnote math $x^2 + \\tau$.',
    expect: inlineMathExpect({ footnoteId: 'fn-ctx-inline', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.footnote.display',
    title: 'Display math inside footnote definition',
    source: 'Display note[^fn-ctx-display].\n\n[^fn-ctx-display]:\n    $$\n    x^2 + \\tau\n    $$',
    expect: displayMathExpect({ footnoteId: 'fn-ctx-display', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.footnote.adjacent-to-math',
    title: 'Footnote reference immediately after inline math',
    source: 'Take $x^2$[^fn-ctx-adj].\n\n[^fn-ctx-adj]: Plain footnote text.',
    expect: inlineMathExpect({ textContains: ['x', '2'] }),
  });

  // HTML elements
  add({
    id: 'ctx.html.details-body',
    title: 'Inline math inside details body',
    source: '<details>\n<summary>Proof</summary>\n\nTake $x^2 + \\tau$.\n\n</details>',
    expect: inlineMathExpect({ container: 'details', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.html.details-display',
    title: 'Display math inside details body',
    source: '<details>\n<summary>Derivation</summary>\n\n$$\nx^2 + \\tau\n$$\n\n</details>',
    expect: displayMathExpect({ container: 'details', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.html.summary-inline',
    title: 'Inline math inside summary element',
    source: '<details>\n<summary>Case $x^2$</summary>\n\nBody.\n\n</details>',
    expect: inlineMathExpect({ container: 'summary', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.html.span-inline',
    title: 'Inline math inside inline HTML span',
    source: 'Text <span>formula $x^2$</span> end.',
    expect: inlineMathExpect({ container: 'span', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.html.sup-inline',
    title: 'Inline math inside HTML sup tag',
    source: 'Note<sup>$x$</sup>.',
    expect: inlineMathExpect({ container: 'sup', textContains: ['x'] }),
  });
  add({
    id: 'ctx.html.sub-inline',
    title: 'Inline math inside HTML sub tag',
    source: 'Base<sub>$n$</sub>.',
    expect: inlineMathExpect({ container: 'sub', textContains: ['n'] }),
  });
  add({
    id: 'ctx.html.div-block',
    title: 'Inline math inside HTML div with blank lines',
    source: '<div>\n\nInside div: $x^2 + \\tau$.\n\n</div>',
    expect: inlineMathExpect({ textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.html.table-raw',
    title: 'Inline math inside raw HTML table cell',
    source: '<table><tr><td>$x^2$</td></tr></table>',
    expect: inlineMathExpect({ container: 'table', textContains: ['x', '2'] }),
  });

  // High-value nesting combinations
  add({
    id: 'ctx.combo.bold-in-table',
    title: 'Math in bold text inside a table cell',
    source: '| Item |\n| --- |\n| **Value $x^2 + \\tau$** |',
    expect: inlineMathExpect({ container: 'strong', tableRows: 1, tableCols: 1, textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.italic-in-table',
    title: 'Math in italic text inside a table cell',
    source: '| Item |\n| --- |\n| *Value $x^2 + \\tau$* |',
    expect: inlineMathExpect({ container: 'em', tableRows: 1, tableCols: 1, textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.link-in-table',
    title: 'Math in link label inside a table cell',
    source: '| Link |\n| --- |\n| [see $x^2$](https://example.com) |',
    expect: inlineMathExpect({ container: 'a', tableRows: 1, tableCols: 1, textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.combo.bold-in-list',
    title: 'Math in bold text inside a list item',
    source: '- **Case $x^2 + \\tau$** holds.',
    expect: inlineMathExpect({ container: 'strong', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.italic-in-list',
    title: 'Math in italic text inside a list item',
    source: '- *Case $x^2 + \\tau$* holds.',
    expect: inlineMathExpect({ container: 'em', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.bold-in-blockquote',
    title: 'Math in bold text inside a blockquote',
    source: '> **Theorem ($x^2 \\ge 0$):** holds.',
    expect: inlineMathExpect({ container: 'strong', textContains: ['x', '2', '0'] }),
  });
  add({
    id: 'ctx.combo.italic-in-blockquote',
    title: 'Math in italic text inside a blockquote',
    source: '> *Note $x^2 \\ge 0$* holds.',
    expect: inlineMathExpect({ container: 'em', textContains: ['x', '2', '0'] }),
  });
  add({
    id: 'ctx.combo.list-in-blockquote',
    title: 'Inline math in list inside blockquote',
    source: '> - Item $x^2$\n> - Item $y^2$',
    expect: { mathCount: 2, display: ['inline', 'inline'], container: 'blockquote', textContains: ['x', 'y'] },
  });
  add({
    id: 'ctx.combo.blockquote-in-list',
    title: 'Inline math in blockquote inside list item',
    source: '- Item\n\n  > Quoted $x^2 + \\tau$.',
    expect: inlineMathExpect({ container: 'blockquote', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.bold-in-link',
    title: 'Math in bold text inside a link label',
    source: '[**result $x^2$**](https://example.com)',
    expect: inlineMathExpect({ container: 'strong', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.combo.link-in-bold',
    title: 'Math in link inside bold text',
    source: '**See [result $x^2$](https://example.com).**',
    expect: inlineMathExpect({ container: 'a', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.combo.bold-in-heading',
    title: 'Math in bold text inside heading',
    source: '## **Result $x^2$**',
    expect: inlineMathExpect({ container: 'h2', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.combo.italic-in-heading',
    title: 'Math in italic text inside heading',
    source: '## *Result $x^2$*',
    expect: inlineMathExpect({ container: 'h2', textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.combo.table-in-blockquote',
    title: 'Inline math in table inside blockquote',
    source: '> | Term |\n> | --- |\n> | $x^2 + \\tau$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.table-in-details',
    title: 'Inline math in table inside details block',
    source: '<details>\n<summary>Table</summary>\n\n| Term |\n| --- |\n| $x^2 + \\tau$ |\n\n</details>',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.strikethrough-in-table',
    title: 'Math in strikethrough inside table cell',
    source: '| Old |\n| --- |\n| ~~$x^2$~~ |',
    expect: inlineMathExpect({ container: 'del, s', tableRows: 1, tableCols: 1, textContains: ['x', '2'] }),
  });
  add({
    id: 'ctx.combo.bold-in-admonition',
    title: 'Math in bold text inside GitHub NOTE admonition',
    source: '> [!NOTE]\n> **Key bound $x^2 \\le \\tau$.**',
    expect: inlineMathExpect({ container: 'strong', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.italic-in-admonition',
    title: 'Math in italic text inside GitHub NOTE admonition',
    source: '> [!NOTE]\n> *Key bound $x^2 \\le \\tau$.*',
    expect: inlineMathExpect({ container: 'em', textContains: ['x', '2', 'τ'] }),
  });
  add({
    id: 'ctx.combo.nested-list-bold-subscripts',
    title: 'Subscripted math in bold inside nested list',
    source: '- Outer\n  - **Inner $a_n + b_n$**',
    expect: inlineMathExpect({ container: 'strong', mathmlTags: ['msub'], textContains: ['a', 'n', 'b'] }),
  });

  return cases;
}
