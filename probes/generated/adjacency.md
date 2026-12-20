# Probe suite: Adjacency to letters, digits, punctuation, hyphens, quotes, and Unicode

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START adjacency.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END adjacency.top.pos

PROBE_CANARY_START adjacency.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END adjacency.top.neg

PROBE_BEGIN adj.hyphen.prefix.ascii

word-$H$

PROBE_END adj.hyphen.prefix.ascii

PROBE_BEGIN adj.hyphen.suffix.ascii

$H$-word

PROBE_END adj.hyphen.suffix.ascii

PROBE_BEGIN adj.hyphen.both.ascii

pre-$H$-post

PROBE_END adj.hyphen.both.ascii

PROBE_BEGIN adj.hyphen.heading-prefix.ascii

## word-$H$

PROBE_END adj.hyphen.heading-prefix.ascii

PROBE_BEGIN adj.hyphen.heading-suffix.ascii

## $H$-word

PROBE_END adj.hyphen.heading-suffix.ascii

PROBE_BEGIN adj.hyphen.prefix.u2010

word‐$H$

PROBE_END adj.hyphen.prefix.u2010

PROBE_BEGIN adj.hyphen.suffix.u2010

$H$‐word

PROBE_END adj.hyphen.suffix.u2010

PROBE_BEGIN adj.hyphen.both.u2010

pre‐$H$‐post

PROBE_END adj.hyphen.both.u2010

PROBE_BEGIN adj.hyphen.heading-prefix.u2010

## word‐$H$

PROBE_END adj.hyphen.heading-prefix.u2010

PROBE_BEGIN adj.hyphen.heading-suffix.u2010

## $H$‐word

PROBE_END adj.hyphen.heading-suffix.u2010

PROBE_BEGIN adj.hyphen.prefix.u2011

word‑$H$

PROBE_END adj.hyphen.prefix.u2011

PROBE_BEGIN adj.hyphen.suffix.u2011

$H$‑word

PROBE_END adj.hyphen.suffix.u2011

PROBE_BEGIN adj.hyphen.both.u2011

pre‑$H$‑post

PROBE_END adj.hyphen.both.u2011

PROBE_BEGIN adj.hyphen.heading-prefix.u2011

## word‑$H$

PROBE_END adj.hyphen.heading-prefix.u2011

PROBE_BEGIN adj.hyphen.heading-suffix.u2011

## $H$‑word

PROBE_END adj.hyphen.heading-suffix.u2011

PROBE_BEGIN adj.hyphen.prefix.u2013

word–$H$

PROBE_END adj.hyphen.prefix.u2013

PROBE_BEGIN adj.hyphen.suffix.u2013

$H$–word

PROBE_END adj.hyphen.suffix.u2013

PROBE_BEGIN adj.hyphen.both.u2013

pre–$H$–post

PROBE_END adj.hyphen.both.u2013

PROBE_BEGIN adj.hyphen.heading-prefix.u2013

## word–$H$

PROBE_END adj.hyphen.heading-prefix.u2013

PROBE_BEGIN adj.hyphen.heading-suffix.u2013

## $H$–word

PROBE_END adj.hyphen.heading-suffix.u2013

PROBE_BEGIN adj.hyphen.prefix.u2014

word—$H$

PROBE_END adj.hyphen.prefix.u2014

PROBE_BEGIN adj.hyphen.suffix.u2014

$H$—word

PROBE_END adj.hyphen.suffix.u2014

PROBE_BEGIN adj.hyphen.both.u2014

pre—$H$—post

PROBE_END adj.hyphen.both.u2014

PROBE_BEGIN adj.hyphen.heading-prefix.u2014

## word—$H$

PROBE_END adj.hyphen.heading-prefix.u2014

PROBE_BEGIN adj.hyphen.heading-suffix.u2014

## $H$—word

PROBE_END adj.hyphen.heading-suffix.u2014

PROBE_BEGIN adj.hyphen.prefix.u2212

word−$H$

PROBE_END adj.hyphen.prefix.u2212

PROBE_BEGIN adj.hyphen.suffix.u2212

$H$−word

PROBE_END adj.hyphen.suffix.u2212

PROBE_BEGIN adj.hyphen.both.u2212

pre−$H$−post

PROBE_END adj.hyphen.both.u2212

PROBE_BEGIN adj.hyphen.heading-prefix.u2212

## word−$H$

PROBE_END adj.hyphen.heading-prefix.u2212

PROBE_BEGIN adj.hyphen.heading-suffix.u2212

## $H$−word

PROBE_END adj.hyphen.heading-suffix.u2212

PROBE_BEGIN adj.hyphen.spaced-prefix

pre- $k$.

PROBE_END adj.hyphen.spaced-prefix

PROBE_BEGIN adj.hyphen.spaced-prefix-unspaced-suffix

pre- $k$-post.

PROBE_END adj.hyphen.spaced-prefix-unspaced-suffix

