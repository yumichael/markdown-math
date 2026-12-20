import { inlineMathExpect, makeCase, nonMathExpect } from './helpers.mjs';

const suite = 'unicode';

export function buildUnicodeCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // 1. Plain Unicode math outside delimiters (controls — should stay non-math)
  add({
    id: 'uni.prose.greek-control',
    title: 'Plain Unicode Greek and superscripts in prose (non-math control)',
    source: 'In plain text: τ = 2η, x² + α ≥ 0, ∀x ∈ ℝ.',
    expect: nonMathExpect(),
  });
  add({
    id: 'uni.prose.heading-unicode',
    title: 'Plain Unicode notation in heading (writing guide convention)',
    source: '## Bounds for ν₂(q) and τ',
    expect: nonMathExpect({ container: 'h2' }),
  });

  // 2. Unicode Greek inside math
  const uniGreek = [
    ['alpha', 'α + β', ['α', 'β']],
    ['tau', 'τ = 2η', ['τ', '2', 'η']],
    ['nu', 'ν_2(p)', ['ν', '2', 'p']],
    ['upper-omega', 'Ω(n)', ['Ω', 'n']],
    ['mixed-greek-tex', 'α + \\tau', ['α', 'τ']],
  ];
  for (const [slug, expr, tokens] of uniGreek) {
    add({
      id: `uni.greek.${slug}`,
      title: `Unicode Greek inside math: $${expr}$`,
      source: `$${expr}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 3. Unicode operators & relations inside math
  const uniOps = [
    ['le-ge', 'a ≤ b ≥ c', ['a', 'b', 'c']],
    ['ne', 'a ≠ b', ['a', 'b']],
    ['equiv', 'a ≡ b', ['a', 'b']],
    ['approx', 'x ≈ y', ['x', 'y']],
    ['in-notin', 'x ∈ A, y ∉ B', ['x', 'A', 'y', 'B']],
    ['quantifiers', '∀x ∃y', ['x', 'y']],
    ['sum-int', '∑ x_i + ∫ f(x)', ['x', 'f']],
    ['infty', 'x → ∞', ['x', '∞']],
    ['times-cdot', 'a × b · c', ['a', 'b', 'c']],
    ['pm-mp', 'a ± b ∓ c', ['a', 'b', 'c']],
    ['logic', 'P ∧ Q ∨ ¬R', ['P', 'Q', 'R']],
    ['sets', 'A ∪ B ∩ C ⊆ D', ['A', 'B', 'C', 'D']],
    ['divides', 'a ∣ b', ['a', 'b']],
    ['partial-nabla', '∂f / ∂x + ∇g', ['f', 'x', 'g']],
  ];
  for (const [slug, expr, tokens] of uniOps) {
    add({
      id: `uni.op.${slug}`,
      title: `Unicode operators inside math: ${slug}`,
      source: `$${expr}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 4. Unicode minus vs ASCII hyphen inside math
  add({
    id: 'uni.minus.unicode-minus',
    title: 'Unicode minus sign U+2212 inside math',
    source: '$a − b$',
    expect: inlineMathExpect({ textContains: ['a', 'b'] }),
  });
  add({
    id: 'uni.minus.ascii-hyphen',
    title: 'ASCII hyphen-minus U+002D inside math (control)',
    source: '$a - b$',
    expect: inlineMathExpect({ textContains: ['a', 'b'] }),
  });

  // 5. Unicode superscripts & subscripts inside math
  add({
    id: 'uni.script.superscript-2',
    title: 'Unicode superscript x² inside math',
    source: '$x² + y³$',
    expect: inlineMathExpect({ textContains: ['x', 'y'] }),
  });
  add({
    id: 'uni.script.subscript-1',
    title: 'Unicode subscript a₁ + a₂ inside math',
    source: '$a₁ + a₂$',
    expect: inlineMathExpect({ textContains: ['a'] }),
  });
  add({
    id: 'uni.script.prime',
    title: 'Unicode prime U+2032 inside math',
    source: '$f′(x)$',
    expect: inlineMathExpect({ textContains: ['f', 'x'] }),
  });

  // 6. Mathematical alphanumeric symbols inside math
  const mathAlnum = [
    ['blackboard-sets', 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ', ['N', 'Z', 'Q', 'R', 'C']],
    ['italic-math-x', '𝑥 + 𝑦', ['x']],
    ['bold-math-v', '𝐯 · 𝐰', []],
    ['script-l', 'ℒ(f)', ['f']],
  ];
  for (const [slug, expr, tokens] of mathAlnum) {
    add({
      id: `uni.alnum.${slug}`,
      title: `Unicode mathematical alphanumerics: ${slug}`,
      source: `$${expr}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 7. Combining accents inside math
  add({
    id: 'uni.combining.hat',
    title: 'Combining circumflex accent inside math',
    source: '$a\u0302 + x\u0304$',
    expect: inlineMathExpect({ textContains: ['a', 'x'] }),
  });
  add({
    id: 'uni.combining.precomposed-latin',
    title: 'Precomposed Latin accented letter inside math',
    source: '$é + ñ$',
    expect: inlineMathExpect({ textContains: ['é', 'ñ'] }),
  });

  // 8. Non-ASCII text inside \text{...}
  const nonAsciiText = [
    ['latin-accents', '\\text{café} + x', ['café', 'x']],
    ['greek-word', '\\text{λόγος} + x', ['λόγος', 'x']],
    ['cjk', '\\text{函数}(x)', ['函数', 'x']],
    ['cyrillic', '\\text{сумма} = n', ['сумма', 'n']],
    ['arabic', '\\text{عدد} = n', ['عدد', 'n']],
    ['emoji-in-text', '\\text{✓} + x', ['✓', 'x']],
  ];
  for (const [slug, expr, tokens] of nonAsciiText) {
    add({
      id: `uni.text.${slug}`,
      title: `Non-ASCII inside \\text{...}: ${slug}`,
      source: `$${expr}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  return cases;
}
