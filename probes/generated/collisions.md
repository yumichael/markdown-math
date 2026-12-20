# Probe suite: Markdown and LaTeX syntax collisions

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START collisions.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END collisions.top.pos

PROBE_CANARY_START collisions.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END collisions.top.neg

PROBE_BEGIN col.pipe.table-raw-abs

| Quantity |
| --- |
| $|x|$ |

PROBE_END col.pipe.table-raw-abs

PROBE_BEGIN col.pipe.table-raw-mid

| Quantity |
| --- |
| $a|b$ |

PROBE_END col.pipe.table-raw-mid

PROBE_BEGIN col.pipe.table-escaped

| Quantity |
| --- |
| $a\|b$ |

PROBE_END col.pipe.table-escaped

PROBE_BEGIN col.pipe.table-double-escaped

| Norm |
| --- |
| $\|x\|$ |

PROBE_END col.pipe.table-double-escaped

PROBE_BEGIN col.pipe.table-lvert-rvert

| Abs |
| --- |
| $\lvert x\rvert$ |

PROBE_END col.pipe.table-lvert-rvert

PROBE_BEGIN col.pipe.table-mid

| Div |
| --- |
| $a\mid b$ |

PROBE_END col.pipe.table-mid

PROBE_BEGIN col.pipe.table-double-vert

| Norm |
| --- |
| $\lVert x\rVert$ |

PROBE_END col.pipe.table-double-vert

PROBE_BEGIN col.pipe.table-set-builder

| Set |
| --- |
| $\{x \in \mathbb{Z} \mid x > 0\}$ |

PROBE_END col.pipe.table-set-builder

PROBE_BEGIN col.pipe.prose-abs

Norm $|x| + |y|$.

PROBE_END col.pipe.prose-abs

PROBE_BEGIN col.pipe.prose-norm

Norm $\|x\|_2$.

PROBE_END col.pipe.prose-norm

PROBE_BEGIN col.underscore.two-subscripts

Sum $a_n + b_n$.

PROBE_END col.underscore.two-subscripts

PROBE_BEGIN col.underscore.two-subscripts-no-spaces

Sum $a_1+b_2$.

PROBE_END col.underscore.two-subscripts-no-spaces

PROBE_BEGIN col.underscore.nested-subscripts

Indexed $x_{i_1} + y_{j_2}$.

PROBE_END col.underscore.nested-subscripts

PROBE_BEGIN col.underscore.escaped-in-text

Identifier $\text{foo\_bar\_baz}$.

PROBE_END col.underscore.escaped-in-text

PROBE_BEGIN col.underscore.across-two-formulas

Compare $a_1$ and $b_2$.

PROBE_END col.underscore.across-two-formulas

PROBE_BEGIN col.underscore.double-in-display

$$
a_{i,j} + b_{j,k} = c_{i,k}
$$

PROBE_END col.underscore.double-in-display

PROBE_BEGIN col.underscore.around-math-and-inside

Keep _note_ before $a_1 + b_2$ and _note_ after.

PROBE_END col.underscore.around-math-and-inside

PROBE_BEGIN col.star.two-multiplications

Product $a * b * c$.

PROBE_END col.star.two-multiplications

PROBE_BEGIN col.star.tight-multiplications

Product $a*b*c$.

PROBE_END col.star.tight-multiplications

PROBE_BEGIN col.star.superscript-conjugates

Adjoint $A^* + B^*$.

PROBE_END col.star.superscript-conjugates

PROBE_BEGIN col.star.double-asterisk

Dual $V^{**} + W^{**}$.

PROBE_END col.star.double-asterisk

PROBE_BEGIN col.star.across-two-formulas

Compare $a^*$ and $b^*$.

PROBE_END col.star.across-two-formulas

PROBE_BEGIN col.star.ast-command

Convolution $f \ast g \ast h$.

PROBE_END col.star.ast-command

PROBE_BEGIN col.bslash.braces

Set $\{1, 2, 3\}$.

PROBE_END col.bslash.braces

PROBE_BEGIN col.bslash.braces-display

$$
S = \{x \in \mathbb{Z} : x^2 < 9\}
$$

PROBE_END col.bslash.braces-display

PROBE_BEGIN col.bslash.percent

Rate $50\% + 25\%$.

PROBE_END col.bslash.percent

PROBE_BEGIN col.bslash.dollar-inside-math

Price $\$5 + \$10$.

PROBE_END col.bslash.dollar-inside-math

