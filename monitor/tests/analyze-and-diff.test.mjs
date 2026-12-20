import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeCaseHtml, sliceRenderedDocument, verifyFileCanaries } from '../src/analyze.mjs';
import { computeFingerprint, diffRunAgainstBaseline, toBaseline } from '../src/diff.mjs';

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

test('slices PROBE_BEGIN/PROBE_END sections and validates canaries', () => {
  const doc = [
    '<p>PROBE_CANARY_START s.top.pos</p>',
    '<p><math-renderer class="js-inline-math"><math><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mi>τ</mi></math></math-renderer></p>',
    '<p>PROBE_CANARY_END s.top.pos</p>',
    '<p>PROBE_CANARY_START s.top.neg</p>',
    '<p><code>$x^2+\\tau$</code></p>',
    '<p>PROBE_CANARY_END s.top.neg</p>',
    '<p>PROBE_BEGIN c.one</p>',
    '<p>word-$H$</p>',
    '<p>PROBE_END c.one</p>',
  ].join('\n');
  const { sections, canaries } = sliceRenderedDocument(doc);
  assert.deepEqual(verifyFileCanaries(canaries, 's', 'github'), []);
  assert.equal(sections.get('c.one'), '<p>word-$H$</p>');
});

test('diffing distinguishes regressions, improvements, informational MathML changes, and stable fingerprints', () => {
  const baseline = toBaseline({
    platform: 'github',
    meta: { date: '2026-12-01', versions: { chromium: '1' } },
    results: {
      a: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>x</mi></math>'] },
      b: { status: 'literal', matchesExpectation: false, mathCount: 0, display: [] },
      c: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>y</mi></math>'] },
    },
  });
  const current = {
    platform: 'github',
    meta: { date: '2026-12-20', versions: { chromium: '2' } },
    results: {
      a: { status: 'literal', matchesExpectation: false, mathCount: 0, display: [] },
      b: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mi>H</mi></math>'] },
      c: { status: 'rendered', matchesExpectation: true, mathCount: 1, display: ['inline'], mathml: ['<math><mrow><mi>y</mi><mo></mo></mrow></math>'] },
    },
    infraErrors: [],
  };
  const diff = diffRunAgainstBaseline(current, baseline);
  assert.equal(diff.summary.regressions, 1);
  assert.equal(diff.summary.improvements, 1);
  assert.equal(diff.summary.informational, 1);
  assert.equal(diff.summary.meaningfulCount, 2);

  const fp1 = computeFingerprint([diff]);
  const fp2 = computeFingerprint([diff]);
  assert.ok(fp1 && fp1.length === 16);
  assert.equal(fp1, fp2);
});
