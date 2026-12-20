import { displayMathExpect, inlineMathExpect, makeCase } from './helpers.mjs';

const suite = 'environments';

export function buildEnvironmentsCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // 1. Matrix family (2x2 with standard \\ on single line & multiline)
  const matrixTypes = ['matrix', 'pmatrix', 'bmatrix', 'Bmatrix', 'vmatrix', 'Vmatrix'];
  for (const env of matrixTypes) {
    add({
      id: `env.${env.toLowerCase()}.${env === 'Bmatrix' ? 'upper-' : env === 'Vmatrix' ? 'upper-' : ''}2x2-single`,
      title: `${env} 2x2 on single line with \\\\`,
      source: `$$\n\\begin{${env}}a&b\\\\c&d\\end{${env}}\n$$`,
      expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
      policy: env === 'pmatrix' ? { kind: 'observed', rules: ['MATH004'] } : { kind: 'observed', rules: ['MATH004'] },
      historicalRef: env === 'pmatrix' ? 'probes/README.md' : undefined,
    });
    add({
      id: `env.${env.toLowerCase()}.${env === 'Bmatrix' ? 'upper-' : env === 'Vmatrix' ? 'upper-' : ''}2x2-multiline`,
      title: `${env} 2x2 multiline with \\\\`,
      source: `$$\n\\begin{${env}}\na & b \\\\\nc & d\n\\end{${env}}\n$$`,
      expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
    });
  }

  // Exact historical fixture case: 2x1 column pmatrix
  add({
    id: 'env.pmatrix.2x1-column',
    title: 'Column pmatrix 2x1 with \\\\',
    source: '$$\n\\begin{pmatrix}a\\\\b\\end{pmatrix}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 1 }, textContains: ['a', 'b'] }),
    policy: { kind: 'observed', rules: ['MATH004'] },
  });

  // 3x3 matrix
  add({
    id: 'env.pmatrix.3x3-multiline',
    title: '3x3 pmatrix with \\\\',
    source: '$$\n\\begin{pmatrix}\n1 & 0 & 0 \\\\\n0 & 1 & 0 \\\\\n0 & 0 & 1\n\\end{pmatrix}\n$$',
    expect: displayMathExpect({ mtable: { rows: 3, cols: 3 }, textContains: ['1', '0'] }),
  });

  // Smallmatrix inline
  add({
    id: 'env.smallmatrix.inline-2x2',
    title: 'Inline smallmatrix 2x2 with \\\\',
    source: 'Inline $\\begin{smallmatrix}a&b\\\\c&d\\end{smallmatrix}$.',
    expect: inlineMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });

  // Array environment
  add({
    id: 'env.array.2x2',
    title: 'Array environment with column alignment and \\\\',
    source: '$$\n\\begin{array}{cc}\na & b \\\\\nc & d\n\\end{array}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.array.with-hline',
    title: 'Array environment with vertical bar and hline',
    source: '$$\n\\begin{array}{c|c}\na & b \\\\\n\\hline\nc & d\n\\end{array}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });

  // 2. Row-separator variants on pmatrix (critical GitHub vs VS Code probe!)
  const rowSeps = [
    ['double-bslash-single', 'a&b\\\\c&d', 'Single-line \\\\'],
    ['double-bslash-multiline', 'a & b \\\\\nc & d', 'Multiline \\\\'],
    ['quad-bslash-single', 'a&b\\\\\\\\c&d', 'Single-line \\\\\\\\ (four backslashes)'],
    ['quad-bslash-multiline', 'a & b \\\\\\\\\nc & d', 'Multiline \\\\\\\\ (four backslashes)'],
    ['bslash-spacing-opt', 'a & b \\\\[4pt]\nc & d', 'Row break with optional [4pt] spacing'],
    ['quad-bslash-spacing-opt', 'a & b \\\\\\\\[4pt]\nc & d', 'Four-backslash row break with [4pt] spacing'],
    ['cr-single', 'a&b\\cr c&d', 'Single-line \\cr row separator'],
    ['cr-multiline', 'a & b \\cr\nc & d', 'Multiline \\cr row separator'],
    ['newline-single', 'a&b\\newline c&d', 'Single-line \\newline row separator'],
    ['trailing-bslash-space', 'a & b \\\\ \nc & d', 'Row break \\\\ followed by trailing space'],
  ];
  for (const [slug, body, title] of rowSeps) {
    add({
      id: `env.rowsep.pmatrix.${slug}`,
      title: `pmatrix row separator: ${title}`,
      source: `$$\n\\begin{pmatrix}\n${body}\n\\end{pmatrix}\n$$`,
      expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
    });
  }

  // 3. Alignment & display environments
  add({
    id: 'env.aligned.single-line',
    title: 'aligned 2-row equation on single line with \\\\',
    source: '$$\n\\begin{aligned}a+b&=c\\\\d+e&=f\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd', 'e', 'f'] }),
    policy: { kind: 'observed', rules: ['MATH004'] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'env.aligned.multiline-double-bslash',
    title: 'aligned 2-row multiline with \\\\',
    source: '$$\n\\begin{aligned}\na + b &= c \\\\\nd + e &= f\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd', 'e', 'f'] }),
  });
  add({
    id: 'env.aligned.multiline-quad-bslash',
    title: 'aligned 2-row multiline with \\\\\\\\',
    source: '$$\n\\begin{aligned}\na + b &= c \\\\\\\\\nd + e &= f\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd', 'e', 'f'] }),
  });
  add({
    id: 'env.aligned.multiline-cr',
    title: 'aligned 2-row multiline with \\cr',
    source: '$$\n\\begin{aligned}\na + b &= c \\cr\nd + e &= f\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd', 'e', 'f'] }),
  });
  add({
    id: 'env.aligned.three-rows',
    title: 'aligned 3-row equation with \\\\',
    source: '$$\n\\begin{aligned}\nx &= 1 \\\\\ny &= 2 \\\\\nz &= 3\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 3, cols: 2 }, textContains: ['x', 'y', 'z'] }),
  });
  add({
    id: 'env.aligned.multiple-align-cols',
    title: 'aligned with two pairs of alignment columns',
    source: '$$\n\\begin{aligned}\na &= 1 & b &= 2 \\\\\nc &= 3 & d &= 4\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 4 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.align.basic',
    title: 'align environment (numbered)',
    source: '$$\n\\begin{align}\na &= b \\\\\nc &= d\n\\end{align}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.align-star.basic',
    title: 'align* environment (unnumbered)',
    source: '$$\n\\begin{align*}\na &= b \\\\\nc &= d\n\\end{align*}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.alignat.basic',
    title: 'alignat* environment',
    source: '$$\n\\begin{alignat*}{2}\na &= 1 &\\quad b &= 2 \\\\\nc &= 3 &\\quad d &= 4\n\\end{alignat*}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.gather.basic',
    title: 'gather environment',
    source: '$$\n\\begin{gather}\na = b \\\\\nc = d\n\\end{gather}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.gather-star.basic',
    title: 'gather* environment',
    source: '$$\n\\begin{gather*}\na = b \\\\\nc = d\n\\end{gather*}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.gathered.basic',
    title: 'gathered environment',
    source: '$$\n\\begin{gathered}\na = b \\\\\nc = d\n\\end{gathered}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd'] }),
  });
  add({
    id: 'env.equation.basic',
    title: 'equation environment',
    source: '$$\n\\begin{equation}\nx^2 + y^2 = 1\n\\end{equation}\n$$',
    expect: displayMathExpect({ textContains: ['x', 'y', '1'] }),
  });
  add({
    id: 'env.equation-star.basic',
    title: 'equation* environment',
    source: '$$\n\\begin{equation*}\nx^2 + y^2 = 1\n\\end{equation*}\n$$',
    expect: displayMathExpect({ textContains: ['x', 'y', '1'] }),
  });
  add({
    id: 'env.split.in-equation-star',
    title: 'split inside equation* environment',
    source: '$$\n\\begin{equation*}\n\\begin{split}\na &= b + c \\\\\n  &= d + e\n\\end{split}\n\\end{equation*}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd', 'e'] }),
  });
  add({
    id: 'env.multline-star.basic',
    title: 'multline* environment',
    source: '$$\n\\begin{multline*}\na + b + c \\\\\n+ d + e\n\\end{multline*}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['a', 'b', 'c', 'd', 'e'] }),
  });

  // 4. Cases family
  add({
    id: 'env.cases.double-bslash',
    title: 'cases environment with \\\\',
    source: '$$\nf(x) = \\begin{cases}\nx & x \\ge 0 \\\\\n-x & x < 0\n\\end{cases}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['f', 'x', '0'] }),
  });
  add({
    id: 'env.cases.quad-bslash',
    title: 'cases environment with \\\\\\\\',
    source: '$$\nf(x) = \\begin{cases}\nx & x \\ge 0 \\\\\\\\\n-x & x < 0\n\\end{cases}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['f', 'x', '0'] }),
  });
  add({
    id: 'env.cases.cr',
    title: 'cases environment with \\cr',
    source: '$$\nf(x) = \\begin{cases}\nx & x \\ge 0 \\cr\n-x & x < 0\n\\end{cases}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, textContains: ['f', 'x', '0'] }),
  });
  add({
    id: 'env.dcases.basic',
    title: 'dcases environment (display style cases)',
    source: '$$\nf(x) = \\begin{dcases}\n\\frac{1}{x} & x \\ne 0 \\\\\n0 & x = 0\n\\end{dcases}\n$$',
    expect: displayMathExpect({ mtable: { rows: 2, cols: 2 }, mathmlTags: ['mfrac'], textContains: ['f', 'x', '0'] }),
  });
  add({
    id: 'env.rcases.basic',
    title: 'rcases environment (right-brace cases)',
    source: '$$\n\\begin{rcases}\nx = 1 \\\\\ny = 2\n\\end{rcases} \\implies x + y = 3\n$$',
    expect: displayMathExpect({ mtable: { rows: 2 }, textContains: ['x', 'y', '3'] }),
  });

  // 5. Commutative diagrams & nested environments
  add({
    id: 'env.cd.basic',
    title: 'CD commutative diagram environment',
    source: '$$\n\\begin{CD}\nA @>f>> B \\\\\n@VgVV @VVhV \\\\\nC @>>k> D\n\\end{CD}\n$$',
    expect: displayMathExpect({ mtable: { minRows: 3 }, textContains: ['A', 'B', 'C', 'D'] }),
  });
  add({
    id: 'env.nested.cases-in-aligned',
    title: 'Nested cases inside aligned environment',
    source: '$$\n\\begin{aligned}\ng(x) &= \\begin{cases} 1 & x > 0 \\\\ 0 & x \\le 0 \\end{cases} \\\\\nh(x) &= 1 - g(x)\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { minRows: 2 }, textContains: ['g', 'h', 'x'] }),
  });
  add({
    id: 'env.nested.pmatrix-in-aligned',
    title: 'Nested pmatrix inside aligned environment',
    source: '$$\n\\begin{aligned}\nA &= \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix} \\\\\nB &= A^2\n\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { minRows: 2 }, textContains: ['A', '1', '2', '3', '4', 'B'] }),
  });
  add({
    id: 'env.nested.block-pmatrix',
    title: 'Block matrix (pmatrix nested inside pmatrix)',
    source: '$$\n\\begin{pmatrix}\n\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} & 0 \\\\\n0 & 1\n\\end{pmatrix}\n$$',
    expect: displayMathExpect({ mtable: { minRows: 2 }, textContains: ['1', '0'] }),
  });

  // 6. Single-row environments (no row break needed — positive control)
  add({
    id: 'env.single-row.pmatrix',
    title: 'Single-row pmatrix (no row break)',
    source: '$$\n\\begin{pmatrix}a & b & c\\end{pmatrix}\n$$',
    expect: displayMathExpect({ mtable: { rows: 1, cols: 3 }, textContains: ['a', 'b', 'c'] }),
  });
  add({
    id: 'env.single-row.aligned',
    title: 'Single-row aligned (no row break)',
    source: '$$\n\\begin{aligned}a + b &= c\\end{aligned}\n$$',
    expect: displayMathExpect({ mtable: { rows: 1, cols: 2 }, textContains: ['a', 'b', 'c'] }),
  });

  return cases;
}
