import type { StudyProgress } from '../types/math';
import { createEmptyProgress } from './quizLogic';

const STORAGE_KEY = 'matematika_ispit_progress_v1';
const THEME_KEY = 'mat_theme';

export function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      readLessons: parsed.readLessons ?? {},
      flashcards: parsed.flashcards ?? {},
      quizAttempts: parsed.quizAttempts ?? {},
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      extraSolved: typeof parsed.extraSolved === 'number' ? parsed.extraSolved : 0,
      extraCorrect: typeof parsed.extraCorrect === 'number' ? parsed.extraCorrect : 0,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: StudyProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function clearProgress(): StudyProgress {
  const empty = createEmptyProgress();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return empty;
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore errors
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore errors
  }
}
