import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Layers,
  Moon,
  Sun,
  Trophy,
} from 'lucide-react';
import type { FlashcardStatus, ScopeFilter, StudyProgress, TabId, UnitId } from './types/math';
import { clearProgress, loadProgress, loadTheme, saveProgress, saveTheme } from './utils/storage';
import { applyExtraAttempt, applyQuizAttempt } from './utils/quizLogic';
import { getUnitsForScope, isUnitInScope } from './data/units';
import { LessonsView } from './components/LessonsView';
import { FlashcardsView } from './components/FlashcardsView';
import { FormulasView } from './components/FormulasView';
import { QuizView } from './components/QuizView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }> }[] = [
  { id: 'lessons', label: 'Lekcije', icon: BookOpen },
  { id: 'flashcards', label: 'Definicije', icon: Layers },
  { id: 'formulas', label: 'Formule', icon: Calculator },
  { id: 'quiz', label: 'Vježba', icon: Trophy },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('lessons');
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [lessonUnit, setLessonUnit] = useState<UnitId>('binom');
  const [flashcardUnit, setFlashcardUnit] = useState<UnitId | 'all'>('all');
  const [formulaUnit, setFormulaUnit] = useState<UnitId | 'all'>('all');
  const [quizUnit, setQuizUnit] = useState<UnitId | 'all'>('all');
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const handleScopeChange = (nextScope: ScopeFilter) => {
    setScope(nextScope);
    const nextUnits = getUnitsForScope(nextScope);
    if (!isUnitInScope(lessonUnit, nextScope) && nextUnits.length > 0) {
      setLessonUnit(nextUnits[0].id);
    }
    if (flashcardUnit !== 'all' && !isUnitInScope(flashcardUnit, nextScope)) {
      setFlashcardUnit('all');
    }
    if (formulaUnit !== 'all' && !isUnitInScope(formulaUnit, nextScope)) {
      setFormulaUnit('all');
    }
    if (quizUnit !== 'all' && !isUnitInScope(quizUnit, nextScope)) {
      setQuizUnit('all');
    }
  };

  const handleToggleLessonRead = (unitId: UnitId) => {
    setProgress((prev) => ({
      ...prev,
      readLessons: {
        ...prev.readLessons,
        [unitId]: !prev.readLessons[unitId],
      },
    }));
  };

  const handleRateFlashcard = (cardId: string, status: FlashcardStatus) => {
    setProgress((prev) => ({
      ...prev,
      flashcards: {
        ...prev.flashcards,
        [cardId]: status,
      },
    }));
  };

  const handleSubmitAnswer = (questionId: string, selectedAnswer: string, isCorrect: boolean) => {
    setProgress((prev) => applyQuizAttempt(prev, questionId, selectedAnswer, isCorrect));
  };

  const handleSubmitExtraAnswer = (isCorrect: boolean) => {
    setProgress((prev) => applyExtraAttempt(prev, isCorrect));
  };

  const handleResetProgress = () => {
    setProgress(clearProgress());
  };

  const handleOpenQuizForUnit = (unitId: UnitId) => {
    setQuizUnit(unitId);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Compact Sticky Top Header (52px on mobile) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/90">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => switchTab('lessons')}
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 sm:text-lg"
          >
            Matematika Ispit
          </button>

          {/* Zone 2: Desktop 4-tab nav */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Glavna navigacija">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-sky-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-sky-600 dark:bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme toggle + PWA Install action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Uključi svijetlu temu' : 'Uključi tamnu temu'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 sm:pt-7 lg:pb-14">
        {activeTab === 'lessons' && (
          <LessonsView
            scope={scope}
            onScopeChange={handleScopeChange}
            selectedUnit={lessonUnit}
            onUnitChange={setLessonUnit}
            progress={progress}
            onToggleLessonRead={handleToggleLessonRead}
            onOpenQuizForUnit={handleOpenQuizForUnit}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsView
            scope={scope}
            onScopeChange={handleScopeChange}
            selectedUnit={flashcardUnit}
            onUnitChange={setFlashcardUnit}
            progress={progress}
            onRateFlashcard={handleRateFlashcard}
          />
        )}

        {activeTab === 'formulas' && (
          <FormulasView
            scope={scope}
            onScopeChange={handleScopeChange}
            selectedUnit={formulaUnit}
            onUnitChange={setFormulaUnit}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            scope={scope}
            onScopeChange={handleScopeChange}
            selectedUnit={quizUnit}
            onUnitChange={setQuizUnit}
            progress={progress}
            onSubmitAnswer={handleSubmitAnswer}
            onSubmitExtraAnswer={handleSubmitExtraAnswer}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Fixed Bottom 4-Tab Bar (Mobile / Tablet thumb zone, 60px high) */}
      <nav
        aria-label="Donja navigacija"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-[#0B1120]/95 lg:hidden"
      >
        <div className="mx-auto grid h-[60px] max-w-lg grid-cols-4 items-center">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                <span className={`text-[11px] leading-tight whitespace-nowrap ${active ? 'font-semibold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
