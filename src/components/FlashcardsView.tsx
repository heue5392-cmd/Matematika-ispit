import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  X,
} from 'lucide-react';
import type { FlashcardStatus, ScopeFilter, StudyProgress, UnitId } from '../types/math';
import { FLASHCARDS } from '../data/flashcards';
import { UNIT_MAP } from '../data/units';
import { computeFlashcardStats, filterByScopeAndUnit } from '../utils/quizLogic';
import { MathTex } from './MathTex';
import { FilterBar } from './FilterBar';

type StatusFilter = 'all' | 'review' | 'known';

interface FlashcardsViewProps {
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  selectedUnit: UnitId | 'all';
  onUnitChange: (unit: UnitId | 'all') => void;
  progress: StudyProgress;
  onRateFlashcard: (cardId: string, status: FlashcardStatus) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  scope,
  onScopeChange,
  selectedUnit,
  onUnitChange,
  progress,
  onRateFlashcard,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);

  const scopedCards = useMemo(
    () => filterByScopeAndUnit(FLASHCARDS, scope, selectedUnit),
    [scope, selectedUnit]
  );

  const stats = useMemo(
    () => computeFlashcardStats(scopedCards, progress),
    [scopedCards, progress]
  );

  const deck = useMemo(() => {
    let list = scopedCards;
    if (statusFilter === 'review') {
      list = list.filter((c) => progress.flashcards[c.id] !== 'known');
    } else if (statusFilter === 'known') {
      list = list.filter((c) => progress.flashcards[c.id] === 'known');
    }

    if (shuffledIds) {
      const orderMap = new Map(shuffledIds.map((id, i) => [id, i]));
      list = [...list].sort(
        (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
      );
    }
    return list;
  }, [scopedCards, statusFilter, progress.flashcards, shuffledIds]);

  const safeIndex = deck.length === 0 ? 0 : Math.min(currentIndex, deck.length - 1);
  const card = deck[safeIndex];
  const masteryPct = stats.total === 0 ? 0 : Math.round((stats.known / stats.total) * 100);

  const goNext = () => {
    if (deck.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  };

  const goPrev = () => {
    if (deck.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleRate = (status: FlashcardStatus) => {
    if (!card) return;
    onRateFlashcard(card.id, status);
    setIsFlipped(false);
    if (deck.length > 1) {
      setCurrentIndex((prev) => (prev + 1 >= deck.length ? 0 : prev + (statusFilter === 'all' ? 1 : 0)));
    }
  };

  const handleShuffle = () => {
    const ids = scopedCards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledIds(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const currentStatus = card ? progress.flashcards[card.id] : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Definicije
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Dodirni karticu za okretanje, zatim označi znaš li pojam ili ga trebaš ponoviti.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Znam: {stats.known}/{stats.total} ({masteryPct}%)
          <span className="mx-1.5" aria-hidden="true">·</span>
          Ponavljanje: {stats.review}
        </p>
      </div>

      <FilterBar
        scope={scope}
        onScopeChange={(s) => {
          onScopeChange(s);
          setCurrentIndex(0);
          setIsFlipped(false);
        }}
        selectedUnit={selectedUnit}
        onUnitChange={(u) => {
          onUnitChange(u);
          setCurrentIndex(0);
          setIsFlipped(false);
        }}
      />

      {/* Status filter & shuffle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900"
          role="group"
          aria-label="Status kartica"
        >
          {(
            [
              { id: 'all', label: 'Sve' },
              { id: 'review', label: 'Za ponavljanje' },
              { id: 'known', label: 'Savladano' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setStatusFilter(item.id);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              aria-pressed={statusFilter === item.id}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                statusFilter === item.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Promiješaj</span>
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden="true">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
          style={{ width: `${masteryPct}%` }}
        />
      </div>

      {!card ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Nema kartica u ovom filtru
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Odaberi „Sve“ ili drugu cjelinu za nastavak ponavljanja.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="mt-4 min-h-[44px] rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Prikaži sve kartice
          </button>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Kartica {safeIndex + 1} / {deck.length}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {UNIT_MAP[card.unitId].shortTitle}
            </span>
            {currentStatus && (
              <span
                className={
                  currentStatus === 'known'
                    ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                    : 'font-semibold text-rose-700 dark:text-rose-400'
                }
              >
                {currentStatus === 'known' ? 'Označeno: Znam' : 'Označeno: Za ponavljanje'}
              </span>
            )}
          </div>

          {/* 3D Flip Card */}
          <div className="flip-perspective">
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              aria-label={
                isFlipped
                  ? `Definicija pojma ${card.term}. Dodirni za povratak na pojam.`
                  : `Pojam: ${card.term}. Dodirni za prikaz definicije.`
              }
              className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-2xl"
            >
              <div
                className={`flip-card-inner relative min-h-[290px] w-full sm:min-h-[310px] ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front */}
                <div className="flip-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Pojam
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {UNIT_MAP[card.unitId].title}
                  </p>
                  <div className="my-auto space-y-3 py-6 text-center">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                      {card.term}
                    </h2>
                    {card.termMath && (
                      <div className="text-lg text-sky-700 dark:text-sky-300">
                        <MathTex latex={card.termMath} />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dodirni za definiciju</span>
                  </div>
                </div>

                {/* Back */}
                <div className="flip-face flip-face-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-sky-200 bg-sky-50/40 p-6 shadow-sm dark:border-sky-900/70 dark:bg-slate-900 sm:p-8">
                  <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                    Objašnjenje
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {card.term}
                  </p>
                  <div className="my-auto space-y-4 py-4">
                    <p className="text-base leading-relaxed text-slate-900 dark:text-slate-100 sm:text-lg">
                      {card.definition}
                    </p>
                    {card.formula && (
                      <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                        <MathTex display latex={card.formula} />
                      </div>
                    )}
                    {card.example && (
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Primjer: <MathTex latex={card.example} />
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dodirni za povratak</span>
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Primary rating actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRate('review')}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800 transition-colors hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200 dark:hover:bg-rose-950"
            >
              <X className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Ne znam</span>
            </button>
            <button
              type="button"
              onClick={() => handleRate('known')}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Znam</span>
            </button>
          </div>

          {/* Prev / Next */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Prethodna</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/40"
            >
              {isFlipped ? 'Prikaži pojam' : 'Okreni karticu'}
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Sljedeća</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
