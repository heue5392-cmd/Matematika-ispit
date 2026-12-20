import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  ListOrdered,
  RefreshCw,
  RotateCcw,
  Undo2,
  XCircle,
} from 'lucide-react';
import type { QuizAttempt, QuizQuestion, ScopeFilter, StudyProgress, UnitId } from '../types/math';
import { QUIZ_QUESTIONS } from '../data/questions';
import { getUnitsForScope, UNIT_MAP } from '../data/units';
import {
  checkQuestionAnswer,
  computeQuizStats,
  filterByScopeAndUnit,
} from '../utils/quizLogic';
import { generateSimilarQuestion } from '../utils/problemGenerator';
import { MathTex } from './MathTex';
import { FilterBar } from './FilterBar';

interface VariantState {
  question: QuizQuestion;
  variantNumber: number;
  attempt?: QuizAttempt;
}

interface QuizViewProps {
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  selectedUnit: UnitId | 'all';
  onUnitChange: (unit: UnitId | 'all') => void;
  progress: StudyProgress;
  onSubmitAnswer: (questionId: string, selectedAnswer: string, isCorrect: boolean) => void;
  onSubmitExtraAnswer: (isCorrect: boolean) => void;
  onResetProgress: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  scope,
  onScopeChange,
  selectedUnit,
  onUnitChange,
  progress,
  onSubmitAnswer,
  onSubmitExtraAnswer,
  onResetProgress,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [inputError, setInputError] = useState('');
  const [variants, setVariants] = useState<Record<string, VariantState>>({});
  const [variantCounts, setVariantCounts] = useState<Record<string, number>>({});

  const scopedQuestions = useMemo(
    () => filterByScopeAndUnit(QUIZ_QUESTIONS, scope, selectedUnit),
    [scope, selectedUnit]
  );

  const visibleUnits = useMemo(() => getUnitsForScope(scope), [scope]);

  const stats = useMemo(
    () => computeQuizStats(scopedQuestions, progress),
    [scopedQuestions, progress]
  );

  const safeIndex =
    scopedQuestions.length === 0 ? 0 : Math.min(currentIndex, scopedQuestions.length - 1);
  const baseQuestion = scopedQuestions[safeIndex];
  const activeVariant = baseQuestion ? variants[baseQuestion.id] : undefined;
  const question = activeVariant?.question ?? baseQuestion;
  const existingAttempt = baseQuestion
    ? activeVariant
      ? activeVariant.attempt
      : progress.quizAttempts[baseQuestion.id]
    : undefined;

  useEffect(() => {
    setShowHint(false);
    setShowSteps(false);
    setInputError('');
    if (question && existingAttempt && question.kind === 'input') {
      setTypedAnswer(existingAttempt.selectedAnswer);
    } else {
      setTypedAnswer('');
    }
  }, [question?.id]);

  const handleGenerateSimilar = () => {
    if (!baseQuestion) return;
    const nextNumber = (variantCounts[baseQuestion.id] ?? 0) + 1;
    const generated = generateSimilarQuestion(
      baseQuestion,
      nextNumber,
      question?.promptLatex,
      question?.prompt
    );
    setVariantCounts((prev) => ({ ...prev, [baseQuestion.id]: nextNumber }));
    setVariants((prev) => ({
      ...prev,
      [baseQuestion.id]: {
        question: generated,
        variantNumber: nextNumber,
      },
    }));
    setTypedAnswer('');
    setShowHint(false);
    setShowSteps(false);
    setInputError('');
  };

  const handleRestoreOriginal = () => {
    if (!baseQuestion) return;
    setVariants((prev) => {
      const next = { ...prev };
      delete next[baseQuestion.id];
      return next;
    });
    setShowHint(false);
    setShowSteps(false);
    setInputError('');
  };

  const recordAttempt = (selectedAnswer: string, isCorrect: boolean) => {
    if (!baseQuestion || !question) return;
    if (activeVariant) {
      const alreadyAttempted = Boolean(activeVariant.attempt);
      setVariants((prev) => ({
        ...prev,
        [baseQuestion.id]: {
          ...activeVariant,
          attempt: {
            isCorrect,
            selectedAnswer,
            timestamp: Date.now(),
          },
        },
      }));
      if (!alreadyAttempted) {
        onSubmitExtraAnswer(isCorrect);
      }
    } else {
      onSubmitAnswer(baseQuestion.id, selectedAnswer, isCorrect);
    }
  };

