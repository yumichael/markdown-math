// Local checks for the shared Markdown math policy. No subprocesses or network.
import { createRequire } from 'node:module';

export const RULES = Object.freeze({
  // Compatibility rules (observed rendering failures on GitHub or VS Code)
  delimiters: { kind: 'compat', summary: 'Unsupported, unclosed, or directly adjacent math delimiters' },
  'delimiter-adjacency': { kind: 'compat', summary: 'Invalid character touching an opening or closing math delimiter' },
  'unsupported-context': { kind: 'compat', summary: 'Math inside an incompatible Markdown or HTML context' },
  'display-boundaries': { kind: 'compat', summary: 'Missing blank lines around $$ or Markdown block trigger inside display math' },
  'markdown-collision': { kind: 'compat', summary: 'Markdown syntax inside math that alters or breaks rendering' },
  'unsupported-command': { kind: 'compat', summary: 'LaTeX command or macro rejected by GitHub or VS Code' },

  // Writing convention rules (render on both, enforced for predictable style and navigation)
  'inline-style': { kind: 'style', summary: 'Inline math spacing, single-line, empty, or backtick-delimiter convention' },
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

function maskCodeAndLinkUrls(text) {
  // Mask inline code spans first, then Markdown link destinations ](...) so URLs containing $ are ignored.
  const noCode = text.replace(/(`+)([\s\S]*?)\1(?!`)/g, maskSameLength);
  return noCode.replace(/\]\(([^)\n]*)\)/g, (m, url) => `](${maskSameLength(url)})`);
}

