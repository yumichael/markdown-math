// Shared HTML + MathML semantic analyzer for GitHub, VS Code, Webview, and localReference.
import { parseHTML } from 'linkedom';

function collapseWs(text) {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

// Preserve distinct Greek variants (e.g. ϕ U+03D5 vs φ U+03C6, ϵ vs ε) by using NFC,
// folding only Mathematical Alphanumeric Symbols (U+1D400..U+1D7FF) and blackboard-bold letters.
function normExact(text) {
  return collapseWs(text).normalize('NFC');
}

function foldMathAlnum(text) {
  return normExact(text).replace(/[\u{1D400}-\u{1D7FF}ℂℍℕℙℚℝℤ]/gu, (ch) => ch.normalize('NFKC'));
}

function escapeAttr(val) {
  return String(val).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

const SKIP_MATHML_TAGS = new Set(['annotation', 'annotation-xml']);
const SEMANTIC_MATHML_ATTRS = [
  'columnalign',
  'displaystyle',
  'linethickness',
  'mathbackground',
  'mathcolor',
  'mathvariant',
  'notation',
  'open',
  'close',
  'rowalign',
  'separators',
];

// MathML containers whose children form an inferred <mrow>; never unwrap <mrow> under
// positional-operand elements such as <mfrac>, <msup>, <msub>, <msubsup>, <mroot>, <mover>, <munder>, <munderover>.
const INFERRED_MROW_PARENTS = new Set([
  'math',
  'mrow',
  'msqrt',
  'mtd',
  'mstyle',
  'menclose',
  'mpadded',
  'mphantom',
]);

// Map accent glyphs emitted inside KaTeX <mover> nodes back to Unicode combining marks for NFC reconstruction.
const ACCENT_TO_COMBINING = new Map([
  ['ˊ', '\u0301'], ['´', '\u0301'], ['\u0301', '\u0301'],
  ['ˋ', '\u0300'], ['`', '\u0300'], ['\u0300', '\u0300'],
  ['^', '\u0302'], ['ˆ', '\u0302'], ['\u0302', '\u0302'],
  ['~', '\u0303'], ['˜', '\u0303'], ['\u0303', '\u0303'],
  ['¯', '\u0304'], ['ˉ', '\u0304'], ['\u0304', '\u0304'],
  ['¨', '\u0308'], ['\u0308', '\u0308'],
  ['ˇ', '\u030C'], ['\u030C', '\u030C'],
]);

function serializeSemanticAttrs(node) {
  const parts = [];
  for (const attr of SEMANTIC_MATHML_ATTRS) {
    const val = node.getAttribute(attr);
    if (val != null && val !== '') {
      parts.push(` ${attr}="${escapeAttr(val)}"`);
    }
  }
  return parts.join('');
}

function serializeMathNode(node) {
  if (!node) return '';
  if (node.nodeType === 3) {
    return collapseWs(node.nodeValue);
  }
  if (node.nodeType !== 1) return '';
  const tag = node.tagName.toLowerCase();
  if (SKIP_MATHML_TAGS.has(tag)) return '';
  if (tag === 'semantics') {
    const first = [...node.childNodes].find((c) => c.nodeType === 1 && !SKIP_MATHML_TAGS.has(c.tagName.toLowerCase()));
    return first ? serializeMathNode(first) : '';
  }
  if (tag === 'mspace') return '';

  const attrs = serializeSemanticAttrs(node);
  const children = [...node.childNodes].map(serializeMathNode).filter(Boolean);

  // Only collapse mrow / mstyle wrappers that carry no preserved semantic attributes.
  if ((tag === 'mrow' || tag === 'mstyle') && !attrs) {
    if (children.length === 0) return '';
    if (children.length === 1) return children[0];
  }
  return `<${tag}${attrs}>${children.join('')}</${tag}>`;
}

// Flatten attribute-free <mrow> wrappers ONLY inside inferred-row parents,
// preserving positional operand boundaries under <mfrac>, <msup>, <msub>, etc.
export function stripMrowGrouping(mathml) {
  if (typeof mathml !== 'string' || !mathml.includes('<mrow>')) return mathml;
  const { document } = parseHTML(`<div id="__m__">${mathml}</div>`);
  const root = document.getElementById('__m__');
  const serialize = (node, parentTag) => {
    if (node.nodeType === 3) return node.nodeValue;
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase();
    const attrs = [...node.attributes].map((a) => ` ${a.name}="${escapeAttr(a.value)}"`).join('');
    const unwrap = tag === 'mrow' && !attrs && INFERRED_MROW_PARENTS.has(parentTag);
    const nextParent = unwrap ? parentTag : tag;
    const inner = [...node.childNodes].map((c) => serialize(c, nextParent)).join('');
    return unwrap ? inner : `<${tag}${attrs}>${inner}</${tag}>`;
  };
  return [...root.childNodes].map((c) => serialize(c, '')).join('');
}

function collectMathTags(node, out = new Set()) {
  if (!node || node.nodeType !== 1) return out;
  const tag = node.tagName.toLowerCase();
  if (SKIP_MATHML_TAGS.has(tag)) return out;
  if (tag !== 'math' && tag !== 'semantics') out.add(tag);
  for (const child of node.childNodes) collectMathTags(child, out);
  return out;
}

function collectMathText(node, parts = [], { reconstructAccents = false } = {}) {
  if (!node) return parts;
  if (node.nodeType === 3) {
    const t = collapseWs(node.nodeValue);
    if (t) parts.push(t);
    return parts;
  }
  if (node.nodeType !== 1) return parts;
  const tag = node.tagName.toLowerCase();
  if (SKIP_MATHML_TAGS.has(tag)) return parts;

  if (reconstructAccents && tag === 'mover') {
    const elChildren = [...node.childNodes].filter((c) => c.nodeType === 1);
    if (elChildren.length === 2) {
      const baseText = collectMathText(elChildren[0], [], { reconstructAccents }).join('');
      const accentText = collectMathText(elChildren[1], [], { reconstructAccents }).join('');
      const combining = ACCENT_TO_COMBINING.get(accentText);
      if (baseText.length === 1 && combining) {
        parts.push((baseText + combining).normalize('NFC'));
        return parts;
      }
    }
  }

  for (const child of node.childNodes) collectMathText(child, parts, { reconstructAccents });
  return parts;
}

function collectUnexpandedCommands(mathEl) {
  if (!mathEl) return [];
  const found = [];
  for (const mtext of [...mathEl.querySelectorAll('mtext')]) {
    const txt = collapseWs(mtext.textContent);
    const color = (mtext.getAttribute('mathcolor') || '').toLowerCase();
    if ((color === 'red' && txt) || /^\\[A-Za-z]+$/.test(txt)) {
      found.push(`unexpanded command: ${txt}`);
    }
  }
  return found;
}

function collectMtables(mathEl) {
  if (!mathEl) return [];
  const tables = [...mathEl.querySelectorAll('mtable')];
  return tables.map((table) => {
    const rows = [...table.childNodes].filter(
      (c) => c.nodeType === 1 && (c.tagName.toLowerCase() === 'mtr' || c.tagName.toLowerCase() === 'mlabeledtr'),
    );
    const colsPerRow = rows.map((row) =>
      [...row.childNodes].filter((c) => c.nodeType === 1 && c.tagName.toLowerCase() === 'mtd').length,
    );
    return { rows: rows.length, colsPerRow };
  });
}

function extractMathElements(root, platform) {
  const items = [];

  if (platform === 'github') {
    const renderers = [...root.querySelectorAll('math-renderer')];
    for (const el of renderers) {
      const mathEl = el.querySelector('math');
      const flashErr = el.querySelector('.flash-error');
      const merrors = mathEl ? [...mathEl.querySelectorAll('merror, [data-mjx-error]')] : [];
      const errors = [];
      if (flashErr) errors.push(collapseWs(flashErr.textContent));
      for (const me of merrors) {
        errors.push(collapseWs(me.getAttribute('data-mjx-error') || me.textContent));
      }
      errors.push(...collectUnexpandedCommands(mathEl));
      const unhydrated = !mathEl && errors.length === 0;
      const isDisplay = el.classList.contains('js-display-math') || mathEl?.getAttribute('display') === 'block';
      items.push({
        el,
        display: isDisplay ? 'display' : 'inline',
        unhydrated,
        errors: [...new Set(errors.filter(Boolean))],
        latex: mathEl?.getAttribute('data-latex') ?? null,
        mathml: mathEl ? serializeMathNode(mathEl) : null,
        tags: mathEl ? [...collectMathTags(mathEl)].sort() : [],
        text: mathEl ? collectMathText(mathEl).join(' ') : '',
        reconstructedText: mathEl ? collectMathText(mathEl, [], { reconstructAccents: true }).join(' ') : '',
        mtables: collectMtables(mathEl),
      });
    }
    return items;
  }

  // KaTeX-based renderers: vscode, vscode-webview, local-reference
  const allNodes = [...root.querySelectorAll('.katex, .katex-error')];
  for (const el of allNodes) {
    if (el.parentElement?.closest('.katex, .katex-error')) continue;
    if (el.classList.contains('katex-error')) {
      const isDisplay = Boolean(el.closest('.katex-display, .katex-block'));
      items.push({
        el,
        display: isDisplay ? 'display' : 'inline',
        unhydrated: false,
        errors: [collapseWs(el.textContent || el.getAttribute('title') || 'KaTeX error')],
        latex: el.getAttribute('title') ?? null,
        mathml: null,
        tags: [],
        text: '',
        reconstructedText: '',
        mtables: [],
      });
      continue;
    }

    const isDisplay = Boolean(el.closest('.katex-display, .katex-block'));
    const mathEl = el.querySelector('.katex-mathml math') || el.querySelector('math');
    const annotation = el.querySelector('annotation[encoding="application/x-tex"]');
    const merrors = mathEl ? [...mathEl.querySelectorAll('merror')] : [];
    const errors = [
      ...merrors.map((m) => collapseWs(m.textContent)),
      ...collectUnexpandedCommands(mathEl),
    ].filter(Boolean);
    items.push({
      el,
      display: isDisplay ? 'display' : 'inline',
      unhydrated: false,
      errors: [...new Set(errors)],
      latex: annotation?.textContent?.trim() ?? null,
      mathml: mathEl ? serializeMathNode(mathEl) : null,
      tags: mathEl ? [...collectMathTags(mathEl)].sort() : [],
      text: mathEl ? collectMathText(mathEl).join(' ') : '',
      reconstructedText: mathEl ? collectMathText(mathEl, [], { reconstructAccents: true }).join(' ') : '',
      mtables: collectMtables(mathEl),
    });
  }
  return items;
}

function extractOutsideText(root, platform) {
  const clone = root.cloneNode(true);
  const selector = platform === 'github'
    ? 'math-renderer'
    : '.katex-display, .katex, .katex-error';
  for (const node of [...clone.querySelectorAll(selector)]) {
    if (node.parentNode) {
      node.replaceWith(clone.ownerDocument.createTextNode('⟪MATH⟫'));
    }
  }
  return collapseWs(clone.textContent);
}

function tokenMatchesText(text, token) {
  const exactNeedle = normExact(token);
  if (!exactNeedle) return true;
  const exactHay = normExact(text);
  const compactHay = exactHay.replace(/\s+/g, '');
  const compactNeedle = exactNeedle.replace(/\s+/g, '');
  if (exactHay.includes(exactNeedle) || compactHay.includes(compactNeedle)) return true;

  const foldedHay = foldMathAlnum(text);
  const foldedCompact = foldedHay.replace(/\s+/g, '');
  return foldedHay.includes(exactNeedle) || foldedCompact.includes(compactNeedle);
}

export function analyzeCaseHtml(caseSpec, html, { platform }) {
  const expect = caseSpec.expect ?? { mathCount: 0 };
  if (html == null) {
    return {
      status: 'infra-error',
      matchesExpectation: false,
      mathCount: 0,
      reasons: ['missing probe container in rendered output'],
    };
  }

  const { document } = parseHTML(`<div id="__probe_root__">${html}</div>`);
  const root = document.getElementById('__probe_root__');

  for (const el of [...root.querySelectorAll('#markdown-mermaid')]) el.remove();

  const mathItems = extractMathElements(root, platform);
  const unhydratedCount = mathItems.filter((m) => m.unhydrated).length;
  if (unhydratedCount > 0) {
    return {
      status: 'infra-error',
      matchesExpectation: false,
      mathCount: mathItems.length,
      reasons: [`${unhydratedCount} math-renderer element(s) did not hydrate`],
    };
  }

  const allErrors = mathItems.flatMap((m) => m.errors);
  const renderedItems = mathItems.filter((m) => m.errors.length === 0);
  const outsideText = extractOutsideText(root, platform);
  const combinedMathText = renderedItems.map((m) => m.text).join(' ');
  const combinedReconstructedText = renderedItems.map((m) => m.reconstructedText).join(' ');
  const combinedTags = new Set(renderedItems.flatMap((m) => m.tags));
  const allMtables = renderedItems.flatMap((m) => m.mtables);
  const displayList = mathItems.map((m) => m.display);

  const structuralIssues = [];
  const semanticIssues = [];

  const isKatexInternal = (el) => platform !== 'github' && Boolean(el.closest('.katex, .katex-display, .katex-error'));
  const mathWrapperOf = (m) => (platform === 'github' ? m.el : (m.el.closest('.katex-display, .katex-block') || m.el));

  // Stripped content assertion (e.g. HTML comments must leave no visible text)
  if (expect.stripped && outsideText.length > 0) {
    semanticIssues.push(`expected stripped content, but visible text remained: "${normExact(outsideText)}"`);
  }

  // Container checks: start ancestor lookup at the math wrapper's parent so <span class="katex"> never self-matches <span>.
  if (expect.forbiddenContainer) {
    const badEls = [...root.querySelectorAll(expect.forbiddenContainer)].filter((el) => !isKatexInternal(el));
    if (badEls.length > 0) {
      structuralIssues.push(`unexpected <${expect.forbiddenContainer}> element created`);
    }
  }
  if (expect.container) {
    const containerEls = [...root.querySelectorAll(expect.container)].filter((el) => !isKatexInternal(el));
    if (containerEls.length === 0) {
      structuralIssues.push(`expected enclosing <${expect.container}> element missing`);
    } else if (expect.mathCount > 0 && renderedItems.length > 0) {
      const allInside = renderedItems.every((m) => {
        const parent = mathWrapperOf(m).parentElement;
        return Boolean(parent && parent !== root && parent.closest(expect.container));
      });
      if (!allInside) {
        structuralIssues.push(`not all rendered math elements are inside <${expect.container}>`);
      }
    }
  }

  // Table integrity checks
  if (expect.tableRows != null || expect.tableCols != null) {
    const table = root.querySelector('table');
    if (!table) {
      structuralIssues.push('expected <table> missing');
    } else {
      const bodyRows = [...table.querySelectorAll('tbody tr')];
      if (expect.tableRows != null && bodyRows.length !== expect.tableRows) {
        structuralIssues.push(`expected ${expect.tableRows} table body row(s), got ${bodyRows.length}`);
      }
      if (expect.tableCols != null) {
        for (const row of bodyRows) {
          const cols = row.querySelectorAll('td').length;
          if (cols !== expect.tableCols) {
            structuralIssues.push(`expected ${expect.tableCols} table column(s), got ${cols}`);
          }
        }
      }
    }
  }

  // Math count checks
  if (expect.mathCount != null && mathItems.length !== expect.mathCount) {
    semanticIssues.push(`expected ${expect.mathCount} math element(s), got ${mathItems.length}`);
  }

  // Display mode checks
  if (expect.display && mathItems.length === expect.display.length) {
    for (let i = 0; i < expect.display.length; i++) {
      if (displayList[i] !== expect.display[i]) {
        semanticIssues.push(`math[${i}] expected ${expect.display[i]} mode, got ${displayList[i]}`);
      }
    }
  }

  // MathML tag presence checks
  if (expect.mathmlTags && renderedItems.length > 0) {
    for (const tag of expect.mathmlTags) {
      if (!combinedTags.has(tag)) {
        semanticIssues.push(`expected MathML <${tag}> missing`);
      }
    }
  }

  // mtable row/column checks
  const mtableMatches = (table, spec) => {
    if (spec.rows != null && table.rows !== spec.rows) return false;
    if (spec.minRows != null && table.rows < spec.minRows) return false;
    if (spec.cols != null && !table.colsPerRow.every((c) => c === spec.cols)) return false;
    return true;
  };
  if (expect.mtable && renderedItems.length > 0) {
    if (!allMtables.some((t) => mtableMatches(t, expect.mtable))) {
      semanticIssues.push(
        `mtable mismatch: expected ${JSON.stringify(expect.mtable)}, observed ${JSON.stringify(allMtables)}`,
      );
    }
  }
  if (expect.mtables && renderedItems.length > 0) {
    const ok = allMtables.length >= expect.mtables.length
      && expect.mtables.every((spec, idx) => mtableMatches(allMtables[idx], spec));
    if (!ok) {
      semanticIssues.push(
        `mtables mismatch: expected ${JSON.stringify(expect.mtables)}, observed ${JSON.stringify(allMtables)}`,
      );
    }
  }

  // Required & forbidden text tokens across combined MathML
  if (expect.textContains && renderedItems.length > 0) {
    for (const token of expect.textContains) {
      if (!tokenMatchesText(combinedMathText, token) && !tokenMatchesText(combinedReconstructedText, token)) {
        semanticIssues.push(`expected math token ${JSON.stringify(token)} missing from "${normExact(combinedMathText)}"`);
      }
    }
  }
  if (expect.textNotContains && renderedItems.length > 0) {
    for (const token of expect.textNotContains) {
      if (tokenMatchesText(combinedMathText, token) || tokenMatchesText(combinedReconstructedText, token)) {
        semanticIssues.push(`forbidden math token ${JSON.stringify(token)} found in "${normExact(combinedMathText)}"`);
      }
    }
  }

  // Per-expression assertions for multi-formula cases
  if (expect.perMath && renderedItems.length === expect.perMath.length) {
    for (let i = 0; i < expect.perMath.length; i++) {
      const sub = expect.perMath[i];
      const item = renderedItems[i];
      for (const token of sub.textContains ?? []) {
        if (!tokenMatchesText(item.text, token) && !tokenMatchesText(item.reconstructedText, token)) {
          semanticIssues.push(`math[${i}] expected token ${JSON.stringify(token)} missing from "${normExact(item.text)}"`);
        }
      }
      for (const tag of sub.mathmlTags ?? []) {
        if (!item.tags.includes(tag)) {
          semanticIssues.push(`math[${i}] expected MathML <${tag}> missing`);
        }
      }
    }
  }

  // Positional prefix / suffix checks around math markers
  if (expect.prefixText || expect.suffixText) {
    const firstIdx = outsideText.indexOf('⟪MATH⟫');
    const lastIdx = outsideText.lastIndexOf('⟪MATH⟫');
    const beforeMath = firstIdx >= 0 ? normExact(outsideText.slice(0, firstIdx)) : '';
    const afterMath = lastIdx >= 0 ? normExact(outsideText.slice(lastIdx + '⟪MATH⟫'.length)) : '';
    if (expect.prefixText && (firstIdx < 0 || !beforeMath.includes(normExact(expect.prefixText)))) {
      semanticIssues.push(`expected prefix text ${JSON.stringify(expect.prefixText)} missing before math in "${normExact(outsideText)}"`);
    }
    if (expect.suffixText && (lastIdx < 0 || !afterMath.includes(normExact(expect.suffixText)))) {
      semanticIssues.push(`expected suffix text ${JSON.stringify(expect.suffixText)} missing after math in "${normExact(outsideText)}"`);
    }
  }

  // Status classification (kebab-case)
  let status;
  let matchesExpectation;
  const reasons = [...allErrors.map((e) => `render error: ${e}`), ...structuralIssues, ...semanticIssues];

  if (allErrors.length > 0) {
    status = 'render-error';
    matchesExpectation = false;
  } else if (structuralIssues.length > 0) {
    status = 'structural-break';
    matchesExpectation = false;
  } else if (mathItems.length === 0) {
    status = 'literal';
    matchesExpectation = expect.mathCount === 0 && semanticIssues.length === 0;
  } else if (expect.mathCount === 0) {
    status = 'rendered';
    matchesExpectation = false;
  } else if (semanticIssues.length > 0) {
    status = 'altered';
    matchesExpectation = false;
  } else {
    status = 'rendered';
    matchesExpectation = true;
  }

  const record = {
    status,
    matchesExpectation,
    mathCount: mathItems.length,
    display: displayList,
  };
  if (allErrors.length > 0) record.errors = allErrors;
  if (allMtables.length > 0) record.mtables = allMtables;
  if (mathItems.some((m) => m.mathml != null)) {
    record.mathml = mathItems.map((m) => m.mathml);
  }
  if (reasons.length > 0) record.reasons = reasons;

  return record;
}

/**
 * Slice a full rendered document containing PROBE_BEGIN / PROBE_END and PROBE_CANARY_START / PROBE_CANARY_END
 * paragraphs into a map of id -> inner HTML string, plus footnote index.
 */
export function sliceRenderedDocument(fullHtml) {
  const { document } = parseHTML(`<div id="__doc__">${fullHtml}</div>`);
  const docRoot = document.getElementById('__doc__');

  const footnotesById = new Map();
  for (const li of [...docRoot.querySelectorAll('section.footnotes li, .footnotes li')]) {
    const id = (li.getAttribute('id') || '').replace(/^user-content-/, '');
    if (id) footnotesById.set(id.toLowerCase(), li.outerHTML);
  }

  const sections = new Map();
  const canaries = new Map();

  let currentKind = null;
  let currentId = null;
  let buffer = [];

  for (const node of [...docRoot.childNodes]) {
    if (node.nodeType === 1 && node.tagName.toLowerCase() === 'p') {
      const txt = collapseWs(node.textContent);
      const mBegin = txt.match(/^PROBE_BEGIN\s+([a-z0-9.-]+)$/);
      if (mBegin) {
        currentKind = 'case';
        currentId = mBegin[1];
        buffer = [];
        continue;
      }
      const mEnd = txt.match(/^PROBE_END\s+([a-z0-9.-]+)$/);
      if (mEnd && currentKind === 'case' && currentId === mEnd[1]) {
        sections.set(currentId, buffer.join('\n'));
        currentKind = null;
        currentId = null;
        buffer = [];
        continue;
      }
      const mCanaryStart = txt.match(/^PROBE_CANARY_START\s+([a-z0-9.-]+)$/);
      if (mCanaryStart) {
        currentKind = 'canary';
        currentId = mCanaryStart[1];
        buffer = [];
        continue;
      }
      const mCanaryEnd = txt.match(/^PROBE_CANARY_END\s+([a-z0-9.-]+)$/);
      if (mCanaryEnd && currentKind === 'canary' && currentId === mCanaryEnd[1]) {
        canaries.set(currentId, buffer.join('\n'));
        currentKind = null;
        currentId = null;
        buffer = [];
        continue;
      }
    }
    if (currentId) {
      if (node.nodeType === 1) buffer.push(node.outerHTML);
      else if (node.nodeType === 3 && node.nodeValue.trim()) buffer.push(node.nodeValue);
    }
  }

  if (currentKind === 'case' && currentId && !sections.has(currentId)) {
    sections.set(currentId, buffer.join('\n'));
  }

  return { sections, canaries, footnotesById };
}

export function resolveFootnoteHtml(caseHtml, footnoteId, footnotesById) {
  const { document } = parseHTML(`<div>${caseHtml}</div>`);
  for (const a of [...document.querySelectorAll('a[href]')]) {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) {
      const targetKey = href.slice(1).replace(/^user-content-/, '').toLowerCase();
      if (footnotesById.has(targetKey)) {
        return footnotesById.get(targetKey);
      }
    }
  }
  const exact = `fn-${footnoteId}`.toLowerCase();
  if (footnotesById.has(exact)) return footnotesById.get(exact);
  const prefix = `${exact}-`;
  for (const [key, html] of footnotesById) {
    if (key.startsWith(prefix)) return html;
  }
  return null;
}

export function verifyFileCanaries(canaries, fileKey, platform, { requireBottomCanary = true } = {}) {
  const failures = [];
  const topPos = canaries.get(`${fileKey}.top.pos`);
  const topNeg = canaries.get(`${fileKey}.top.neg`);
  const bottomPos = canaries.get(`${fileKey}.bottom.pos`);

  const posCheck = analyzeCaseHtml(
    { id: `${fileKey}.top.pos`, expect: { mathCount: 1, display: ['inline'], mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] } },
    topPos ?? null,
    { platform },
  );
  if (!posCheck.matchesExpectation) {
    failures.push(`top positive canary failed (${posCheck.status}: ${(posCheck.reasons ?? []).join('; ')})`);
  }

  const negCheck = analyzeCaseHtml(
    { id: `${fileKey}.top.neg`, expect: { mathCount: 0, container: 'code' } },
    topNeg ?? null,
    { platform },
  );
  if (!negCheck.matchesExpectation) {
    failures.push(`top negative canary failed (${negCheck.status}: ${(negCheck.reasons ?? []).join('; ')})`);
  }

  if (requireBottomCanary) {
    if (bottomPos === undefined) {
      failures.push('bottom positive canary missing — possible truncation or bleed-through');
    } else {
      const botCheck = analyzeCaseHtml(
        { id: `${fileKey}.bottom.pos`, expect: { mathCount: 1, display: ['inline'], mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] } },
        bottomPos,
        { platform },
      );
      if (!botCheck.matchesExpectation) {
        failures.push(`bottom positive canary failed — possible bleed-through (${botCheck.status}: ${(botCheck.reasons ?? []).join('; ')})`);
      }
    }
  }

  return failures;
}