PROBE_BEGIN col.bslash.ampersand-inside-math

Logic $P \& Q$.

PROBE_END col.bslash.ampersand-inside-math

PROBE_BEGIN col.bslash.hash-inside-math

Cardinality $\# S = n$.

PROBE_END col.bslash.hash-inside-math

PROBE_BEGIN col.bslash.backslash-command

Difference $A \setminus B$ and $A \backslash B$.

PROBE_END col.bslash.backslash-command

PROBE_BEGIN col.bslash.spacing-commands

Spaced $a\,b\:c\;d\!e\ f$.

PROBE_END col.bslash.spacing-commands

PROBE_BEGIN col.bslash.double-backslash-inline

Matrix $\begin{smallmatrix}a&b\\c&d\end{smallmatrix}$.

PROBE_END col.bslash.double-backslash-inline

PROBE_BEGIN col.html.less-than-spaced

Bound $a < b$.

PROBE_END col.html.less-than-spaced

PROBE_BEGIN col.html.less-than-tight

Bound $a<b$.

PROBE_END col.html.less-than-tight

PROBE_BEGIN col.html.compound-inequality

Order $a < b > c$.

PROBE_END col.html.compound-inequality

PROBE_BEGIN col.html.tight-tag-lookalike

Order $a<b$ and $c>d$.

PROBE_END col.html.tight-tag-lookalike

PROBE_BEGIN col.html.tag-inside-math

Bracket $<x> + <y>$.

PROBE_END col.html.tag-inside-math

PROBE_BEGIN col.html.em-tag-inside-math

Variables $a<em>b$.

PROBE_END col.html.em-tag-inside-math

PROBE_BEGIN col.html.lt-gt-commands

Order $a \lt b \gt c$.

PROBE_END col.html.lt-gt-commands

PROBE_BEGIN col.html.langle-rangle

Inner product $\langle x, y \rangle$.

PROBE_END col.html.langle-rangle

PROBE_BEGIN col.html.comment-lookalike

Bound $a<!--b-->c$.

PROBE_END col.html.comment-lookalike

PROBE_BEGIN col.entity.amp-literal

Entity $a &amp; b$.

PROBE_END col.entity.amp-literal

PROBE_BEGIN col.entity.lt-literal

Entity $a &lt; b$.

PROBE_END col.entity.lt-literal

PROBE_BEGIN col.backtick.single-inside

Grave $a`b$.

PROBE_END col.backtick.single-inside

PROBE_BEGIN col.backtick.pair-inside

Backticks $x + `y`$.

PROBE_END col.backtick.pair-inside

PROBE_BEGIN col.backtick.latex-open-quote

Text $\text{``hi''}$.

PROBE_END col.backtick.latex-open-quote

PROBE_BEGIN col.block.setext-equals

$$
a + b
=
c + d
$$

PROBE_END col.block.setext-equals

PROBE_BEGIN col.block.setext-dashes

$$
a
---
b
$$

PROBE_END col.block.setext-dashes

PROBE_BEGIN col.block.list-dash

$$
a
- b
$$

PROBE_END col.block.list-dash

PROBE_BEGIN col.block.blockquote-gt

$$
a
> b
$$

PROBE_END col.block.blockquote-gt

PROBE_BEGIN col.block.heading-hash

$$
\# x
$$

PROBE_END col.block.heading-hash

PROBE_BEGIN col.tilde.single-tie

Tie $a~b~c$.

PROBE_END col.tilde.single-tie

PROBE_BEGIN col.tilde.double-strike

Tildes $a~~b~~c$.

PROBE_END col.tilde.double-strike

PROBE_BEGIN col.tilde.across-two-formulas

Compare $a~~b$ and $c~~d$.

PROBE_END col.tilde.across-two-formulas

PROBE_BEGIN col.link-lookalike

Interval $[a](b)$.

PROBE_END col.link-lookalike

PROBE_BEGIN col.autolink-lookalike

Path $\text{https://example.com}$.

PROBE_END col.autolink-lookalike

PROBE_BEGIN col.caret.nested-braced

Tower $2^{2^n}$.

PROBE_END col.caret.nested-braced

PROBE_BEGIN col.hash.macro-param

Macro $\newcommand{\colSq}[1]{#1^2}\colSq{x}$.

PROBE_END col.hash.macro-param

PROBE_CANARY_START collisions.bottom.pos

Canary positive bottom: $x^2+\tau$.

PROBE_CANARY_END collisions.bottom.pos
