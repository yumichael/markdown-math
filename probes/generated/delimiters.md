# Probe suite: Math delimiters, whitespace, multiline, and consecutive expressions

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START delimiters.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END delimiters.top.pos

PROBE_CANARY_START delimiters.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END delimiters.top.neg

PROBE_BEGIN delim.inline.basic

Take $x^2+\alpha$.

PROBE_END delim.inline.basic

PROBE_BEGIN delim.inline.single-var

Let $x$ be real.

PROBE_END delim.inline.single-var

PROBE_BEGIN delim.inline.tau

The full turn is $\tau = 2\eta$.

PROBE_END delim.inline.tau

PROBE_BEGIN delim.display.block-basic

$$
x^2+\alpha
$$

PROBE_END delim.display.block-basic

PROBE_BEGIN delim.display.block-sum

$$
\sum_{j=1}^{n}j=\frac{n(n+1)}{2}
$$

PROBE_END delim.display.block-sum

PROBE_BEGIN delim.display.same-line

$$x^2$$

PROBE_END delim.display.same-line

PROBE_BEGIN delim.display.inline-in-prose

Before $$x^2+\tau$$ after.

PROBE_END delim.display.inline-in-prose

PROBE_BEGIN delim.display.multiline-formula

$$
a + b
= c + d
$$

PROBE_END delim.display.multiline-formula

PROBE_BEGIN delim.display.blank-line-inside

$$
x^2

+\tau
$$

PROBE_END delim.display.blank-line-inside

PROBE_BEGIN delim.display.indented-2

  $$
  x^2+\tau
  $$

PROBE_END delim.display.indented-2

PROBE_BEGIN delim.display.opening-same-line

$$x^2 + \tau
$$

PROBE_END delim.display.opening-same-line

PROBE_BEGIN delim.display.closing-same-line

$$
x^2 + \tau$$

PROBE_END delim.display.closing-same-line

PROBE_BEGIN delim.display.tight-prose-before

Consider the value:
$$
x^2 + \tau
$$

PROBE_END delim.display.tight-prose-before

PROBE_BEGIN delim.display.tight-prose-after

$$
x^2 + \tau
$$
where $x > 0$.

PROBE_END delim.display.tight-prose-after

PROBE_BEGIN delim.ws.spaces-both

Value: $ x $.

PROBE_END delim.ws.spaces-both

PROBE_BEGIN delim.ws.space-leading

Value: $ x$.

PROBE_END delim.ws.space-leading

PROBE_BEGIN delim.ws.space-trailing

Value: $x $.

PROBE_END delim.ws.space-trailing

PROBE_BEGIN delim.ws.spaces-expr

Value: $ x^2 + \tau $.

PROBE_END delim.ws.spaces-expr

PROBE_BEGIN delim.ws.tab-leading

Value: $	x$.

PROBE_END delim.ws.tab-leading

PROBE_BEGIN delim.ws.tab-trailing

Value: $x	$.

PROBE_END delim.ws.tab-trailing

PROBE_BEGIN delim.ws.nbsp-leading

Value: $ x$.

PROBE_END delim.ws.nbsp-leading

PROBE_BEGIN delim.ws.nbsp-trailing

Value: $x $.

PROBE_END delim.ws.nbsp-trailing

PROBE_BEGIN delim.ws.thin-space-leading

Value: $ x$.

PROBE_END delim.ws.thin-space-leading

PROBE_BEGIN delim.ws.en-space-both

Value: $ x $.

PROBE_END delim.ws.en-space-both

PROBE_BEGIN delim.ws.internal-tab

Value: $x	+	y$.

PROBE_END delim.ws.internal-tab

PROBE_BEGIN delim.ws.internal-nbsp

Value: $x + y$.

PROBE_END delim.ws.internal-nbsp

PROBE_BEGIN delim.empty.double-dollar

Empty: $$ here.

PROBE_END delim.empty.double-dollar

PROBE_BEGIN delim.empty.single-space

Empty: $ $ here.

PROBE_END delim.empty.single-space

PROBE_BEGIN delim.empty.display-block

$$

$$

PROBE_END delim.empty.display-block

PROBE_BEGIN delim.alt.github-backtick

$`x^2`$

PROBE_END delim.alt.github-backtick

PROBE_BEGIN delim.alt.github-backtick-spaces

Value: $` x^2 + \tau `$.

PROBE_END delim.alt.github-backtick-spaces

PROBE_BEGIN delim.alt.parens

\(x^2\)

PROBE_END delim.alt.parens

PROBE_BEGIN delim.alt.brackets-inline

\[x^2\]

PROBE_END delim.alt.brackets-inline

PROBE_BEGIN delim.alt.brackets-multiline

\[
x^2+\alpha
\]

PROBE_END delim.alt.brackets-multiline

PROBE_BEGIN delim.alt.fenced-math

```math
x^2
```

PROBE_END delim.alt.fenced-math

PROBE_BEGIN delim.alt.fenced-math-tilde

~~~math
x^2 + \tau
~~~

PROBE_END delim.alt.fenced-math-tilde

PROBE_BEGIN delim.alt.fenced-math-four-backticks

````math
x^2 + \tau
````

PROBE_END delim.alt.fenced-math-four-backticks

PROBE_BEGIN delim.multiline.inline-basic

$x
+y$

PROBE_END delim.multiline.inline-basic

PROBE_BEGIN delim.multiline.inline-prose

Consider the sum $a + b
+ c + d$ in prose.

PROBE_END delim.multiline.inline-prose

PROBE_BEGIN delim.multiline.inline-three-lines

Sum $a
+ b
+ c$.

PROBE_END delim.multiline.inline-three-lines

PROBE_BEGIN delim.consecutive.adjacent

Pair: $x$$y$.

PROBE_END delim.consecutive.adjacent

PROBE_BEGIN delim.consecutive.spaced

Pair: $x$ $y$.

PROBE_END delim.consecutive.spaced

PROBE_BEGIN delim.consecutive.comma

Pair: $x$,$y$.

PROBE_END delim.consecutive.comma

PROBE_BEGIN delim.consecutive.comma-space

Triple: $x$, $y$, $z$.

PROBE_END delim.consecutive.comma-space

PROBE_BEGIN delim.consecutive.many-in-paragraph

Let $a=1$, $b=2$, $c=3$, $d=4$, and $e=a+b+c+d$.

PROBE_END delim.consecutive.many-in-paragraph

PROBE_BEGIN delim.consecutive.two-displays

$$
a = 1
$$

$$
b = 2
$$

PROBE_END delim.consecutive.two-displays

PROBE_BEGIN delim.consecutive.two-displays-tight

$$
a = 1
$$
$$
b = 2
$$

PROBE_END delim.consecutive.two-displays-tight

PROBE_BEGIN delim.consecutive.inline-then-display-then-inline

Take $x > 0$.

$$
y = x^2
$$

Then $y > 0$.

PROBE_END delim.consecutive.inline-then-display-then-inline

PROBE_CANARY_START delimiters.bottom.pos

Canary positive bottom: $x^2+\tau$.

PROBE_CANARY_END delimiters.bottom.pos
