import { inlineMathExpect, makeCase, nonMathExpect } from './helpers.mjs';

const suite = 'false-positives';

export function buildFalsePositivesCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // 1. Currency amounts
  const currency = [
    ['single', 'The ticket costs $5.', 'Single currency amount'],
    ['two-same-line', 'Prices range from $5 to $10.', 'Two currency amounts on one line'],
    ['decimals', 'Between $5.00 and $10.50 total.', 'Two decimal currency amounts'],
    ['commas', 'Budget is $1,000 to $2,500.', 'Two comma-formatted currency amounts'],
    ['parens', 'Discount ($5) or ($10).', 'Parenthesized currency amounts'],
    ['prefix-code', 'Costs US$5 or CA$10.', 'Currency codes touching dollar signs'],
    ['range-hyphen', 'Cost is $5-$10.', 'Hyphenated currency range'],
    ['escaped-single', 'Costs \\$5 today.', 'Escaped single currency amount'],
    ['escaped-pair', 'Costs \\$5 to \\$10.', 'Escaped currency pair'],
    ['escaped-then-math', 'Costs \\$5; take $x^2$.', 'Escaped currency followed by real math'],
  ];
  for (const [slug, src, title] of currency) {
    const isMixed = slug === 'escaped-then-math';
    add({
      id: `fp.currency.${slug}`,
      title,
      source: src,
      expect: isMixed
        ? inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] })
        : nonMathExpect(),
      policy: isMixed ? { kind: 'regression', rules: [] } : undefined,
    });
  }

  // 2. Shell variables & commands
  const shell = [
    ['single-var', 'Echo $HOME in shell.', 'Single shell environment variable'],
    ['two-vars', 'Set $PATH and $USER carefully.', 'Two shell variables on one line'],
    ['braced-vars', 'Use ${HOME} and ${USER}.', 'Two braced shell variables'],
    ['cmd-sub', 'Run $(echo hi) and $(pwd).', 'Two shell command substitutions'],
    ['positional', 'Args $1 and $2 are passed.', 'Positional shell parameters'],
    ['prompt-two', 'Run $ ls and $ pwd.', 'Two shell prompts with spaces'],
  ];
  for (const [slug, src, title] of shell) {
    add({
      id: `fp.shell.${slug}`,
      title,
      source: src,
      expect: nonMathExpect(),
    });
  }

  // 3. Escaped math delimiters
  add({
    id: 'fp.escaped.inline-both',
    title: 'Both inline dollar delimiters escaped',
    source: 'Literal \\$x^2\\$ in prose.',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.escaped.open-only',
    title: 'Opening dollar escaped before unescaped closing dollar',
    source: 'Literal \\$x$ in prose.',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.escaped.double-dollar',
    title: 'Escaped double dollar delimiters',
    source: '\\$\\$x^2\\$\\$',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.escaped.double-backslash-before-dollar',
    title: 'Escaped backslash immediately before inline math',
    source: 'Path \\\\$x^2$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
  });

  // 4. Inline code spans
  add({
    id: 'fp.code.inline-single-tick',
    title: 'Inline code span containing dollar math',
    source: 'Code span: `$x^2+\\alpha$`.',
    expect: nonMathExpect({ container: 'code' }),
  });
  add({
    id: 'fp.code.inline-display-dollars',
    title: 'Inline code span containing display dollar delimiters',
    source: 'Use `$$x^2$$` literally.',
    expect: nonMathExpect({ container: 'code' }),
  });
  add({
    id: 'fp.code.inline-double-tick',
    title: 'Double-backtick code span containing backtick and dollar math',
    source: 'Use `$x$`, ``code `$y$` ``, and `\\(z\\)`.',
    expect: nonMathExpect({ container: 'code' }),
    policy: { kind: 'regression', rules: [] },
  });
  add({
    id: 'fp.code.inline-triple-tick',
    title: 'Triple-backtick inline code span containing dollar math',
    source: 'Sample ``` `$x^2$` ``` here.',
    expect: nonMathExpect({ container: 'code' }),
  });
  add({
    id: 'fp.code.inline-mixed-with-real-math',
    title: 'Inline code span next to real inline math',
    source: 'Compare `$x^2$` with $x^2$.',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['x', '2'] }),
  });

  // 5. Fenced code blocks across languages
  const fences = [
    ['plain', '```\n$x^2 + \\tau$\n$$\ny^2\n$$\n```', 'Plain fenced code block'],
    ['python', '```python\ncost = "$5 + $10"\nexpr = "$x^2$"\n```', 'Python fenced code block'],
    ['bash', '```bash\necho "$HOME $USER"\n```', 'Bash fenced code block'],
    ['javascript', '```javascript\nconst s = `$x^2$ ${y}`;\n```', 'JavaScript fenced code block'],
    ['latex', '```latex\n$x^2 + \\tau$\n$$\n\\frac{a}{b}\n$$\n```', 'LaTeX fenced code block'],
    ['tex', '```tex\n$x^2 + \\tau$\n```', 'TeX fenced code block'],
    ['markdown', '```markdown\nTake $x^2$.\n```', 'Markdown fenced code block'],
    ['math-example', '```math-example\n$x$\n```', 'Non-math info string starting with math-'],
    ['tilde-plain', '~~~\n$x^2 + \\tau$\n~~~', 'Tilde fenced code block'],
  ];
  for (const [slug, src, title] of fences) {
    add({
      id: `fp.fence.${slug}`,
      title,
      source: src,
      expect: nonMathExpect({ container: 'pre' }),
      policy: slug === 'math-example' ? { kind: 'regression', rules: [] } : undefined,
    });
  }

  // 6. Indented code block
  add({
    id: 'fp.indented-code',
    title: 'Four-space indented code block containing math',
    source: '    $x^2 + \\tau$\n    $$y^2$$',
    expect: nonMathExpect({ container: 'pre' }),
  });

  // 7. Raw HTML blocks & comments
  add({
    id: 'fp.html.code-tag',
    title: 'Raw HTML code tag containing dollar math',
    source: 'Literal <code>$x^2$</code> tag.',
    expect: nonMathExpect({ container: 'code' }),
    policy: { kind: 'regression', rules: [] },
  });
  add({
    id: 'fp.html.pre-tag',
    title: 'Raw HTML pre tag containing dollar math',
    source: '<pre>\n$x^2 + \\tau$\n</pre>',
    expect: nonMathExpect({ container: 'pre' }),
  });
  add({
    id: 'fp.html.comment',
    title: 'HTML comment containing math',
    source: '<!-- $x^2 + \\tau$ -->',
    expect: nonMathExpect({ stripped: true }),
  });
  add({
    id: 'fp.html.comment-inline',
    title: 'Inline HTML comment containing math inside prose',
    source: 'Visible <!-- $x^2$ --> text.',
    expect: nonMathExpect(),
    policy: { kind: 'regression', rules: [] },
  });

  // 8. Ordinary prose with multiple dollar signs (potential accidental pairing)
  add({
    id: 'fp.prose.currency-words-between',
    title: 'Two currency signs separated by words',
    source: 'We spent $5 on tea and $10 on coffee.',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.prose.dollar-at-line-ends',
    title: 'Two bare dollar signs separated by prose',
    source: 'Symbol $ denotes currency, and $ appears again.',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.prose.regex-anchors',
    title: 'Regex end-of-line anchors in prose',
    source: 'Match foo$ and bar$ at end of line.',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.prose.url-query-dollars',
    title: 'Bare URL containing dollar signs',
    source: 'See https://example.com/?a=$1&b=$2 for details.',
    expect: nonMathExpect(),
  });
  add({
    id: 'fp.prose.currency-and-math-same-line',
    title: 'Unescaped currency followed by real math on same line',
    source: 'It costs $5 when $x=1$.',
    expect: inlineMathExpect({ textContains: ['x', '1'] }),
  });

  return cases;
}
