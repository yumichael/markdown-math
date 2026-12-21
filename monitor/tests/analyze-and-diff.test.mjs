import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeCaseHtml,
  resolveFootnoteHtml,
  sliceRenderedDocument,
  stripMrowGrouping,
  verifyFileCanaries,
} from '../src/analyze.mjs';
import {
  computeFingerprint,
  computeInfraFingerprint,
  diffRunAgainstBaseline,
  formatDiffMarkdown,
  toBaseline,
} from '../src/diff.mjs';

test('detects GitHub native MathML render, macro error, and altered matrix row breaks', () => {
  const okHtml = '<p><math-renderer class="js-inline-math"><math xmlns="http://www.w3.org/1998/Math/MathML" data-latex="x^2+\\tau"><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mi>τ</mi></math></math-renderer></p>';
  const ok = analyzeCaseHtml(
    { id: 't.ok', expect: { mathCount: 1, display: ['inline'], mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] } },
    okHtml,
    { platform: 'github' },
  );
  assert.equal(ok.status, 'rendered');
  assert.equal(ok.matchesExpectation, true);

  const errHtml = '<p><math-renderer class="js-inline-math"><div class="flash flash-error">The following macros are not allowed: operatorname</div><br><pre>$\\operatorname{ord}(x)$</pre></math-renderer></p>';
  const err = analyzeCaseHtml(
    { id: 't.err', expect: { mathCount: 1, display: ['inline'], textContains: ['ord'] } },
    errHtml,
    { platform: 'github' },
  );
  assert.equal(err.status, 'render-error');
  assert.equal(err.matchesExpectation, false);
  assert.match(err.errors[0], /operatorname/);

  const alteredHtml = '<p><math-renderer class="js-display-math"><math display="block" data-latex="\\begin{pmatrix}a&amp;b\\c&amp;d\\end{pmatrix}"><mtable><mtr><mtd><mi>a</mi></mtd><mtd><mi>b</mi><mi>\\c</mi></mtd><mtd><mi>d</mi></mtd></mtr></mtable></math></math-renderer></p>';
  const altered = analyzeCaseHtml(
    { id: 't.mat', expect: { mathCount: 1, display: ['display'], mtable: { rows: 2, cols: 2 } } },
    alteredHtml,
    { platform: 'github' },
  );
  assert.equal(altered.status, 'altered');
  assert.equal(altered.matchesExpectation, false);
  assert.deepEqual(altered.mtables, [{ rows: 1, colsPerRow: [3] }]);
});

test('preserves distinct Greek variants while folding mathematical alphanumeric Latin letters', () => {
  const varphiHtml = '<p><math-renderer class="js-inline-math"><math><mi>φ</mi></math></math-renderer></p>';
  const phiCheck = analyzeCaseHtml(
    { id: 'cmd.greek.phi', expect: { mathCount: 1, display: ['inline'], textContains: ['ϕ'] } },
    varphiHtml,
    { platform: 'github' },
  );
  assert.equal(phiCheck.status, 'altered');
  assert.equal(phiCheck.matchesExpectation, false);

  const mathItalicX = '<p><math-renderer class="js-inline-math"><math><mi>𝑥</mi></math></math-renderer></p>';
  const alnumCheck = analyzeCaseHtml(
    { id: 'uni.alnum.italic-math-x', expect: { mathCount: 1, display: ['inline'], textContains: ['x'] } },
    mathItalicX,
    { platform: 'github' },
  );
  assert.equal(alnumCheck.status, 'rendered');
  assert.equal(alnumCheck.matchesExpectation, true);
});

test('preserves semantic Presentation MathML attributes (mathvariant, linethickness, notation)', () => {
  const boldHtml = '<p><math-renderer class="js-inline-math"><math><mrow data-mjx-texclass="ORD"><mi mathvariant="bold">v</mi></mrow></math></math-renderer></p>';
  const boldRes = analyzeCaseHtml(
    { id: 'cmd.font.mathbf', expect: { mathCount: 1, display: ['inline'], textContains: ['v'] } },
    boldHtml,
    { platform: 'github' },
  );
  assert.equal(boldRes.mathml[0], '<math><mi mathvariant="bold">v</mi></math>');

  const binomHtml = '<p><math-renderer class="js-inline-math"><math><mfrac linethickness="0"><mi>n</mi><mi>k</mi></mfrac></math></math-renderer></p>';
  const binomRes = analyzeCaseHtml(
    { id: 'cmd.frac.binom', expect: { mathCount: 1, display: ['inline'], textContains: ['n', 'k'] } },
    binomHtml,
    { platform: 'github' },
  );
  assert.match(binomRes.mathml[0], /linethickness="0"/);

  const cancelHtml = '<p><math-renderer class="js-inline-math"><math><menclose notation="updiagonalstrike"><mi>x</mi></menclose></math></math-renderer></p>';
  const cancelRes = analyzeCaseHtml(
    { id: 'cmd.accent.cancel', expect: { mathCount: 1, display: ['inline'], textContains: ['x'] } },
    cancelHtml,
    { platform: 'github' },
  );
  assert.match(cancelRes.mathml[0], /notation="updiagonalstrike"/);
});

