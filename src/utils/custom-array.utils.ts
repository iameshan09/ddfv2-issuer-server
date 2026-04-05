function getValue<T>(obj: T, path: string): unknown {
  return path.split('.').reduce((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as any)[key];
    }
    return undefined;
  }, obj as any);
}

function uniqueBy<T>(arr: T[], keys: string[]): T[] {
  return Array.from(
    new Map(
      arr.map((item) => [
        keys.map((k) => String(getValue(item, k))).join('|'),
        item,
      ]),
    ).values(),
  );
}

export { uniqueBy };