function stripNonMathHtmlRegions(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(code|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
}

function countRawUnescapedStars(math) {
  const cleaned = math.replace(/\\\*/g, '');
  return (cleaned.match(/\*/g) || []).length;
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
  // Detect indented display math inside footnote definitions (which CommonMark may consume as a link reference definition).
  for (let l = 0; l < lines.length; l++) {
    if (/^\[\^[^\]]+\]:\s*$/.test(lines[l])) {
      let next = l + 1;
      while (next < lines.length && lines[next].trim() === '') next++;
      if (next < lines.length && /^(?: {2,}|\t)\$\$/.test(lines[next])) {
        add(next, 'unsupported-context', 'Move display math outside footnote definitions.');
      }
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
      const opens = (token.content.match(/<details\b/gi) || []).length;
      const closes = (token.content.match(/<\/details>/gi) || []).length;
      detailsDepth = Math.max(0, detailsDepth + opens - closes);

      const stripped = stripNonMathHtmlRegions(token.content);
      if (/<[A-Za-z][^>]*>[^<]*\$(?!\d)[^$\n]+\$/.test(stripped)) {
        add(token.map?.[0] ?? mappedLine, 'unsupported-context', 'Move math outside raw HTML tags; VS Code leaves math literal inside HTML blocks.');
      }
    }

    if (token.type === 'math_block') {
      const [start, end] = token.map;
      if (stack.includes('list_item_open') || detailsDepth > 0) {
        add(start, 'unsupported-context', 'Move display math outside lists and <details> blocks; GitHub leaves it literal.');
      } else if (stack.includes('blockquote_open')) {
        add(start, 'display-style', 'Move display math outside blockquotes.');
      }

      if (!stack.length && detailsDepth === 0) {
        if (start > 0 && lines[start - 1].trim() !== '') {
          add(start, 'display-boundaries', 'Separate display math from preceding prose with a blank line.');
        }
        if (end < lines.length && lines[end].trim() !== '') {
          add(end - 1, 'display-boundaries', 'Separate display math from following prose with a blank line.');
        }
      }

      const contentLines = token.content.split('\n');
      for (let k = 0; k < contentLines.length; k++) {
        if (DISPLAY_BLOCK_TRIGGER_RE.test(contentLines[k])) {
          add(start + 1 + k, 'display-boundaries', 'Avoid display-math lines starting with =, ---, list markers, >, or #; GitHub can parse them as Markdown blocks.');
        }
      }

      const trimmed = token.content.trim();
      if (!trimmed) {
        add(start, 'display-style', 'Avoid empty display math blocks.');
      } else {
        if ((!stack.length && detailsDepth === 0 && (lines[start] !== '$$' || lines[end - 1] !== '$$')) || /\n\s*\n/.test(token.content)) {
          add(start, 'display-style', 'Use unindented $$ delimiters on their own lines without blank formula lines.');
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

      const children = token.children ?? [];
      let emDepth = 0;
      let linkDepth = 0;
      let htmlDepth = 0;
      let currentLine = startLine;
      let starFormulasInBlock = 0;
      const parsedMathValues = new Set();

      for (let idx = 0; idx < children.length; idx++) {
        const child = children[idx];
        if (child.type === 'softbreak' || child.type === 'hardbreak') {
          currentLine++;
          continue;
        }
        if (child.type === 'em_open') { emDepth++; continue; }
        if (child.type === 'em_close') { emDepth = Math.max(0, emDepth - 1); continue; }
        if (child.type === 'link_open') { linkDepth++; continue; }
        if (child.type === 'link_close') { linkDepth = Math.max(0, linkDepth - 1); continue; }
        if (child.type === 'html_inline') {
          const openMatch = child.content.match(/^<([A-Za-z][A-Za-z0-9-]*)(?:\s[^>]*)?>$/);
          if (openMatch && !child.content.endsWith('/>') && !VOID_HTML_TAGS.has(openMatch[1].toLowerCase())) {
            htmlDepth++;
          } else if (/^<\/[A-Za-z][A-Za-z0-9-]*>$/.test(child.content)) {
            htmlDepth = Math.max(0, htmlDepth - 1);
          }
          continue;
        }

        if (child.type === 'text') {
          if (htmlDepth > 0 && /\$(?!\d)[^$\n]+\$/.test(child.content)) {
            add(currentLine, 'unsupported-context', 'Move math outside inline HTML tags; VS Code leaves it literal.');
          }
          continue;
        }

        if (child.type === 'math_block') {
          parsedMathValues.add(`$$${child.content}$$`);
          add(currentLine, 'display-style', 'Use $$ display delimiters on separate top-level lines.');
          if (inFootnoteDef) add(currentLine, 'unsupported-context', 'Move math outside footnote definitions.');
          checkFormula(child.content.trim(), currentLine, true);
          continue;
        }

        if (child.type === 'math_inline') {
          const rawMath = child.content;
          parsedMathValues.add(`$${rawMath}$`);

          const isBacktickDollar = /^`[\s\S]*`$/.test(rawMath);
          const math = isBacktickDollar ? rawMath.slice(1, -1) : rawMath;

          if (isBacktickDollar) {
            add(currentLine, 'inline-style', 'Use plain $...$ delimiters instead of $`...`$.');
          }
          if (!math.trim() || math !== math.trim() || math.includes('\n')) {
            add(currentLine, 'inline-style', 'Keep nonempty inline math on one line without whitespace inside the delimiters.');
          }

          if (emDepth > 0) add(currentLine, 'unsupported-context', 'Move math outside italic spans; GitHub leaves it literal.');
          if (linkDepth > 0) add(currentLine, 'unsupported-context', 'Move math outside Markdown link labels; GitHub leaves it literal.');
          if (htmlDepth > 0) add(currentLine, 'unsupported-context', 'Move math outside inline HTML tags; VS Code leaves it literal.');
          if (inFootnoteDef) add(currentLine, 'unsupported-context', 'Move math outside footnote definitions; GitHub leaves it literal.');
          if (stack.includes('heading_open')) add(currentLine, 'plain-heading', 'Use plain text or Unicode in headings for stable navigation.');
          if (stack.includes('table_open') && math.includes('|')) add(currentLine, 'table-pipe', 'Use \\lvert, \\rvert, or \\mid instead of table pipes.');

          // Adjacency checks against neighboring text tokens (bold ** / strikethrough ~~ are separate tokens, not text).
          const prev = children[idx - 1];
          const next = children[idx + 1];
          if (prev?.type === 'math_inline') {
            add(currentLine, 'delimiters', 'Separate consecutive inline math expressions with whitespace.');
          } else if (prev?.type === 'text' && prev.content.length > 0 && !/[\s(]/.test(prev.content.at(-1))) {
            add(currentLine, 'delimiter-adjacency', 'Separate the opening $ from preceding non-whitespace characters (other than "(").');
          }
          if (next?.type === 'text' && next.content.length > 0 && /[\p{L}\p{N}_]/u.test(next.content[0])) {
            add(currentLine, 'delimiter-adjacency', 'Separate the closing $ from following letters or digits.');
          }

          if (countRawUnescapedStars(math) > 0) {
            starFormulasInBlock++;
          }

          if (math.trim()) {
            checkFormula(math.trim(), currentLine, false);
          }
        }
      }

      if (starFormulasInBlock >= 2) {
        add(startLine, 'markdown-collision', 'Avoid raw * across multiple inline formulas in one paragraph; GitHub can pair them as emphasis.');
      }

      // Scan masked raw text for constructs not parsed as math_inline / math_block (such as \(...\), unclosed $,
      // directly adjacent $x$$y$, empty $$, word$H$word, split table pipes, paired \$...\$, or \\$x$).
      const masked = maskCodeAndLinkUrls(token.content);
      const atLine = (offset) => startLine + masked.slice(0, offset).split('\n').length - 1;

      if (/\\[([]/.test(masked)) {
        add(startLine, 'delimiters', 'Use $...$ or $$...$$ instead of \\(...\\) or \\[...\\] delimiters.');
      }

      if (/(?<!\\)\\\$(?!\d)[^$\n]+\\\$|(?<!\\)\\\$\\\$(?!\d)[^$\n]+\\\$\\\$/.test(masked)) {
        add(startLine, 'delimiters', 'GitHub renders paired \\$...\\$ as math; wrap literal math syntax in backtick code spans instead.');
      }

      for (let i = 0; i < masked.length; i++) {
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
              const rest = masked.slice(i + 2);
              if (/^\s*(?:$|[^\n]*$)/.test(rest) && i === 0 && rest.trim().length > 0) {
                add(line, 'delimiters', 'Unclosed $$ display math delimiter.');
              } else {
                add(line, 'inline-style', 'Avoid empty $$ tokens in prose; escape literal dollar signs.');
              }
            }
            i++;
            continue;
          }
          const span = masked.slice(i, close + 2);
          if (inFootnoteDef) {
            add(line, 'unsupported-context', 'Move display math outside footnote definitions.');
          } else if (!parsedMathValues.has(span)) {
            add(line, 'display-style', 'Use $$ display delimiters on separate top-level lines.');
          }
          i = close + 1;
          continue;
        }

        // Check if this $ starts a multiline math_inline already parsed by markdown-it-katex.
        let matchedMultilineEnd = -1;
        for (const p of parsedMathValues) {
          if (p.includes('\n') && masked.startsWith(p, i)) {
            matchedMultilineEnd = i + p.length - 1;
            break;
          }
        }
        if (matchedMultilineEnd >= 0) {
          i = matchedMultilineEnd;
          continue;
        }

        let end = i + 1;
        while (end < masked.length && masked[end] !== '\n') {
          if (masked[end] === '\\') { end += 2; continue; }
          if (masked[end] === '$') break;
          end++;
        }

        if (masked[end] !== '$') {
          if (!/\d/.test(masked[i + 1] ?? '')) {
            add(line, 'delimiters', 'Unclosed inline math delimiter; escape a literal dollar sign.');
          }
          break;
        }

        const inner = masked.slice(i + 1, end);
        const span = `$${inner}$`;
        const followedByDollar = masked[end + 1] === '$';

        if (followedByDollar) {
          add(line, 'delimiters', 'Separate consecutive inline math expressions with whitespace.');
        }

        if (!parsedMathValues.has(span)) {
          if (!inner.trim() || inner !== inner.trim()) {
            add(line, 'inline-style', 'Keep nonempty inline math on one line without whitespace inside the delimiters.');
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
        }
        i = end;
      }
    }

    if (token.nesting === 1) stack.push(token.type);
  }

  return issues.filter((issue, i) => issues.findIndex((other) => JSON.stringify(other) === JSON.stringify(issue)) === i);
}
