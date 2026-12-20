# Probe suite: Markdown contexts and nesting combinations

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START contexts.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END contexts.top.pos

PROBE_CANARY_START contexts.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END contexts.top.neg

PROBE_BEGIN ctx.heading.h1

# Heading $x^2+\alpha$

PROBE_END ctx.heading.h1

PROBE_BEGIN ctx.heading.h2

## Take $H$

PROBE_END ctx.heading.h2

PROBE_BEGIN ctx.heading.h3

### Heading $x^2+\alpha$

PROBE_END ctx.heading.h3

PROBE_BEGIN ctx.heading.h4

#### Heading $x^2+\alpha$

PROBE_END ctx.heading.h4

PROBE_BEGIN ctx.heading.h5

##### Heading $x^2+\alpha$

PROBE_END ctx.heading.h5

PROBE_BEGIN ctx.heading.h6

###### Heading $x^2+\alpha$

PROBE_END ctx.heading.h6

PROBE_BEGIN ctx.heading.h3-subscripts

### Heading with subscripts $a_n+b_n$

PROBE_END ctx.heading.h3-subscripts

PROBE_BEGIN ctx.heading.setext-h1

Setext heading $x^2 + \tau$
===

PROBE_END ctx.heading.setext-h1

PROBE_BEGIN ctx.heading.setext-h2

Setext subheading $x^2 + \tau$
---

PROBE_END ctx.heading.setext-h2

PROBE_BEGIN ctx.bold.star

**Take $x^2$.**

PROBE_END ctx.bold.star

PROBE_BEGIN ctx.bold.underscore

__Take $x^2$.__

PROBE_END ctx.bold.underscore

PROBE_BEGIN ctx.bold.math-only

**$x^2 + \tau$**

PROBE_END ctx.bold.math-only

PROBE_BEGIN ctx.italic.star

*Take $x^2$.*

PROBE_END ctx.italic.star

PROBE_BEGIN ctx.italic.underscore

_Take $x^2$._

PROBE_END ctx.italic.underscore

PROBE_BEGIN ctx.italic.math-only

*$x^2 + \tau$*

PROBE_END ctx.italic.math-only

PROBE_BEGIN ctx.italic.subscript-inside-underscore

_Formula $a_n + b_n$ here._

PROBE_END ctx.italic.subscript-inside-underscore

PROBE_BEGIN ctx.bold-italic.star

***Take $x^2 + \tau$.***

PROBE_END ctx.bold-italic.star

PROBE_BEGIN ctx.bold-italic.mixed

**Bold and _italic $x^2$_**

PROBE_END ctx.bold-italic.mixed

PROBE_BEGIN ctx.strikethrough

~~Take $x^2 + \tau$.~~

PROBE_END ctx.strikethrough

PROBE_BEGIN ctx.list.unordered-nested

- Take $x^2$.
  - Take $y^2$.

PROBE_END ctx.list.unordered-nested

PROBE_BEGIN ctx.list.ordered

1. Take $x^2$.

PROBE_END ctx.list.ordered

PROBE_BEGIN ctx.list.ordered-nested

1. Outer $x^2$.
   1. Inner $\nu_2(p)$.

PROBE_END ctx.list.ordered-nested

PROBE_BEGIN ctx.list.task

- [x] Checked $x^2 + \tau$
- [ ] Unchecked $a_n$

PROBE_END ctx.list.task

PROBE_BEGIN ctx.list.display-indented

- Item

  $$
  x^2
  $$

PROBE_END ctx.list.display-indented

PROBE_BEGIN ctx.list.display-indented-4

1. Item

    $$
    x^2 + \tau
    $$

PROBE_END ctx.list.display-indented-4

PROBE_BEGIN ctx.list.display-same-line

- Item $$x^2 + \tau$$

PROBE_END ctx.list.display-same-line

PROBE_BEGIN ctx.blockquote.inline

> Take $x^2$.

PROBE_END ctx.blockquote.inline

PROBE_BEGIN ctx.blockquote.nested-inline

> Outer $x^2$.
>
> > Inner $y^2 + \tau$.

PROBE_END ctx.blockquote.nested-inline

PROBE_BEGIN ctx.blockquote.display

> Formula:
>
> $$
> x^2 + \tau
> $$

PROBE_END ctx.blockquote.display

PROBE_BEGIN ctx.blockquote.display-same-line

> $$x^2 + \tau$$

PROBE_END ctx.blockquote.display-same-line

PROBE_BEGIN ctx.admonition.note-inline

> [!NOTE]
> The period is $\tau = 2\eta$.

PROBE_END ctx.admonition.note-inline

PROBE_BEGIN ctx.admonition.warning-display

> [!WARNING]
>
> $$
> x^2 + \tau
> $$

PROBE_END ctx.admonition.warning-display

PROBE_BEGIN ctx.table.header-and-cells

| $x^2$ | Condition |
| --- | --- |
| $\lvert x\rvert$ | $a\mid b$ |

PROBE_END ctx.table.header-and-cells

PROBE_BEGIN ctx.table.aligned-columns

| Left | Center | Right |
| :--- | :---: | ---: |
| $a_1$ | $b_2$ | $c_3$ |

PROBE_END ctx.table.aligned-columns

PROBE_BEGIN ctx.table.display-in-cell

| Cell |
| --- |
| $$x^2$$ |

PROBE_END ctx.table.display-in-cell

PROBE_BEGIN ctx.link.inline-label