PROBE_BEGIN adj.hyphen.spaced-both

word- $H$ -word.

PROBE_END adj.hyphen.spaced-both

PROBE_BEGIN adj.hyphen.inside-math-control

Value $H-1$.

PROBE_END adj.hyphen.inside-math-control

PROBE_BEGIN adj.word.prefix.letter-ascii

prea$H$

PROBE_END adj.word.prefix.letter-ascii

PROBE_BEGIN adj.word.suffix.letter-ascii

$H$apost

PROBE_END adj.word.suffix.letter-ascii

PROBE_BEGIN adj.word.both.letter-ascii

a$H$a

PROBE_END adj.word.both.letter-ascii

PROBE_BEGIN adj.word.prefix.digit-ascii

pre1$H$

PROBE_END adj.word.prefix.digit-ascii

PROBE_BEGIN adj.word.suffix.digit-ascii

$H$1post

PROBE_END adj.word.suffix.digit-ascii

PROBE_BEGIN adj.word.both.digit-ascii

1$H$1

PROBE_END adj.word.both.digit-ascii

PROBE_BEGIN adj.word.prefix.underscore

pre_$H$

PROBE_END adj.word.prefix.underscore

PROBE_BEGIN adj.word.suffix.underscore

$H$_post

PROBE_END adj.word.suffix.underscore

PROBE_BEGIN adj.word.both.underscore

_$H$_

PROBE_END adj.word.both.underscore

PROBE_BEGIN adj.word.prefix.greek-alpha

preα$H$

PROBE_END adj.word.prefix.greek-alpha

PROBE_BEGIN adj.word.suffix.greek-alpha

$H$αpost

PROBE_END adj.word.suffix.greek-alpha

PROBE_BEGIN adj.word.both.greek-alpha

α$H$α

PROBE_END adj.word.both.greek-alpha

PROBE_BEGIN adj.word.prefix.cjk-zhong

pre中$H$

PROBE_END adj.word.prefix.cjk-zhong

PROBE_BEGIN adj.word.suffix.cjk-zhong

$H$中post

PROBE_END adj.word.suffix.cjk-zhong

PROBE_BEGIN adj.word.both.cjk-zhong

中$H$中

PROBE_END adj.word.both.cjk-zhong

PROBE_BEGIN adj.word.plural-s

$M$s

PROBE_END adj.word.plural-s

PROBE_BEGIN adj.word.touching-words

word$H$word

PROBE_END adj.word.touching-words

PROBE_BEGIN adj.quote.ascii-apos-possessive

$H$'s symmetry.

PROBE_END adj.quote.ascii-apos-possessive

PROBE_BEGIN adj.quote.ascii-apos-prefix

word'$H$.

PROBE_END adj.quote.ascii-apos-prefix

PROBE_BEGIN adj.quote.ascii-apos-suffix-word

$H$'word.

PROBE_END adj.quote.ascii-apos-suffix-word

PROBE_BEGIN adj.quote.ascii-apos-prefix-word-suffix

'$H$word.

PROBE_END adj.quote.ascii-apos-prefix-word-suffix

PROBE_BEGIN adj.quote.curly-apos-possessive

$H$’s symmetry.

PROBE_END adj.quote.curly-apos-possessive

PROBE_BEGIN adj.quote.curly-apos-prefix

word’$H$.

PROBE_END adj.quote.curly-apos-prefix

PROBE_BEGIN adj.quote.curly-apos-suffix-word

$H$’word.

PROBE_END adj.quote.curly-apos-suffix-word

PROBE_BEGIN adj.quote.curly-apos-prefix-word-suffix

’$H$word.

PROBE_END adj.quote.curly-apos-prefix-word-suffix

PROBE_BEGIN adj.quote.single-wrapped-ascii

Quote '$H$' here.

PROBE_END adj.quote.single-wrapped-ascii

PROBE_BEGIN adj.quote.single-wrapped-curly

Quote ‘$H$’ here.

PROBE_END adj.quote.single-wrapped-curly

PROBE_BEGIN adj.quote.double-wrapped-ascii

Quote "$H$" here.

PROBE_END adj.quote.double-wrapped-ascii

PROBE_BEGIN adj.quote.double-wrapped-curly

Quote “$H$” here.

PROBE_END adj.quote.double-wrapped-curly

PROBE_BEGIN adj.quote.double-prefix-after-word

word"$H$"

PROBE_END adj.quote.double-prefix-after-word

PROBE_BEGIN adj.quote.prime-control

Derivative $H'(x)$.

PROBE_END adj.quote.prime-control

PROBE_BEGIN adj.bracket.parens

($H$), then $N$.

PROBE_END adj.bracket.parens

PROBE_BEGIN adj.bracket.square

Value [$H$].

PROBE_END adj.bracket.square

PROBE_BEGIN adj.bracket.curly

Value {$H$}.

PROBE_END adj.bracket.curly

