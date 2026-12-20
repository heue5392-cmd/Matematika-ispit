import React from 'react';
import { CheckCircle2, ChevronRight, Circle } from 'lucide-react';
import type { ScopeFilter, StudyProgress, UnitId } from '../types/math';
import { getUnitsForScope, UNIT_MAP } from '../data/units';
import { LESSONS } from '../data/lessons';
import { MathTex } from './MathTex';
import { FilterBar } from './FilterBar';
import { GaussPlaneWidget, PascalTriangleWidget } from './InteractiveVisuals';

interface LessonsViewProps {
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  selectedUnit: UnitId;
  onUnitChange: (unit: UnitId) => void;
  progress: StudyProgress;
  onToggleLessonRead: (unitId: UnitId) => void;
  onOpenQuizForUnit: (unitId: UnitId) => void;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  scope,
  onScopeChange,
  selectedUnit,
  onUnitChange,
  progress,
  onToggleLessonRead,
  onOpenQuizForUnit,
}) => {
  const units = getUnitsForScope(scope);
  const activeUnit = UNIT_MAP[selectedUnit];
  const lesson = LESSONS[selectedUnit];
  const isRead = !!progress.readLessons[selectedUnit];
  const readCount = units.filter((u) => progress.readLessons[u.id]).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Lekcije
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Kratka objašnjenja, jasne razlike između pojmova i riješeni primjeri.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Pročitano: {readCount}/{units.length} cjelina
        </p>
      </div>

      <FilterBar
        scope={scope}
        onScopeChange={onScopeChange}
        selectedUnit={selectedUnit}
        onUnitChange={(u) => {
          if (u !== 'all') onUnitChange(u);
        }}
        showAllOption={false}
        hideUnitTabsOnDesktop
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        {/* Desktop unit outline */}
        <aside className="hidden rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 lg:block">
          <p className="px-3 pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Sadržaj
          </p>
          <nav className="space-y-1" aria-label="Popis lekcija">
            {units.map((unit) => {
              const active = unit.id === selectedUnit;
              const done = !!progress.readLessons[unit.id];
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => onUnitChange(unit.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-sky-50 font-semibold text-sky-900 dark:bg-sky-950/60 dark:text-sky-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {unit.order}. {unit.shortTitle}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active lesson content */}
        <article className="min-w-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <header className="space-y-2 border-b border-slate-200 pb-5 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cjelina {activeUnit.order}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {activeUnit.semester === 1 ? '1. polugodište' : '2. polugodište'}
            </p>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              {activeUnit.title}
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              {lesson.summary}
            </p>
          </header>

          {/* Key takeaway */}
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/70 dark:bg-sky-950/35">
            <p className="text-xs font-semibold text-sky-900 dark:text-sky-200">
              Ključni savjet za ispit
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {lesson.keyTakeaway}
            </p>
          </div>

          {/* Interactive visual aids where most valuable */}
          {selectedUnit === 'binom' && <PascalTriangleWidget />}
          {selectedUnit === 'kompleksni' && <GaussPlaneWidget />}

          {/* Lesson sections */}
          <div className="space-y-7">
            {lesson.blocks.map((block, index) => (
              <section key={index} className="space-y-3">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {block.heading}
                </h3>
                <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {block.body}
                </p>

                {block.math && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
                    <MathTex display latex={block.math} />
                  </div>
                )}

                {block.comparisons && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {block.comparisons.map((row, rIdx) => (
                        <div
                          key={rIdx}
                          className="flex min-w-0 flex-col gap-1.5 bg-white p-3.5 dark:bg-slate-900 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                        >
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {row.label}
                            </p>
                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                              {row.description}
                            </p>
                          </div>
                          {(row.formula || row.example) && (
                            <div className="math-scroll shrink-0 rounded-lg bg-slate-50 px-3 py-1.5 text-sm dark:bg-slate-950">
                              <MathTex latex={row.formula ?? row.example ?? ''} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {block.note && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-3.5 text-sm leading-relaxed text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/35 dark:text-amber-100">
                    {block.note}
                  </div>
                )}

                {block.example && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Riješeni primjer
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {block.example.prompt}
                    </p>
                    <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-800">
                      <MathTex display latex={block.example.solution} />
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Bottom actions */}
          <footer className="flex flex-col gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row">
            <button
              type="button"
              onClick={() => onToggleLessonRead(selectedUnit)}
              className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                isRead
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isRead ? 'Pročitano (poništi)' : 'Označi kao pročitano'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuizForUnit(selectedUnit)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span>Vježbaj ovu cjelinu</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </footer>
        </article>
      </div>
    </div>
  );
};
