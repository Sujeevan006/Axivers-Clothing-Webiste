export function tokens(
  value: string | undefined,
  values: Record<string, string | number | undefined> = {},
) {
  return (
    value
      ?.replace(/\{(\w+)\}/g, (_, key) => (Object.hasOwn(values, key) ? String(values[key] ?? '') : ''))
      .trim() || ''
  );
}