See [formula $x^2 + \tau$](https://example.com).

PROBE_END ctx.link.inline-label

PROBE_BEGIN ctx.link.label-math-only

[$x^2$](https://example.com)

PROBE_END ctx.link.label-math-only

PROBE_BEGIN ctx.link.reference

See [result $x^2$][ctx-ref-1].

[ctx-ref-1]: https://example.com

PROBE_END ctx.link.reference

PROBE_BEGIN ctx.link.url-with-dollars

Visit [docs](https://example.com/$a$/$b$) for $x^2$.

PROBE_END ctx.link.url-with-dollars

PROBE_BEGIN ctx.footnote.inline

Statement with note[^fn-ctx-inline].

[^fn-ctx-inline]: Footnote math $x^2 + \tau$.

PROBE_END ctx.footnote.inline

PROBE_BEGIN ctx.footnote.display

Display note[^fn-ctx-display].

[^fn-ctx-display]:
    $$
    x^2 + \tau
    $$

PROBE_END ctx.footnote.display

PROBE_BEGIN ctx.footnote.adjacent-to-math

Take $x^2$[^fn-ctx-adj].

[^fn-ctx-adj]: Plain footnote text.

PROBE_END ctx.footnote.adjacent-to-math

PROBE_BEGIN ctx.html.details-body

<details>
<summary>Proof</summary>

Take $x^2 + \tau$.

</details>

PROBE_END ctx.html.details-body

PROBE_BEGIN ctx.html.details-display

<details>
<summary>Derivation</summary>

$$
x^2 + \tau
$$

</details>

PROBE_END ctx.html.details-display

PROBE_BEGIN ctx.html.summary-inline

<details>
<summary>Case $x^2$</summary>

Body.

</details>

PROBE_END ctx.html.summary-inline

PROBE_BEGIN ctx.html.span-inline

Text <span>formula $x^2$</span> end.

PROBE_END ctx.html.span-inline

PROBE_BEGIN ctx.html.sup-inline

Note<sup>$x$</sup>.

PROBE_END ctx.html.sup-inline

PROBE_BEGIN ctx.html.sub-inline

Base<sub>$n$</sub>.

PROBE_END ctx.html.sub-inline

PROBE_BEGIN ctx.html.div-block

<div>

Inside div: $x^2 + \tau$.

</div>

PROBE_END ctx.html.div-block

PROBE_BEGIN ctx.html.table-raw

<table><tr><td>$x^2$</td></tr></table>

PROBE_END ctx.html.table-raw

PROBE_BEGIN ctx.combo.bold-in-table

| Item |
| --- |
| **Value $x^2 + \tau$** |

PROBE_END ctx.combo.bold-in-table

PROBE_BEGIN ctx.combo.italic-in-table

| Item |
| --- |
| *Value $x^2 + \tau$* |

PROBE_END ctx.combo.italic-in-table

PROBE_BEGIN ctx.combo.link-in-table

| Link |
| --- |
| [see $x^2$](https://example.com) |

PROBE_END ctx.combo.link-in-table

PROBE_BEGIN ctx.combo.bold-in-list

- **Case $x^2 + \tau$** holds.

PROBE_END ctx.combo.bold-in-list

PROBE_BEGIN ctx.combo.italic-in-list

- *Case $x^2 + \tau$* holds.

PROBE_END ctx.combo.italic-in-list

PROBE_BEGIN ctx.combo.bold-in-blockquote

> **Theorem ($x^2 \ge 0$):** holds.

PROBE_END ctx.combo.bold-in-blockquote

PROBE_BEGIN ctx.combo.italic-in-blockquote

> *Note $x^2 \ge 0$* holds.

PROBE_END ctx.combo.italic-in-blockquote

PROBE_BEGIN ctx.combo.list-in-blockquote

> - Item $x^2$
> - Item $y^2$

PROBE_END ctx.combo.list-in-blockquote

PROBE_BEGIN ctx.combo.blockquote-in-list

- Item

  > Quoted $x^2 + \tau$.

PROBE_END ctx.combo.blockquote-in-list

PROBE_BEGIN ctx.combo.bold-in-link

[**result $x^2$**](https://example.com)

PROBE_END ctx.combo.bold-in-link

PROBE_BEGIN ctx.combo.link-in-bold

**See [result $x^2$](https://example.com).**

PROBE_END ctx.combo.link-in-bold

PROBE_BEGIN ctx.combo.bold-in-heading

## **Result $x^2$**

PROBE_END ctx.combo.bold-in-heading

PROBE_BEGIN ctx.combo.italic-in-heading

## *Result $x^2$*

PROBE_END ctx.combo.italic-in-heading

PROBE_BEGIN ctx.combo.table-in-blockquote

> | Term |
> | --- |
> | $x^2 + \tau$ |

PROBE_END ctx.combo.table-in-blockquote

PROBE_BEGIN ctx.combo.table-in-details

<details>
<summary>Table</summary>

| Term |
| --- |
| $x^2 + \tau$ |

</details>

PROBE_END ctx.combo.table-in-details

PROBE_BEGIN ctx.combo.strikethrough-in-table

| Old |
| --- |
| ~~$x^2$~~ |

PROBE_END ctx.combo.strikethrough-in-table

PROBE_BEGIN ctx.combo.bold-in-admonition

> [!NOTE]
> **Key bound $x^2 \le \tau$.**

PROBE_END ctx.combo.bold-in-admonition

PROBE_BEGIN ctx.combo.italic-in-admonition

> [!NOTE]
> *Key bound $x^2 \le \tau$.*

PROBE_END ctx.combo.italic-in-admonition

PROBE_BEGIN ctx.combo.nested-list-bold-subscripts

- Outer
  - **Inner $a_n + b_n$**

PROBE_END ctx.combo.nested-list-bold-subscripts

PROBE_CANARY_START contexts.bottom.pos

Canary positive bottom: $x^2+\tau$.

PROBE_CANARY_END contexts.bottom.pos
