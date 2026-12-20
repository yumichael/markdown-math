import { displayMathExpect, inlineMathExpect, makeCase } from './helpers.mjs';

const suite = 'collisions';

export function buildCollisionsCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // 1. Pipes in tables vs prose
  add({
    id: 'col.pipe.table-raw-abs',
    title: 'Unescaped raw pipes for absolute value in table cell',
    source: '| Quantity |\n| --- |\n| $|x|$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x'] }),
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'col.pipe.table-raw-mid',
    title: 'Unescaped raw pipe between operands in table cell',
    source: '| Quantity |\n| --- |\n| $a|b$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['a', 'b'] }),
    policy: { kind: 'observed', rules: ['MATH001'] },
  });
  add({
    id: 'col.pipe.table-escaped',
    title: 'Markdown-escaped pipe inside table math',
    source: '| Quantity |\n| --- |\n| $a\\|b$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['a', 'b'] }),
    policy: { kind: 'convention', rules: ['MATH010'] },
  });
  add({
    id: 'col.pipe.table-double-escaped',
    title: 'Double-escaped norm pipe inside table math',
    source: '| Norm |\n| --- |\n| $\\|x\\|$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x'] }),
    policy: { kind: 'convention', rules: ['MATH010'] },
  });
  add({
    id: 'col.pipe.table-lvert-rvert',
    title: 'Safe lvert/rvert commands in table cell',
    source: '| Abs |\n| --- |\n| $\\lvert x\\rvert$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x'] }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'col.pipe.table-mid',
    title: 'Safe mid command in table cell',
    source: '| Div |\n| --- |\n| $a\\mid b$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['a', 'b'] }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'col.pipe.table-double-vert',
    title: 'Safe lVert/rVert norm commands in table cell',
    source: '| Norm |\n| --- |\n| $\\lVert x\\rVert$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x'] }),
  });
  add({
    id: 'col.pipe.table-set-builder',
    title: 'Set-builder notation with mid in table cell',
    source: '| Set |\n| --- |\n| $\\{x \\in \\mathbb{Z} \\mid x > 0\\}$ |',
    expect: inlineMathExpect({ container: 'table', tableRows: 1, tableCols: 1, textContains: ['x', '0'] }),
  });
  add({
    id: 'col.pipe.prose-abs',
    title: 'Raw pipes for absolute value in ordinary prose',
    source: 'Norm $|x| + |y|$.',
    expect: inlineMathExpect({ textContains: ['x', 'y'] }),
  });
  add({
    id: 'col.pipe.prose-norm',
    title: 'Escaped norm pipes in ordinary prose',
    source: 'Norm $\\|x\\|_2$.',
    expect: inlineMathExpect({ mathmlTags: ['msub'], textContains: ['x', '2'] }),
  });

  // 2. Underscores (subscripts vs Markdown emphasis)
  add({
    id: 'col.underscore.two-subscripts',
    title: 'Two subscripts in one inline expression',
    source: 'Sum $a_n + b_n$.',
    expect: inlineMathExpect({ mathmlTags: ['msub'], textContains: ['a', 'n', 'b'] }),
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'col.underscore.two-subscripts-no-spaces',
    title: 'Two subscripts without spaces in inline math',
    source: 'Sum $a_1+b_2$.',
    expect: inlineMathExpect({ mathmlTags: ['msub'], textContains: ['a', '1', 'b', '2'] }),
  });
  add({
    id: 'col.underscore.nested-subscripts',
    title: 'Nested subscripts with multiple underscores',
    source: 'Indexed $x_{i_1} + y_{j_2}$.',
    expect: inlineMathExpect({ mathmlTags: ['msub'], textContains: ['x', 'i', '1', 'y', 'j', '2'] }),
  });
  add({
    id: 'col.underscore.escaped-in-text',
    title: 'Escaped underscores inside text command',
    source: 'Identifier $\\text{foo\\_bar\\_baz}$.',
    expect: inlineMathExpect({ textContains: ['foo', 'bar', 'baz'] }),
  });
  add({
    id: 'col.underscore.across-two-formulas',
    title: 'Single subscript in each of two formulas on one line',
    source: 'Compare $a_1$ and $b_2$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], mathmlTags: ['msub'], textContains: ['a', 'b'] },
  });
  add({
    id: 'col.underscore.double-in-display',
    title: 'Multiple underscores in display math',
    source: '$$\na_{i,j} + b_{j,k} = c_{i,k}\n$$',
    expect: displayMathExpect({ mathmlTags: ['msub'], textContains: ['a', 'b', 'c'] }),
  });
  add({
    id: 'col.underscore.around-math-and-inside',
    title: 'Prose underscores before/after a formula containing subscripts',
    source: 'Keep _note_ before $a_1 + b_2$ and _note_ after.',
    expect: inlineMathExpect({ mathmlTags: ['msub'], textContains: ['a', 'b'] }),
  });

  // 3. Asterisks (multiplication/conjugate vs Markdown emphasis)
  add({
    id: 'col.star.two-multiplications',
    title: 'Two asterisks inside inline math',
    source: 'Product $a * b * c$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c'] }),
  });
  add({
    id: 'col.star.tight-multiplications',
    title: 'Tight asterisks without spaces inside inline math',
    source: 'Product $a*b*c$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c'] }),
  });
  add({
    id: 'col.star.superscript-conjugates',
    title: 'Two superscript asterisks (conjugates/adjoints)',
    source: 'Adjoint $A^* + B^*$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['A', 'B'] }),
  });
  add({
    id: 'col.star.double-asterisk',
    title: 'Double asterisk pairs inside inline math',
    source: 'Dual $V^{**} + W^{**}$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['V', 'W'] }),
  });
  add({
    id: 'col.star.across-two-formulas',
    title: 'Single asterisk in each of two formulas on one line',
    source: 'Compare $a^*$ and $b^*$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], mathmlTags: ['msup'], textContains: ['a', 'b'] },
  });
  add({
    id: 'col.star.ast-command',
    title: 'Safe ast command instead of literal asterisk',
    source: 'Convolution $f \\ast g \\ast h$.',
    expect: inlineMathExpect({ textContains: ['f', 'g', 'h'] }),
  });

  // 4. Backslashes & Markdown escape collisions
  add({
    id: 'col.bslash.braces',
    title: 'Escaped braces for set notation in inline math',
    source: 'Set $\\{1, 2, 3\\}$.',
    expect: inlineMathExpect({ textContains: ['{', '1', '2', '3', '}'] }),
  });
  add({
    id: 'col.bslash.braces-display',
    title: 'Escaped braces in display math',
    source: '$$\nS = \\{x \\in \\mathbb{Z} : x^2 < 9\\}\n$$',
    expect: displayMathExpect({ textContains: ['{', 'x', '9', '}'] }),
  });
  add({
    id: 'col.bslash.percent',
    title: 'Escaped percent sign inside math',
    source: 'Rate $50\\% + 25\\%$.',
    expect: inlineMathExpect({ textContains: ['50', '%', '25'] }),
  });
  add({
    id: 'col.bslash.dollar-inside-math',
    title: 'Escaped dollar sign inside math expression',
    source: 'Price $\\$5 + \\$10$.',
    expect: inlineMathExpect({ textContains: ['$', '5', '10'] }),
  });
  add({
    id: 'col.bslash.ampersand-inside-math',
    title: 'Escaped ampersand inside math',
    source: 'Logic $P \\& Q$.',
    expect: inlineMathExpect({ textContains: ['P', '&', 'Q'] }),
  });
  add({
    id: 'col.bslash.hash-inside-math',
    title: 'Escaped hash sign inside math',
    source: 'Cardinality $\\# S = n$.',
    expect: inlineMathExpect({ textContains: ['#', 'S', 'n'] }),
  });
  add({
    id: 'col.bslash.backslash-command',
    title: 'Set difference using backslash command',
    source: 'Difference $A \\setminus B$ and $A \\backslash B$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], textContains: ['A', 'B'] },
  });
  add({
    id: 'col.bslash.spacing-commands',
    title: 'Backslash spacing commands',
    source: 'Spaced $a\\,b\\:c\\;d\\!e\\ f$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c', 'd', 'e', 'f'] }),
  });
  add({
    id: 'col.bslash.double-backslash-inline',
    title: 'Double backslash inside inline math',
    source: 'Matrix $\\begin{smallmatrix}a&b\\\\c&d\\end{smallmatrix}$.',
    expect: inlineMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
    policy: { kind: 'observed', rules: ['MATH004'] },
  });

  // 5. Angle brackets & HTML tag collisions
  add({
    id: 'col.html.less-than-spaced',
    title: 'Spaced less-than inequality',
    source: 'Bound $a < b$.',
    expect: inlineMathExpect({ textContains: ['a', '<', 'b'] }),
  });
  add({
    id: 'col.html.less-than-tight',
    title: 'Unspaced less-than inequality',
    source: 'Bound $a<b$.',
    expect: inlineMathExpect({ textContains: ['a', '<', 'b'] }),
  });
  add({
    id: 'col.html.compound-inequality',
    title: 'Less-than and greater-than in one formula',
    source: 'Order $a < b > c$.',
    expect: inlineMathExpect({ textContains: ['a', '<', 'b', '>', 'c'] }),
  });
  add({
    id: 'col.html.tight-tag-lookalike',
    title: 'Tight angle brackets resembling an HTML tag',
    source: 'Order $a<b$ and $c>d$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], textContains: ['a', 'b', 'c', 'd'] },
  });
  add({
    id: 'col.html.tag-inside-math',
    title: 'HTML-tag-like <x> inside inline math',
    source: 'Bracket $<x> + <y>$.',
    expect: inlineMathExpect({ textContains: ['x', 'y'] }),
  });
  add({
    id: 'col.html.em-tag-inside-math',
    title: 'Valid HTML tag name <em> inside inline math',
    source: 'Variables $a<em>b$.',
    expect: inlineMathExpect({ textContains: ['a', 'e', 'm', 'b'] }),
    isolatedFile: 'collisions-html-em',
  });
  add({
    id: 'col.html.lt-gt-commands',
    title: 'Safe lt and gt LaTeX commands',
    source: 'Order $a \\lt b \\gt c$.',
    expect: inlineMathExpect({ textContains: ['a', '<', 'b', '>', 'c'] }),
  });
  add({
    id: 'col.html.langle-rangle',
    title: 'Safe langle and rangle inner product',
    source: 'Inner product $\\langle x, y \\rangle$.',
    expect: inlineMathExpect({ textContains: ['x', 'y'] }),
  });
  add({
    id: 'col.html.comment-lookalike',
    title: 'HTML comment-like sequence inside inline math',
    source: 'Bound $a<!--b-->c$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c'] }),
    isolatedFile: 'collisions-html-comment',
  });

  // 6. Ampersands & HTML entities
  add({
    id: 'col.entity.amp-literal',
    title: 'HTML entity text inside inline math',
    source: 'Entity $a &amp; b$.',
    expect: inlineMathExpect({ textContains: ['a', 'b'] }),
  });
  add({
    id: 'col.entity.lt-literal',
    title: 'HTML lt entity inside inline math',
    source: 'Entity $a &lt; b$.',
    expect: inlineMathExpect({ textContains: ['a', 'b'] }),
  });

  // 7. Backticks inside math
  add({
    id: 'col.backtick.single-inside',
    title: 'Single backtick inside dollar math',
    source: 'Grave $a`b$.',
    expect: inlineMathExpect({ textContains: ['a', 'b'] }),
    policy: { kind: 'regression', rules: ['MATH005'] },
  });
  add({
    id: 'col.backtick.pair-inside',
    title: 'Paired backticks inside dollar math',
    source: 'Backticks $x + `y`$.',
    expect: inlineMathExpect({ textContains: ['x', 'y'] }),
  });
  add({
    id: 'col.backtick.latex-open-quote',
    title: 'LaTeX double backtick quotes inside text in math',
    source: "Text $\\text{``hi''}$.",
    expect: inlineMathExpect({ textContains: ['hi'] }),
  });

  // 8. Markdown block-syntax triggers inside display math
  add({
    id: 'col.block.setext-equals',
    title: 'Standalone equals line inside display math (Setext H1 trigger)',
    source: '$$\na + b\n=\nc + d\n$$',
    expect: displayMathExpect({ textContains: ['a', 'b', '=', 'c', 'd'], forbiddenContainer: 'h1' }),
  });
  add({
    id: 'col.block.setext-dashes',
    title: 'Standalone triple-dash line inside display math (Setext H2 / hr trigger)',
    source: '$$\na\n---\nb\n$$',
    expect: displayMathExpect({ textContains: ['a', 'b'], forbiddenContainer: 'h2' }),
  });
  add({
    id: 'col.block.list-dash',
    title: 'Leading hyphen-space line inside display math (list trigger)',
    source: '$$\na\n- b\n$$',
    expect: displayMathExpect({ textContains: ['a', 'b'], forbiddenContainer: 'ul' }),
  });
  add({
    id: 'col.block.blockquote-gt',
    title: 'Leading greater-than line inside display math (blockquote trigger)',
    source: '$$\na\n> b\n$$',
    expect: displayMathExpect({ textContains: ['a', 'b'], forbiddenContainer: 'blockquote' }),
  });
  add({
    id: 'col.block.heading-hash',
    title: 'Leading hash-space line inside display math (heading trigger)',
    source: '$$\n\\# x\n$$',
    expect: displayMathExpect({ textContains: ['#', 'x'], forbiddenContainer: 'h1' }),
  });

  // 9. Tildes, links, carets, macro hashes
  add({
    id: 'col.tilde.single-tie',
    title: 'Single tilde nonbreaking space inside math',
    source: 'Tie $a~b~c$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c'] }),
  });
  add({
    id: 'col.tilde.double-strike',
    title: 'Double tildes inside math (strikethrough trigger)',
    source: 'Tildes $a~~b~~c$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c'], forbiddenContainer: 'del, s' }),
  });
  add({
    id: 'col.tilde.across-two-formulas',
    title: 'Double tilde split across two formulas',
    source: 'Compare $a~~b$ and $c~~d$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], textContains: ['a', 'b', 'c', 'd'], forbiddenContainer: 'del, s' },
  });
  add({
    id: 'col.link-lookalike',
    title: 'Markdown link syntax inside inline math',
    source: 'Interval $[a](b)$.',
    expect: inlineMathExpect({ textContains: ['a', 'b'], forbiddenContainer: 'a' }),
  });
  add({
    id: 'col.autolink-lookalike',
    title: 'URL inside math text command',
    source: 'Path $\\text{https://example.com}$.',
    expect: inlineMathExpect({ textContains: ['example.com'], forbiddenContainer: 'a' }),
  });
  add({
    id: 'col.caret.nested-braced',
    title: 'Nested braced exponents in inline math',
    source: 'Tower $2^{2^n}$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['2', 'n'] }),
  });
  add({
    id: 'col.hash.macro-param',
    title: 'Hash parameter #1 in inline macro definition',
    source: 'Macro $\\newcommand{\\colSq}[1]{#1^2}\\colSq{x}$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
  });

  return cases;
}
