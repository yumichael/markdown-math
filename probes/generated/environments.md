# Probe suite: LaTeX environments, alignment, nesting, and row separators

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START environments.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END environments.top.pos

PROBE_CANARY_START environments.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END environments.top.neg

PROBE_BEGIN env.matrix.2x2-single

$$
\begin{matrix}a&b\\c&d\end{matrix}
$$

PROBE_END env.matrix.2x2-single

PROBE_BEGIN env.matrix.2x2-multiline

$$
\begin{matrix}
a & b \\
c & d
\end{matrix}
$$

PROBE_END env.matrix.2x2-multiline

PROBE_BEGIN env.pmatrix.2x2-single

$$
\begin{pmatrix}a&b\\c&d\end{pmatrix}
$$

PROBE_END env.pmatrix.2x2-single

PROBE_BEGIN env.pmatrix.2x2-multiline

$$
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
$$

PROBE_END env.pmatrix.2x2-multiline

PROBE_BEGIN env.bmatrix.2x2-single

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
$$

PROBE_END env.bmatrix.2x2-single

PROBE_BEGIN env.bmatrix.2x2-multiline

$$
\begin{bmatrix}
a & b \\
c & d
\end{bmatrix}
$$

PROBE_END env.bmatrix.2x2-multiline

PROBE_BEGIN env.bmatrix.upper-2x2-single

$$
\begin{Bmatrix}a&b\\c&d\end{Bmatrix}
$$

PROBE_END env.bmatrix.upper-2x2-single

PROBE_BEGIN env.bmatrix.upper-2x2-multiline

$$
\begin{Bmatrix}
a & b \\
c & d
\end{Bmatrix}
$$

PROBE_END env.bmatrix.upper-2x2-multiline

PROBE_BEGIN env.vmatrix.2x2-single

$$
\begin{vmatrix}a&b\\c&d\end{vmatrix}
$$

PROBE_END env.vmatrix.2x2-single

PROBE_BEGIN env.vmatrix.2x2-multiline

$$
\begin{vmatrix}
a & b \\
c & d
\end{vmatrix}
$$

PROBE_END env.vmatrix.2x2-multiline

PROBE_BEGIN env.vmatrix.upper-2x2-single

$$
\begin{Vmatrix}a&b\\c&d\end{Vmatrix}
$$

PROBE_END env.vmatrix.upper-2x2-single

PROBE_BEGIN env.vmatrix.upper-2x2-multiline

$$
\begin{Vmatrix}
a & b \\
c & d
\end{Vmatrix}
$$

PROBE_END env.vmatrix.upper-2x2-multiline

PROBE_BEGIN env.pmatrix.2x1-column

$$
\begin{pmatrix}a\\b\end{pmatrix}
$$

PROBE_END env.pmatrix.2x1-column

PROBE_BEGIN env.pmatrix.3x3-multiline

$$
\begin{pmatrix}
1 & 0 & 0 \\
0 & 1 & 0 \\
0 & 0 & 1
\end{pmatrix}
$$

PROBE_END env.pmatrix.3x3-multiline

PROBE_BEGIN env.smallmatrix.inline-2x2

Inline $\begin{smallmatrix}a&b\\c&d\end{smallmatrix}$.

PROBE_END env.smallmatrix.inline-2x2

PROBE_BEGIN env.array.2x2

$$
\begin{array}{cc}
a & b \\
c & d
\end{array}
$$

PROBE_END env.array.2x2

PROBE_BEGIN env.array.with-hline

$$
\begin{array}{c|c}
a & b \\
\hline
c & d
\end{array}
$$

PROBE_END env.array.with-hline

PROBE_BEGIN env.rowsep.pmatrix.double-bslash-single

$$
\begin{pmatrix}
a&b\\c&d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.double-bslash-single

PROBE_BEGIN env.rowsep.pmatrix.double-bslash-multiline

$$
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.double-bslash-multiline

PROBE_BEGIN env.rowsep.pmatrix.quad-bslash-single

$$
\begin{pmatrix}
a&b\\\\c&d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.quad-bslash-single

PROBE_BEGIN env.rowsep.pmatrix.quad-bslash-multiline

$$
\begin{pmatrix}
a & b \\\\
c & d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.quad-bslash-multiline

PROBE_BEGIN env.rowsep.pmatrix.bslash-spacing-opt

$$
\begin{pmatrix}
a & b \\[4pt]
c & d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.bslash-spacing-opt

PROBE_BEGIN env.rowsep.pmatrix.quad-bslash-spacing-opt

$$
\begin{pmatrix}
a & b \\\\[4pt]
c & d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.quad-bslash-spacing-opt

PROBE_BEGIN env.rowsep.pmatrix.cr-single

$$
\begin{pmatrix}
a&b\cr c&d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.cr-single

PROBE_BEGIN env.rowsep.pmatrix.cr-multiline

$$
\begin{pmatrix}
a & b \cr
c & d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.cr-multiline

PROBE_BEGIN env.rowsep.pmatrix.newline-single

$$
\begin{pmatrix}
a&b\newline c&d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.newline-single

PROBE_BEGIN env.rowsep.pmatrix.trailing-bslash-space

$$
\begin{pmatrix}
a & b \\ 
c & d
\end{pmatrix}
$$

PROBE_END env.rowsep.pmatrix.trailing-bslash-space

PROBE_BEGIN env.aligned.single-line

$$
\begin{aligned}a+b&=c\\d+e&=f\end{aligned}
$$