test('rejects unexpanded-command fallbacks in MathJax and KaTeX', () => {
  const gdefHtml = '<p><math-renderer class="js-inline-math"><math><mtext mathcolor="red">\\gdef</mtext><mtext mathcolor="red">\\probeGlobal</mtext><msup><mi>z</mi><mn>2</mn></msup></math></math-renderer> then <math-renderer class="js-inline-math"><math><mtext mathcolor="red">\\probeGlobal</mtext></math></math-renderer></p>';
  const res = analyzeCaseHtml(
    {
      id: 'cmd.macro.gdef-scope',
      expect: {
        mathCount: 2,
        display: ['inline', 'inline'],
        textContains: ['z', '2'],
        perMath: [{ textContains: ['z', '2'] }, { textContains: ['z', '2'] }],
      },
    },
    gdefHtml,
    { platform: 'github' },
  );
  assert.equal(res.status, 'render-error');
  assert.equal(res.matchesExpectation, false);
  assert.ok(res.errors.some((e) => e.includes('\\gdef')));
});

test('requires every rendered formula to satisfy expect.container', () => {
  const partialHtml = '<ul><li><math-renderer class="js-inline-math"><math><mi>x</mi></math></math-renderer></li></ul><p><math-renderer class="js-inline-math"><math><mi>y</mi></math></math-renderer></p>';
  const res = analyzeCaseHtml(
    { id: 'ctx.list.partial', expect: { mathCount: 2, container: 'li', textContains: ['x', 'y'] } },
    partialHtml,
    { platform: 'github' },
  );
  assert.equal(res.status, 'structural-break');
  assert.equal(res.matchesExpectation, false);
});

test('detects unhydrated GitHub math-renderer as infra-error', () => {
  const rawHtml = '<p><math-renderer class="js-inline-math">$x^2$</math-renderer></p>';
  const res = analyzeCaseHtml(
    { id: 't.unhydrated', expect: { mathCount: 1, display: ['inline'] } },
    rawHtml,
    { platform: 'github' },
  );
  assert.equal(res.status, 'infra-error');
  assert.equal(res.matchesExpectation, false);
});

test('detects KaTeX error, backtick alteration, and false positive currency', () => {
  const kErr = analyzeCaseHtml(
    { id: 't.kerr', expect: { mathCount: 1, display: ['inline'] } },
    '<p><span class="katex-error" title="\\foo">ParseError: Undefined control sequence: \\foo</span></p>',
    { platform: 'vscode' },
  );
  assert.equal(kErr.status, 'render-error');
  assert.equal(kErr.matchesExpectation, false);

  const btAltered = analyzeCaseHtml(
    { id: 't.bt', expect: { mathCount: 1, display: ['inline'], textNotContains: ['`'] } },
    '<p><span class="katex"><span class="katex-mathml"><math><semantics><mrow><mo>`</mo><msup><mi>x</mi><mn>2</mn></msup><mo>`</mo></mrow><annotation encoding="application/x-tex">`x^2`</annotation></semantics></math></span></span></p>',
    { platform: 'local-reference' },
  );
  assert.equal(btAltered.status, 'altered');
  assert.equal(btAltered.matchesExpectation, false);

  const fpOk = analyzeCaseHtml(
    { id: 't.fp', expect: { mathCount: 0 } },
    '<p>Costs $5 to $10.</p>',
    { platform: 'github' },
  );
  assert.equal(fpOk.status, 'literal');
  assert.equal(fpOk.matchesExpectation, true);

  const fpBad = analyzeCaseHtml(
    { id: 't.fp-bad', expect: { mathCount: 0 } },
    '<p>Costs <math-renderer class="js-inline-math"><math><mn>5</mn></math></math-renderer> to 10.</p>',
    { platform: 'github' },
  );
  assert.equal(fpBad.status, 'rendered');
  assert.equal(fpBad.matchesExpectation, false);
});

