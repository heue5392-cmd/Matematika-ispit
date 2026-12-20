import React from 'react';
import type { ScopeFilter, UnitId } from '../types/math';
import { getUnitsForScope, isUnitInScope } from '../data/units';

interface FilterBarProps {
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  selectedUnit: UnitId | 'all';
  onUnitChange: (unit: UnitId | 'all') => void;
  showAllOption?: boolean;
  hideUnitTabsOnDesktop?: boolean;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  scope,
  onScopeChange,
  selectedUnit,
  onUnitChange,
  showAllOption = true,
  hideUnitTabsOnDesktop = false,
}) => {
  const units = getUnitsForScope(scope);

  const handleSelectScope = (nextScope: ScopeFilter) => {
    onScopeChange(nextScope);
    if (selectedUnit !== 'all' && !isUnitInScope(selectedUnit, nextScope)) {
      const nextUnits = getUnitsForScope(nextScope);
      onUnitChange(showAllOption ? 'all' : nextUnits[0].id);
    }
  };

  const scopeDescription =
    scope === 'sem1'
      ? 'Cjeline 1–4 (do geometrijskog niza)'
      : scope === 'sem2'
      ? 'Cjeline 5–7 (od limesa i reda)'
      : 'Svih 7 cjelina';

  return (
    <div className="space-y-3 min-w-0">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="grid w-full grid-cols-3 rounded-xl border border-slate-200 bg-slate-100/80 p-1 sm:inline-flex sm:w-auto dark:border-slate-800 dark:bg-slate-900"
          role="group"
          aria-label="Opseg gradiva"
        >
          <button
            type="button"
            onClick={() => handleSelectScope('all')}
            aria-pressed={scope === 'all'}
            className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:px-3.5 sm:text-sm ${
              scope === 'all'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Cijelo gradivo
          </button>
          <button
            type="button"
            onClick={() => handleSelectScope('sem1')}
            aria-pressed={scope === 'sem1'}
            className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:px-3.5 sm:text-sm ${
              scope === 'sem1'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            1. polugodište
          </button>
          <button
            type="button"
            onClick={() => handleSelectScope('sem2')}
            aria-pressed={scope === 'sem2'}
            className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:px-3.5 sm:text-sm ${
              scope === 'sem2'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            2. polugodište
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {scopeDescription}
        </p>
      </div>

      <div
        className={`flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          hideUnitTabsOnDesktop ? 'lg:hidden' : ''
        }`}
        role="tablist"
        aria-label="Filter po cjelini"
      >
        {showAllOption && (
          <button
            type="button"
            role="tab"
            aria-selected={selectedUnit === 'all'}
            onClick={() => onUnitChange('all')}
            className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedUnit === 'all'
                ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Sve cjeline
          </button>
        )}
        {units.map((unit) => {
          const isActive = selectedUnit === unit.id;
          return (
            <button
              key={unit.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onUnitChange(unit.id)}
              className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {unit.order}. {unit.shortTitle}
            </button>
          );
        })}
      </div>
    </div>
  );
};
