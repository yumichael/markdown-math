import { displayMathExpect, inlineMathExpect, makeCase, nonMathExpect } from './helpers.mjs';

const suite = 'delimiters';

export function buildDelimitersCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // Positive controls & basic inline/display delimiters
  add({
    id: 'delim.inline.basic',
    title: 'Basic inline dollar delimiters in prose',
    source: 'Take $x^2+\\alpha$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'α'] }),
    policy: { kind: 'observed', rules: [] },
  });
  add({
    id: 'delim.inline.single-var',
    title: 'Single variable inline math',
    source: 'Let $x$ be real.',
    expect: inlineMathExpect({ textContains: ['x'] }),
    policy: { kind: 'observed', rules: [] },
  });
  add({
    id: 'delim.inline.tau',
    title: 'Inline math with tau constant',
    source: 'The full turn is $\\tau = 2\\eta$.',
    expect: inlineMathExpect({ textContains: ['τ', '2', 'η'] }),
  });
  add({
    id: 'delim.display.block-basic',
    title: 'Top-level display math block',
    source: '$$\nx^2+\\alpha\n$$',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'α'] }),
    policy: { kind: 'observed', rules: [] },
  });
  add({
    id: 'delim.display.block-sum',
    title: 'Top-level display math with sum and fraction',
    source: '$$\n\\sum_{j=1}^{n}j=\\frac{n(n+1)}{2}\n$$',
    expect: displayMathExpect({ mathmlTags: ['mfrac'], textContains: ['∑', 'n', '2'] }),
  });
  add({
    id: 'delim.display.same-line',
    title: 'Single-line display delimiters',
    source: '$$x^2$$',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });
  add({
    id: 'delim.display.inline-in-prose',
    title: 'Double dollar embedded inside a paragraph',
    source: 'Before $$x^2+\\tau$$ after.',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'observed', rules: ['display-boundaries'] },
  });
  add({
    id: 'delim.display.multiline-formula',
    title: 'Display block with multiline expression',
    source: '$$\na + b\n= c + d\n$$',
    expect: displayMathExpect({ textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'delim.display.blank-line-inside',
    title: 'Display block with blank line inside formula',
    source: '$$\nx^2\n\n+\\tau\n$$',
    expect: displayMathExpect({ textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'observed', rules: ['display-boundaries'] },
  });
  add({
    id: 'delim.display.indented-2',
    title: 'Display block indented by two spaces',
    source: '  $$\n  x^2+\\tau\n  $$',
    expect: displayMathExpect({ textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });
  add({
    id: 'delim.display.opening-same-line',
    title: 'Display block with formula on opening delimiter line',
    source: '$$x^2 + \\tau\n$$',
    expect: displayMathExpect({ textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });
  add({
    id: 'delim.display.closing-same-line',
    title: 'Display block with formula on closing delimiter line',
    source: '$$\nx^2 + \\tau$$',
    expect: displayMathExpect({ textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });
  add({
    id: 'delim.display.tight-prose-before',
    title: 'Display block immediately after prose without blank line',
    source: 'Consider the value:\n$$\nx^2 + \\tau\n$$',
    expect: displayMathExpect({ textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'observed', rules: ['display-boundaries'] },
  });
  add({
    id: 'delim.display.tight-prose-after',
    title: 'Display block immediately followed by prose without blank line',
    source: '$$\nx^2 + \\tau\n$$\nwhere $x > 0$.',
    expect: { mathCount: 2, display: ['display', 'inline'], textContains: ['τ', 'x'] },
    policy: { kind: 'observed', rules: ['display-boundaries'] },
  });

  // Interior whitespace inside inline delimiters
  const wsVariants = [
    ['spaces-both', '$ x $', 'Both leading and trailing ASCII space', { kind: 'observed', rules: ['delimiters'] }],
    ['space-leading', '$ x$', 'Leading ASCII space inside inline delimiters', { kind: 'observed', rules: ['delimiters'] }],
    ['space-trailing', '$x $', 'Trailing ASCII space inside inline delimiters', { kind: 'convention', rules: ['inline-style'] }],
    ['spaces-expr', '$ x^2 + \\tau $', 'Spaces around multi-token inline expression', { kind: 'observed', rules: ['delimiters'] }],
    ['tab-leading', '$\tx$', 'Leading tab inside inline delimiters', { kind: 'observed', rules: ['delimiters'] }],
    ['tab-trailing', '$x\t$', 'Trailing tab inside inline delimiters'],
    ['nbsp-leading', '$\u00A0x$', 'Leading nonbreaking space inside inline delimiters'],
    ['nbsp-trailing', '$x\u00A0$', 'Trailing nonbreaking space inside inline delimiters'],
    ['thin-space-leading', '$\u2009x$', 'Leading thin space inside inline delimiters'],
    ['en-space-both', '$\u2002x\u2002$', 'En spaces inside inline delimiters'],
    ['internal-tab', '$x\t+\ty$', 'Internal tabs inside inline math'],
    ['internal-nbsp', '$x\u00A0+\u00A0y$', 'Internal nonbreaking spaces inside inline math'],
  ];
  for (const [slug, src, title, policy] of wsVariants) {
    add({
      id: `delim.ws.${slug}`,
      title,
      source: `Value: ${src}.`,
      expect: inlineMathExpect({ textContains: ['x'] }),
      policy,
    });
  }

  // Empty & whitespace-only expressions
  add({
    id: 'delim.empty.double-dollar',
    title: 'Empty double-dollar token in prose',
    source: 'Empty: $$ here.',
    expect: nonMathExpect(),
    policy: { kind: 'convention', rules: ['inline-style'] },
  });
  add({
    id: 'delim.empty.single-space',
    title: 'Single space between dollar signs',
    source: 'Empty: $ $ here.',
    expect: nonMathExpect(),
    policy: { kind: 'convention', rules: ['inline-style'] },
  });
  add({
    id: 'delim.empty.display-block',
    title: 'Empty display block delimiters',
    source: '$$\n\n$$',
    expect: nonMathExpect(),
    policy: { kind: 'convention', rules: ['display-style'] },
  });

  // Alternative delimiters
  add({
    id: 'delim.alt.github-backtick',
    title: 'GitHub backtick-in-dollar inline syntax',
    source: '$`x^2`$',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'], textNotContains: ['`'] }),
    policy: { kind: 'convention', rules: ['inline-style'] },
  });
  add({
    id: 'delim.alt.github-backtick-spaces',
    title: 'GitHub backtick-in-dollar with interior spaces',
    source: 'Value: $` x^2 + \\tau `$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'τ'], textNotContains: ['`'] }),
    policy: { kind: 'convention', rules: ['inline-style'] },
  });
  add({
    id: 'delim.alt.parens',
    title: 'LaTeX parenthesis inline delimiters',
    source: '\\(x^2\\)',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: ['delimiters'] },
  });
  add({
    id: 'delim.alt.brackets-inline',
    title: 'LaTeX bracket display delimiters on one line',
    source: '\\[x^2\\]',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'observed', rules: ['delimiters'] },
  });
  add({
    id: 'delim.alt.brackets-multiline',
    title: 'LaTeX bracket display delimiters across lines',
    source: '\\[\nx^2+\\alpha\n\\]',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'α'] }),
    policy: { kind: 'observed', rules: ['delimiters'] },
  });
  add({
    id: 'delim.alt.fenced-math',
    title: 'Backtick fenced math block',
    source: '```math\nx^2\n```',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });
  add({
    id: 'delim.alt.fenced-math-tilde',
    title: 'Tilde fenced math block',
    source: '~~~math\nx^2 + \\tau\n~~~',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });
  add({
    id: 'delim.alt.fenced-math-four-backticks',
    title: 'Four-backtick fenced math block',
    source: '````math\nx^2 + \\tau\n````',
    expect: displayMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] }),
    policy: { kind: 'convention', rules: ['display-style'] },
  });

  // Multiline inline math
  add({
    id: 'delim.multiline.inline-basic',
    title: 'Multiline inline math expression',
    source: '$x\n+y$',
    expect: inlineMathExpect({ textContains: ['x', 'y'] }),
    policy: { kind: 'convention', rules: ['inline-style'] },
  });
  add({
    id: 'delim.multiline.inline-prose',
    title: 'Multiline inline math wrapped mid-sentence',
    source: 'Consider the sum $a + b\n+ c + d$ in prose.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c', 'd'] }),
    policy: { kind: 'observed', rules: ['delimiters'] },
  });
  add({
    id: 'delim.multiline.inline-three-lines',
    title: 'Three-line inline math expression',
    source: 'Sum $a\n+ b\n+ c$.',
    expect: inlineMathExpect({ textContains: ['a', 'b', 'c'] }),
  });

  // Consecutive & multiple expressions
  add({
    id: 'delim.consecutive.adjacent',
    title: 'Directly adjacent inline expressions',
    source: 'Pair: $x$$y$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], textContains: ['x', 'y'] },
  });
  add({
    id: 'delim.consecutive.spaced',
    title: 'Space-separated consecutive inline expressions',
    source: 'Pair: $x$ $y$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], textContains: ['x', 'y'] },
  });
  add({
    id: 'delim.consecutive.comma',
    title: 'Comma-separated consecutive inline expressions',
    source: 'Pair: $x$,$y$.',
    expect: { mathCount: 2, display: ['inline', 'inline'], textContains: ['x', 'y'] },
  });
  add({
    id: 'delim.consecutive.comma-space',
    title: 'Comma-space separated consecutive inline expressions',
    source: 'Triple: $x$, $y$, $z$.',
    expect: { mathCount: 3, display: ['inline', 'inline', 'inline'], textContains: ['x', 'y', 'z'] },
  });
  add({
    id: 'delim.consecutive.many-in-paragraph',
    title: 'Five inline expressions in one paragraph',
    source: 'Let $a=1$, $b=2$, $c=3$, $d=4$, and $e=a+b+c+d$.',
    expect: { mathCount: 5, display: ['inline', 'inline', 'inline', 'inline', 'inline'], textContains: ['a', 'e'] },
  });
  add({
    id: 'delim.consecutive.two-displays',
    title: 'Two consecutive display blocks separated by blank line',
    source: '$$\na = 1\n$$\n\n$$\nb = 2\n$$',
    expect: { mathCount: 2, display: ['display', 'display'], textContains: ['a', 'b'] },
  });
  add({
    id: 'delim.consecutive.two-displays-tight',
    title: 'Two consecutive display blocks without blank line',
    source: '$$\na = 1\n$$\n$$\nb = 2\n$$',
    expect: { mathCount: 2, display: ['display', 'display'], textContains: ['a', 'b'] },
  });
  add({
    id: 'delim.consecutive.inline-then-display-then-inline',
    title: 'Inline math before and after display block',
    source: 'Take $x > 0$.\n\n$$\ny = x^2\n$$\n\nThen $y > 0$.',
    expect: { mathCount: 3, display: ['inline', 'display', 'inline'], textContains: ['x', 'y'] },
  });

  // Unmatched / unclosed delimiters (isolated files so they cannot bleed into other cases)
  add({
    id: 'delim.unclosed.inline-open',
    title: 'Unclosed opening inline dollar delimiter',
    source: '$x',
    expect: nonMathExpect(),
    policy: { kind: 'regression', rules: ['delimiters'] },
    isolatedFile: 'unclosed-inline-open',
  });
  add({
    id: 'delim.unclosed.inline-close',
    title: 'Stray closing inline dollar delimiter',
    source: 'x$',
    expect: nonMathExpect(),
    isolatedFile: 'unclosed-inline-close',
  });
  add({
    id: 'delim.unclosed.inline-three-dollars',
    title: 'Three dollar signs on one line',
    source: 'Take $a$ and $b.',
    expect: inlineMathExpect({ textContains: ['a'] }),
    isolatedFile: 'unclosed-inline-three',
  });
  add({
    id: 'delim.unclosed.display-open',
    title: 'Unclosed opening display delimiter',
    source: '$$\nx^2 + \\tau',
    expect: nonMathExpect(),
    policy: { kind: 'observed', rules: ['delimiters'] },
    isolatedFile: 'unclosed-display-open',
  });

  return cases;
}
