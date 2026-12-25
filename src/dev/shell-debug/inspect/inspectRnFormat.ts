const MAX_VALUE_LENGTH = 240;

export function formatInspectValue(value: unknown): string | null {
  if (value === undefined) {
    return null;
  }
  if (value === null) {
    return 'null';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (typeof value === 'function') {
    return null;
  }
  try {
    const json = JSON.stringify(value);
    if (!json) {
      return String(value);
    }
    if (json.length > MAX_VALUE_LENGTH) {
      return `${json.slice(0, MAX_VALUE_LENGTH)}…`;
    }
    return json;
  } catch {
    return String(value);
  }
}

export function formatRnStyleLiteral(value: unknown): string {
  if (typeof value === 'string') {
    return `'${value.replace(/'/g, "\\'")}'`;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (value == null) {
    return 'null';
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function roundInspectPx(value: number): number {
  return Math.round(value * 10) / 10;
}