  const handleSelectOption = (optionId: string) => {
    if (!question) return;
    const isCorrect = checkQuestionAnswer(question, optionId);
    recordAttempt(optionId, isCorrect);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question) return;
    if (!typedAnswer.trim()) {
      setInputError('Upiši svoj odgovor prije provjere.');
      return;
    }
    setInputError('');
    const isCorrect = checkQuestionAnswer(question, typedAnswer);
    recordAttempt(typedAnswer.trim(), isCorrect);
  };

  const goTo = (index: number) => {
    if (scopedQuestions.length === 0) return;
    const wrapped = (index + scopedQuestions.length) % scopedQuestions.length;
    setCurrentIndex(wrapped);
  };

  const formatCorrectAnswerLabel = (): string => {
    if (!question) return '';
    if (question.kind === 'choice') {
      return question.options?.find((o) => o.id === question.correctAnswer)?.label ?? question.correctAnswer;
    }
    return question.correctAnswer;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Vježba i kviz
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            42 tipa zadataka s neograničenim sličnim vježbama i postupkom korak po korak.
            {(progress.extraSolved ?? 0) > 0 && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-sky-700 dark:text-sky-400">
                  Dodatna vježba: {progress.extraCorrect ?? 0}/{progress.extraSolved}
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Resetiraj napredak</span>
        </button>
      </div>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Točnost</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums sm:text-2xl">
            {stats.accuracyPercent}%
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Točno riješeno</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums sm:text-2xl">
            {stats.correct}/{stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Niz točnih</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums sm:text-2xl">
            {progress.streak}
          </p>
        </div>
      </div>

      <FilterBar
        scope={scope}
        onScopeChange={(s) => {
          onScopeChange(s);
          setCurrentIndex(0);
        }}
        selectedUnit={selectedUnit}
        onUnitChange={(u) => {
          onUnitChange(u);
          setCurrentIndex(0);
        }}
      />

      {question && (
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_290px] lg:items-start">
          {/* Active Question Card */}
          <div className="min-w-0 space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">
                  Zadatak {safeIndex + 1} / {scopedQuestions.length}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {UNIT_MAP[question.unitId].shortTitle}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {question.difficulty}
                  {activeVariant && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="whitespace-nowrap font-medium text-sky-700 dark:text-sky-400">
                        Inačica #{activeVariant.variantNumber}
                      </span>
                    </>
                  )}
                </span>
                {existingAttempt && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      existingAttempt.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {existingAttempt.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Točno</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Netočno</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100 sm:text-xl">
                {question.prompt}
              </h2>

              {question.promptLatex && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
                  <MathTex display latex={question.promptLatex} />
                </div>
              )}

              {/* Answer Input or Multiple Choice */}
              {question.kind === 'choice' && question.options ? (
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {question.options.map((opt, optIdx) => {
                    const isPicked = existingAttempt?.selectedAnswer === opt.id;
                    const isCorrectOpt = opt.id === question.correctAnswer;
                    const optionLetter = String.fromCharCode(65 + optIdx);
                    let cls =
                      'border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800';
                    if (existingAttempt) {
                      if (isCorrectOpt) {
                        cls =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
                      } else if (isPicked && !isCorrectOpt) {
                        cls =
                          'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(opt.id)}
                        className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${cls}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {optionLetter})
                          </span>
                          <span>{opt.latex ? <MathTex latex={opt.latex} /> : opt.label}</span>
                        </span>
                        {existingAttempt && isCorrectOpt && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        )}
                        {existingAttempt && isPicked && !isCorrectOpt && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form onSubmit={handleInputSubmit} className="mt-5 space-y-3" noValidate>
                  <div>
                    <label htmlFor="quiz-answer-input" className="sr-only">
                      Tvoj odgovor
                    </label>
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <input
                        id="quiz-answer-input"
                        type="text"
                        inputMode="decimal"
                        value={typedAnswer}
                        onChange={(e) => {
                          setTypedAnswer(e.target.value);
                          if (inputError) setInputError('');
                        }}
                        placeholder={question.inputPlaceholder ?? 'Upiši odgovor'}
                        className="min-h-[48px] flex-1 rounded-xl border border-slate-300 bg-white px-4 font-mono text-base text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                      <button
                        type="submit"
                        className="min-h-[48px] rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
                      >
                        Provjeri odgovor
                      </button>
                    </div>
                    {inputError && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {inputError}
                      </p>
                    )}
                  </div>
                </form>
              )}

              {/* Result Feedback */}
              {existingAttempt && (
                <div
                  role="status"
                  className={`mt-4 flex flex-col gap-2.5 rounded-xl border p-3.5 text-sm sm:flex-row sm:items-center sm:justify-between ${
                    existingAttempt.isCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100'
                      : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-100'
                  }`}
                >
                  {existingAttempt.isCorrect ? (
                    <p className="font-medium">
                      Točan odgovor! Provjeri postupak ispod ili odmah riješi još jedan ovakav zadatak.
                    </p>
                  ) : (
                    <p className="font-medium">
                      Nije točno. Točan odgovor je:{' '}
                      <span className="font-mono font-bold">{formatCorrectAnswerLabel()}</span>. Otvori
                      postupak pa probaj na novom sličnom zadatku.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleGenerateSimilar}
                    className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      existingAttempt.isCorrect
                        ? 'border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100 dark:hover:bg-emerald-900'
                        : 'border-rose-300 bg-white text-rose-900 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100 dark:hover:bg-rose-900'
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Još jedan ovakav</span>
                  </button>
                </div>
              )}

              {/* Similar task, Hint & Steps toggle buttons */}
              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleGenerateSimilar}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50/80 px-4 py-2 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-950/80"
                >
                  <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Novi sličan zadatak</span>
                </button>
                {activeVariant && (
                  <button
                    type="button"
                    onClick={handleRestoreOriginal}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Originalni zadatak</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  aria-expanded={showHint}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-2 text-sm font-medium text-amber-950 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100 dark:hover:bg-amber-950/70"
                >
                  <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{showHint ? 'Sakrij pomoć' : 'Pomoć / Hint'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSteps((prev) => !prev)}
                  aria-expanded={showSteps}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <ListOrdered className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{showSteps ? 'Sakrij postupak' : 'Prikaži postupak korak po korak'}</span>
                </button>
              </div>

              {showHint && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/35 dark:text-amber-100">
                  <p className="font-semibold">Pomoć</p>
                  <p className="mt-1">{question.hint}</p>
                </div>
              )}

              {showSteps && (
                <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Postupak rješavanja
                  </p>
                  <ol className="space-y-3">
                    {question.steps.map((step, idx) => (
                      <li key={idx} className="space-y-1 text-sm text-slate-800 dark:text-slate-200">
                        <p>
                          <span className="mr-1.5 font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                            {idx + 1}.
                          </span>
                          {step.text}
                        </p>
                        {step.latex && (
                          <div className="pl-4">
                            <MathTex display latex={step.latex} />
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </section>

            {/* Navigation */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prethodni</span>
              </button>
              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200"
              >
                <span>Sljedeći zadatak</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right sidebar: question jump grid + per-unit accuracy breakdown */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Brzi odabir zadatka
              </p>
              <div className="mt-3 grid grid-cols-6 gap-1.5">
                {scopedQuestions.map((q, idx) => {
                  const att = progress.quizAttempts[q.id];
                  const isCurrent = idx === safeIndex;
                  let cls =
                    'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300';
                  if (att?.isCorrect) {
                    cls =
                      'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200';
                  } else if (att && !att.isCorrect) {
                    cls =
                      'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200';
                  }
                  if (isCurrent) {
                    cls += ' ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-slate-900';
                  }
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Zadatak ${idx + 1}${att ? (att.isCorrect ? ', točno riješen' : ', netočno riješen') : ''}`}
                      className={`flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${cls}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Napredak po cjelinama
              </p>
              <ul className="mt-3 space-y-2.5">
                {visibleUnits.map((u) => {
                  const unitQs = QUIZ_QUESTIONS.filter((q) => q.unitId === u.id);
                  const unitStats = computeQuizStats(unitQs, progress);
                  const pct = unitStats.total === 0 ? 0 : Math.round((unitStats.correct / unitStats.total) * 100);
                  return (
                    <li key={u.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onUnitChange(u.id);
                          setCurrentIndex(0);
                        }}
                        className="w-full text-left group"
                      >
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-slate-700 group-hover:text-sky-700 dark:text-slate-300 dark:group-hover:text-sky-300">
                            {u.order}. {u.shortTitle}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {unitStats.correct}/{unitStats.total}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${u.accentBar}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* Confirm Reset Dialog (no window.confirm) */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="reset-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Resetirati cijeli napredak?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Obrisat će se svi riješeni zadaci, statusi kartica definicija i pročitane lekcije spremljeni na ovom uređaju.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Odustani
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setCurrentIndex(0);
                  setTypedAnswer('');
                  setVariants({});
                  setVariantCounts({});
                }}
                className="min-h-[44px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Resetiraj
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
