export function normalizeAnswer(answer: string) {
  return answer.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[.!?]$/, '');
}

export function isCorrect(answer: string, solutions: readonly string[]) {
  const normalized = normalizeAnswer(answer);
  return normalized !== '' && solutions.some(solution => normalizeAnswer(solution) === normalized);
}

export function boundedScore(answer: string | undefined, maximum: number) {
  const score = Number(answer);
  return Number.isFinite(score) && score >= 0 && score <= maximum ? score : 0;
}

export function grade(score: number) {
  if (score >= 90) return 'Ausgezeichnet';
  if (score >= 80) return 'Sehr gut';
  if (score >= 70) return 'Gut';
  if (score >= 60) return 'Befriedigend';
  if (score >= 50) return 'Ausreichend';
  return 'Weiter üben';
}
