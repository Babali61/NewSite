const pairSeparator = /\s*(?:::|—|\|)\s*/;

export function splitPair(value: string): [string, string] {
  const match = pairSeparator.exec(value);
  if (!match || match.index === undefined) return [value, ""];
  return [value.slice(0, match.index), value.slice(match.index + match[0].length)];
}

export function joinPair(left: string, right: string): string {
  const detail = right.trim();
  if (!detail) return left;
  return `${left} :: ${detail}`;
}
