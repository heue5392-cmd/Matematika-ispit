import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import type { FormulaItem, ScopeFilter, UnitId } from '../types/math';
import { FORMULAS } from '../data/formulas';
import { MATH_UNITS } from '../data/units';
import { searchFormulas } from '../utils/quizLogic';
import { MathTex } from './MathTex';
import { FilterBar } from './FilterBar';

interface FormulasViewProps {
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  selectedUnit: UnitId | 'all';
  onUnitChange: (unit: UnitId | 'all') => void;
}

export const FormulasView: React.FC<FormulasViewProps> = ({
  scope,
  onScopeChange,
  selectedUnit,
  onUnitChange,
}) => {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => searchFormulas(FORMULAS, query, scope, selectedUnit),
    [query, scope, selectedUnit]
  );

  const grouped = useMemo(() => {
    const map = new Map<UnitId, FormulaItem[]>();
    for (const item of filtered) {
      const list = map.get(item.unitId) ?? [];
      list.push(item);
      map.set(item.unitId, list);
    }
    return MATH_UNITS.filter((u) => map.has(u.id)).map((u) => ({
      unit: u,
      items: map.get(u.id) ?? [],
    }));
  }, [filtered]);

  const handleCopy = async (item: FormulaItem) => {
    try {
      await navigator.clipboard.writeText(`${item.name}: ${item.latex}`);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Formule
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Brzi pregled i pretraživanje svih formula za ispit.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Prikazano: {filtered.length} formula
        </p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <label htmlFor="formula-search" className="sr-only">
          Pretraži formule
        </label>
        <input
          id="formula-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pretraži (npr. De Moivre, kamate, teleskopski, dijagonale)…"
          className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Očisti pretragu"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <FilterBar
        scope={scope}
        onScopeChange={onScopeChange}
        selectedUnit={selectedUnit}
        onUnitChange={onUnitChange}
      />

      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Nema pronađenih formula
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pokušaj drugu ključnu riječ ili prebaci na „Cijelo gradivo“.
          </p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 min-h-[44px] rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
            >
              Očisti pretragu
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ unit, items }) => (
            <section key={unit.id} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {unit.order}. {unit.title}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {items.length}
                </span>
              </div>
              <div className="grid min-w-0 gap-3 md:grid-cols-2">
                {items.map((item) => {
                  const isCopied = copiedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleCopy(item)}
                          aria-label={`Kopiraj formulu: ${item.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                              <span className="text-emerald-700 dark:text-emerald-400">Kopirano</span>
                            </>
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                        <MathTex display latex={item.latex} />
                      </div>

                      {item.note && (
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.note}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