PROBE_BEGIN adj.bracket.guillemets

Value «$H$».

PROBE_END adj.bracket.guillemets

PROBE_BEGIN adj.bracket.cjk-corners

Value 「$H$」.

PROBE_END adj.bracket.cjk-corners

PROBE_BEGIN adj.punct.suffix.period

Take $H$. next.

PROBE_END adj.punct.suffix.period

PROBE_BEGIN adj.punct.prefix.period

word.$H$ next.

PROBE_END adj.punct.prefix.period

PROBE_BEGIN adj.punct.suffix.comma

Take $H$, next.

PROBE_END adj.punct.suffix.comma

PROBE_BEGIN adj.punct.prefix.comma

word,$H$ next.

PROBE_END adj.punct.prefix.comma

PROBE_BEGIN adj.punct.suffix.colon

Take $H$: next.

PROBE_END adj.punct.suffix.colon

PROBE_BEGIN adj.punct.prefix.colon

word:$H$ next.

PROBE_END adj.punct.prefix.colon

PROBE_BEGIN adj.punct.suffix.semicolon

Take $H$; next.

PROBE_END adj.punct.suffix.semicolon

PROBE_BEGIN adj.punct.prefix.semicolon

word;$H$ next.

PROBE_END adj.punct.prefix.semicolon

PROBE_BEGIN adj.punct.suffix.bang

Take $H$! next.

PROBE_END adj.punct.suffix.bang

PROBE_BEGIN adj.punct.prefix.bang

word!$H$ next.

PROBE_END adj.punct.prefix.bang

PROBE_BEGIN adj.punct.suffix.question

Take $H$? next.

PROBE_END adj.punct.suffix.question

PROBE_BEGIN adj.punct.prefix.question

word?$H$ next.

PROBE_END adj.punct.prefix.question

PROBE_BEGIN adj.punct.suffix.ellipsis

Take $H$… next.

PROBE_END adj.punct.suffix.ellipsis

PROBE_BEGIN adj.punct.prefix.ellipsis

word…$H$ next.

PROBE_END adj.punct.prefix.ellipsis

PROBE_BEGIN adj.op.prefix.plus

a+$H$

PROBE_END adj.op.prefix.plus

PROBE_BEGIN adj.op.suffix.plus

$H$+b

PROBE_END adj.op.suffix.plus

PROBE_BEGIN adj.op.both.plus

a+$H$+b

PROBE_END adj.op.both.plus

PROBE_BEGIN adj.op.prefix.equals

a=$H$

PROBE_END adj.op.prefix.equals

PROBE_BEGIN adj.op.suffix.equals

$H$=b

PROBE_END adj.op.suffix.equals

PROBE_BEGIN adj.op.both.equals

a=$H$=b

PROBE_END adj.op.both.equals

PROBE_BEGIN adj.op.prefix.slash

a/$H$

PROBE_END adj.op.prefix.slash

PROBE_BEGIN adj.op.suffix.slash

$H$/b

PROBE_END adj.op.suffix.slash

PROBE_BEGIN adj.op.both.slash

a/$H$/b

PROBE_END adj.op.both.slash

PROBE_BEGIN adj.op.prefix.star

a*$H$

PROBE_END adj.op.prefix.star

PROBE_BEGIN adj.op.suffix.star

$H$*b

PROBE_END adj.op.suffix.star

PROBE_BEGIN adj.op.both.star

a*$H$*b

PROBE_END adj.op.both.star

PROBE_BEGIN adj.op.prefix.pipe

a|$H$

PROBE_END adj.op.prefix.pipe

PROBE_BEGIN adj.op.suffix.pipe

$H$|b

PROBE_END adj.op.suffix.pipe

PROBE_BEGIN adj.op.both.pipe

a|$H$|b

PROBE_END adj.op.both.pipe

PROBE_BEGIN adj.op.prefix.tilde

a~$H$

PROBE_END adj.op.prefix.tilde

PROBE_BEGIN adj.op.suffix.tilde

$H$~b

PROBE_END adj.op.suffix.tilde

PROBE_BEGIN adj.op.both.tilde

a~$H$~b

PROBE_END adj.op.both.tilde

PROBE_BEGIN adj.emoji.prefix

😀$H$

PROBE_END adj.emoji.prefix

PROBE_BEGIN adj.emoji.suffix

$H$😀

PROBE_END adj.emoji.suffix

PROBE_BEGIN adj.heading.apos-suffix

## $H$'s symmetry

PROBE_END adj.heading.apos-suffix

PROBE_BEGIN adj.heading.apos-prefix

## word'$H$

PROBE_END adj.heading.apos-prefix

PROBE_BEGIN adj.heading.cjk-both

## 数$H$学

PROBE_END adj.heading.cjk-both

PROBE_CANARY_START adjacency.bottom.pos

Canary positive bottom: $x^2+\tau$.

PROBE_CANARY_END adjacency.bottom.pos
