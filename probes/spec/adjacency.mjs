import { inlineMathExpect, makeCase } from './helpers.mjs';

const suite = 'adjacency';

export function buildAdjacencyCases() {
  const cases = [];
  const add = (spec) => cases.push(makeCase({ suite, ...spec }));

  // 1. Historical hyphen & dash variants (6 Unicode code points x prefix / suffix / both in prose + heading subset)
  const hyphens = [
    ['ascii', '-', 'ASCII hyphen-minus U+002D', true],
    ['u2010', '\u2010', 'Unicode hyphen U+2010', true],
    ['u2011', '\u2011', 'Nonbreaking hyphen U+2011', true],
    ['u2013', '\u2013', 'En dash U+2013', true],
    ['u2014', '\u2014', 'Em dash U+2014', true],
    ['u2212', '\u2212', 'Minus sign U+2212', true],
  ];

  for (const [slug, ch, label] of hyphens) {
    add({
      id: `adj.hyphen.prefix.${slug}`,
      title: `${label} prefix in prose`,
      source: `word${ch}$H$`,
      expect: inlineMathExpect({ textContains: ['H'], prefixText: `word${ch}` }),
      policy: { kind: 'observed', rules: ['MATH002'] },
      historicalRef: 'probes/HYPHENS.md',
    });
    add({
      id: `adj.hyphen.suffix.${slug}`,
      title: `${label} suffix in prose`,
      source: `$H$${ch}word`,
      expect: inlineMathExpect({ textContains: ['H'], suffixText: `${ch}word` }),
      policy: slug === 'ascii' ? { kind: 'observed', rules: [] } : undefined,
      historicalRef: 'probes/HYPHENS.md',
    });
    add({
      id: `adj.hyphen.both.${slug}`,
      title: `${label} on both sides in prose`,
      source: `pre${ch}$H$${ch}post`,
      expect: inlineMathExpect({ textContains: ['H'], prefixText: `pre${ch}`, suffixText: `${ch}post` }),
      policy: slug === 'ascii' ? { kind: 'observed', rules: ['MATH002'] } : { kind: 'observed', rules: ['MATH002'] },
      historicalRef: 'probes/HYPHENS.md',
    });
    add({
      id: `adj.hyphen.heading-prefix.${slug}`,
      title: `${label} prefix in heading`,
      source: `## word${ch}$H$`,
      expect: inlineMathExpect({ container: 'h2', textContains: ['H'] }),
      historicalRef: 'probes/HYPHENS.md',
    });
    add({
      id: `adj.hyphen.heading-suffix.${slug}`,
      title: `${label} suffix in heading`,
      source: `## $H$${ch}word`,
      expect: inlineMathExpect({ container: 'h2', textContains: ['H'] }),
      historicalRef: 'probes/HYPHENS.md',
    });
  }

  // Spaced-hyphen controls (from SPACED_HYPHENS.md and HYPHENS.md)
  add({
    id: 'adj.hyphen.spaced-prefix',
    title: 'Spaced ASCII hyphen prefix',
    source: 'pre- $k$.',
    expect: inlineMathExpect({ textContains: ['k'], prefixText: 'pre-' }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/SPACED_HYPHENS.md',
  });
  add({
    id: 'adj.hyphen.spaced-prefix-unspaced-suffix',
    title: 'Spaced ASCII hyphen prefix and unspaced suffix',
    source: 'pre- $k$-post.',
    expect: inlineMathExpect({ textContains: ['k'], prefixText: 'pre-', suffixText: '-post.' }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/SPACED_HYPHENS.md',
  });
  add({
    id: 'adj.hyphen.spaced-both',
    title: 'Spaced ASCII hyphens on both sides',
    source: 'word- $H$ -word.',
    expect: inlineMathExpect({ textContains: ['H'], prefixText: 'word-', suffixText: '-word.' }),
    policy: { kind: 'observed', rules: [] },
    historicalRef: 'probes/HYPHENS.md',
  });
  add({
    id: 'adj.hyphen.inside-math-control',
    title: 'Control with subtraction inside math',
    source: 'Value $H-1$.',
    expect: inlineMathExpect({ textContains: ['H', '1'] }),
    historicalRef: 'probes/HYPHENS.md',
  });

  // 2. Letters, digits, underscores, non-Latin & CJK
  const wordChars = [
    ['letter-ascii', 'a', 'ASCII letter a'],
    ['digit-ascii', '1', 'ASCII digit 1'],
    ['underscore', '_', 'ASCII underscore _'],
    ['greek-alpha', 'α', 'Greek letter alpha'],
    ['cjk-zhong', '中', 'CJK ideograph 中'],
  ];
  for (const [slug, ch, label] of wordChars) {
    add({
      id: `adj.word.prefix.${slug}`,
      title: `${label} immediately before opening dollar`,
      source: `pre${ch}$H$`,
      expect: inlineMathExpect({ textContains: ['H'] }),
      policy: { kind: 'regression', rules: ['MATH002'] },
    });
    add({
      id: `adj.word.suffix.${slug}`,
      title: `${label} immediately after closing dollar`,
      source: `$H$${ch}post`,
      expect: inlineMathExpect({ textContains: ['H'] }),
      policy: { kind: 'regression', rules: ['MATH002'] },
    });
    add({
      id: `adj.word.both.${slug}`,
      title: `${label} immediately on both sides`,
      source: `${ch}$H$${ch}`,
      expect: inlineMathExpect({ textContains: ['H'] }),
      policy: { kind: 'regression', rules: ['MATH002'] },
    });
  }
  add({
    id: 'adj.word.plural-s',
    title: 'Plural s suffix directly after closing dollar',
    source: '$M$s',
    expect: inlineMathExpect({ textContains: ['M'] }),
    policy: { kind: 'regression', rules: ['MATH002'] },
  });
  add({
    id: 'adj.word.touching-words',
    title: 'ASCII words touching both sides',
    source: 'word$H$word',
    expect: inlineMathExpect({ textContains: ['H'] }),
    policy: { kind: 'regression', rules: ['MATH002'] },
    historicalRef: 'probes/HYPHENS.md',
  });

  // 3. Apostrophes & quotation marks (covering APOSTROPHES.md + double quotes)
  add({
    id: 'adj.quote.ascii-apos-possessive',
    title: 'ASCII apostrophe possessive suffix',
    source: "$H$'s symmetry.",
    expect: inlineMathExpect({ textContains: ['H'], suffixText: "'s symmetry." }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.ascii-apos-prefix',
    title: 'ASCII apostrophe prefix',
    source: "word'$H$.",
    expect: inlineMathExpect({ textContains: ['H'], prefixText: "word'" }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.ascii-apos-suffix-word',
    title: 'ASCII apostrophe suffix with full word',
    source: "$H$'word.",
    expect: inlineMathExpect({ textContains: ['H'], suffixText: "'word." }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.ascii-apos-prefix-word-suffix',
    title: 'ASCII apostrophe prefix with following word',
    source: "'$H$word.",
    expect: inlineMathExpect({ textContains: ['H'] }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.curly-apos-possessive',
    title: 'Curly apostrophe possessive suffix',
    source: '$H$’s symmetry.',
    expect: inlineMathExpect({ textContains: ['H'], suffixText: '’s symmetry.' }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.curly-apos-prefix',
    title: 'Curly apostrophe prefix',
    source: 'word’$H$.',
    expect: inlineMathExpect({ textContains: ['H'], prefixText: 'word’' }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.curly-apos-suffix-word',
    title: 'Curly apostrophe suffix with full word',
    source: '$H$’word.',
    expect: inlineMathExpect({ textContains: ['H'], suffixText: '’word.' }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.curly-apos-prefix-word-suffix',
    title: 'Curly apostrophe prefix with following word',
    source: '’$H$word.',
    expect: inlineMathExpect({ textContains: ['H'] }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.quote.single-wrapped-ascii',
    title: 'Inline math wrapped in straight single quotes',
    source: "Quote '$H$' here.",
    expect: inlineMathExpect({ textContains: ['H'] }),
  });
  add({
    id: 'adj.quote.single-wrapped-curly',
    title: 'Inline math wrapped in curly single quotes',
    source: 'Quote ‘$H$’ here.',
    expect: inlineMathExpect({ textContains: ['H'] }),
  });
  add({
    id: 'adj.quote.double-wrapped-ascii',
    title: 'Inline math wrapped in straight double quotes',
    source: 'Quote "$H$" here.',
    expect: inlineMathExpect({ textContains: ['H'] }),
  });
  add({
    id: 'adj.quote.double-wrapped-curly',
    title: 'Inline math wrapped in curly double quotes',
    source: 'Quote “$H$” here.',
    expect: inlineMathExpect({ textContains: ['H'] }),
  });
  add({
    id: 'adj.quote.double-prefix-after-word',
    title: 'Double quote between word and opening dollar',
    source: 'word"$H$"',
    expect: inlineMathExpect({ textContains: ['H'] }),
  });
  add({
    id: 'adj.quote.prime-control',
    title: 'Control with prime inside math',
    source: "Derivative $H'(x)$.",
    expect: inlineMathExpect({ mathmlTags: ['msup'], textContains: ['H', 'x'] }),
    historicalRef: 'probes/APOSTROPHES.md',
  });

  // 4. Brackets & enclosures
  const brackets = [
    ['parens', '(', ')', 'Parentheses'],
    ['square', '[', ']', 'Square brackets'],
    ['curly', '{', '}', 'Curly braces'],
    ['guillemets', '«', '»', 'Guillemets'],
    ['cjk-corners', '「', '」', 'CJK corner brackets'],
  ];
  for (const [slug, open, close, label] of brackets) {
    add({
      id: `adj.bracket.${slug}`,
      title: `Inline math enclosed in ${label.toLowerCase()}`,
      source: slug === 'parens' ? '($H$), then $N$.' : `Value ${open}$H$${close}.`,
      expect: slug === 'parens'
        ? { mathCount: 2, display: ['inline', 'inline'], textContains: ['H', 'N'] }
        : inlineMathExpect({ textContains: ['H'] }),
      policy: slug === 'parens' ? { kind: 'observed', rules: [] } : undefined,
    });
  }

  // 5. Ordinary punctuation (prefix & suffix)
  const punct = [
    ['period', '.', 'Period'],
    ['comma', ',', 'Comma'],
    ['colon', ':', 'Colon'],
    ['semicolon', ';', 'Semicolon'],
    ['bang', '!', 'Exclamation mark'],
    ['question', '?', 'Question mark'],
    ['ellipsis', '…', 'Ellipsis'],
  ];
  for (const [slug, ch, label] of punct) {
    add({
      id: `adj.punct.suffix.${slug}`,
      title: `${label} immediately after closing dollar`,
      source: `Take $H$${ch} next.`,
      expect: inlineMathExpect({ textContains: ['H'] }),
    });
    add({
      id: `adj.punct.prefix.${slug}`,
      title: `${label} immediately before opening dollar`,
      source: `word${ch}$H$ next.`,
      expect: inlineMathExpect({ textContains: ['H'] }),
    });
  }

  // 6. Operator characters adjacent to delimiters
  const operators = [
    ['plus', '+', 'Plus sign'],
    ['equals', '=', 'Equals sign'],
    ['slash', '/', 'Forward slash'],
    ['star', '*', 'Asterisk'],
    ['pipe', '|', 'Vertical pipe'],
    ['tilde', '~', 'Tilde'],
  ];
  for (const [slug, ch, label] of operators) {
    add({
      id: `adj.op.prefix.${slug}`,
      title: `${label} immediately before opening dollar`,
      source: `a${ch}$H$`,
      expect: inlineMathExpect({ textContains: ['H'] }),
    });
    add({
      id: `adj.op.suffix.${slug}`,
      title: `${label} immediately after closing dollar`,
      source: `$H$${ch}b`,
      expect: inlineMathExpect({ textContains: ['H'] }),
    });
    add({
      id: `adj.op.both.${slug}`,
      title: `${label} on both sides of inline math`,
      source: `a${ch}$H$${ch}b`,
      expect: inlineMathExpect({ textContains: ['H'] }),
    });
  }

  // 7. Emoji adjacency
  add({
    id: 'adj.emoji.prefix',
    title: 'Emoji immediately before opening dollar',
    source: '😀$H$',
    expect: inlineMathExpect({ textContains: ['H'] }),
  });
  add({
    id: 'adj.emoji.suffix',
    title: 'Emoji immediately after closing dollar',
    source: '$H$😀',
    expect: inlineMathExpect({ textContains: ['H'] }),
  });

  // 8. Heading parity checks for non-hyphen adjacency
  add({
    id: 'adj.heading.apos-suffix',
    title: 'Heading with ASCII apostrophe suffix',
    source: "## $H$'s symmetry",
    expect: inlineMathExpect({ container: 'h2', textContains: ['H'] }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.heading.apos-prefix',
    title: 'Heading with ASCII apostrophe prefix',
    source: "## word'$H$",
    expect: inlineMathExpect({ container: 'h2', textContains: ['H'] }),
    historicalRef: 'probes/APOSTROPHES.md',
  });
  add({
    id: 'adj.heading.cjk-both',
    title: 'Heading with CJK characters touching both sides',
    source: '## 数$H$学',
    expect: inlineMathExpect({ container: 'h2', textContains: ['H'] }),
  });

  return cases;
}
