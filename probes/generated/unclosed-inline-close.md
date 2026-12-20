# Probe suite: Isolated probe: unclosed-inline-close

Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.

PROBE_CANARY_START unclosed-inline-close.top.pos

Canary positive: $x^2+\tau$.

PROBE_CANARY_END unclosed-inline-close.top.pos

PROBE_CANARY_START unclosed-inline-close.top.neg

Canary negative: `$x^2+\tau$`.

PROBE_CANARY_END unclosed-inline-close.top.neg

PROBE_BEGIN delim.unclosed.inline-close

x$

PROBE_END delim.unclosed.inline-close
