
export const WEIGHTS = [0.30, 0.30, 0.25, 0.15];

export function isValidProject(id: unknown): boolean {
  if (typeof id !== 'string') return false;

  const match = id.match(/^(EXT|NAC)-(\d{3})$/);

  if (!match) return false;

  const number = Number(match[2]);

  return match[1] === 'EXT'
    ? number >= 1 && number <= 22
    : number >= 1 && number <= 24;
}

export function isValidScores(
  scores: unknown
): scores is number[] {
  return (
    Array.isArray(scores) &&
    scores.length === 4 &&
    scores.every(
      n => Number.isInteger(n) && n >= 1 && n <= 5
    )
  );
}

export function isValidToken(token: unknown): boolean {
  return (
    typeof token === 'string' &&
    token.length >= 20 &&
    token.length <= 256
  );
}

export function isValidIdempotencyKey(
  key: unknown
): boolean {
  return (
    typeof key === 'string' &&
    key.length >= 16 &&
    key.length <= 100
  );
}

export function calculateScore(scores: number[]): number {
  if (!isValidScores(scores)) {
    throw new Error('INVALID_SCORES');
  }

  return Math.round(
    scores.reduce(
      (total, score, i) => total + score * WEIGHTS[i],
      0
    ) * 100
  ) / 100;
}
