import { displayMathExpect, inlineMathExpect, makeCase } from './helpers.mjs';

const suite = 'commands';

export function buildCommandsCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // 1. Greek letters
  const greek = [
    ['alpha', '\\alpha', 'α'],
    ['tau', '\\tau', 'τ'],
    ['nu', '\\nu', 'ν'],
    ['epsilon', '\\epsilon', 'ϵ'],
    ['varepsilon', '\\varepsilon', 'ε'],
    ['phi', '\\phi', 'ϕ'],
    ['varphi', '\\varphi', 'φ'],
    ['kappa', '\\kappa', 'κ'],
    ['varkappa', '\\varkappa', 'ϰ'],
    ['theta', '\\theta', 'θ'],
    ['vartheta', '\\vartheta', 'ϑ'],
    ['rho', '\\rho', 'ρ'],
    ['varrho', '\\varrho', 'ϱ'],
    ['sigma', '\\sigma', 'σ'],
    ['varsigma', '\\varsigma', 'ς'],
    ['upper-gamma', '\\Gamma', 'Γ'],
    ['upper-omega', '\\Omega', 'Ω'],
    ['upper-delta', '\\Delta', 'Δ'],
    ['upper-lambda', '\\Lambda', 'Λ'],
    ['upper-sigma', '\\Sigma', 'Σ'],
  ];
  for (const [slug, cmd, ch] of greek) {
    add({
      id: `cmd.greek.${slug}`,
      title: `Greek letter ${cmd}`,
      source: `$${cmd}$`,
      expect: inlineMathExpect({ textContains: [ch] }),
    });
  }

  // 2. Operators & operatorname
  const operators = [
    ['sin', '\\sin(x)', ['sin', 'x']],
    ['cos', '\\cos(\\tau)', ['cos', 'τ']],
    ['log', '\\log_2(n)', ['log', '2', 'n']],
    ['ln', '\\ln(x)', ['ln', 'x']],
    ['exp', '\\exp(x)', ['exp', 'x']],
    ['lim', '\\lim_{n\\to\\infty} a_n', ['lim', 'n', '∞']],
    ['limsup', '\\limsup_{n\\to\\infty} a_n', ['lim', 'sup']],
    ['gcd', '\\gcd(a,b)', ['gcd', 'a', 'b']],
    ['det', '\\det(A)', ['det', 'A']],
    ['max', '\\max_{i} x_i', ['max', 'x']],
    ['min', '\\min_{i} x_i', ['min', 'x']],
    ['sup', '\\sup S', ['sup', 'S']],
    ['inf', '\\inf S', ['inf', 'S']],
    ['arg', '\\arg(z)', ['arg', 'z']],
    ['deg', '\\deg(f)', ['deg', 'f']],
    ['dim', '\\dim(V)', ['dim', 'V']],
    ['ker', '\\ker(T)', ['ker', 'T']],
    ['hom', '\\hom(A,B)', ['hom', 'A', 'B']],
  ];
  for (const [slug, tex, tokens] of operators) {
    add({
      id: `cmd.op.${slug}`,
      title: `Standard operator ${tex}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }
  add({
    id: 'cmd.op.operatorname',
    title: 'AMS operatorname command',
    source: '$\\operatorname{ord}(x)$',
    expect: inlineMathExpect({ textContains: ['ord', 'x'] }),
    policy: { kind: 'observed', rules: ['MATH003'] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'cmd.op.operatorname-star',
    title: 'Starred operatorname* with limits',
    source: '$\\operatorname*{arg\\,max}_{x} f(x)$',
    expect: inlineMathExpect({ textContains: ['arg', 'max', 'f'] }),
    policy: { kind: 'observed', rules: ['MATH003'] },
  });
  add({
    id: 'cmd.op.mathrm-ord',
    title: 'Roman operator using mathrm',
    source: '$\\mathrm{ord}_{2^m}(z)$',
    expect: inlineMathExpect({ mathmlTags: ['msub'], textContains: ['ord', '2', 'm', 'z'] }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/README.md',
  });
  add({
    id: 'cmd.op.declare-math-operator',
    title: 'DeclareMathOperator command',
    source: '$\\DeclareMathOperator{\\probeRank}{rank}\\probeRank(A)$',
    expect: inlineMathExpect({ textContains: ['rank', 'A'] }),
  });

  // 3. Accents & decorations
  const accents = [
    ['hat', '\\hat{x}', ['x']],
    ['widehat', '\\widehat{xy}', ['x', 'y']],
    ['bar', '\\bar{x}', ['x']],
    ['overline', '\\overline{x+y}', ['x', 'y']],
    ['underline', '\\underline{x+y}', ['x', 'y']],
    ['tilde', '\\tilde{x}', ['x']],
    ['widetilde', '\\widetilde{G}', ['G']],
    ['vec', '\\vec{v}', ['v']],
    ['overrightarrow', '\\overrightarrow{AB}', ['A', 'B']],
    ['dot', '\\dot{x}', ['x']],
    ['ddot', '\\ddot{x}', ['x']],
    ['check', '\\check{x}', ['x']],
    ['breve', '\\breve{x}', ['x']],
    ['acute', '\\acute{x}', ['x']],
    ['grave', '\\grave{x}', ['x']],
    ['cancel', '\\cancel{x}', ['x']],
    ['bcancel', '\\bcancel{x}', ['x']],
    ['xcancel', '\\xcancel{x}', ['x']],
    ['boxed', '\\boxed{x^2=1}', ['x', '2', '1']],
  ];
  for (const [slug, tex, tokens] of accents) {
    add({
      id: `cmd.accent.${slug}`,
      title: `Accent/decoration ${tex}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 4. Fonts & bold notation
  const fonts = [
    ['mathrm', '\\mathrm{Abc}', ['Abc']],
    ['mathbf', '\\mathbf{v}', ['v']],
    ['mathit', '\\mathit{xy}', ['x', 'y']],
    ['mathsf', '\\mathsf{T}', ['T']],
    ['mathtt', '\\mathtt{id}', ['id']],
    ['mathbb', '\\mathbb{R}', ['R']],
    ['mathcal', '\\mathcal{F}', ['F']],
    ['mathscr', '\\mathscr{F}', ['F']],
    ['mathfrak', '\\mathfrak{g}', ['g']],
    ['boldsymbol', '\\boldsymbol{\\tau}', ['τ']],
    ['bm', '\\bm{\\tau}', ['τ']],
    ['pmb', '\\pmb{\\tau}', ['τ']],
    ['bf-legacy', '{\\bf x}', ['x']],
    ['rm-legacy', '{\\rm d}x', ['d', 'x']],
    ['cal-legacy', '{\\cal C}', ['C']],
  ];
  for (const [slug, tex, tokens] of fonts) {
    add({
      id: `cmd.font.${slug}`,
      title: `Font command ${tex}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 5. Delimiters
  const delims = [
    ['left-right-parens', '\\left(\\frac{a}{b}\\right)', ['mfrac'], ['a', 'b']],
    ['left-right-brackets', '\\left[\\frac{a}{b}\\right]', ['mfrac'], ['a', 'b']],
    ['left-right-braces', '\\left\\{x : x > 0\\right\\}', [], ['x', '0']],
    ['left-right-dot', '\\left. \\frac{df}{dx} \\right|_{x=0}', ['mfrac'], ['x', '0']],
    ['big-sizes', '\\big( \\Big( \\bigg( \\Bigg( x \\Bigg) \\bigg) \\Big) \\big)', [], ['x']],
    ['langle-rangle', '\\langle u, v \\rangle', [], ['u', 'v']],
    ['lceil-rceil', '\\lceil x \\rceil', [], ['x']],
    ['lfloor-rfloor', '\\lfloor x \\rfloor', [], ['x']],
    ['lvert-rvert', '\\lvert x \\rvert', [], ['x']],
    ['double-vert', '\\lVert x \\rVert', [], ['x']],
    ['middle-vert', '\\left\\{ x \\middle| x > 0 \\right\\}', [], ['x', '0']],
  ];
  for (const [slug, tex, tags, tokens] of delims) {
    add({
      id: `cmd.delim.${slug}`,
      title: `Delimiter command ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ mathmlTags: tags, textContains: tokens }),
    });
  }

  // 6. Fractions, binomials & roots
  const fracRoots = [
    ['frac', '\\frac{a+b}{c+d}', ['mfrac'], ['a', 'b', 'c', 'd']],
    ['dfrac', '\\dfrac{1}{2}', ['mfrac'], ['1', '2']],
    ['tfrac', '\\tfrac{1}{2}', ['mfrac'], ['1', '2']],
    ['cfrac', '\\cfrac{1}{1+\\cfrac{1}{x}}', ['mfrac'], ['1', 'x']],
    ['binom', '\\binom{n}{k}', [], ['n', 'k']],
    ['dbinom', '\\dbinom{n}{k}', [], ['n', 'k']],
    ['tbinom', '\\tbinom{n}{k}', [], ['n', 'k']],
    ['choose', '{n \\choose k}', [], ['n', 'k']],
    ['sqrt', '\\sqrt{x^2+1}', ['msqrt'], ['x', '2', '1']],
    ['sqrt-nth', '\\sqrt[3]{x}', ['mroot'], ['3', 'x']],
  ];
  for (const [slug, tex, tags, tokens] of fracRoots) {
    add({
      id: `cmd.frac.${slug}`,
      title: `Fraction/root ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ mathmlTags: tags, textContains: tokens }),
    });
  }

  // 7. Large operators
  const largeOps = [
    ['sum', '\\sum_{i=1}^{n} i', ['∑', 'i', 'n']],
    ['prod', '\\prod_{k=1}^{n} k', ['∏', 'k', 'n']],
    ['int', '\\int_{0}^{\\tau} f(x)\\,dx', ['∫', '0', 'τ']],
    ['iint', '\\iint_{D} f\\,dA', ['D', 'f']],
    ['oint', '\\oint_{C} f(z)\\,dz', ['C', 'f', 'z']],
    ['bigcup', '\\bigcup_{i=1}^{n} A_i', ['A']],
    ['bigcap', '\\bigcap_{i=1}^{n} A_i', ['A']],
    ['bigoplus', '\\bigoplus_{i=1}^{n} V_i', ['V']],
    ['bigotimes', '\\bigotimes_{i=1}^{n} V_i', ['V']],
    ['substack', '\\sum_{\\substack{0 < i < n \\\\ i \\text{ odd}}} a_i', ['∑', 'i', 'n']],
  ];
  for (const [slug, tex, tokens] of largeOps) {
    add({
      id: `cmd.largeop.${slug}`,
      title: `Large operator ${slug}`,
      source: `$$\n${tex}\n$$`,
      expect: displayMathExpect({ textContains: tokens }),
    });
  }

  // 8. Relations & modular arithmetic
  const relations = [
    ['equiv', 'a \\equiv b', ['a', '≡', 'b']],
    ['cong', 'A \\cong B', ['A', '≅', 'B']],
    ['approx', 'x \\approx 6.28', ['x', '≈']],
    ['sim', 'X \\sim N(0,1)', ['X', 'N']],
    ['simeq', 'A \\simeq B', ['A', 'B']],
    ['propto', 'y \\propto x', ['y', 'x']],
    ['mid', 'a \\mid b', ['a', 'b']],
    ['nmid', 'a \\nmid b', ['a', 'b']],
    ['in-notin', 'x \\in A, y \\notin B', ['x', 'A', 'y', 'B']],
    ['subset-subseteq', 'A \\subset B \\subseteq C', ['A', 'B', 'C']],
    ['not-equiv', 'a \\not\\equiv b', ['a', 'b']],
    ['pmod', 'H(2N-z)\\equiv H(z)\\pmod M', ['H', 'mod', 'M']],
    ['bmod', 'a \\bmod m', ['a', 'mod', 'm']],
    ['pod', 'a \\equiv b \\pod m', ['a', 'b', 'm']],
    ['le-ge-ne', 'a \\le b \\ge c \\ne d', ['a', 'b', 'c', 'd']],
    ['ll-gg', 'a \\ll b \\gg c', ['a', 'b', 'c']],
  ];
  for (const [slug, tex, tokens] of relations) {
    add({
      id: `cmd.rel.${slug}`,
      title: `Relation ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
      historicalRef: slug === 'pmod' ? 'probes/README.md' : undefined,
    });
  }

  // 9. Arrows
  const arrows = [
    ['to', 'f : X \\to Y', ['f', 'X', 'Y']],
    ['rightarrow', 'a \\rightarrow b', ['a', 'b']],
    ['leftarrow', 'a \\leftarrow b', ['a', 'b']],
    ['leftrightarrow', 'a \\leftrightarrow b', ['a', 'b']],
    ['mapsto', 'x \\mapsto x^2', ['x', '2']],
    ['implies', 'P \\implies Q', ['P', 'Q']],
    ['iff', 'P \\iff Q', ['P', 'Q']],
    ['hookrightarrow', 'A \\hookrightarrow B', ['A', 'B']],
    ['twoheadrightarrow', 'A \\twoheadrightarrow B', ['A', 'B']],
    ['xrightarrow', 'A \\xrightarrow{f} B', ['A', 'f', 'B']],
    ['xleftarrow', 'A \\xleftarrow[g]{f} B', ['A', 'f', 'g', 'B']],
  ];
  for (const [slug, tex, tokens] of arrows) {
    add({
      id: `cmd.arrow.${slug}`,
      title: `Arrow command ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 10. Text & spacing
  const textSpacing = [
    ['text', '\\text{if } x > 0', ['if', 'x', '0']],
    ['textrm', '\\textrm{roman}', ['roman']],
    ['textbf', '\\textbf{bold}', ['bold']],
    ['textit', '\\textit{italic}', ['italic']],
    ['texttt', '\\texttt{code}', ['code']],
    ['textsf', '\\textsf{sans}', ['sans']],
    ['quad-qquad', 'a \\quad b \\qquad c', ['a', 'b', 'c']],
    ['phantom', 'a + \\phantom{b} + c', ['a', 'c']],
    ['hphantom', 'a + \\hphantom{bb} + c', ['a', 'c']],
    ['vphantom', '\\vphantom{\\frac{1}{2}} x', ['x']],
    ['smash', '\\smash{\\frac{1}{2}}', ['1', '2']],
  ];
  for (const [slug, tex, tokens] of textSpacing) {
    add({
      id: `cmd.text.${slug}`,
      title: `Text/spacing command ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 11. Annotations, colors & links
  const annotations = [
    ['underbrace', '\\underbrace{a+b}_{\\text{sum}}', ['a', 'b', 'sum']],
    ['overbrace', '\\overbrace{a+b}^{2}', ['a', 'b', '2']],
    ['overset', 'a \\overset{?}{=} b', ['a', '?', '=', 'b']],
    ['underset', 'a \\underset{*}{=} b', ['a', '=', 'b']],
    ['stackrel', 'a \\stackrel{\\text{def}}{=} b', ['a', 'def', '=', 'b']],
    ['color', '{\\color{red} x} + y', ['x', 'y']],
    ['textcolor', '\\textcolor{blue}{x} + y', ['x', 'y']],
    ['colorbox', '\\colorbox{yellow}{$x$}', ['x']],
    ['href', '\\href{https://example.com}{x}', ['x']],
    ['url', '\\url{https://example.com}', ['example.com']],
  ];
  for (const [slug, tex, tokens] of annotations) {
    add({
      id: `cmd.annot.${slug}`,
      title: `Annotation/styling command ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 12. Equation numbering & references (unique label names!)
  add({
    id: 'cmd.eqnum.tag',
    title: 'Manual equation tag in display math',
    source: '$$\nx^2 + y^2 = 1 \\tag{1}\n$$',
    expect: displayMathExpect({ textContains: ['x', 'y', '1'] }),
  });
  add({
    id: 'cmd.eqnum.tag-star',
    title: 'Unparenthesized tag* in display math',
    source: '$$\nx^2 + y^2 = 1 \\tag*{[A]}\n$$',
    expect: displayMathExpect({ textContains: ['x', 'y', 'A'] }),
  });
  add({
    id: 'cmd.eqnum.label-eqref',
    title: 'Labeled display equation followed by eqref',
    source: '$$\nE = m c^2 \\label{eq:probe-energy-1} \\tag{42}\n$$\n\nSee $\\eqref{eq:probe-energy-1}$.',
    expect: { mathCount: 2, display: ['display', 'inline'], textContains: ['E', 'm', 'c'] },
  });
  add({
    id: 'cmd.eqnum.label-ref',
    title: 'Labeled display equation followed by ref',
    source: '$$\na^2 + b^2 = c^2 \\label{eq:probe-pyth-2} \\tag{43}\n$$\n\nSee $\\ref{eq:probe-pyth-2}$.',
    expect: { mathCount: 2, display: ['display', 'inline'], textContains: ['a', 'b', 'c'] },
  });

  // 13. Extensions & security-sensitive commands
  const extras = [
    ['mhchem-ce', '\\ce{H2O}', ['H', '2', 'O']],
    ['htmlclass', '\\htmlClass{foo}{x}', ['x']],
    ['htmlstyle', '\\htmlStyle{color:red}{x}', ['x']],
    ['includegraphics', '\\includegraphics{x.png}', ['x']],
    ['slashed', '\\slashed{\\partial}', ['∂']],
    ['mathclap', '\\sum_{\\mathclap{1\\le i\\le n}} a_i', ['∑', 'a']],
    ['operatorname-custom-limits', '\\lim\\nolimits_{x\\to 0} f(x)', ['lim', 'f']],
  ];
  for (const [slug, tex, tokens] of extras) {
    add({
      id: `cmd.extra.${slug}`,
      title: `Extension/restricted command ${slug}`,
      source: `$${tex}$`,
      expect: inlineMathExpect({ textContains: tokens }),
    });
  }

  // 14. Custom macros (unique names; placed last in commands suite to avoid leakage)
  add({
    id: 'cmd.macro.newcommand-zero-arg',
    title: 'Zero-argument newcommand macro',
    source: '$\\newcommand{\\probeTau}{\\tau}\\probeTau^2$',
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['τ', '2'] }),
  });
  add({
    id: 'cmd.macro.newcommand-one-arg',
    title: 'One-argument newcommand macro',
    source: '$\\newcommand{\\probeNorm}[1]{\\lvert #1 \\rvert}\\probeNorm{x}$',
    expect: inlineMathExpect({ textContains: ['x'] }),
  });
  add({
    id: 'cmd.macro.newcommand-two-arg',
    title: 'Two-argument newcommand macro',
    source: '$\\newcommand{\\probeInner}[2]{\\langle #1, #2 \\rangle}\\probeInner{u}{v}$',
    expect: inlineMathExpect({ textContains: ['u', 'v'] }),
  });
  add({
    id: 'cmd.macro.renewcommand',
    title: 'Redefining a macro with renewcommand',
    source: '$\\newcommand{\\probeRe}{a}\\renewcommand{\\probeRe}{b}\\probeRe$',
    expect: inlineMathExpect({ textContains: ['b'] }),
  });
  add({
    id: 'cmd.macro.def',
    title: 'TeX primitive def macro',
    source: '$\\def\\probeDef{x+1}\\probeDef$',
    expect: inlineMathExpect({ textContains: ['x', '1'] }),
  });
  add({
    id: 'cmd.macro.gdef-scope',
    title: 'Global gdef macro used in a following expression',
    source: '$\\gdef\\probeGlobal{z^2}\\probeGlobal$ then $\\probeGlobal$.',
    expect: {
      mathCount: 2,
      display: ['inline', 'inline'],
      textContains: ['z', '2'],
      perMath: [
        { mathmlTags: ['msup'], textContains: ['z', '2'] },
        { mathmlTags: ['msup'], textContains: ['z', '2'] },
      ],
    },
  });
  add({
    id: 'cmd.macro.newcommand-cross-expr-scope',
    title: 'Macro defined with newcommand used in a separate expression',
    source: '$\\newcommand{\\probeLocal}{w^2}\\probeLocal$ then $\\probeLocal$.',
    expect: {
      mathCount: 2,
      display: ['inline', 'inline'],
      textContains: ['w', '2'],
      perMath: [
        { mathmlTags: ['msup'], textContains: ['w', '2'] },
        { mathmlTags: ['msup'], textContains: ['w', '2'] },
      ],
    },
  });

  return cases;
}
