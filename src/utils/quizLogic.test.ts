import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/questions';
import { FLASHCARDS } from '../data/flashcards';
import { FORMULAS } from '../data/formulas';
import {
  applyQuizAttempt,
  checkQuestionAnswer,
  computeFlashcardStats,
  computeQuizStats,
  createEmptyProgress,
  filterByScopeAndUnit,
  normalizeAnswer,
  searchFormulas,
} from './quizLogic';

function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

function choose(n: number, k: number): number {
  return factorial(n) / (factorial(k) * factorial(n - k));
}

test('curriculum meets minimum counts across all 7 units', () => {
  assert.ok(QUIZ_QUESTIONS.length >= 35, 'Must have at least 35 quiz questions');
  const unitCounts = new Map<string, number>();
  for (const q of QUIZ_QUESTIONS) {
    unitCounts.set(q.unitId, (unitCounts.get(q.unitId) ?? 0) + 1);
  }
  assert.equal(unitCounts.size, 7);
  for (const [unitId, count] of unitCounts.entries()) {
    assert.ok(count >= 5, `Unit ${unitId} must have at least 5 questions`);
  }
  assert.ok(FLASHCARDS.length >= 35);
  assert.ok(FORMULAS.length >= 25);
});

test('mathematical correctness of key quiz answers', () => {
  // (12! - 11!) / 10! = 121
  assert.equal((factorial(12) - factorial(11)) / factorial(10), 121);
  // C(9, 7) = 36
  assert.equal(choose(9, 7), 36);
  // Coeff of x^3 in (2x - 1)^10 => k=7
  assert.equal(choose(10, 7) * 2 ** 3 * (-1) ** 7, -960);
  // Coeff of x^3 in (2x - 3)^10 => k=7
  assert.equal(choose(10, 7) * 2 ** 3 * (-3) ** 7, -2099520);
  // 2^8 = 256
  assert.equal(2 ** 8, 256);
  // (1+i)^8 = 16, (1+i)^20 = -1024
  assert.equal(Math.round(Math.SQRT2 ** 8 * Math.cos((8 * Math.PI) / 4)), 16);
  assert.equal(Math.round(Math.SQRT2 ** 20 * Math.cos((20 * Math.PI) / 4)), -1024);
  // Arithmetic sums
  assert.equal(4 + 14 * 3, 46);
  assert.equal((10 * (2 * 5 + 9 * 2)) / 2, 140);
  assert.equal(18 + 13 + 8 + 3, 42);
  // Geometric mean 72, a, 162
  assert.equal(Math.sqrt(72 * 162), 108);
  // Geometric compound decay 20000 * 0.8^n < 10000
  assert.ok(20000 * 0.8 ** 3 >= 10000);
  assert.ok(20000 * 0.8 ** 4 < 10000);
  // Combinatorics
  assert.equal(factorial(5), 120); // SPLIT
  assert.equal(factorial(6) / (factorial(3) * factorial(2)), 60); // BARABA
  assert.equal(10 * 9, 90); // V(10, 2)
  assert.equal(choose(10, 2), 45); // C(10, 2)
  assert.equal(choose(8, 3), 56); // octagon triangles
});

test('normalizeAnswer handles Croatian comma decimals, unicode minus, and spaces', () => {
  assert.equal(normalizeAnswer(' 0,65 '), '0.65');
  assert.equal(normalizeAnswer('−960'), '-960');
  assert.equal(normalizeAnswer(' - 1 024 '), '-1024');
  assert.equal(normalizeAnswer('3 / 4'), '3/4');
});

test('checkQuestionAnswer validates numeric, comma decimal, and equivalent fractions', () => {
  const qNeg = QUIZ_QUESTIONS.find((q) => q.id === 'q-b4')!;
  assert.equal(checkQuestionAnswer(qNeg, '-960'), true);
  assert.equal(checkQuestionAnswer(qNeg, '−960'), true);
  assert.equal(checkQuestionAnswer(qNeg, '960'), false);

  const qDec = QUIZ_QUESTIONS.find((q) => q.id === 'q-v6')!;
  assert.equal(checkQuestionAnswer(qDec, '0,65'), true);
  assert.equal(checkQuestionAnswer(qDec, '0.65'), true);
  assert.equal(checkQuestionAnswer(qDec, '13/20'), true);
  assert.equal(checkQuestionAnswer(qDec, '0,35'), false);
});

test('scope filtering splits semester 1 (units 1-4) and semester 2 (units 5-7 starting from limesi)', () => {
  const sem1Questions = filterByScopeAndUnit(QUIZ_QUESTIONS, 'sem1', 'all');
  assert.equal(sem1Questions.length, 24);
  assert.ok(
    sem1Questions.every(
      (q) => q.unitId !== 'limesi' && q.unitId !== 'kombinatorika' && q.unitId !== 'vjerojatnost'
    )
  );

  const sem2Questions = filterByScopeAndUnit(QUIZ_QUESTIONS, 'sem2', 'all');
  assert.equal(sem2Questions.length, 18);
  assert.ok(
    sem2Questions.every(
      (q) => q.unitId === 'limesi' || q.unitId === 'kombinatorika' || q.unitId === 'vjerojatnost'
    )
  );
});

test('searchFormulas finds Croatian names, symbols, and keywords', () => {
  const moivre = searchFormulas(FORMULAS, 'De Moivre', 'all', 'all');
  assert.equal(moivre.length, 1);
  assert.equal(moivre[0].id, 'f-k6');

  const teleSem2 = searchFormulas(FORMULAS, 'teleskopski', 'sem2', 'all');
  assert.equal(teleSem2.length, 2);

  const teleSem1 = searchFormulas(FORMULAS, 'teleskopski', 'sem1', 'all');
  assert.equal(teleSem1.length, 0);

  const noneInSem1 = searchFormulas(FORMULAS, 'dijagonale', 'sem1', 'all');
  assert.equal(noneInSem1.length, 0);
});

test('progress and streak updates accurately', () => {
  let p = createEmptyProgress();
  p = applyQuizAttempt(p, 'q-b1', 'trinom', true);
  p = applyQuizAttempt(p, 'q-b2', '121', true);
  p = applyQuizAttempt(p, 'q-b3', '99', false);
  assert.equal(p.streak, 0);
  assert.equal(p.bestStreak, 2);

  const stats = computeQuizStats(QUIZ_QUESTIONS, p);
  assert.equal(stats.answered, 3);
  assert.equal(stats.correct, 2);
  assert.equal(stats.accuracyPercent, 67);

  p.flashcards['fc-b1'] = 'known';
  p.flashcards['fc-b2'] = 'review';
  const fcStats = computeFlashcardStats(FLASHCARDS, p);
  assert.equal(fcStats.known, 1);
  assert.equal(fcStats.review, 1);
});
