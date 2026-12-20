export type TabId = 'lessons' | 'flashcards' | 'formulas' | 'quiz';

export type ScopeFilter = 'all' | 'sem1' | 'sem2';

export type UnitId =
  | 'binom'
  | 'kompleksni'
  | 'aritmeticki'
  | 'geometrijski'
  | 'limesi'
  | 'kombinatorika'
  | 'vjerojatnost';

export interface MathUnit {
  id: UnitId;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  semester: 1 | 2;
  accentText: string;
  accentSurface: string;
  accentBar: string;
}

export interface ComparisonRow {
  label: string;
  formula?: string;
  description: string;
  example?: string;
}

export interface LessonBlock {
  heading: string;
  body: string;
  math?: string;
  note?: string;
  comparisons?: ComparisonRow[];
  example?: {
    prompt: string;
    solution: string;
  };
}

export interface LessonContent {
  unitId: UnitId;
  summary: string;
  keyTakeaway: string;
  blocks: LessonBlock[];
}

export interface Flashcard {
  id: string;
  unitId: UnitId;
  term: string;
  termMath?: string;
  definition: string;
  formula?: string;
  example?: string;
}

export interface FormulaItem {
  id: string;
  unitId: UnitId;
  name: string;
  latex: string;
  note?: string;
  keywords: string[];
}

export type QuestionKind = 'choice' | 'input';

export interface QuizOption {
  id: string;
  label: string;
  latex?: string;
}

export interface QuizStep {
  text: string;
  latex?: string;
}

export interface QuizQuestion {
  id: string;
  unitId: UnitId;
  kind: QuestionKind;
  difficulty: 'osnovno' | 'srednje' | 'teže';
  prompt: string;
  promptLatex?: string;
  options?: QuizOption[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  inputPlaceholder?: string;
  inputHint?: string;
  hint: string;
  steps: QuizStep[];
}

export type FlashcardStatus = 'known' | 'review';

export interface QuizAttempt {
  isCorrect: boolean;
  selectedAnswer: string;
  timestamp: number;
}

export interface StudyProgress {
  readLessons: Record<string, boolean>;
  flashcards: Record<string, FlashcardStatus>;
  quizAttempts: Record<string, QuizAttempt>;
  streak: number;
  bestStreak: number;
  extraSolved?: number;
  extraCorrect?: number;
}