test('slices PROBE_BEGIN/PROBE_END sections, requires bottom canary when expected, and resolves suffixed GitHub footnotes', () => {
  const doc = [
    '<p>PROBE_CANARY_START s.top.pos</p>',
    '<p><math-renderer class="js-inline-math"><math><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mi>τ</mi></math></math-renderer></p>',
    '<p>PROBE_CANARY_END s.top.pos</p>',
    '<p>PROBE_CANARY_START s.top.neg</p>',
    '<p><code>$x^2+\\tau$</code></p>',
    '<p>PROBE_CANARY_END s.top.neg</p>',
    '<p>PROBE_BEGIN c.fn</p>',
    '<p>Note<a href="#user-content-fn-fn-ctx-inline-948b4f04">1</a></p>',
    '<p>PROBE_END c.fn</p>',
    '<section class="footnotes"><ol><li id="user-content-fn-fn-ctx-inline-948b4f04"><p>Footnote $x$</p></li></ol></section>',
  ].join('\n');
  const { sections, canaries, footnotesById } = sliceRenderedDocument(doc);
  assert.equal(verifyFileCanaries(canaries, 's', 'github', { requireBottomCanary: true }).length, 1);
  assert.deepEqual(verifyFileCanaries(canaries, 's', 'github', { requireBottomCanary: false }), []);

  const fnHtml = resolveFootnoteHtml(sections.get('c.fn'), 'fn-ctx-inline', footnotesById);
  assert.match(fnHtml, /Footnote \$x\$/);
});

test('diffing catches display flips, semantic MathML changes, pure mrow informational diffs, and distinct fingerprints', () => {
  const baseline = toBaseline({
    platform: 'github',
    meta: { date: '2026-12-01', versions: { chromium: '1' } },
    results: {
      a: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>a</mi><mo>→</mo><mi>b</mi></math>'] },
      b: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>x</mi></math>'] },
      c: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>y</mi><mo>+</mo><mn>1</mn></math>'] },
    },
  });
  const current = {
    platform: 'github',
    meta: { date: '2026-12-20', versions: { chromium: '2' } },
    results: {
      // Reversed arrow -> meaningful behavior change!
      a: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>a</mi><mo>←</mo><mi>b</mi></math>'] },
      // Inline -> display flip -> meaningful behavior change!
      b: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['display'], mathml: ['<math><mi>x</mi></math>'] },
      // Pure attribute-free <mrow> wrapper -> informational only!
      c: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mrow><mi>y</mi><mo>+</mo><mn>1</mn></mrow></math>'] },
    },
    infraErrors: [],
  };
  const diff = diffRunAgainstBaseline(current, baseline);
  assert.equal(diff.summary.behaviorChanges, 2);
  assert.equal(diff.summary.informational, 1);
  assert.equal(diff.summary.meaningfulCount, 2);

  // Distinct infra error messages with identical counts must produce distinct infra fingerprints.
  const fpA = computeInfraFingerprint([{ platform: 'github', infraErrors: ['timeout A'] }]);
  const fpB = computeInfraFingerprint([{ platform: 'github', infraErrors: ['timeout B'] }]);
  assert.notEqual(fpA, fpB);

  // Distinct mtable dimensions with identical status must produce distinct compat fingerprints.
  const fp1 = computeFingerprint([{
    platform: 'github',
    regressions: [{ id: 'm', baseline: { status: 'rendered' }, observed: { status: 'altered', mathCount: 1, display: ['display'], mtables: [{ rows: 1, colsPerRow: [2] }], errors: [], semanticMathmlHash: '1' } }],
    improvements: [],
    behaviorChanges: [],
  }]);
  const fp2 = computeFingerprint([{
    platform: 'github',
    regressions: [{ id: 'm', baseline: { status: 'rendered' }, observed: { status: 'altered', mathCount: 1, display: ['display'], mtables: [{ rows: 1, colsPerRow: [3] }], errors: [], semanticMathmlHash: '2' } }],
    improvements: [],
    behaviorChanges: [],
  }]);
  assert.notEqual(fp1, fp2);
});

test('stripMrowGrouping preserves positional operand boundaries inside mfrac/msup', () => {
  const frac1 = '<math><mfrac><mrow><mi>a</mi><mi>b</mi></mrow><mi>c</mi></mfrac></math>';
  const frac2 = '<math><mfrac><mi>a</mi><mrow><mi>b</mi><mi>c</mi></mrow></mfrac></math>';
  assert.notEqual(stripMrowGrouping(frac1), stripMrowGrouping(frac2));
  assert.equal(
    stripMrowGrouping('<math><mrow><mi>x</mi><mo>+</mo><mn>1</mn></mrow></math>'),
    '<math><mi>x</mi><mo>+</mo><mn>1</mn></math>',
  );
});

