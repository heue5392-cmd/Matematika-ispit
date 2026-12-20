import type {
  Flashcard,
  FormulaItem,
  QuizQuestion,
  ScopeFilter,
  StudyProgress,
  UnitId,
} from '../types/math';
import { isUnitInScope } from '../data/units';

export function createEmptyProgress(): StudyProgress {
  return {
    readLessons: {},
    flashcards: {},
    quizAttempts: {},
    streak: 0,
    bestStreak: 0,
    extraSolved: 0,
    extraCorrect: 0,
  };
}

/**
 * Normalizes a student's typed math answer:
 * - converts Unicode minus signs to ASCII '-'
 * - converts Croatian decimal comma ',' to '.'
 * - strips spaces and thin spaces
 * - converts '+-' to '±'
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/\u00a0|\s+/g, '')
    .replace(/,/g, '.')
    .replace(/\+\/-/g, '±')
    .replace(/-\/+/g, '±');
}

function parseNumericOrFraction(value: string): number | null {
  if (/^[+-]?\d+(\.\d+)?$/.test(value)) {
    return Number(value);
  }
  const fracMatch = value.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const denom = Number(fracMatch[2]);
    if (denom === 0) return null;
    return Number(fracMatch[1]) / denom;
  }
  return null;
}

export function checkQuestionAnswer(question: QuizQuestion, userAnswer: string): boolean {
  if (question.kind === 'choice') {
    return userAnswer.trim() === question.correctAnswer.trim();
  }

  const normalizedUser = normalizeAnswer(userAnswer);
  if (!normalizedUser) return false;

  const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])].map(normalizeAnswer);
  if (candidates.includes(normalizedUser)) {
    return true;
  }

  const userNum = parseNumericOrFraction(normalizedUser);
  if (userNum !== null) {
    for (const candidate of candidates) {
      const targetNum = parseNumericOrFraction(candidate);
      if (targetNum !== null && Math.abs(userNum - targetNum) < 1e-6) {
        return true;
      }
    }
  }

  return false;
}

export function filterByScopeAndUnit<T extends { unitId: UnitId }>(
  items: T[],
  scope: ScopeFilter,
  selectedUnit: UnitId | 'all'
): T[] {
  return items.filter((item) => {
    if (!isUnitInScope(item.unitId, scope)) return false;
    if (selectedUnit !== 'all' && item.unitId !== selectedUnit) return false;
    return true;
  });
}

export function searchFormulas(
  formulas: FormulaItem[],
  query: string,
  scope: ScopeFilter,
  selectedUnit: UnitId | 'all'
): FormulaItem[] {
  const scoped = filterByScopeAndUnit(formulas, scope, selectedUnit);
  const q = query.trim().toLowerCase();
  if (!q) return scoped;

  return scoped.filter((f) => {
    const haystack = [f.name, f.note ?? '', f.latex, ...f.keywords].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

export interface QuizStats {
  answered: number;
  correct: number;
  total: number;
  accuracyPercent: number;
}

export function computeQuizStats(
  questions: QuizQuestion[],
  progress: StudyProgress
): QuizStats {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const attempt = progress.quizAttempts[q.id];
    if (attempt) {
      answered += 1;
      if (attempt.isCorrect) correct += 1;
    }
  }
  const accuracyPercent = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  return { answered, correct, total: questions.length, accuracyPercent };
}

export function computeFlashcardStats(cards: Flashcard[], progress: StudyProgress) {
  let known = 0;
  let review = 0;
  for (const card of cards) {
    const status = progress.flashcards[card.id];
    if (status === 'known') known += 1;
    if (status === 'review') review += 1;
  }
  return { known, review, total: cards.length };
}

export function applyQuizAttempt(
  progress: StudyProgress,
  questionId: string,
  selectedAnswer: string,
  isCorrect: boolean
): StudyProgress {
  const nextStreak = isCorrect ? progress.streak + 1 : 0;
  return {
    ...progress,
    quizAttempts: {
      ...progress.quizAttempts,
      [questionId]: {
        isCorrect,
        selectedAnswer,
        timestamp: Date.now(),
      },
    },
    streak: nextStreak,
    bestStreak: Math.max(progress.bestStreak, nextStreak),
  };
}

export function applyExtraAttempt(
  progress: StudyProgress,
  isCorrect: boolean
): StudyProgress {
  const nextStreak = isCorrect ? progress.streak + 1 : 0;
  return {
    ...progress,
    extraSolved: (progress.extraSolved ?? 0) + 1,
    extraCorrect: (progress.extraCorrect ?? 0) + (isCorrect ? 1 : 0),
    streak: nextStreak,
    bestStreak: Math.max(progress.bestStreak, nextStreak),
  };
}
