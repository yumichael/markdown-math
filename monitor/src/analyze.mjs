// Shared HTML + MathML semantic analyzer for GitHub, VS Code, Webview, and localReference.
import { parseHTML } from 'linkedom';

function collapseWs(text) {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function normSearch(text) {
  return collapseWs(text).normalize('NFKC');
}

const SKIP_MATHML_TAGS = new Set(['annotation', 'annotation-xml']);

function serializeMathNode(node) {
  if (!node) return '';
  if (node.nodeType === 3) {
    const t = collapseWs(node.nodeValue);
    return t;
  }
  if (node.nodeType !== 1) return '';
  const tag = node.tagName.toLowerCase();
  if (SKIP_MATHML_TAGS.has(tag)) return '';
  if (tag === 'semantics') {
    const first = [...node.childNodes].find((c) => c.nodeType === 1 && !SKIP_MATHML_TAGS.has(c.tagName.toLowerCase()));
    return first ? serializeMathNode(first) : '';
  }
  const children = [...node.childNodes].map(serializeMathNode).filter(Boolean);
  // Collapse redundant single-child mrow / mstyle wrappers so trivial grouping tweaks don't cause baseline noise.
  if ((tag === 'mrow' || tag === 'mstyle') && children.length === 1) {
    return children[0];
  }
  if ((tag === 'mrow' || tag === 'mstyle') && children.length === 0) {
    return '';
  }
  if (tag === 'mspace') return '';
  return `<${tag}>${children.join('')}</${tag}>`;
}

function collectMathTags(node, out = new Set()) {
  if (!node || node.nodeType !== 1) return out;
  const tag = node.tagName.toLowerCase();
  if (SKIP_MATHML_TAGS.has(tag)) return out;
  if (tag !== 'math' && tag !== 'semantics') out.add(tag);
  for (const child of node.childNodes) collectMathTags(child, out);
  return out;
}

function collectMathText(node, parts = []) {
  if (!node) return parts;
  if (node.nodeType === 3) {
    const t = collapseWs(node.nodeValue);
    if (t) parts.push(t);
    return parts;
  }
  if (node.nodeType !== 1) return parts;
  const tag = node.tagName.toLowerCase();
  if (SKIP_MATHML_TAGS.has(tag)) return parts;
  for (const child of node.childNodes) collectMathText(child, parts);
  return parts;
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
      const unhydrated = !mathEl && errors.length === 0;
      const isDisplay = el.classList.contains('js-display-math') || mathEl?.getAttribute('display') === 'block';
      items.push({
        el,
        display: isDisplay ? 'display' : 'inline',
        unhydrated,
        errors: errors.filter(Boolean),
        latex: mathEl?.getAttribute('data-latex') ?? null,
        mathml: mathEl ? serializeMathNode(mathEl) : null,
        tags: mathEl ? [...collectMathTags(mathEl)].sort() : [],
        text: mathEl ? collectMathText(mathEl).join(' ') : '',
        mtables: collectMtables(mathEl),
      });
    }
    return items;
  }

  // KaTeX-based renderers: vscode, vscode-webview, local-reference
  const allNodes = [...root.querySelectorAll('.katex, .katex-error')];
  for (const el of allNodes) {
    // Skip nested .katex inside another .katex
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
        mtables: [],
      });
      continue;
    }

    const isDisplay = Boolean(el.closest('.katex-display, .katex-block'));
    const mathEl = el.querySelector('.katex-mathml math') || el.querySelector('math');
    const annotation = el.querySelector('annotation[encoding="application/x-tex"]');
    const merrors = mathEl ? [...mathEl.querySelectorAll('merror')] : [];
    const errors = merrors.map((m) => collapseWs(m.textContent)).filter(Boolean);
    items.push({
      el,
      display: isDisplay ? 'display' : 'inline',
      unhydrated: false,
      errors,
      latex: annotation?.textContent?.trim() ?? null,
      mathml: mathEl ? serializeMathNode(mathEl) : null,
      tags: mathEl ? [...collectMathTags(mathEl)].sort() : [],
      text: mathEl ? collectMathText(mathEl).join(' ') : '',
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

  // Remove VS Code's injected mermaid config span if present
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
  const combinedMathText = normSearch(renderedItems.map((m) => m.text).join(' '));
  const compactMathText = combinedMathText.replace(/\s+/g, '');
  const combinedTags = new Set(renderedItems.flatMap((m) => m.tags));
  const allMtables = renderedItems.flatMap((m) => m.mtables);
  const displayList = mathItems.map((m) => m.display);

  const structuralIssues = [];
  const semanticIssues = [];

  // Container checks
  if (expect.forbiddenContainer && root.querySelector(expect.forbiddenContainer)) {
    structuralIssues.push(`unexpected <${expect.forbiddenContainer}> element created`);
  }
  if (expect.container) {
    const containerEls = [...root.querySelectorAll(expect.container)];
    if (containerEls.length === 0) {
      structuralIssues.push(`expected enclosing <${expect.container}> element missing`);
    } else if (expect.mathCount > 0 && renderedItems.length > 0) {
      const anyInside = renderedItems.some((m) => Boolean(m.el.closest(expect.container)));
      if (!anyInside) {
        structuralIssues.push(`rendered math is not inside <${expect.container}>`);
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

  // Display mode checks (only when count matches and display specified)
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
  if (expect.mtable && renderedItems.length > 0) {
    const { rows, cols, minRows } = expect.mtable;
    const match = allMtables.some((t) => {
      if (rows != null && t.rows !== rows) return false;
      if (minRows != null && t.rows < minRows) return false;
      if (cols != null && !t.colsPerRow.every((c) => c === cols)) return false;
      return true;
    });
    if (!match) {
      semanticIssues.push(
        `mtable mismatch: expected ${JSON.stringify(expect.mtable)}, observed ${JSON.stringify(allMtables)}`,
      );
    }
  }

  // Required & forbidden text tokens in MathML
  if (expect.textContains && renderedItems.length > 0) {
    for (const token of expect.textContains) {
      const needle = normSearch(token);
      const compactNeedle = needle.replace(/\s+/g, '');
      if (needle && !combinedMathText.includes(needle) && !compactMathText.includes(compactNeedle)) {
        semanticIssues.push(`expected math token ${JSON.stringify(token)} missing from "${combinedMathText}"`);
      }
    }
  }
  if (expect.textNotContains && renderedItems.length > 0) {
    for (const token of expect.textNotContains) {
      const needle = normSearch(token);
      if (needle && (combinedMathText.includes(needle) || compactMathText.includes(needle.replace(/\s+/g, '')))) {
        semanticIssues.push(`forbidden math token ${JSON.stringify(token)} found in "${combinedMathText}"`);
      }
    }
  }

  // Surrounding prefix / suffix checks
  if (expect.prefixText) {
    const normOutside = normSearch(outsideText);
    if (!normOutside.includes(normSearch(expect.prefixText))) {
      semanticIssues.push(`expected prefix text ${JSON.stringify(expect.prefixText)} missing from "${normOutside}"`);
    }
  }
  if (expect.suffixText) {
    const normOutside = normSearch(outsideText);
    if (!normOutside.includes(normSearch(expect.suffixText))) {
      semanticIssues.push(`expected suffix text ${JSON.stringify(expect.suffixText)} missing from "${normOutside}"`);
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
    // False positive: math rendered when none was expected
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
  if (renderedItems.length > 0) {
    record.mathml = renderedItems.map((m) => m.mathml);
  }
  if (reasons.length > 0) record.reasons = reasons;

  return record;
}

/**
 * Slice a full rendered document containing PROBE_BEGIN / PROBE_END and PROBE_CANARY_START / PROBE_CANARY_END
 * paragraphs into a map of id -> inner HTML string, plus optional footnote lookup.
 */
export function sliceRenderedDocument(fullHtml) {
  const { document } = parseHTML(`<div id="__doc__">${fullHtml}</div>`);
  const docRoot = document.getElementById('__doc__');

  // Index footnotes if present (GitHub uses id="user-content-fn-<id>", markdown-it-footnote uses id="fn<n>")
  const footnotesById = new Map();
  for (const li of [...docRoot.querySelectorAll('section.footnotes li, .footnotes li')]) {
    const id = (li.getAttribute('id') || '').replace(/^user-content-/, '');
    if (id) footnotesById.set(id.toLowerCase(), li.outerHTML);
  }

  const sections = new Map();
  const canaries = new Map();

  let currentKind = null; // 'case' | 'canary'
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

  // If an unclosed block construct (like unclosed $$) swallowed PROBE_END, flush remaining buffer
  if (currentKind === 'case' && currentId && !sections.has(currentId)) {
    sections.set(currentId, buffer.join('\n'));
  }

  return { sections, canaries, footnotesById };
}

export function verifyFileCanaries(canaries, fileKey, platform) {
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

  if (bottomPos !== undefined) {
    const botCheck = analyzeCaseHtml(
      { id: `${fileKey}.bottom.pos`, expect: { mathCount: 1, display: ['inline'], mathmlTags: ['msup'], textContains: ['x', '2', 'τ'] } },
      bottomPos,
      { platform },
    );
    if (!botCheck.matchesExpectation) {
      failures.push(`bottom positive canary failed — possible bleed-through (${botCheck.status}: ${(botCheck.reasons ?? []).join('; ')})`);
    }
  }

  return failures;
}
