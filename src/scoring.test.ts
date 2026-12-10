import { describe, expect, it } from 'vitest';
import { boundedScore, grade, isCorrect } from './scoring';

describe('objective answers', () => {
  it('accepts whitespace, punctuation and authored alternatives', () => {
    expect(isCorrect('  Ich   stehe auf!  ', ['Ich stehe auf.'])).toBe(true);
    expect(isCorrect('stehe … auf', ['stehe auf', 'stehe … auf'])).toBe(true);
  });
  it('preserves word order and capitalization', () => {
    expect(isCorrect('Morgens ich lerne Deutsch', ['Morgens lerne ich Deutsch'])).toBe(false);
    expect(isCorrect('deutsch', ['Deutsch'])).toBe(false);
    expect(isCorrect(' ', [''])).toBe(false);
  });
});

describe('scores', () => {
  it('limits imported or invalid results to the module range', () => {
    expect(boundedScore('7.5', 15)).toBe(7.5);
    for (const value of ['-2', '16', 'NaN', 'Infinity', undefined]) {
      expect(boundedScore(value, 15)).toBe(0);
    }
  });
  it('uses the documented grade boundaries', () => {
    expect([0, 50, 60, 70, 80, 90, 100].map(grade)).toEqual([
      'Weiter üben', 'Ausreichend', 'Befriedigend', 'Gut', 'Sehr gut', 'Ausgezeichnet', 'Ausgezeichnet',
    ]);
  });
});
