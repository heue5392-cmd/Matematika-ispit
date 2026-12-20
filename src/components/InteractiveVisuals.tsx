import React, { useState } from 'react';
import { MathTex } from './MathTex';

const PASCAL_ROWS: number[][] = (() => {
  const rows: number[][] = [[1]];
  for (let n = 1; n <= 7; n++) {
    const prev = rows[n - 1];
    const row = [1];
    for (let k = 1; k < n; k++) {
      row.push(prev[k - 1] + prev[k]);
    }
    row.push(1);
    rows.push(row);
  }
  return rows;
})();

export const PascalTriangleWidget: React.FC = () => {
  const [selectedRow, setSelectedRow] = useState(4);
  const row = PASCAL_ROWS[selectedRow];
  const rowSum = 2 ** selectedRow;

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Interaktivni Pascalov trokut
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          n = {selectedRow} · zbroj retka = {rowSum}
        </p>
      </div>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        Dodirni bilo koji redak da vidiš njegove binomne koeficijente.
      </p>

      <div className="mt-4 space-y-1.5 overflow-x-auto pb-1">
        {PASCAL_ROWS.map((values, idx) => {
          const active = idx === selectedRow;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedRow(idx)}
              className={`flex w-full min-w-[280px] min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1 font-mono text-xs tabular-nums transition-colors ${
                active
                  ? 'bg-sky-600 font-semibold text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              aria-label={`Redak n = ${idx}, koeficijenti ${values.join(', ')}`}
              aria-pressed={active}
            >
              <span className={`mr-1 w-7 text-left text-[11px] ${active ? 'text-sky-100 dark:text-slate-900' : 'text-slate-400'}`}>
                n={idx}
              </span>
              <span className="flex flex-1 justify-center gap-2">
                {values.map((v, k) => (
                  <span key={k} className="min-w-[20px] text-center">
                    {v}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="math-scroll mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
        <MathTex
          latex={`(a+b)^{${selectedRow}}:\\; ${row.map((v, k) => `\\binom{${selectedRow}}{${k}}=${v}`).join(',\\; ')}`}
        />
      </div>
    </div>
  );
};

interface ComplexPreset {
  id: string;
  label: string;
  x: number;
  y: number;
  rLatex: string;
  angleDeg: number;
  quadrant: string;
}

const COMPLEX_PRESETS: ComplexPreset[] = [
  { id: '1+i', label: '1 + i', x: 1, y: 1, rLatex: '\\sqrt{2}', angleDeg: 45, quadrant: '1. kvadrant' },
  { id: '4+4i', label: '4 + 4i', x: 4, y: 4, rLatex: '4\\sqrt{2}', angleDeg: 45, quadrant: '1. kvadrant' },
  { id: '-1+i', label: '−1 + i', x: -1, y: 1, rLatex: '\\sqrt{2}', angleDeg: 135, quadrant: '2. kvadrant' },
  { id: '-2-2i', label: '−2 − 2i', x: -2, y: -2, rLatex: '2\\sqrt{2}', angleDeg: 225, quadrant: '3. kvadrant' },
  { id: '3-3i', label: '3 − 3i', x: 3, y: -3, rLatex: '3\\sqrt{2}', angleDeg: 315, quadrant: '4. kvadrant' },
];

export const GaussPlaneWidget: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('1+i');
  const current = COMPLEX_PRESETS.find((p) => p.id === selectedId) ?? COMPLEX_PRESETS[0];

  // Normalized coordinate for clean SVG display
  const maxCoord = Math.max(Math.abs(current.x), Math.abs(current.y), 1);
  const scale = 68 / maxCoord;
  const cx = 120;
  const cy = 100;
  const px = cx + current.x * scale;
  const py = cy - current.y * scale;
  const arcR = 26;
  const rad = (current.angleDeg * Math.PI) / 180;
  const ax = cx + arcR * Math.cos(rad);
  const ay = cy - arcR * Math.sin(rad);
  const largeArc = current.angleDeg > 180 ? 1 : 0;

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Gaussova ravnina (primjeri)
        </h4>
        <span className="text-xs text-slate-500 dark:text-slate-400">{current.quadrant}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {COMPLEX_PRESETS.map((preset) => {
          const active = preset.id === selectedId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedId(preset.id)}
              aria-pressed={active}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
        <svg
          viewBox="0 0 240 200"
          className="mx-auto w-full max-w-[240px] rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
          role="img"
          aria-label={`Prikaz kompleksnog broja ${current.label} u Gaussovoj ravnini s kutom ${current.angleDeg} stupnjeva`}
        >
          {/* Axes */}
          <line x1="16" y1={cy} x2="224" y2={cy} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
          <line x1={cx} y1="14" x2={cx} y2="186" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="216" y={cy - 6} className="fill-slate-500 text-[10px] font-medium dark:fill-slate-400">Re</text>
          <text x={cx + 6} y="22" className="fill-slate-500 text-[10px] font-medium dark:fill-slate-400">Im</text>

          {/* Angle arc */}
          <path
            d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax} ${ay}`}
            fill="none"
            className="stroke-amber-500 dark:stroke-amber-400"
            strokeWidth="2"
          />

          {/* Projection dashed lines */}
          <line x1={px} y1={py} x2={px} y2={cy} className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" strokeWidth="1" />
          <line x1={px} y1={py} x2={cx} y2={py} className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" strokeWidth="1" />

          {/* Vector */}
          <line x1={cx} y1={cy} x2={px} y2={py} className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={px} cy={py} r="5" className="fill-sky-600 dark:fill-sky-400" />
        </svg>

        <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <p>
            <span className="text-slate-500 dark:text-slate-400">Modul: </span>
            <MathTex latex={`r = ${current.rLatex}`} />
          </p>
          <p>
            <span className="text-slate-500 dark:text-slate-400">Argument: </span>
            <span className="font-mono font-semibold tabular-nums">{current.angleDeg}°</span>
          </p>
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
            <MathTex
              display
              latex={`z = ${current.rLatex}(\\cos ${current.angleDeg}^\\circ + i\\sin ${current.angleDeg}^\\circ)`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
