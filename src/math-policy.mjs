// Local checks for the shared Markdown math policy. No subprocesses or network.
import { createRequire } from 'node:module';

export const RULES = Object.freeze({
  // Compatibility rules (observed rendering failures on GitHub or VS Code)
  delimiters: { kind: 'compat', summary: 'Unsupported, unclosed, directly adjacent, or leading-whitespace math delimiters' },
  'delimiter-adjacency': { kind: 'compat', summary: 'Invalid character touching an opening or closing math delimiter' },
  'unsupported-context': { kind: 'compat', summary: 'Math inside an incompatible Markdown or HTML context' },
  'display-boundaries': { kind: 'compat', summary: 'Missing blank lines around $$, blank lines or block triggers inside $$, or inline-embedded $$' },
  'markdown-collision': { kind: 'compat', summary: 'Markdown syntax inside math that alters or breaks rendering' },
  'unsupported-command': { kind: 'compat', summary: 'LaTeX command or macro rejected by GitHub or VS Code' },

  // Writing convention rules (render on both, enforced for predictable style and navigation)
  'inline-style': { kind: 'style', summary: 'Trailing or Unicode interior whitespace, multiline inline, empty, or backtick-delimiter convention' },
  'display-style': { kind: 'style', summary: 'Display math layout and fenced math convention' },
  'plain-heading': { kind: 'style', summary: 'Plain text or Unicode in headings for stable anchors' },
  'table-pipe': { kind: 'style', summary: 'Avoid Markdown-escaped pipes inside table math' },

  // Local renderer validation (--render)
  'katex-render': { kind: 'render', summary: 'Local KaTeX rendering error' },
});

