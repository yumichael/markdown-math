# Probe suite: False-positive math detection and negative controls

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START false-positives.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END false-positives.top.pos

PROBE_CANARY_START false-positives.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END false-positives.top.neg

PROBE_BEGIN fp.currency.single

The ticket costs $5.

PROBE_END fp.currency.single

PROBE_BEGIN fp.currency.two-same-line

Prices range from $5 to $10.

PROBE_END fp.currency.two-same-line

PROBE_BEGIN fp.currency.decimals

Between $5.00 and $10.50 total.

PROBE_END fp.currency.decimals

PROBE_BEGIN fp.currency.commas

Budget is $1,000 to $2,500.

PROBE_END fp.currency.commas

PROBE_BEGIN fp.currency.parens

Discount ($5) or ($10).

PROBE_END fp.currency.parens

PROBE_BEGIN fp.currency.prefix-code

Costs US$5 or CA$10.

PROBE_END fp.currency.prefix-code

PROBE_BEGIN fp.currency.range-hyphen

Cost is $5-$10.

PROBE_END fp.currency.range-hyphen

PROBE_BEGIN fp.currency.escaped-single

Costs \$5 today.

PROBE_END fp.currency.escaped-single

PROBE_BEGIN fp.currency.escaped-pair

Costs \$5 to \$10.

PROBE_END fp.currency.escaped-pair

PROBE_BEGIN fp.currency.escaped-then-math

Costs \$5; take $x^2$.

PROBE_END fp.currency.escaped-then-math

PROBE_BEGIN fp.shell.single-var

Echo $HOME in shell.

PROBE_END fp.shell.single-var

PROBE_BEGIN fp.shell.two-vars

Set $PATH and $USER carefully.

PROBE_END fp.shell.two-vars

PROBE_BEGIN fp.shell.braced-vars

Use ${HOME} and ${USER}.

PROBE_END fp.shell.braced-vars

PROBE_BEGIN fp.shell.cmd-sub

Run $(echo hi) and $(pwd).

PROBE_END fp.shell.cmd-sub

PROBE_BEGIN fp.shell.positional

Args $1 and $2 are passed.

PROBE_END fp.shell.positional

PROBE_BEGIN fp.shell.prompt-two

Run $ ls and $ pwd.

PROBE_END fp.shell.prompt-two

PROBE_BEGIN fp.escaped.inline-both

Literal \$x^2\$ in prose.

PROBE_END fp.escaped.inline-both

PROBE_BEGIN fp.escaped.open-only

Literal \$x$ in prose.

PROBE_END fp.escaped.open-only

PROBE_BEGIN fp.escaped.double-dollar

\$\$x^2\$\$

PROBE_END fp.escaped.double-dollar

PROBE_BEGIN fp.escaped.double-backslash-before-dollar

Path \\$x^2$.

PROBE_END fp.escaped.double-backslash-before-dollar

PROBE_BEGIN fp.code.inline-single-tick

Code span: `$x^2+\alpha$`.

PROBE_END fp.code.inline-single-tick

PROBE_BEGIN fp.code.inline-display-dollars

Use `$$x^2$$` literally.

PROBE_END fp.code.inline-display-dollars

PROBE_BEGIN fp.code.inline-double-tick

Use `$x$`, ``code `$y$` ``, and `\(z\)`.

PROBE_END fp.code.inline-double-tick

PROBE_BEGIN fp.code.inline-triple-tick

Sample ``` `$x^2$` ``` here.

PROBE_END fp.code.inline-triple-tick

PROBE_BEGIN fp.code.inline-mixed-with-real-math

Compare `$x^2$` with $x^2$.

PROBE_END fp.code.inline-mixed-with-real-math

PROBE_BEGIN fp.fence.plain

```
$x^2 + \tau$
$$
y^2
$$
```

PROBE_END fp.fence.plain

PROBE_BEGIN fp.fence.python

```python
cost = "$5 + $10"
expr = "$x^2$"
```

PROBE_END fp.fence.python

PROBE_BEGIN fp.fence.bash

```bash
echo "$HOME $USER"
```

PROBE_END fp.fence.bash

PROBE_BEGIN fp.fence.javascript

```javascript
const s = `$x^2$ ${y}`;
```

PROBE_END fp.fence.javascript

PROBE_BEGIN fp.fence.latex

```latex
$x^2 + \tau$
$$
\frac{a}{b}
$$
```

PROBE_END fp.fence.latex

PROBE_BEGIN fp.fence.tex

```tex
$x^2 + \tau$
```

PROBE_END fp.fence.tex

PROBE_BEGIN fp.fence.markdown

```markdown
Take $x^2$.
```

PROBE_END fp.fence.markdown

PROBE_BEGIN fp.fence.math-example

```math-example
$x$
```

PROBE_END fp.fence.math-example

PROBE_BEGIN fp.fence.tilde-plain

~~~
$x^2 + \tau$
~~~

PROBE_END fp.fence.tilde-plain

PROBE_BEGIN fp.indented-code

    $x^2 + \tau$
    $$y^2$$

PROBE_END fp.indented-code

PROBE_BEGIN fp.html.code-tag

Literal <code>$x^2$</code> tag.

PROBE_END fp.html.code-tag

PROBE_BEGIN fp.html.pre-tag

<pre>
$x^2 + \tau$
</pre>

PROBE_END fp.html.pre-tag

PROBE_BEGIN fp.html.comment

<!-- $x^2 + \tau$ -->

PROBE_END fp.html.comment

PROBE_BEGIN fp.html.comment-inline

Visible <!-- $x^2$ --> text.

PROBE_END fp.html.comment-inline

PROBE_BEGIN fp.prose.currency-words-between

We spent $5 on tea and $10 on coffee.

PROBE_END fp.prose.currency-words-between

PROBE_BEGIN fp.prose.dollar-at-line-ends

Symbol $ denotes currency, and $ appears again.

PROBE_END fp.prose.dollar-at-line-ends

PROBE_BEGIN fp.prose.regex-anchors

Match foo$ and bar$ at end of line.

PROBE_END fp.prose.regex-anchors

PROBE_BEGIN fp.prose.url-query-dollars

See https://example.com/?a=$1&b=$2 for details.

PROBE_END fp.prose.url-query-dollars

PROBE_BEGIN fp.prose.currency-and-math-same-line

It costs $5 when $x=1$.

PROBE_END fp.prose.currency-and-math-same-line

PROBE_CANARY_START false-positives.bottom.pos

Canary positive bottom: $x^2+\tau$.

PROBE_CANARY_END false-positives.bottom.pos
