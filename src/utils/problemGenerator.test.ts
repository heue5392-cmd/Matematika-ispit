import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/questions';
import { generateSimilarQuestion } from './problemGenerator';
import {
  applyExtraAttempt,
  checkQuestionAnswer,
  computeQuizStats,
  createEmptyProgress,
} from './quizLogic';

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

test('all 42 question types generate valid problems across 100 iterations each (4,200 total)', () => {
  assert.equal(QUIZ_QUESTIONS.length, 42);

  for (const base of QUIZ_QUESTIONS) {
    let prevLatex = base.promptLatex;
    let prevPrompt = base.prompt;

    for (let i = 1; i <= 100; i++) {
      const variant = generateSimilarQuestion(base, i, prevLatex, prevPrompt);

      assert.equal(variant.id, `${base.id}-v${i}`, `${base.id} must return a generated variant`);
      assert.equal(variant.unitId, base.unitId);
      assert.equal(variant.kind, base.kind);
      assert.ok(variant.prompt.trim().length > 0, `${base.id} prompt must be non-empty`);
      assert.ok(variant.hint.trim().length > 0, `${base.id} hint must be non-empty`);
      assert.ok(variant.steps.length > 0, `${base.id} steps must be non-empty`);
      assert.ok(variant.correctAnswer.trim().length > 0, `${base.id} correctAnswer must be non-empty`);

      const serialized = JSON.stringify(variant);
      assert.ok(!serialized.includes('NaN'), `${base.id} contains NaN: ${serialized}`);
      assert.ok(!serialized.includes('Infinity'), `${base.id} contains Infinity: ${serialized}`);
      assert.ok(!serialized.includes('undefined'), `${base.id} contains undefined: ${serialized}`);

      if (variant.kind === 'choice') {
        assert.ok(variant.options, `${base.id} choice must have options`);
        assert.equal(variant.options.length, 4, `${base.id} must have 4 options, got ${variant.options.length}`);

        const ids = new Set(variant.options.map((o) => o.id));
        const labels = new Set(variant.options.map((o) => o.label));
        assert.equal(ids.size, 4, `${base.id} option IDs must be unique`);
        assert.equal(labels.size, 4, `${base.id} option labels must be unique: ${variant.options.map((o) => o.label).join(' | ')}`);
        assert.ok(ids.has(variant.correctAnswer), `${base.id} correctAnswer must match one option ID`);
        assert.equal(checkQuestionAnswer(variant, variant.correctAnswer), true);
      } else {
        assert.equal(
          checkQuestionAnswer(variant, variant.correctAnswer),
          true,
          `${base.id} input answer "${variant.correctAnswer}" should validate`
        );
      }

      prevLatex = variant.promptLatex;
      prevPrompt = variant.prompt;
    }
  }
});

test('generated factorial (q-b2) math matches exact formula', () => {
  const base = QUIZ_QUESTIONS.find((q) => q.id === 'q-b2')!;
  for (let i = 1; i <= 30; i++) {
    const v = generateSimilarQuestion(base, i);
    const m = v.promptLatex?.match(/\\frac\{(\d+)!\s*([+-])\s*(\d+)!\}\{(\d+)!\}/);
    assert.ok(m, `Unexpected q-b2 latex: ${v.promptLatex}`);
    const n = Number(m[1]);
    const op = m[2];
    const n1 = Number(m[3]);
    const n2 = Number(m[4]);
    assert.equal(n1, n - 1);
    assert.equal(n2, n - 2);
    const expected = op === '+' ? n * (n - 1) + (n - 1) : n * (n - 1) - (n - 1);
    assert.equal(Number(v.correctAnswer), expected);
  }
});

test('generated binomial row sum (q-b6) equals 2^n', () => {
  const base = QUIZ_QUESTIONS.find((q) => q.id === 'q-b6')!;
  for (let i = 1; i <= 20; i++) {
    const v = generateSimilarQuestion(base, i);
    const m = v.promptLatex?.match(/\^\{(\d+)\}/);
    assert.ok(m);
    assert.equal(Number(v.correctAnswer), 2 ** Number(m[1]));
  }
});

test('generated repeating decimal (q-l5/q-l6) matches exact fraction', () => {
  for (const id of ['q-l5', 'q-l6']) {
    const base = QUIZ_QUESTIONS.find((q) => q.id === id)!;
    for (let i = 1; i <= 20; i++) {
      const v = generateSimilarQuestion(base, i);
      const m = v.promptLatex?.match(/\\overline\{(\d+)\}/);
      assert.ok(m, `Unexpected ${id} latex: ${v.promptLatex}`);
      const period = Number(m[1]);
      const chosenLabel = v.options!.find((o) => o.id === v.correctAnswer)!.label;
      const [numStr, denStr] = chosenLabel.split('/');
      const actualVal = denStr ? Number(numStr) / Number(denStr) : Number(numStr);
      assert.ok(Math.abs(actualVal - period / 99) < 1e-9);
    }
  }
});

test('generated word permutations (q-s2) use strictly distinct letters', () => {
  const base = QUIZ_QUESTIONS.find((q) => q.id === 'q-s2')!;
  for (let i = 1; i <= 20; i++) {
    const v = generateSimilarQuestion(base, i);
    const m = v.prompt.match(/riječi\s+([A-ZČĆĐŠŽ]+)\?/);
    assert.ok(m, `Unexpected q-s2 prompt: ${v.prompt}`);
    const word = m[1];
    assert.equal(new Set(word).size, word.length, `Word ${word} must have unique letters`);
    assert.equal(Number(v.correctAnswer), factorial(word.length));
  }
});

test('applyExtraAttempt updates extra counters and streak without altering core 42 stats', () => {
  let progress = createEmptyProgress();
  progress = applyExtraAttempt(progress, true);
  progress = applyExtraAttempt(progress, true);
  progress = applyExtraAttempt(progress, false);

  assert.equal(progress.extraSolved, 3);
  assert.equal(progress.extraCorrect, 2);
  assert.equal(progress.streak, 0);
  assert.equal(progress.bestStreak, 2);

  const stats = computeQuizStats(QUIZ_QUESTIONS, progress);
  assert.equal(stats.answered, 0);
  assert.equal(stats.correct, 0);
  assert.equal(stats.total, 42);
});
