// Shared helpers for constructing deterministic probe specifications.

export function makeCase({
  id,
  suite,
  title,
  source,
  expect,
  policy,
  notes,
  historicalRef,
  isolatedFile,
}) {
  if (!id || !/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id)) {
    throw new Error(`Invalid case id: ${JSON.stringify(id)}`);
  }
  const entry = { id, suite, title, source, expect };
  if (policy) entry.policy = policy;
  if (notes) entry.notes = notes;
  if (historicalRef) entry.historicalRef = historicalRef;
  if (isolatedFile) entry.isolatedFile = isolatedFile;
  return entry;
}

export function inlineMathExpect(extra = {}) {
  return {
    mathCount: 1,
    display: ['inline'],
    ...extra,
  };
}

export function displayMathExpect(extra = {}) {
  return {
    mathCount: 1,
    display: ['display'],
    ...extra,
  };
}

export function nonMathExpect(extra = {}) {
  return {
    mathCount: 0,
    ...extra,
  };
}