const UNSUPPORTED_CMD_RE = /\\(?:operatorname\*?|bm|[hv]?phantom|(?:re)?newcommand|g?def|DeclareMathOperator|slashed|htmlClass|htmlStyle|href|url|includegraphics)\b/;
const GFM_ESCAPE_RE = /(?<!\\)\\(?:\\\\)*([{}%$&#_])/;
const DISPLAY_BAD_ROWBREAK_RE = /\\\\{2,}|(?<!\\)\\\\(?=[ \t]*[^\s\n])/;
const TIGHT_STAR_RE = /(?:^|[^\s\\])\*[^*\s][^*]*\*(?:[^\s]|$)|\*\*/;
const HTML_TAG_IN_MATH_RE = /<[A-Za-z/!][^>]*>/;
const LINK_IN_MATH_RE = /\[[^\]]+\]\([^)]+\)/;
const AUTOLINK_IN_MATH_RE = /https?:\/\//;
const DISPLAY_BLOCK_TRIGGER_RE = /^\s*(?:=+\s*$|---+\s*$|[-*+]\s|>\s?|#\s)/;
const VOID_HTML_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const CODE_HTML_TAGS = new Set(['code', 'pre']);
const ASCII_PUNCT_RE = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;

let parser;
let katex;
const rendered = new Map();

function load() {
  if (!parser) {
    const require = createRequire(import.meta.url);
    const MarkdownIt = require('markdown-it');
    const pluginRequire = createRequire(require.resolve('@vscode/markdown-it-katex'));
    const pinnedVersion = require('../package.json').dependencies.katex;
    const localKatex = require('katex');
    if (localKatex.version !== pinnedVersion || pluginRequire('katex').version !== pinnedVersion) {
      throw new Error(`KaTeX must resolve to ${pinnedVersion} for both the checker and VS Code plugin. See the npm override in the markdown-math README.`);
    }
    const plugin = require('@vscode/markdown-it-katex').default;
    parser = new MarkdownIt({ html: true }).use(plugin);
    katex = localKatex;
  }
}

function maskSameLength(str) {
  return str.replace(/[^\n]/g, ' ');
}

function scanLinkDestinationEnd(text, openParenIndex) {
  let i = openParenIndex + 1;
  let depth = 1;
  let quote = null;
  while (i < text.length && depth > 0) {
    if (text[i] === '\\' && i + 1 < text.length) {
      i += 2;
      continue;
    }
    if (text[i] === '\n' && text[i + 1] === '\n') return -1;
    if (quote) {
      if (text[i] === quote) quote = null;
      i++;
      continue;
    }
    if (depth === 1 && (text[i] === '"' || text[i] === "'") && /\s/.test(text[i - 1] ?? '')) {
      quote = text[i];
      i++;
      continue;
    }
    if (depth === 1 && text[i] === '<' && (i === openParenIndex + 1 || /\s/.test(text[i - 1]))) {
      let gt = i + 1;
      while (gt < text.length && text[gt] !== '\n' && text[gt] !== '>') {
        if (text[gt] === '\\' && gt + 1 < text.length) { gt += 2; continue; }
        gt++;
      }
      if (text[gt] === '>') {
        i = gt + 1;
        continue;
      }
    }
    if (text[i] === '(') depth++;
    else if (text[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function maskLinkDestinations(text) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    if (text[i] === ']' && text[i + 1] === '(') {
      const close = scanLinkDestinationEnd(text, i + 1);
      if (close >= 0) {
        out += `](${maskSameLength(text.slice(i + 2, close))})`;
        i = close + 1;
        continue;
      }
    }
    out += text[i];
    i++;
  }
  return out;
}

function maskInlineRegions(text) {
  // Preserve exact length and newlines while masking inline code spans, HTML comments, HTML code/pre, autolinks, and link URLs.
  const noCode = text.replace(/(`+)([\s\S]*?)\1(?!`)/g, maskSameLength);
  const noHtmlOrAutolink = noCode
    .replace(/<!--[\s\S]*?-->/g, maskSameLength)
    .replace(/<(code|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, maskSameLength)
    .replace(/<[A-Za-z][A-Za-z0-9+.-]{1,31}:[^\s<>]*>/g, maskSameLength);
  return maskLinkDestinations(noHtmlOrAutolink);
}

function stripNonMathHtmlRegions(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(code|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
}

function isEscaped(str, index) {
  let backslashes = 0;
  for (let k = index - 1; k >= 0 && str[k] === '\\'; k--) backslashes++;
  return backslashes % 2 === 1;
}

function looksLikeCurrency(inner, nextChar) {
  return /^\d/.test(inner) && (/\s$/.test(inner) || /^\d/.test(nextChar));
}

function containsRawMath(text) {
  const clean = maskInlineRegions(text);
  if (/(?<!\\)\$\$[\s\S]*?(?<!\\)\$\$/.test(clean)) return true;
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === '\\') { i++; continue; }
    if (clean[i] !== '$' || clean[i + 1] === '$') continue;
    let end = i + 1;
    while (end < clean.length && clean[end] !== '\n') {
      if (clean[end] === '\\') { end += 2; continue; }
      if (clean[end] === '$') break;
      end++;
    }
    if (clean[end] !== '$') continue;
    const inner = clean.slice(i + 1, end);
    const nextChar = clean[end + 1] ?? '';
    if (inner.trim().length > 0 && !looksLikeCurrency(inner, nextChar)) return true;
    i = end;
  }
  return false;
}

function advanceCursorOverText(raw, cursor, text) {
  if (!text) return cursor;
  if (raw.startsWith(text, cursor)) return cursor + text.length;
  let r = cursor;
  let t = 0;
  while (t < text.length && r < raw.length) {
    if (raw[r] === '\\' && r + 1 < raw.length && ASCII_PUNCT_RE.test(raw[r + 1]) && raw[r + 1] === text[t]) {
      r += 2;
      t++;
    } else if (raw[r] === text[t]) {
      r++;
      t++;
    } else if (raw[r] === '&') {
      const semi = raw.indexOf(';', r + 1);
      if (semi > r && semi - r <= 12) {
        r = semi + 1;
        t++;
      } else {
        break;
      }
    } else {
      break;
    }
  }
  return t === text.length ? r : cursor;
}

function advanceCursorOverCodeSpan(raw, cursor) {
  const open = raw.indexOf('`', cursor);
  if (open < 0) return cursor;
  let ticks = 0;
  while (raw[open + ticks] === '`') ticks++;
  const fence = '`'.repeat(ticks);
  let pos = open + ticks;
  while (pos < raw.length) {
    const next = raw.indexOf(fence, pos);
    if (next < 0) return cursor;
    const after = next + ticks;
    if (raw[next - 1] !== '`' && raw[after] !== '`') return after;
    pos = next + 1;
  }
  return cursor;
}

function advanceCursorOverLinkClose(raw, cursor, isAutolink) {
  if (isAutolink) {
    return raw[cursor] === '>' ? cursor + 1 : cursor;
  }
  const closeBracket = raw.indexOf(']', cursor);
  if (closeBracket < 0) return cursor;
  const nextChar = raw[closeBracket + 1];
  if (nextChar === '(') {
    const closeParen = scanLinkDestinationEnd(raw, closeBracket + 1);
    return closeParen >= 0 ? closeParen + 1 : closeBracket + 1;
  }
  if (nextChar === '[') {
    const refEnd = raw.indexOf(']', closeBracket + 2);
    return refEnd >= 0 ? refEnd + 1 : closeBracket + 1;
  }
  return closeBracket + 1;
}

function findFormulaRange(raw, masked, delim, content, cursor) {
  const full = `${delim}${content}${delim}`;
  let pos = cursor;
  while (pos <= raw.length - full.length) {
    const idx = raw.indexOf(full, pos);
    if (idx < 0) return null;
    if (masked[idx] === '$' && !isEscaped(raw, idx)) {
      return [idx, idx + full.length];
    }
    pos = idx + 1;
  }
  return null;
}

function stripBlockquotePrefix(line) {
  return line.replace(/^(?: {0,3}> ?)+/, '');
}

function formulaStarFlanking(math) {
  const cleaned = `$${math.replace(/\\(?:begin|end)\{[^}]*\}/g, '').replace(/\\\*/g, '')}$`;
  return {
    canOpen: /\*(?!\s)/.test(cleaned),
    canClose: /(?<!\s)\*/.test(cleaned),
  };
}

export function checkMath(source, { render = false } = {}) {
  if (!source.includes('$') && !/\\[([]/.test(source) && !/^\s*(?:`{3,}|~{3,})math\b/m.test(source)) return [];
  load();
  const lines = source.split('\n');
  const issues = [];
  const add = (line, rule, message) => issues.push({ line: line + 1, rule, message });

  const checkFormula = (math, line, display) => {
    if (UNSUPPORTED_CMD_RE.test(math)) {
      add(line, 'unsupported-command', 'Avoid commands or macros rejected by GitHub or VS Code (such as \\operatorname, \\bm, \\phantom, \\newcommand, \\href).');
    }
    if (GFM_ESCAPE_RE.test(math)) {
      add(line, 'markdown-collision', 'GitHub strips Markdown backslashes before {, }, %, $, &, #, and _; use \\lbrace/\\rbrace or rewrite outside math.');
    }
    if (!display && /\\\\/.test(math)) {
      add(line, 'markdown-collision', 'Avoid \\\\ row breaks inside inline math; GitHub alters backslashes.');
    }
    if (display && DISPLAY_BAD_ROWBREAK_RE.test(math)) {
      add(line, 'markdown-collision', 'Put \\\\ at the end of a line in multiline display math without optional spacing or quadruple backslashes.');
    }
    if (math.includes('`')) {
      add(line, 'markdown-collision', 'Avoid backticks inside math formulas.');
    }
    if (math.includes('~')) {
      add(line, 'markdown-collision', 'Avoid raw ~ inside math; GitHub can parse tildes as Markdown formatting. Use \\sim, \\tilde, or \\,.');
    }
    const mathNoEnvs = math.replace(/\\(?:begin|end)\{[^}]*\}/g, '');
    if (TIGHT_STAR_RE.test(mathNoEnvs)) {
      add(line, 'markdown-collision', 'Avoid tight * pairs or ** inside math; GitHub can parse them as emphasis. Use \\ast or spaces.');
    }
    if (HTML_TAG_IN_MATH_RE.test(math)) {
      add(line, 'markdown-collision', 'Avoid HTML-tag-like <...> sequences inside math; add spaces around < and > or use \\lt/\\gt/\\langle.');
    }
    if (LINK_IN_MATH_RE.test(math) || AUTOLINK_IN_MATH_RE.test(math)) {
      add(line, 'markdown-collision', 'Avoid Markdown links or bare URLs inside math.');
    }
    if (render) {
      const key = `${display}:${math}`;
      if (!rendered.has(key)) {
        try {
          katex.renderToString(math, { displayMode: display, throwOnError: true, strict: 'error', trust: false });
          rendered.set(key, null);
        } catch (error) {
          rendered.set(key, error.message);
        }
      }
      if (rendered.get(key)) add(line, 'katex-render', rendered.get(key));
    }
  };

  const tokens = parser.parse(source, {});

  // Collect atomic literal line ranges and parsed inline token line ranges for footnote-definition scanning.
  const literalLines = new Set();
  const inlineTokenLines = new Set();
  for (const token of tokens) {
    if (!token.map) continue;
    if (token.type === 'fence' || token.type === 'html_block') {
      for (let l = token.map[0]; l < token.map[1]; l++) literalLines.add(l);
    } else if (token.type === 'inline') {
      for (let l = token.map[0]; l < token.map[1]; l++) inlineTokenLines.add(l);
    }
  }

  // Detect footnote definitions consumed by CommonMark as link-reference definitions (math-only or indented display).
  for (let l = 0; l < lines.length; l++) {
    if (literalLines.has(l)) continue;
    const defMatch = lines[l].match(/^ {0,3}\[\^[^\]]+\]:(.*)$/);
    if (!defMatch) continue;
    const body = defMatch[1].trim();
    if (!body) {
      let next = l + 1;
      while (next < lines.length && lines[next].trim() === '') next++;
      if (next < lines.length && !literalLines.has(next) && /^(?: {2,}|\t)\$\$/.test(lines[next])) {
        add(next, 'unsupported-context', 'Move display math outside footnote definitions.');
      }
    } else if (!inlineTokenLines.has(l) && containsRawMath(body)) {
      add(l, 'unsupported-context', 'Move math outside footnote definitions; GitHub leaves it literal.');
    }
  }

  const stack = [];
  let mappedLine = 0;
  let detailsDepth = 0;
  let lastFootnoteLine = -10;

  for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
    const token = tokens[tIdx];
    if (token.map) mappedLine = token.map[0];
    if (token.nesting === -1) stack.pop();

    if (token.type === 'fence' && token.info.trim() === 'math') {
      add(token.map[0], 'display-style', 'Use top-level $$ display math; reserve code fences for code.');
    }

    if (token.type === 'code_block') {
      // Detect indented display math immediately following a footnote definition line ([^id]:\n    $$...$$).
      const start = token.map?.[0] ?? mappedLine;
      if (start <= lastFootnoteLine + 2 && /^\s*\$\$/.test(token.content)) {
        add(start, 'unsupported-context', 'Move display math outside footnote definitions.');
      }
    }

    if (token.type === 'html_block') {
      const stripped = stripNonMathHtmlRegions(token.content);
      const opens = (stripped.match(/<details\b/gi) || []).length;
      const closes = (stripped.match(/<\/details>/gi) || []).length;
      detailsDepth = Math.max(0, detailsDepth + opens - closes);

      if (containsRawMath(stripped)) {
        add(token.map?.[0] ?? mappedLine, 'unsupported-context', 'Move math outside raw HTML tags; VS Code leaves math literal inside HTML blocks.');
      }
    }

    if (token.type === 'math_block') {
      const [start, end] = token.map;
      const openIdx = lines[start].indexOf('$$');
      const isClosed = end - start === 1
        ? openIdx >= 0 && lines[start].indexOf('$$', openIdx + 2) >= 0
        : /\$\$\s*$/.test(lines[end - 1]);

      if (!isClosed) {
        add(start, 'delimiters', 'Unclosed $$ display math delimiter.');
      }

      const inUnsupportedBlock = stack.includes('list_item_open') || detailsDepth > 0;
      const inBlockquote = stack.includes('blockquote_open');
      const isAllowedBlock = !inUnsupportedBlock && stack.every((t) => t === 'blockquote_open');

      if (inUnsupportedBlock) {
        add(start, 'unsupported-context', 'Move display math outside lists and <details> blocks; GitHub leaves it literal.');
      }

      if (isAllowedBlock) {
        if (start > 0) {
          const prevLine = inBlockquote ? stripBlockquotePrefix(lines[start - 1]) : lines[start - 1];
          if (prevLine.trim() !== '') {
            add(start, 'display-boundaries', 'Separate display math from preceding prose with a blank line.');
          }
        }
        if (end < lines.length) {
          const nextLine = inBlockquote ? stripBlockquotePrefix(lines[end]) : lines[end];
          if (nextLine.trim() !== '') {
            add(end - 1, 'display-boundaries', 'Separate display math from following prose with a blank line.');
          }
        }
      }

      const contentLines = token.content.split('\n');
      for (let k = 0; k < contentLines.length; k++) {
        if (DISPLAY_BLOCK_TRIGGER_RE.test(contentLines[k])) {
          add(start + 1 + k, 'display-boundaries', 'Avoid display-math lines starting with =, ---, list markers, >, or #; GitHub can parse them as Markdown blocks.');
        }
      }

      if (/\n\s*\n/.test(token.content)) {
        add(start, 'display-boundaries', 'Avoid blank lines inside $$ display math; GitHub leaves the block literal.');
      }

      const trimmed = token.content.trim();
      if (!trimmed) {
        add(start, 'display-style', 'Avoid empty display math blocks.');
      } else {
        if (isClosed && isAllowedBlock) {
          const openLine = inBlockquote ? stripBlockquotePrefix(lines[start]) : lines[start];
          const closeLine = inBlockquote ? stripBlockquotePrefix(lines[end - 1]) : lines[end - 1];
          if (openLine !== '$$' || closeLine !== '$$') {
            add(start, 'display-style', 'Use unindented $$ delimiters on their own lines.');
          }
        }
        checkFormula(trimmed, start, true);
      }
    }

    if (token.type === 'inline') {
      const startLine = token.map?.[0] ?? mappedLine;
      const inFootnoteDef = /^\[\^[^\]]+\]:/.test(token.content);
      if (inFootnoteDef) {
        lastFootnoteLine = token.map ? token.map[1] - 1 : startLine;
      }

      const raw = token.content;
      const masked = maskInlineRegions(raw);
      const atLine = (offset) => startLine + raw.slice(0, offset).split('\n').length - 1;

      const children = token.children ?? [];
      let emDepth = 0;
      let linkDepth = 0;
      const linkStack = [];
      let htmlDepth = 0;
      let codeHtmlDepth = 0;
      let cursor = 0;
      let sawLeftFlankingStar = false;
      const parsedRanges = [];

      for (let idx = 0; idx < children.length; idx++) {
        const child = children[idx];
        if (child.type === 'softbreak' || child.type === 'hardbreak') {
          const nl = raw.indexOf('\n', cursor);
          if (nl >= 0) cursor = nl + 1;
          continue;
        }
        if (child.type === 'code_inline') {
          cursor = advanceCursorOverCodeSpan(raw, cursor);
          continue;
        }
        if (child.type === 'strong_open' || child.type === 'strong_close' || child.type === 's_open' || child.type === 's_close') {
          if (child.markup && raw.startsWith(child.markup, cursor)) cursor += child.markup.length;
          continue;
        }
        if (child.type === 'em_open') {
          emDepth++;
          if (child.markup && raw.startsWith(child.markup, cursor)) cursor += child.markup.length;
          continue;
        }
        if (child.type === 'em_close') {
          emDepth = Math.max(0, emDepth - 1);
          if (child.markup && raw.startsWith(child.markup, cursor)) cursor += child.markup.length;
          continue;
        }
        if (child.type === 'link_open') {
          const isAutolink = child.markup === 'autolink';
          linkDepth++;
          linkStack.push(isAutolink);
          if (isAutolink && raw[cursor] === '<') cursor++;
          else if (!isAutolink && raw[cursor] === '[') cursor++;
          continue;
        }
        if (child.type === 'link_close') {
          const isAutolink = linkStack.pop() ?? false;
          linkDepth = Math.max(0, linkDepth - 1);
          cursor = advanceCursorOverLinkClose(raw, cursor, isAutolink);
          continue;
        }
        if (child.type === 'html_inline') {
          const htmlPos = raw.indexOf(child.content, cursor);
          if (htmlPos >= 0) cursor = htmlPos + child.content.length;
          const openMatch = child.content.match(/^<([A-Za-z][A-Za-z0-9-]*)(?:\s[^>]*)?>$/);
          const closeMatch = child.content.match(/^<\/([A-Za-z][A-Za-z0-9-]*)>$/);
          if (openMatch && !child.content.endsWith('/>')) {
            const tag = openMatch[1].toLowerCase();
            if (CODE_HTML_TAGS.has(tag)) codeHtmlDepth++;
            else if (!VOID_HTML_TAGS.has(tag)) htmlDepth++;
          } else if (closeMatch) {
            const tag = closeMatch[1].toLowerCase();
            if (CODE_HTML_TAGS.has(tag)) codeHtmlDepth = Math.max(0, codeHtmlDepth - 1);
            else if (!VOID_HTML_TAGS.has(tag)) htmlDepth = Math.max(0, htmlDepth - 1);
          }
          continue;
        }

        if (child.type === 'text') {
          const textStart = cursor;
          cursor = advanceCursorOverText(raw, cursor, child.content);
          if (codeHtmlDepth === 0 && htmlDepth > 0 && containsRawMath(child.content)) {
            add(atLine(textStart), 'unsupported-context', 'Move math outside inline HTML tags; VS Code leaves it literal.');
          }
          continue;
        }

        if (child.type === 'math_block') {
          const range = findFormulaRange(raw, masked, '$$', child.content, cursor);
          const pos = range ? range[0] : cursor;
          if (range) {
            parsedRanges.push(range);
            cursor = range[1];
          }
          if (codeHtmlDepth > 0) continue;
          const line = atLine(pos);
          if (inFootnoteDef) {
            add(line, 'unsupported-context', 'Move display math outside footnote definitions.');
          } else {
            add(line, 'display-boundaries', 'Move inline-embedded $$...$$ to a top-level display block; GitHub renders embedded $$ as inline math.');
          }
          checkFormula(child.content.trim(), line, true);
          continue;
        }

        if (child.type === 'math_inline') {
          const rawMath = child.content;
          const range = findFormulaRange(raw, masked, '$', rawMath, cursor);
          const pos = range ? range[0] : cursor;
          if (range) {
            parsedRanges.push(range);
            cursor = range[1];
          }
          if (codeHtmlDepth > 0) continue;
          const line = atLine(pos);

          const isBacktickDollar = /^`[\s\S]*`$/.test(rawMath);
          const math = isBacktickDollar ? rawMath.slice(1, -1) : rawMath;

          if (isBacktickDollar) {
            add(line, 'inline-style', 'Use plain $...$ delimiters instead of $`...`$.');
          }
          if (!math.trim()) {
            add(line, 'inline-style', 'Keep nonempty inline math on one line without whitespace inside the delimiters.');
          } else {
            if (!isBacktickDollar && /^[ \t]/.test(math)) {
              add(line, 'delimiters', 'Avoid leading whitespace immediately after an opening $; GitHub leaves it literal.');
            } else if (math !== math.trim()) {
              add(line, 'inline-style', 'Keep inline math without whitespace inside the delimiters.');
            }
            if (math.includes('\n')) {
              add(line, 'inline-style', 'Keep inline math on one source line.');
            }
          }

          if (emDepth > 0) add(line, 'unsupported-context', 'Move math outside italic spans; GitHub leaves it literal.');
          if (linkDepth > 0) add(line, 'unsupported-context', 'Move math outside Markdown link labels; GitHub leaves it literal.');
          if (htmlDepth > 0) add(line, 'unsupported-context', 'Move math outside inline HTML tags; VS Code leaves it literal.');
          if (inFootnoteDef) add(line, 'unsupported-context', 'Move math outside footnote definitions; GitHub leaves it literal.');
          if (stack.includes('heading_open')) add(line, 'plain-heading', 'Use plain text or Unicode in headings for stable navigation.');
          if (stack.includes('table_open') && math.includes('|')) add(line, 'table-pipe', 'Use \\lvert, \\rvert, or \\mid instead of table pipes.');

          // Adjacency checks against neighboring tokens (bold ** / strikethrough ~~ are allowed wrappers).
          const prev = children[idx - 1];
          const next = children[idx + 1];
          if (prev?.type === 'math_inline') {
            add(line, 'delimiters', 'Separate consecutive inline math expressions with whitespace.');
          } else if (
            (prev?.type === 'text' && prev.content.length > 0 && !/[\s(]/.test(prev.content.at(-1))) ||
            prev?.type === 'link_close' ||
            prev?.type === 'code_inline' ||
            prev?.type === 'image'
          ) {
            add(line, 'delimiter-adjacency', 'Separate the opening $ from preceding non-whitespace characters (other than "(").');
          }
          if (next?.type === 'text' && next.content.length > 0 && /[\p{L}\p{N}_]/u.test(next.content[0])) {
            add(line, 'delimiter-adjacency', 'Separate the closing $ from following letters or digits.');
          }

          const stars = formulaStarFlanking(math);
          if (sawLeftFlankingStar && stars.canClose) {
            add(line, 'markdown-collision', 'Avoid raw * across multiple inline formulas in one paragraph; GitHub can pair them as emphasis.');
          }
          if (stars.canOpen) {
            sawLeftFlankingStar = true;
          }

          if (math.trim()) {
            checkFormula(math.trim(), line, false);
          }
        }
      }

      // Scan masked raw text for constructs not parsed as math_inline / math_block (such as \(...\), unclosed $,
      // directly adjacent $x$$y$, empty $$, word$H$word, split table pipes, paired \$...\$, or \\$x$).
      const rangeByStart = new Map(parsedRanges);

      for (const m of masked.matchAll(/\\[([]/g)) {
        add(atLine(m.index), 'delimiters', 'Use $...$ or $$...$$ instead of \\(...\\) or \\[...\\] delimiters.');
      }

      for (const m of masked.matchAll(/(?<!\\)\\\$\\\$([^$\n]+)\\\$\\\$|(?<!\\)\\\$([^$\n]+)\\\$/g)) {
        const isDouble = m[1] !== undefined;
        const inner = isDouble ? m[1] : m[2];
        const nextChar = masked[m.index + m[0].length] ?? '';
        if (!isDouble && looksLikeCurrency(inner, nextChar)) continue;
        add(atLine(m.index), 'delimiters', 'GitHub renders paired \\$...\\$ as math; wrap literal math syntax in backtick code spans instead.');
      }

      for (let i = 0; i < masked.length; i++) {
        const parsedEnd = rangeByStart.get(i);
        if (parsedEnd !== undefined) {
          i = parsedEnd - 1;
          continue;
        }
        if (masked[i] === '\\') {
          i++;
          continue;
        }
        if (masked[i] !== '$') continue;
        const line = atLine(i);

        if (masked[i + 1] === '$') {
          const close = masked.indexOf('$$', i + 2);
          if (close < 0) {
            if (inFootnoteDef) {
              add(line, 'unsupported-context', 'Move display math outside footnote definitions.');
            } else {
              const after = masked.slice(i + 2);
              if (/^[^\s]/.test(after) || (i === 0 && after.trim().length > 0)) {
                add(line, 'delimiters', 'Unclosed $$ display math delimiter.');
              } else {
                add(line, 'inline-style', 'Avoid empty $$ tokens in prose; escape literal dollar signs.');
              }
            }
            i++;
            continue;
          }
          if (inFootnoteDef) {
            add(line, 'unsupported-context', 'Move display math outside footnote definitions.');
          } else {
            add(line, 'display-boundaries', 'Move inline-embedded $$...$$ to a top-level display block; GitHub renders embedded $$ as inline math.');
          }
          i = close + 1;
          continue;
        }

        let end = i + 1;
        while (end < masked.length && masked[end] !== '\n') {
          if (rangeByStart.has(end)) break;
          if (masked[end] === '\\') { end += 2; continue; }
          if (masked[end] === '$') break;
          end++;
        }

        if (masked[end] !== '$' || rangeByStart.has(end)) {
          if (!/\d/.test(masked[i + 1] ?? '')) {
            add(line, 'delimiters', 'Unclosed inline math delimiter; escape a literal dollar sign.');
            break;
          }
          continue;
        }

        const inner = raw.slice(i + 1, end);
        const nextChar = masked[end + 1] ?? '';
        if (looksLikeCurrency(inner, nextChar)) {
          i = end;
          continue;
        }
        const followedByDollar = nextChar === '$';

        if (followedByDollar) {
          add(line, 'delimiters', 'Separate consecutive inline math expressions with whitespace.');
        }

        if (!inner.trim()) {
          add(line, 'inline-style', 'Keep nonempty inline math on one line without whitespace inside the delimiters.');
        } else if (/^[ \t]/.test(inner)) {
          add(line, 'delimiters', 'Avoid leading whitespace immediately after an opening $; GitHub leaves it literal.');
        } else if (inner !== inner.trim()) {
          add(line, 'inline-style', 'Keep inline math without whitespace inside the delimiters.');
        }

        if (i > 0 && !/[\s(*~_$]/.test(masked[i - 1])) {
          add(line, 'delimiter-adjacency', 'Separate the opening $ from preceding non-whitespace characters (other than "(").');
        } else if (i > 0 && /[_]/.test(masked[i - 1]) && !/(?:^|\s)__$/.test(masked.slice(0, i))) {
          add(line, 'delimiter-adjacency', 'Separate the opening $ from preceding non-whitespace characters (other than "(").');
        }
        if (/[\p{L}\p{N}_]/u.test(masked[end + 1] ?? '')) {
          add(line, 'delimiter-adjacency', 'Separate the closing $ from following letters or digits.');
        }
        if (inner.trim()) {
          checkFormula(inner.trim(), line, false);
        }
        i = end;
      }
    }

    if (token.nesting === 1) stack.push(token.type);
  }

  return issues.filter((issue, i) => issues.findIndex((other) => JSON.stringify(other) === JSON.stringify(issue)) === i);
}