test('enforces expect.stripped, positional prefix/suffix, KaTeX non-self-matching span, and mover accent reconstruction', () => {
  const exposedComment = analyzeCaseHtml(
    { id: 'fp.html.comment', expect: { mathCount: 0, stripped: true } },
    '<p>&lt;!-- $x$ --&gt;</p>',
    { platform: 'github' },
  );
  assert.equal(exposedComment.matchesExpectation, false);

  const swappedPrefix = analyzeCaseHtml(
    { id: 'adj.swap', expect: { mathCount: 1, display: ['inline'], prefixText: 'word-', suffixText: '-post' } },
    '<p>-post <math-renderer class="js-inline-math"><math><mi>H</mi></math></math-renderer> word-</p>',
    { platform: 'github' },
  );
  assert.equal(swappedPrefix.status, 'altered');
  assert.equal(swappedPrefix.matchesExpectation, false);

  // KaTeX <span class="katex"> must NOT self-match expect.container: "span"
  const lostSpan = analyzeCaseHtml(
    { id: 'ctx.html.span-inline', expect: { mathCount: 1, display: ['inline'], container: 'span', textContains: ['x', '2'] } },
    '<p>Text <span class="katex"><span class="katex-mathml"><math><semantics><msup><mi>x</mi><mn>2</mn></msup><annotation encoding="application/x-tex">x^2</annotation></semantics></math></span></span> end.</p>',
    { platform: 'vscode' },
  );
  assert.equal(lostSpan.status, 'structural-break');
  assert.equal(lostSpan.matchesExpectation, false);

  // KaTeX <mover> accented letters reconstruct to NFC precomposed letters
  const accented = analyzeCaseHtml(
    { id: 'uni.combining.precomposed-latin', expect: { mathCount: 1, display: ['inline'], textContains: ['é', 'ñ'] } },
    '<p><span class="katex"><span class="katex-mathml"><math><semantics><mrow><mover><mtext>e</mtext><mo>ˊ</mo></mover><mo>+</mo><mover><mtext>n</mtext><mo>~</mo></mover></mrow></semantics></math></span></span></p>',
    { platform: 'vscode' },
  );
  assert.equal(accented.status, 'rendered');
  assert.equal(accented.matchesExpectation, true);
});

test('formatDiffMarkdown surfaces added and removed baseline coverage counts', () => {
  const baseline = toBaseline({
    platform: 'github',
    meta: { date: '2026-12-01', versions: {} },
    results: { oldCase: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'] } },
  });
  const current = {
    platform: 'github',
    meta: { date: '2026-12-20', versions: {} },
    results: { newCase: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'] } },
    infraErrors: [],
  };
  const diff = diffRunAgainstBaseline(current, baseline);
  const md = formatDiffMarkdown([diff]);
  assert.match(md, /\+1 \/ -1/);
  assert.match(md, /newCase/);
  assert.match(md, /oldCase/);
});

test('enforces expect.mtables for nested matrix row counts', () => {
  const collapsedInner = analyzeCaseHtml(
    { id: 'env.nested.block-pmatrix', expect: { mathCount: 1, display: ['display'], mtables: [{ rows: 2, cols: 2 }, { rows: 2, cols: 2 }] } },
    '<math-renderer class="js-display-math"><math display="block"><mtable><mtr><mtd><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>0</mn></mtd></mtr></mtable></mtd><mtd><mn>0</mn></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mn>1</mn></mtd></mtr></mtable></math></math-renderer>',
    { platform: 'github' },
  );
  assert.equal(collapsedInner.status, 'altered');
  assert.equal(collapsedInner.matchesExpectation, false);

  const intactInner = analyzeCaseHtml(
    { id: 'env.nested.block-pmatrix', expect: { mathCount: 1, display: ['display'], mtables: [{ rows: 2, cols: 2 }, { rows: 2, cols: 2 }] } },
    '<math-renderer class="js-display-math"><math display="block"><mtable><mtr><mtd><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>0</mn></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mn>1</mn></mtd></mtr></mtable></mtd><mtd><mn>0</mn></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mn>1</mn></mtd></mtr></mtable></math></math-renderer>',
    { platform: 'github' },
  );
  assert.equal(intactInner.status, 'rendered');
  assert.equal(intactInner.matchesExpectation, true);
});