PROBE_END env.aligned.single-line

PROBE_BEGIN env.aligned.multiline-double-bslash

$$
\begin{aligned}
a + b &= c \\
d + e &= f
\end{aligned}
$$

PROBE_END env.aligned.multiline-double-bslash

PROBE_BEGIN env.aligned.multiline-quad-bslash

$$
\begin{aligned}
a + b &= c \\\\
d + e &= f
\end{aligned}
$$

PROBE_END env.aligned.multiline-quad-bslash

PROBE_BEGIN env.aligned.multiline-cr

$$
\begin{aligned}
a + b &= c \cr
d + e &= f
\end{aligned}
$$

PROBE_END env.aligned.multiline-cr

PROBE_BEGIN env.aligned.three-rows

$$
\begin{aligned}
x &= 1 \\
y &= 2 \\
z &= 3
\end{aligned}
$$

PROBE_END env.aligned.three-rows

PROBE_BEGIN env.aligned.multiple-align-cols

$$
\begin{aligned}
a &= 1 & b &= 2 \\
c &= 3 & d &= 4
\end{aligned}
$$

PROBE_END env.aligned.multiple-align-cols

PROBE_BEGIN env.align.basic

$$
\begin{align}
a &= b \\
c &= d
\end{align}
$$

PROBE_END env.align.basic

PROBE_BEGIN env.align-star.basic

$$
\begin{align*}
a &= b \\
c &= d
\end{align*}
$$

PROBE_END env.align-star.basic

PROBE_BEGIN env.alignat.basic

$$
\begin{alignat*}{2}
a &= 1 &\quad b &= 2 \\
c &= 3 &\quad d &= 4
\end{alignat*}
$$

PROBE_END env.alignat.basic

PROBE_BEGIN env.gather.basic

$$
\begin{gather}
a = b \\
c = d
\end{gather}
$$

PROBE_END env.gather.basic

PROBE_BEGIN env.gather-star.basic

$$
\begin{gather*}
a = b \\
c = d
\end{gather*}
$$

PROBE_END env.gather-star.basic

PROBE_BEGIN env.gathered.basic

$$
\begin{gathered}
a = b \\
c = d
\end{gathered}
$$

PROBE_END env.gathered.basic

PROBE_BEGIN env.equation.basic

$$
\begin{equation}
x^2 + y^2 = 1
\end{equation}
$$

PROBE_END env.equation.basic

PROBE_BEGIN env.equation-star.basic

$$
\begin{equation*}
x^2 + y^2 = 1
\end{equation*}
$$

PROBE_END env.equation-star.basic

PROBE_BEGIN env.split.in-equation-star

$$
\begin{equation*}
\begin{split}
a &= b + c \\
  &= d + e
\end{split}
\end{equation*}
$$

PROBE_END env.split.in-equation-star

PROBE_BEGIN env.multline-star.basic

$$
\begin{multline*}
a + b + c \\
+ d + e
\end{multline*}
$$

PROBE_END env.multline-star.basic

PROBE_BEGIN env.cases.double-bslash

$$
f(x) = \begin{cases}
x & x \ge 0 \\
-x & x < 0
\end{cases}
$$

PROBE_END env.cases.double-bslash

PROBE_BEGIN env.cases.quad-bslash

$$
f(x) = \begin{cases}
x & x \ge 0 \\\\
-x & x < 0
\end{cases}
$$

PROBE_END env.cases.quad-bslash

PROBE_BEGIN env.cases.cr

$$
f(x) = \begin{cases}
x & x \ge 0 \cr
-x & x < 0
\end{cases}
$$

PROBE_END env.cases.cr

PROBE_BEGIN env.dcases.basic

$$
f(x) = \begin{dcases}
\frac{1}{x} & x \ne 0 \\
0 & x = 0
\end{dcases}
$$

PROBE_END env.dcases.basic

PROBE_BEGIN env.rcases.basic

$$
\begin{rcases}
x = 1 \\
y = 2
\end{rcases} \implies x + y = 3
$$

PROBE_END env.rcases.basic

PROBE_BEGIN env.cd.basic

$$
\begin{CD}
A @>f>> B \\
@VgVV @VVhV \\
C @>>k> D
\end{CD}
$$

PROBE_END env.cd.basic

PROBE_BEGIN env.nested.cases-in-aligned

$$
\begin{aligned}
g(x) &= \begin{cases} 1 & x > 0 \\ 0 & x \le 0 \end{cases} \\
h(x) &= 1 - g(x)
\end{aligned}
$$

PROBE_END env.nested.cases-in-aligned

PROBE_BEGIN env.nested.pmatrix-in-aligned

$$
\begin{aligned}
A &= \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \\
B &= A^2
\end{aligned}
$$

PROBE_END env.nested.pmatrix-in-aligned

PROBE_BEGIN env.nested.block-pmatrix

$$
\begin{pmatrix}
\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} & 0 \\
0 & 1
\end{pmatrix}
$$

PROBE_END env.nested.block-pmatrix

PROBE_BEGIN env.single-row.pmatrix

$$
\begin{pmatrix}a & b & c\end{pmatrix}
$$

PROBE_END env.single-row.pmatrix

PROBE_BEGIN env.single-row.aligned

$$
\begin{aligned}a + b &= c\end{aligned}
$$

PROBE_END env.single-row.aligned

PROBE_CANARY_START environments.bottom.pos

Canary positive bottom: $x^2+\tau$.

PROBE_CANARY_END environments.bottom.pos
