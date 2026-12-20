import type { MathUnit, ScopeFilter, UnitId } from '../types/math';

export const MATH_UNITS: MathUnit[] = [
  {
    id: 'binom',
    order: 1,
    title: 'Binomni poučak i faktorijeli',
    shortTitle: 'Binomni poučak',
    subtitle: 'Polinomi, faktorijeli, Pascalov trokut i opći član',
    semester: 1,
    accentText: 'text-sky-700 dark:text-sky-300',
    accentSurface: 'bg-sky-50 dark:bg-sky-950/50',
    accentBar: 'bg-sky-600 dark:bg-sky-400',
  },
  {
    id: 'kompleksni',
    order: 2,
    title: 'Kompleksni brojevi',
    shortTitle: 'Kompleksni',
    subtitle: 'Trigonometrijski prikaz, modul, argument i De Moivre',
    semester: 1,
    accentText: 'text-teal-700 dark:text-teal-300',
    accentSurface: 'bg-teal-50 dark:bg-teal-950/50',
    accentBar: 'bg-teal-600 dark:bg-teal-400',
  },
  {
    id: 'aritmeticki',
    order: 3,
    title: 'Aritmetički niz',
    shortTitle: 'A-niz',
    subtitle: 'Diferencija, sredina, zbroj prvih n članova i problemi',
    semester: 1,
    accentText: 'text-amber-700 dark:text-amber-300',
    accentSurface: 'bg-amber-50 dark:bg-amber-950/50',
    accentBar: 'bg-amber-600 dark:bg-amber-400',
  },
  {
    id: 'geometrijski',
    order: 4,
    title: 'Geometrijski niz',
    shortTitle: 'G-niz',
    subtitle: 'Količnik, geometrijska sredina i složene kamate',
    semester: 1,
    accentText: 'text-emerald-700 dark:text-emerald-300',
    accentSurface: 'bg-emerald-50 dark:bg-emerald-950/50',
    accentBar: 'bg-emerald-600 dark:bg-emerald-400',
  },
  {
    id: 'limesi',
    order: 5,
    title: 'Limesi i geometrijski red',
    shortTitle: 'Limesi i red',
    subtitle: 'Konvergencija, limesi razlomaka i beskonačna suma',
    semester: 2,
    accentText: 'text-indigo-700 dark:text-indigo-300',
    accentSurface: 'bg-indigo-50 dark:bg-indigo-950/50',
    accentBar: 'bg-indigo-600 dark:bg-indigo-400',
  },
  {
    id: 'kombinatorika',
    order: 6,
    title: 'Skupovi i kombinatorika',
    shortTitle: 'Kombinatorika',
    subtitle: 'Operacije sa skupovima, permutacije, varijacije, kombinacije',
    semester: 2,
    accentText: 'text-rose-700 dark:text-rose-300',
    accentSurface: 'bg-rose-50 dark:bg-rose-950/50',
    accentBar: 'bg-rose-600 dark:bg-rose-400',
  },
  {
    id: 'vjerojatnost',
    order: 7,
    title: 'Vjerojatnost',
    shortTitle: 'Vjerojatnost',
    subtitle: 'Klasična vjerojatnost, događaji, kockice i karte',
    semester: 2,
    accentText: 'text-cyan-700 dark:text-cyan-300',
    accentSurface: 'bg-cyan-50 dark:bg-cyan-950/50',
    accentBar: 'bg-cyan-600 dark:bg-cyan-400',
  },
];

export const UNIT_MAP: Record<UnitId, MathUnit> = MATH_UNITS.reduce(
  (acc, unit) => {
    acc[unit.id] = unit;
    return acc;
  },
  {} as Record<UnitId, MathUnit>
);

export function getUnitsForScope(scope: ScopeFilter): MathUnit[] {
  if (scope === 'sem1') return MATH_UNITS.filter((u) => u.semester === 1);
  if (scope === 'sem2') return MATH_UNITS.filter((u) => u.semester === 2);
  return MATH_UNITS;
}

export function isUnitInScope(unitId: UnitId, scope: ScopeFilter): boolean {
  if (scope === 'all') return true;
  if (scope === 'sem1') return UNIT_MAP[unitId].semester === 1;
  return UNIT_MAP[unitId].semester === 2;
}
