import type { QuizOption, QuizQuestion } from '../types/math';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

function simplifyFrac(num: number, den: number): [number, number] {
  const g = gcd(num, den);
  const s = den < 0 ? -1 : 1;
  return [(s * num) / g, (s * den) / g];
}

function fmtFrac(num: number, den: number): string {
  const [n, d] = simplifyFrac(num, den);
  return d === 1 ? `${n}` : `${n}/${d}`;
}

function fmtFracLatex(num: number, den: number): string {
  const [n, d] = simplifyFrac(num, den);
  if (d === 1) return `${n}`;
  return n < 0 ? `-\\frac{${Math.abs(n)}}{${d}}` : `\\frac{${n}}{${d}}`;
}

function fmtIntHr(n: number): string {
  const sign = n < 0 ? '−' : '';
  const digits = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${sign}${digits}`;
}

function fmtDecHr(n: number, decimals = 2): string {
  return n.toFixed(decimals).replace('.', ',');
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const m = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= m; i++) {
    res = (res * (n - m + i)) / i;
  }
  return Math.round(res);
}

function makeChoiceOptions(
  correctLabel: string,
  distractors: string[],
  latexCorrect?: string,
  latexDistractors?: string[]
): { options: QuizOption[]; correctAnswer: string } {
  const seen = new Set<string>([correctLabel]);
  const items: { label: string; latex?: string; isCorrect: boolean }[] = [
    { label: correctLabel, latex: latexCorrect, isCorrect: true },
  ];
  for (let i = 0; i < distractors.length && items.length < 4; i++) {
    const label = distractors[i];
    if (!seen.has(label)) {
      seen.add(label);
      items.push({ label, latex: latexDistractors?.[i], isCorrect: false });
    }
  }
  const mixed = shuffle(items);
  const letters = ['a', 'b', 'c', 'd'];
  let correctAnswer = 'a';
  const options: QuizOption[] = mixed.map((item, idx) => {
    const id = letters[idx];
    if (item.isCorrect) correctAnswer = id;
    return { id, label: item.label, latex: item.latex };
  });
  return { options, correctAnswer };
}

function generateQuestionVariant(base: QuizQuestion, variantIndex: number): QuizQuestion {
  const suffix = `-v${variantIndex}`;
  const id = `${base.id}${suffix}`;

  switch (base.id) {
    // ───────── 1. BINOMNI POUČAK I FAKTORIJELI ─────────
    case 'q-b1': {
      const target = pick(['monom', 'binom', 'trinom', 'cetveroclan'] as const);
      const a = randInt(2, 7);
      const b = randInt(2, 8);
      const c = randInt(1, 6);
      const d = randInt(1, 9);
      let expr = '';
      let simplified = '';
      let explanation = '';
      let correctLabel = '';
      if (target === 'monom') {
        expr = `${a}x^2 + ${b}x^2 - ${c}x + ${c}x`;
        simplified = `${a + b}x^2`;
        explanation = 'Članovi s x se ponište, pa ostane točno 1 član — monom.';
        correctLabel = 'Monom (1 član)';
      } else if (target === 'binom') {
        expr = `${a}x^2 - ${b}x + ${c}x^2 + ${b}x - ${d}`;
        simplified = `${a + c}x^2 - ${d}`;
        explanation = 'Članovi −bx i +bx se ponište, pa ostaju točno 2 člana — binom.';
        correctLabel = 'Binom (2 člana)';
      } else if (target === 'trinom') {
        expr = `${a}x^2 - ${b}x + ${c}x^2 - ${d}`;
        simplified = `${a + c}x^2 - ${b}x - ${d}`;
        explanation = 'Ostaju točno 3 različita člana, pa je to trinom.';
        correctLabel = 'Trinom (3 člana)';
      } else {
        const subCoef = b - 1 === 1 ? '' : `${b - 1}`;
        expr = `${a}x^3 + ${b}x^2 - ${c}x + ${d} - ${subCoef}x^2`;
        simplified = `${a}x^3 + x^2 - ${c}x + ${d}`;
        explanation = 'Nakon sređivanja ostaju 4 različita člana — četveročlani polinom.';
        correctLabel = 'Četveročlani polinom';
      }
      return {
        ...base,
        id,
        prompt: 'Nakon sređivanja, kakav je algebarski izraz:',
        promptLatex: expr,
        options: [
          { id: 'monom', label: 'Monom (1 član)' },
          { id: 'binom', label: 'Binom (2 člana)' },
          { id: 'trinom', label: 'Trinom (3 člana)' },
          { id: 'cetveroclan', label: 'Četveročlani polinom' },
        ],
        correctAnswer: target,
        steps: [
          { text: 'Zbroji istovrsne članove u izrazu:', latex: expr },
          { text: 'Sređeni izraz glasi:', latex: simplified },
          { text: `${explanation} (Odgovor: ${correctLabel})` },
        ],
      };
    }

    case 'q-b2': {
      const n = randInt(7, 15);
      const isPlus = Math.random() < 0.35;
      const ans = isPlus ? n * (n - 1) + (n - 1) : n * (n - 1) - (n - 1);
      const sign = isPlus ? '+' : '-';
      const signSym = isPlus ? '+' : '−';
      return {
        ...base,
        id,
        promptLatex: `\\frac{${n}! ${sign} ${n - 1}!}{${n - 2}!}`,
        correctAnswer: String(ans),
        hint: `Zapiši ${n}! i ${n - 1}! preko ${n - 2}! pa izluči ${n - 2}! u brojniku.`,
        steps: [
          {
            text: `Rastavi faktorijele do ${n - 2}!:`,
            latex: `${n}! = ${n}\\cdot ${n - 1}\\cdot ${n - 2}!,\\quad ${n - 1}! = ${n - 1}\\cdot ${n - 2}!`,
          },
          {
            text: `Izluči ${n - 2}! i skrati s nazivnikom:`,
            latex: `\\frac{${n - 2}!\\,(${n}\\cdot ${n - 1} ${sign} ${n - 1})}{${n - 2}!} = ${n * (n - 1)} ${sign} ${n - 1}`,
          },
          {
            text: 'Izračunaj rezultat:',
            latex: `${n * (n - 1)} ${signSym} ${n - 1} = ${ans}`,
          },
        ],
      };
    }

    case 'q-b3': {
      const n = randInt(7, 12);
      const smallK = pick([2, 3]);
      const k = n - smallK;
      const ans = choose(n, k);
      const numTerms = Array.from({ length: smallK }, (_, i) => n - i).join(' \\cdot ');
      const denTerms = Array.from({ length: smallK }, (_, i) => smallK - i).join(' \\cdot ');
      return {
        ...base,
        id,
        promptLatex: `\\binom{${n}}{${k}}`,
        correctAnswer: String(ans),
        hint: `Iskoristi simetričnost: (${n} povrh ${k}) = (${n} povrh ${smallK}).`,
        steps: [
          {
            text: 'Primijeni simetričnost binomnih koeficijenata:',
            latex: `\\binom{${n}}{${k}} = \\binom{${n}}{${n}-${k}} = \\binom{${n}}{${smallK}}`,
          },
          {
            text: 'Izračunaj po definiciji:',
            latex: `\\binom{${n}}{${smallK}} = \\frac{${numTerms}}{${denTerms}} = ${ans}`,
          },
        ],
      };
    }

    case 'q-b4': {
      const a = pick([2, 3]);
      const n = randInt(5, 9);
      const xPow = pick([2, 3]);
      const k = n - xPow;
      const bin = choose(n, k);
      const sign = k % 2 === 0 ? 1 : -1;
      const ans = bin * a ** xPow * sign;
      const expChar = xPow === 2 ? 'x²' : 'x³';
      return {
        ...base,
        id,
        prompt: `Odredi koeficijent uz ${expChar} u razvoju binoma:`,
        promptLatex: `(${a}x - 1)^{${n}}`,
        correctAnswer: String(ans),
        inputPlaceholder: `Npr. ${ans < 0 ? '-120' : '120'}`,
        hint: `Postavi opći član Tₖ₊₁ i izjednači ${n} − k = ${xPow}, pa pazi na predznak (−1)ᵏ.`,
        steps: [
          { text: 'Zapiši opći član razvoja:', latex: `T_{k+1} = \\binom{${n}}{k}(${a}x)^{${n}-k}(-1)^k` },
          { text: `Odredi k iz eksponenta uz x:`, latex: `${n} - k = ${xPow} \\Rightarrow k = ${k}` },
          {
            text: 'Izračunaj koeficijent:',
            latex: `\\binom{${n}}{${k}} \\cdot ${a}^{${xPow}} \\cdot (-1)^{${k}} = ${bin} \\cdot ${a ** xPow} \\cdot (${sign}) = ${ans}`,
          },
        ],
      };
    }

    case 'q-b5': {
      const a = pick([2, 3]);
      const b = pick([2, 3, 4]);
      const n = randInt(5, 8);
      const xPow = pick([2, 3]);
      const k = n - xPow;
      const bin = choose(n, k);
      const powB = (-b) ** k;
      const ans = bin * a ** xPow * powB;
      const expChar = xPow === 2 ? 'x²' : 'x³';
      const distractors = [
        fmtIntHr(-ans),
        fmtIntHr(Math.round(ans / a)),
        fmtIntHr(bin * powB),
        fmtIntHr(ans + bin * (signOf(ans) || 1) * b),
        fmtIntHr(ans - bin * a),
      ];
      const { options, correctAnswer } = makeChoiceOptions(fmtIntHr(ans), distractors);
      return {
        ...base,
        id,
        prompt: `Koji je koeficijent uz ${expChar} u razvoju binoma:`,
        promptLatex: `(${a}x - ${b})^{${n}}`,
        options,
        correctAnswer,
        hint: `Iz ${n} − k = ${xPow} dobiješ k = ${k}. Pomnoži (${n} povrh ${k}) · ${a}^${xPow} · (−${b})^${k}.`,
        steps: [
          { text: 'Opći član razvoja:', latex: `T_{k+1} = \\binom{${n}}{k}(${a}x)^{${n}-k}(-${b})^k` },
          { text: `Za ${expChar} vrijedi ${n} − k = ${xPow} ⇒ k = ${k}.`, latex: `\\binom{${n}}{${k}} = ${bin}` },
          { text: 'Izračunaj potencije:', latex: `${a}^{${xPow}} = ${a ** xPow},\\qquad (-${b})^{${k}} = ${powB}` },
          { text: 'Pomnoži sve faktore:', latex: `${bin} \\cdot ${a ** xPow} \\cdot (${powB}) = ${fmtIntHr(ans).replace(/−/g, '-').replace(/ /g, '\\,')}` },
        ],
      };
    }

    case 'q-b6': {
      const n = randInt(5, 11);
      const ans = 2 ** n;
      return {
        ...base,
        id,
        promptLatex: `(a + b)^{${n}}`,
        correctAnswer: String(ans),
        hint: 'Zbroj svih koeficijenata u n-tom retku Pascalova trokuta jednak je 2ⁿ.',
        steps: [
          { text: 'Primijeni formulu za zbroj retka:', latex: `\\sum_{k=0}^{${n}}\\binom{${n}}{k} = 2^{${n}}` },
          { text: 'Izračunaj potenciju:', latex: `2^{${n}} = ${ans}` },
        ],
      };
    }

    // ───────── 2. KOMPLEKSNI BROJEVI ─────────
    case 'q-k1': {
      const cases = [
        { x: 1, y: 1, zLatex: '1 + i', r: '√2', rLatex: '\\sqrt{2}', phi: 45, quad: '1.' },
        { x: -1, y: 1, zLatex: '-1 + i', r: '√2', rLatex: '\\sqrt{2}', phi: 135, quad: '2.' },
        { x: -1, y: -1, zLatex: '-1 - i', r: '√2', rLatex: '\\sqrt{2}', phi: 225, quad: '3.' },
        { x: 1, y: -1, zLatex: '1 - i', r: '√2', rLatex: '\\sqrt{2}', phi: 315, quad: '4.' },
        { x: 2, y: 2, zLatex: '2 + 2i', r: '2√2', rLatex: '2\\sqrt{2}', phi: 45, quad: '1.' },
        { x: -2, y: 2, zLatex: '-2 + 2i', r: '2√2', rLatex: '2\\sqrt{2}', phi: 135, quad: '2.' },
      ];
      const c = pick(cases);
      const otherAngles = [45, 135, 225, 315].filter((a) => a !== c.phi);
      const correctLabel = `r = ${c.r}, φ = ${c.phi}°`;
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        `r = ${c.r}, φ = ${otherAngles[0]}°`,
        `r = ${c.r}, φ = ${otherAngles[1]}°`,
        `r = ${Math.abs(c.x) * 2}, φ = ${c.phi}°`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `z = ${c.zLatex}`,
        options,
        correctAnswer,
        hint: `Točka (${c.x}, ${c.y}) nalazi se u ${c.quad} kvadrantu Gaussove ravnine.`,
        steps: [
          { text: 'Izračunaj modul:', latex: `r = \\sqrt{(${c.x})^2 + (${c.y})^2} = ${c.rLatex}` },
          { text: `Budući da je točka u ${c.quad} kvadrantu:`, latex: `\\varphi = ${c.phi}^\\circ` },
        ],
      };
    }

    case 'q-k2': {
      const m = randInt(2, 6);
      const signCase = pick([
        { z: `${m} + ${m}i`, phi: 45, quad: '1.' },
        { z: `-${m} + ${m}i`, phi: 135, quad: '2.' },
        { z: `-${m} - ${m}i`, phi: 225, quad: '3.' },
        { z: `${m} - ${m}i`, phi: 315, quad: '4.' },
      ]);
      const wrongPhi = signCase.phi === 45 ? 135 : 45;
      const correctLabel = `${m}√2(cos ${signCase.phi}° + i sin ${signCase.phi}°)`;
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        `${m}(cos ${signCase.phi}° + i sin ${signCase.phi}°)`,
        `${m}√2(cos ${wrongPhi}° + i sin ${wrongPhi}°)`,
        `${m * 2}(cos ${signCase.phi}° + i sin ${signCase.phi}°)`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `z = ${signCase.z}`,
        options,
        correctAnswer,
        hint: `Prvo izračunaj r = √(${m}² + ${m}²) = ${m}√2, a kut očitaj prema ${signCase.quad} kvadrantu.`,
        steps: [
          { text: 'Modul:', latex: `r = \\sqrt{${m * m} + ${m * m}} = \\sqrt{${2 * m * m}} = ${m}\\sqrt{2}` },
          { text: `Argument u ${signCase.quad} kvadrantu:`, latex: `\\varphi = ${signCase.phi}^\\circ` },
          { text: 'Trigonometrijski zapis:', latex: `z = ${m}\\sqrt{2}(\\cos ${signCase.phi}^\\circ + i\\sin ${signCase.phi}^\\circ)` },
        ],
      };
    }

    case 'q-k3': {
      const n = pick([4, 8, 12, 16]);
      const rPow = 2 ** (n / 2);
      const angle = n * 45;
      const modAngle = angle % 360;
      const ans = modAngle === 0 ? rPow : -rPow;
      return {
        ...base,
        id,
        promptLatex: `(1 + i)^{${n}}`,
        correctAnswer: String(ans),
        hint: `Baza ima r = √2 i φ = 45°. Izračunaj (√2)^${n} = 2^${n / 2} i kut ${n} · 45° = ${angle}°.`,
        steps: [
          { text: 'De Moivreova formula:', latex: `(1+i)^{${n}} = (\\sqrt{2})^{${n}}(\\cos ${angle}^\\circ + i\\sin ${angle}^\\circ)` },
          { text: 'Izračunaj modul i svedi kut:', latex: `(\\sqrt{2})^{${n}} = 2^{${n / 2}} = ${rPow},\\quad ${angle}^\\circ \\equiv ${modAngle}^\\circ` },
          { text: 'Konačan rezultat:', latex: `${rPow}(${modAngle === 0 ? '1' : '-1'} + 0i) = ${ans}` },
        ],
      };
    }

    case 'q-k4': {
      const isMinus = Math.random() < 0.4;
      const n = pick([12, 16, 20, 24]);
      const baseAngle = isMinus ? 315 : 45;
      const rPow = 2 ** (n / 2);
      const totalAngle = n * baseAngle;
      const modAngle = totalAngle % 360;
      const ans = modAngle === 0 ? rPow : -rPow;
      const sign = isMinus ? '-' : '+';
      return {
        ...base,
        id,
        promptLatex: `(1 ${sign} i)^{${n}}`,
        correctAnswer: String(ans),
        hint: `Izračunaj (√2)^${n} = 2^${n / 2} i svedi kut ${n} · ${baseAngle}° na [0°, 360°).`,
        steps: [
          { text: 'Trigonometrijski oblik baze:', latex: `1 ${sign} i = \\sqrt{2}(\\cos ${baseAngle}^\\circ + i\\sin ${baseAngle}^\\circ)` },
          { text: 'De Moivreova formula:', latex: `(1 ${sign} i)^{${n}} = ${rPow}(\\cos ${modAngle}^\\circ + i\\sin ${modAngle}^\\circ)` },
          { text: 'Konačan rezultat:', latex: `${rPow}(${modAngle === 0 ? '1' : '-1'} + 0i) = ${ans}` },
        ],
      };
    }

    case 'q-k5': {
      const r1 = randInt(2, 6);
      const r2 = randInt(2, 5);
      const prod = r1 * r2;
      const targetAngle = pick([90, 180, 270, 360]);
      const a1 = randInt(15, 65);
      const a2 = targetAngle - a1;
      const mapResult: Record<number, { label: string; trig: string }> = {
        90: { label: `${prod}i`, trig: '0 + i' },
        180: { label: `−${prod}`, trig: '-1 + 0i' },
        270: { label: `−${prod}i`, trig: '0 - i' },
        360: { label: `${prod}`, trig: '1 + 0i' },
      };
      const correct = mapResult[targetAngle];
      const { options, correctAnswer } = makeChoiceOptions(correct.label, [
        `${prod}`,
        `−${prod}`,
        `${prod}i`,
        `−${prod}i`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `z_1 = ${r1}(\\cos ${a1}^\\circ + i\\sin ${a1}^\\circ),\\quad z_2 = ${r2}(\\cos ${a2}^\\circ + i\\sin ${a2}^\\circ)`,
        options,
        correctAnswer,
        hint: `Pomnoži module (${r1} · ${r2}) i zbroji kutove (${a1}° + ${a2}°).`,
        steps: [
          {
            text: 'Primijeni pravilo množenja:',
            latex: `z_1 z_2 = ${prod}(\\cos ${targetAngle}^\\circ + i\\sin ${targetAngle}^\\circ)`,
          },
          { text: 'Izračunaj algebarski oblik:', latex: `${prod}(${correct.trig}) = ${correct.label.replace(/−/g, '-')}` },
        ],
      };
    }

    case 'q-k6': {
      const r2 = randInt(2, 5);
      const q = randInt(2, 6);
      const r1 = r2 * q;
      const a2 = pick([20, 30, 40, 45, 60]);
      const diff = pick([60, 90, 120, 150, 180]);
      const a1 = a2 + diff;
      const correctLabel = `${q}(cos ${diff}° + i sin ${diff}°)`;
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        `${r1 - r2}(cos ${diff}° + i sin ${diff}°)`,
        `${q}(cos ${a1 + a2}° + i sin ${a1 + a2}°)`,
        `${r1 * r2}(cos ${diff}° + i sin ${diff}°)`,
        `${q + 1}(cos ${diff}° + i sin ${diff}°)`,
        `${q}(cos ${(diff + 90) % 360}° + i sin ${(diff + 90) % 360}°)`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `z_1 = ${r1}(\\cos ${a1}^\\circ + i\\sin ${a1}^\\circ),\\quad z_2 = ${r2}(\\cos ${a2}^\\circ + i\\sin ${a2}^\\circ)`,
        options,
        correctAnswer,
        hint: `Podijeli module (${r1} / ${r2}) i oduzmi kutove (${a1}° − ${a2}°).`,
        steps: [
          { text: 'Podijeli module:', latex: `r = \\frac{${r1}}{${r2}} = ${q}` },
          { text: 'Oduzmi argumente:', latex: `\\varphi = ${a1}^\\circ - ${a2}^\\circ = ${diff}^\\circ` },
          { text: 'Rezultat:', latex: `${q}(\\cos ${diff}^\\circ + i\\sin ${diff}^\\circ)` },
        ],
      };
    }

    // ───────── 3. ARITMETIČKI NIZ ─────────
    case 'q-a1': {
      const a1 = randInt(-6, 12);
      const d = randInt(2, 7);
      const n = randInt(8, 20);
      const ans = a1 + (n - 1) * d;
      return {
        ...base,
        id,
        prompt: `U aritmetičkom nizu je a₁ = ${a1} i d = ${d}. Izračunaj ${n}. član niza:`,
        promptLatex: `a_{${n}} = \\,?`,
        correctAnswer: String(ans),
        hint: `Primijeni formulu aₙ = a₁ + (n − 1)d za n = ${n}.`,
        steps: [
          { text: 'Uvrsti u opći član:', latex: `a_{${n}} = a_1 + ${n - 1}d` },
          { text: 'Izračunaj:', latex: `a_{${n}} = ${a1} + ${n - 1} \\cdot ${d} = ${ans}` },
        ],
      };
    }

    case 'q-a2': {
      const a1 = randInt(1, 10);
      const d = randInt(2, 6);
      const n = pick([8, 10, 12, 14]);
      const ans = (n * (2 * a1 + (n - 1) * d)) / 2;
      return {
        ...base,
        id,
        prompt: `Za aritmetički niz s a₁ = ${a1} i d = ${d} izračunaj zbroj prvih ${n} članova:`,
        promptLatex: `S_{${n}} = \\,?`,
        correctAnswer: String(ans),
        hint: 'Upotrijebi Sₙ = n[2a₁ + (n − 1)d] / 2.',
        steps: [
          { text: `Uvrsti n = ${n}, a₁ = ${a1}, d = ${d}:`, latex: `S_{${n}} = \\frac{${n}\\,[2\\cdot ${a1} + ${n - 1}\\cdot ${d}]}{2}` },
          { text: 'Izračunaj zbroj:', latex: `S_{${n}} = ${n / 2} \\cdot ${2 * a1 + (n - 1) * d} = ${ans}` },
        ],
      };
    }

    case 'q-a3': {
      const d = pick([-3, -2, -1.5, -0.75, 1.5, 2, 3]);
      const a1 = randInt(3, 12);
      const p = 2;
      const q = 5;
      const r = 3;
      const t = 7;
      const sumVal = a1 + (p - 1) * d + a1 + (q - 1) * d;
      const diffVal = (r - t) * d;
      const correctLabel = `d = ${d < 0 ? '−' : ''}${Math.abs(d).toString().replace('.', ',')}`;
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        `d = ${d > 0 ? '−' : ''}${Math.abs(d).toString().replace('.', ',')}`,
        `d = ${d < 0 ? '−' : ''}${(Math.abs(d) * 2).toString().replace('.', ',')}`,
        `d = ${d < 0 ? '−' : ''}${Math.abs(diffVal).toString().replace('.', ',')}`,
      ]);
      const sumStr = sumVal.toString().replace('.', '{,}');
      const diffStr = diffVal.toString().replace('.', '{,}');
      return {
        ...base,
        id,
        promptLatex: `a_${p} + a_${q} = ${sumStr}, \\qquad a_${r} - a_${t} = ${diffStr}`,
        options,
        correctAnswer,
        hint: `Izrazi a_${r} = a₁ + ${r - 1}d i a_${t} = a₁ + ${t - 1}d u drugoj jednadžbi — a₁ se poništi!`,
        steps: [
          { text: 'Zapiši drugu jednadžbu preko a₁ i d:', latex: `(a_1 + ${r - 1}d) - (a_1 + ${t - 1}d) = ${diffStr}` },
          { text: 'Riješi za d:', latex: `${r - t}d = ${diffStr} \\Rightarrow d = ${d.toString().replace('.', '{,}')}` },
        ],
      };
    }

    case 'q-a4': {
      const dAbs = randInt(2, 6);
      const d = -dAbs;
      const a1 = randInt(15, 36);
      // S_n = n[2a1 - dAbs(n-1)] / 2 < 0  =>  2a1 + dAbs < dAbs * n
      const n = Math.floor((2 * a1 + dAbs) / dAbs) + 1;
      const sPrev = ((n - 1) * (2 * a1 + (n - 2) * d)) / 2;
      const sNow = (n * (2 * a1 + (n - 1) * d)) / 2;
      return {
        ...base,
        id,
        prompt: `U aritmetičkom nizu je a₁ = ${a1} i d = −${dAbs}. Koliko najmanje članova treba zbrojiti da zbroj Sₙ postane negativan?`,
        correctAnswer: String(n),
        hint: 'Postavi nejednadžbu Sₙ < 0 i podijeli s n (jer je n > 0).',
        steps: [
          { text: 'Postavi uvjet Sₙ < 0:', latex: `2\\cdot ${a1} + (n-1)(-${dAbs}) < 0` },
          { text: 'Riješi nejednadžbu za n:', latex: `${2 * a1 + dAbs} < ${dAbs}n \\Rightarrow n > ${fmtDecHr((2 * a1 + dAbs) / dAbs).replace(',', '{,}')}` },
          { text: `Prvi prirodni broj je n = ${n}. Provjera: S_${n - 1} = ${sPrev}, S_${n} = ${sNow}.` },
        ],
      };
    }

    case 'q-a5': {
      const dAbs = randInt(3, 7);
      const a1 = randInt(16, 35);
      const count = Math.floor((a1 - 1) / dAbs) + 1;
      const last = a1 - (count - 1) * dAbs;
      const sum = (count * (a1 + last)) / 2;
      return {
        ...base,
        id,
        prompt: `Odredi zbroj svih pozitivnih članova aritmetičkog niza ako je a₁ = ${a1} i d = −${dAbs}.`,
        correctAnswer: String(sum),
        hint: 'Iz uvjeta aₙ > 0 pronađi indeks zadnjeg pozitivnog člana, pa ih zbroji.',
        steps: [
          { text: 'Nađi kada je aₙ > 0:', latex: `${a1} + (n-1)(-${dAbs}) > 0 \\Rightarrow n \\le ${count}` },
          { text: `Zadnji pozitivni član je a_${count} = ${last}.`, latex: `S_{${count}} = \\frac{${count}(${a1} + ${last})}{2} = ${sum}` },
        ],
      };
    }

    case 'q-a6': {
      const x = randInt(6, 12);
      const d = randInt(2, Math.min(5, x - 2));
      const sum3 = 3 * x;
      const prod3 = x * (x - d) * (x + d);
      const largest = x + d;
      return {
        ...base,
        id,
        prompt: `Zbroj triju uzastopnih članova aritmetičkog niza je ${sum3}, a njihov umnožak je ${fmtIntHr(prod3)}. Koliki je najveći od ta tri člana?`,
        correctAnswer: String(largest),
        hint: 'Označi članove s x − d, x, x + d kako bi odmah dobio srednji član x.',
        steps: [
          { text: 'Iz zbroja odredi x:', latex: `(x-d)+x+(x+d) = ${sum3} \\Rightarrow 3x = ${sum3} \\Rightarrow x = ${x}` },
          { text: 'Uvrsti u umnožak:', latex: `${x}(${x * x} - d^2) = ${prod3} \\Rightarrow ${x * x} - d^2 = ${x * x - d * d}` },
          { text: 'Odredi d:', latex: `d^2 = ${d * d} \\Rightarrow d = \\pm ${d}` },
          { text: `Članovi su ${x - d}, ${x}, ${x + d}, pa je najveći član ${largest}.` },
        ],
      };
    }

    // ───────── 4. GEOMETRIJSKI NIZ ─────────
    case 'q-g1': {
      const a1 = randInt(1, 5);
      const q = pick([2, 3, -2]);
      const n = q === 3 ? pick([4, 5]) : pick([5, 6, 7]);
      const ans = a1 * q ** (n - 1);
      return {
        ...base,
        id,
        prompt: `U geometrijskom nizu je a₁ = ${a1} i q = ${q < 0 ? '−' + Math.abs(q) : q}. Izračunaj ${n}. član niza:`,
        promptLatex: `a_{${n}} = \\,?`,
        correctAnswer: String(ans),
        hint: `Upotrijebi aₙ = a₁ · qⁿ⁻¹ za n = ${n}.`,
        steps: [
          { text: 'Uvrsti u opći član:', latex: `a_{${n}} = ${a1} \\cdot (${q})^{${n - 1}}` },
          { text: 'Izračunaj:', latex: `a_{${n}} = ${a1} \\cdot (${q ** (n - 1)}) = ${ans}` },
        ],
      };
    }

    case 'q-g2': {
      const a1 = randInt(1, 4);
      const q = pick([2, 3]);
      const n = q === 3 ? pick([4, 5]) : pick([4, 5, 6]);
      const ans = (a1 * (q ** n - 1)) / (q - 1);
      return {
        ...base,
        id,
        prompt: `Izračunaj zbroj prvih ${n} članova geometrijskog niza ako je a₁ = ${a1} i q = ${q}:`,
        promptLatex: `S_{${n}} = \\,?`,
        correctAnswer: String(ans),
        hint: 'Primijeni formulu Sₙ = a₁(qⁿ − 1)/(q − 1).',
        steps: [
          { text: 'Uvrsti zadane vrijednosti:', latex: `S_{${n}} = ${a1}\\cdot\\frac{${q}^{${n}} - 1}{${q} - 1} = ${a1}\\cdot\\frac{${q ** n - 1}}{${q - 1}}` },
          { text: 'Izračunaj:', latex: `S_{${n}} = ${ans}` },
        ],
      };
    }

    case 'q-g3': {
      const m = randInt(1, 4);
      let p = randInt(m + 2, m + 6);
      const b = m * m;
      const c = p * p;
      const root = m * p;
      const { options, correctAnswer } = makeChoiceOptions(`a = ${root} ili a = −${root}`, [
        `Samo a = ${root}`,
        `a = ${(b + c) / 2}`,
        `a = ${b * c} ili a = −${b * c}`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `${b},\\quad a,\\quad ${c}`,
        options,
        correctAnswer,
        hint: `Koristi geometrijsku sredinu a² = ${b} · ${c} i ne zaboravi oba predznaka (±)!`,
        steps: [
          { text: 'Postavi svojstvo geometrijske sredine:', latex: `a^2 = ${b} \\cdot ${c} = ${b * c}` },
          { text: 'Korjenuj (oba predznaka):', latex: `a = \\pm\\sqrt{${b * c}} = \\pm ${root}` },
        ],
      };
    }

    case 'q-g4': {
      const k = pick([2, 3, 5]);
      const m = randInt(3, 6);
      const p = m + pick([2, 3]);
      const b = k * m * m;
      const c = k * p * p;
      const root = k * m * p;
      const { options, correctAnswer } = makeChoiceOptions(`a = ${root} ili a = −${root}`, [
        `Samo a = ${root}`,
        `a = ${Math.round((b + c) / 2)}`,
        `a = ${root - k} ili a = −${root - k}`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `${b},\\quad a,\\quad ${c}`,
        options,
        correctAnswer,
        hint: `Rastavi ${b} = ${k}·${m * m} i ${c} = ${k}·${p * p} da lakše izvadiš drugi korijen.`,
        steps: [
          { text: 'Postavi geometrijsku sredinu:', latex: `a^2 = ${b} \\cdot ${c} = ${k * k} \\cdot ${m * m} \\cdot ${p * p}` },
          { text: 'Korjenuj svaki faktor posebno:', latex: `a = \\pm(${k}\\cdot ${m}\\cdot ${p}) = \\pm ${root}` },
        ],
      };
    }

    case 'q-g5': {
      const q = pick([2, 3, 4, -2, -3]);
      const a1 = randInt(1, 3);
      const rhs2 = a1 * (q * q - 1);
      const rhs1 = rhs2 * q ** 3;
      const correctLabel = `q = ${q < 0 ? '−' + Math.abs(q) : q}`;
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        `q = ${q > 0 ? '−' + q : Math.abs(q)}`,
        `q = ${q * q}`,
        `q = ${q + 1}`,
      ]);
      return {
        ...base,
        id,
        promptLatex: `a_6 - a_4 = ${rhs1}, \\qquad a_3 - a_1 = ${rhs2}`,
        options,
        correctAnswer,
        hint: 'Izluči a₁q³ iz prve i a₁ iz druge jednadžbe, pa ih podijeli.',
        steps: [
          { text: 'Izrazi preko a₁ i q:', latex: `a_1 q^3(q^2 - 1) = ${rhs1},\\qquad a_1(q^2 - 1) = ${rhs2}` },
          { text: 'Podijeli prvu jednadžbu drugom:', latex: `q^3 = \\frac{${rhs1}}{${rhs2}} = ${q ** 3}` },
          { text: 'Treći korijen daje:', latex: `q = \\sqrt[3]{${q ** 3}} = ${q}` },
        ],
      };
    }

    case 'q-g6': {
      const start = pick([10000, 15000, 20000, 24000, 30000]);
      const half = start / 2;
      const p = pick([10, 15, 20, 25, 30]);
      const q = 1 - p / 100;
      let years = 0;
      while (start * q ** years >= half) {
        years += 1;
      }
      const prevVal = Math.round(start * q ** (years - 1));
      const nowVal = Math.round(start * q ** years);
      const qStr = fmtDecHr(q, 2).replace(',', '{,}');
      return {
        ...base,
        id,
        prompt: `Automobil vrijedi ${fmtIntHr(start)} € i svake godine gubi ${p}% vrijednosti. Nakon koliko će punih godina vrijediti manje od ${fmtIntHr(half)} €?`,
        correctAnswer: String(years),
        hint: `Faktor promjene je q = 1 − ${fmtDecHr(p / 100)} = ${fmtDecHr(q)}. Riješi ${fmtDecHr(q)}ⁿ < 0,5.`,
        steps: [
          { text: 'Postavi nejednadžbu:', latex: `${start} \\cdot ${qStr}^n < ${half} \\Rightarrow ${qStr}^n < 0{,}5` },
          { text: 'Logaritmiraj (log q < 0 okreće znak):', latex: `n > \\frac{\\log 0{,}5}{\\log ${qStr}} \\approx ${fmtDecHr(Math.log(0.5) / Math.log(q)).replace(',', '{,}')}` },
          { text: `Provjera: nakon ${years - 1} god. vrijedi ${fmtIntHr(prevVal)} €, a nakon ${years} god. ${fmtIntHr(nowVal)} €. Odgovor: ${years}.` },
        ],
      };
    }

    // ───────── 5. LIMESI I GEOMETRIJSKI RED ─────────
    case 'q-l1': {
      const d = randInt(2, 5);
      const ratio = randInt(2, 6);
      const a = d * ratio;
      const b = randInt(1, 9);
      const c = randInt(1, 9);
      const e = randInt(1, 8);
      const f = randInt(1, 8);
      return {
        ...base,
        id,
        promptLatex: `\\lim_{n\\to\\infty} \\frac{${a}n^2 - ${b}n + ${c}}{${d}n^2 + ${e}n - ${f}}`,
        correctAnswer: String(ratio),
        hint: 'Isti je stupanj brojnika i nazivnika (n²). Podijeli vodeće koeficijente.',
        steps: [
          { text: 'Podijeli brojnik i nazivnik s n²:', latex: `\\lim_{n\\to\\infty} \\frac{${a} - \\frac{${b}}{n} + \\frac{${c}}{n^2}}{${d} + \\frac{${e}}{n} - \\frac{${f}}{n^2}}` },
          { text: 'Izračunaj omjer vodećih koeficijenata:', latex: `\\frac{${a}}{${d}} = ${ratio}` },
        ],
      };
    }

    case 'q-l2': {
      const a = randInt(2, 12);
      const b = randInt(1, 9);
      const c = randInt(2, 7);
      const d = randInt(1, 8);
      const e = randInt(1, 6);
      return {
        ...base,
        id,
        promptLatex: `\\lim_{n\\to\\infty} \\frac{${a}n + ${b}}{${c}n^2 - ${d}n + ${e}}`,
        correctAnswer: '0',
        hint: 'Veći je stupanj u nazivniku (n² > n). Podijeli sve s n².',
        steps: [
          { text: 'Podijeli brojnik i nazivnik s n²:', latex: `\\lim_{n\\to\\infty} \\frac{\\frac{${a}}{n} + \\frac{${b}}{n^2}}{${c} - \\frac{${d}}{n} + \\frac{${e}}{n^2}}` },
          { text: 'Granična vrijednost:', latex: `\\frac{0 + 0}{${c} - 0 + 0} = 0` },
        ],
      };
    }

    case 'q-l3': {
      const isNeg = Math.random() < 0.45;
      const a = randInt(2, 8);
      const b = randInt(1, 7);
      const c = randInt(2, 5);
      const d = randInt(1, 9);
      const correctLabel = isNeg ? '−∞ (niz divergira)' : '+∞ (niz divergira)';
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        '0',
        fmtFrac(a, c),
        isNeg ? '+∞ (niz divergira)' : '−∞ (niz divergira)',
      ]);
      const sign = isNeg ? '-' : '';
      return {
        ...base,
        id,
        promptLatex: `\\lim_{n\\to\\infty} \\frac{${sign}${a}n^3 + ${b}n}{${c}n^2 + ${d}}`,
        options,
        correctAnswer,
        hint: 'Veći je stupanj u brojniku (n³ > n²) — pogledaj predznak vodećeg člana!',
        steps: [
          { text: 'Podijeli brojnik i nazivnik s n²:', latex: `\\lim_{n\\to\\infty} \\frac{${sign}${a}n + \\frac{${b}}{n}}{${c} + \\frac{${d}}{n^2}}` },
          { text: `Brojnik teži u ${isNeg ? '−∞' : '+∞'}, a nazivnik u ${c}:`, latex: `\\lim_{n\\to\\infty} a_n = ${sign}\\infty` },
        ],
      };
    }

    case 'q-l4': {
      const k = pick([2, 3, 4, 5]);
      const isAlt = Math.random() < 0.65;
      const qNum = isAlt ? -1 : 1;
      // S = 1 / (1 - qNum/k) = k / (k - qNum)
      const [sn, sd] = simplifyFrac(k, k - qNum);
      const correctLabel = fmtFrac(sn, sd);
      const wrong1 = fmtFrac(k, k + qNum);
      const wrong2 = fmtFrac(k - qNum, k);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        wrong1,
        wrong2,
        'Red divergira',
      ]);
      const seriesLatex = isAlt
        ? `1 - \\frac{1}{${k}} + \\frac{1}{${k * k}} - \\frac{1}{${k ** 3}} + \\dots`
        : `1 + \\frac{1}{${k}} + \\frac{1}{${k * k}} + \\frac{1}{${k ** 3}} + \\dots`;
      return {
        ...base,
        id,
        promptLatex: seriesLatex,
        options,
        correctAnswer,
        hint: `Prvi član je a₁ = 1, a količnik je q = ${isAlt ? '−' : ''}1/${k}. Uvrsti u S = a₁/(1 − q).`,
        steps: [
          { text: 'Odredi a₁ i q (uvjet |q| < 1 vrijedi):', latex: `a_1 = 1,\\qquad q = ${isAlt ? '-' : ''}\\frac{1}{${k}}` },
          { text: 'Izračunaj sumu reda:', latex: `S = \\frac{1}{1 - \\left(${isAlt ? '-' : ''}\\frac{1}{${k}}\\right)} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    case 'q-l5':
    case 'q-l6': {
      const periods = base.id === 'q-l5' ? [18, 27, 36, 45, 63, 72] : [12, 24, 33, 48, 54, 66, 81];
      const period = pick(periods);
      const [sn, sd] = simplifyFrac(period, 99);
      const correctLabel = fmtFrac(sn, sd);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        fmtFrac(period, 100),
        fmtFrac(sn + 1, sd + 2),
        fmtFrac(sn, sd + 1),
      ]);
      const pStr = String(period).padStart(2, '0');
      const g = gcd(period, 99);
      return {
        ...base,
        id,
        promptLatex: `0{,}${pStr}${pStr}${pStr}\\dots = 0{,}\\overline{${pStr}}`,
        options,
        correctAnswer,
        hint: `Zapiši kao geometrijski red s a₁ = 0,${pStr} i q = 0,01 pa skrati ${period}/99.`,
        steps: [
          { text: 'Odredi a₁ i q:', latex: `a_1 = 0{,}${pStr},\\qquad q = 0{,}01` },
          { text: 'Izračunaj sumu reda:', latex: `S = \\frac{0{,}${pStr}}{1 - 0{,}01} = \\frac{${period}}{99}` },
          { text: g > 1 ? `Skrati razlomak s ${g}:` : 'Razlomak je već skraćen:', latex: `\\frac{${period}}{99} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    // ───────── 6. SKUPOVI I KOMBINATORIKA ─────────
    case 'q-s1': {
      let total = 30;
      let both = 5;
      let onlyA = 8;
      let onlyB = 7;
      let neither = 10;
      for (let attempt = 0; attempt < 25; attempt++) {
        total = randInt(26, 36);
        both = randInt(4, 10);
        onlyA = randInt(6, 12);
        onlyB = randInt(5, 11);
        neither = total - (onlyA + onlyB + both);
        if (neither >= 1) break;
      }
      if (neither < 1) {
        total = onlyA + onlyB + both + randInt(2, 6);
        neither = total - (onlyA + onlyB + both);
      }
      const aCount = onlyA + both;
      const bCount = onlyB + both;
      return {
        ...base,
        id,
        prompt: `U razredu od ${total} učenika, ${aCount} trenira nogomet, ${bCount} košarku, a ${both} trenira oba sporta. Koliko učenika ne trenira nijedan od ta dva sporta?`,
        correctAnswer: String(neither),
        hint: 'Prvo izračunaj |A ∪ B| = |A| + |B| − |A ∩ B|.',
        steps: [
          { text: 'Učenici koji treniraju barem jedan sport:', latex: `|A \\cup B| = ${aCount} + ${bCount} - ${both} = ${aCount + bCount - both}` },
          { text: 'Oduzmi od ukupnog broja učenika:', latex: `${total} - ${aCount + bCount - both} = ${neither}` },
        ],
      };
    }

    case 'q-s2': {
      const word = pick(['ZIMA', 'MORE', 'KRUH', 'SPLIT', 'OBLAK', 'SUNCE', 'TORBA', 'SLIKA']);
      const len = word.length;
      const ans = factorial(len);
      return {
        ...base,
        id,
        prompt: `Na koliko različitih načina možemo složiti sva slova riječi ${word}?`,
        correctAnswer: String(ans),
        hint: `Riječ ${word} ima ${len} različitih slova — koristi P_${len} = ${len}!.`,
        steps: [
          { text: `Broj različitih slova je ${len}.`, latex: `P_${len} = ${len}! = ${ans}` },
        ],
      };
    }

    case 'q-s3': {
      const word = pick(['BARABA', 'MATURA', 'MAMA', 'BANANA', 'KAKAO', 'ANANAS', 'TATAR']);
      const counts = new Map<string, number>();
      for (const ch of word) counts.set(ch, (counts.get(ch) ?? 0) + 1);
      const repeats = [...counts.entries()].filter(([, c]) => c > 1);
      const den = repeats.reduce((acc, [, c]) => acc * factorial(c), 1);
      const ans = factorial(word.length) / den;
      const denLatex = repeats.map(([, c]) => `${c}!`).join('\\,');
      const countSummary = [...counts.entries()].map(([ch, c]) => `${ch}: ${c}`).join(',\\quad ');
      return {
        ...base,
        id,
        prompt: `Koliko se različitih riječi (sa ili bez smisla) može složiti od svih slova riječi ${word}?`,
        correctAnswer: String(ans),
        hint: 'Koristi permutacije s ponavljanjem: n! / (k₁! · k₂! · …).',
        steps: [
          { text: `Prebroji slova (ukupno ${word.length}):`, latex: countSummary },
          {
            text: 'Primijeni formulu za permutacije s ponavljanjem:',
            latex: `P = \\frac{${word.length}!}{${denLatex}} = \\frac{${factorial(word.length)}}{${den}} = ${ans}`,
          },
        ],
      };
    }

    case 'q-s4': {
      const n = randInt(6, 15);
      const ans = n * (n - 1);
      return {
        ...base,
        id,
        prompt: `Od ${n} učenika treba odabrati predsjednika i blagajnika (različite uloge). Na koliko je to načina moguće?`,
        correctAnswer: String(ans),
        hint: 'Uloge su različite, pa je redoslijed BITAN — varijacije bez ponavljanja.',
        steps: [
          { text: 'Izračunaj varijacije:', latex: `V_{${n}}^2 = ${n} \\cdot ${n - 1} = ${ans}` },
        ],
      };
    }

    case 'q-s5': {
      const n = randInt(6, 15);
      const ans = choose(n, 2);
      return {
        ...base,
        id,
        prompt: `Od ${n} učenika treba odabrati 2 ravnopravna predstavnika razreda. Na koliko je to načina moguće?`,
        correctAnswer: String(ans),
        hint: 'Predstavnici su ravnopravni pa redoslijed NIJE bitan — kombinacije.',
        steps: [
          { text: 'Izračunaj kombinacije:', latex: `C_{${n}}^2 = \\binom{${n}}{2} = \\frac{${n} \\cdot ${n - 1}}{2} = ${ans}` },
        ],
      };
    }

    case 'q-s6': {
      const n = randInt(5, 12);
      const names: Record<number, string> = {
        5: 'peterokuta',
        6: 'šesterokuta',
        7: 'sedmerokuta',
        8: 'osmerokuta',
        9: 'deveterokuta',
        10: 'deseterokuta',
        11: 'jedanaesterokuta',
        12: 'dvanaesterokuta',
      };
      const ans = choose(n, 3);
      return {
        ...base,
        id,
        prompt: `Koliko različitih trokuta određuju vrhovi pravilnog ${names[n]} (${n} vrhova)?`,
        correctAnswer: String(ans),
        hint: `Za trokut biraš 3 od ${n} vrhova, a redoslijed nije bitan.`,
        steps: [
          { text: 'Primijeni kombinacije:', latex: `C_{${n}}^3 = \\binom{${n}}{3} = \\frac{${n}\\cdot ${n - 1}\\cdot ${n - 2}}{6} = ${ans}` },
        ],
      };
    }

    // ───────── 7. VJEROJATNOST ─────────
    case 'q-v1': {
      const task = pick([
        { text: 'strogo veći od 4', fav: [5, 6] },
        { text: 'strogo veći od 3', fav: [4, 5, 6] },
        { text: 'strogo manji od 3', fav: [1, 2] },
        { text: 'djeljiv s 3', fav: [3, 6] },
        { text: 'paran', fav: [2, 4, 6] },
      ]);
      const [sn, sd] = simplifyFrac(task.fav.length, 6);
      const correctLabel = fmtFrac(sn, sd);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, ['1/6', '1/3', '1/2', '2/3']);
      return {
        ...base,
        id,
        prompt: `Bacamo jednu poštenu igraću kocku. Kolika je vjerojatnost da padne broj ${task.text}?`,
        options,
        correctAnswer,
        hint: `Prebroji koliko brojeva iz skupa {1, 2, 3, 4, 5, 6} zadovoljava uvjet.`,
        steps: [
          { text: 'Povoljni ishodi:', latex: `A = \\{${task.fav.join(',')}\\},\\quad |A| = ${task.fav.length}` },
          { text: 'Klasična vjerojatnost:', latex: `P(A) = \\frac{${task.fav.length}}{6} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    case 'q-v2': {
      const task = pick([
        { text: 'na obje kocke padne isti broj', count: 6, note: 'Parovi (1,1), (2,2), …, (6,6).' },
        { text: 'na obje kocke padne paran broj', count: 9, note: '3 parna izbora na prvoj · 3 na drugoj = 9.' },
        { text: 'na obje kocke padne broj veći ili jednak 5', count: 4, note: 'Parovi (5,5), (5,6), (6,5), (6,6).' },
        { text: 'na obje kocke padne broj manji od 4', count: 9, note: '3 izbora {1,2,3} na svakoj kocki.' },
      ]);
      const [sn, sd] = simplifyFrac(task.count, 36);
      const correctLabel = fmtFrac(sn, sd);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, ['1/36', '1/6', '1/4', '1/9', '1/3']);
      return {
        ...base,
        id,
        prompt: `Bacamo dvije poštene kocke. Kolika je vjerojatnost da ${task.text}?`,
        options,
        correctAnswer,
        hint: 'Svih uređenih parova ima 6 · 6 = 36.',
        steps: [
          { text: task.note, latex: `|\\Omega| = 36,\\qquad |A| = ${task.count}` },
          { text: 'Izračunaj i skrati razlomak:', latex: `P(A) = \\frac{${task.count}}{36} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    case 'q-v3': {
      const targetSum = randInt(4, 10);
      const pairs: string[] = [];
      for (let i = 1; i <= 6; i++) {
        for (let j = 1; j <= 6; j++) {
          if (i + j === targetSum) pairs.push(`(${i},${j})`);
        }
      }
      const [sn, sd] = simplifyFrac(pairs.length, 36);
      const correctLabel = fmtFrac(sn, sd);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        '1/6',
        '5/36',
        '1/9',
        '1/12',
        '7/36',
        '1/18',
      ]);
      return {
        ...base,
        id,
        prompt: `Bacamo dvije poštene kocke. Kolika je vjerojatnost da je zbroj dobivenih brojeva jednak ${targetSum}?`,
        options,
        correctAnswer,
        hint: `Popiši sve uređene parove (x, y) takve da je x + y = ${targetSum}.`,
        steps: [
          { text: 'Povoljni uređeni parovi:', latex: `A = \\{${pairs.join(',')}\\}` },
          { text: 'Vjerojatnost:', latex: `P(A) = \\frac{${pairs.length}}{36} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    case 'q-v4': {
      const task = pick([
        { label: 'paran', predicate: (i: number, j: number) => (i * j) % 2 === 0, note: 'Umnožak je neparan samo kad su oba broja neparna (3·3 = 9).' },
        { label: 'neparan', predicate: (i: number, j: number) => (i * j) % 2 === 1, note: 'Oba broja moraju biti iz {1, 3, 5}.' },
        { label: 'djeljiv sa 6', predicate: (i: number, j: number) => (i * j) % 6 === 0, note: 'Broji sve uređene parove čiji je umnožak višekratnik broja 6.' },
      ]);
      let fav = 0;
      for (let i = 1; i <= 6; i++) {
        for (let j = 1; j <= 6; j++) {
          if (task.predicate(i, j)) fav += 1;
        }
      }
      const [sn, sd] = simplifyFrac(fav, 36);
      const correctLabel = fmtFrac(sn, sd);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, ['1/4', '1/2', '5/12', '3/4', '2/3']);
      return {
        ...base,
        id,
        prompt: `Bacamo dvije poštene kocke. Kolika je vjerojatnost da je umnožak dobivenih brojeva ${task.label}?`,
        options,
        correctAnswer,
        hint: task.note,
        steps: [
          { text: task.note, latex: `|A| = ${fav},\\qquad |\\Omega| = 36` },
          { text: 'Vjerojatnost:', latex: `P(A) = \\frac{${fav}}{36} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    case 'q-v5': {
      const task = pick([
        { text: 'asa ILI srce', a: 4, b: 13, inter: 1 },
        { text: 'kralja ILI pika', a: 4, b: 13, inter: 1 },
        { text: 'damu ILI karo', a: 4, b: 13, inter: 1 },
        { text: 'sliku (J, Q, K) ILI tref', a: 12, b: 13, inter: 3 },
      ]);
      const union = task.a + task.b - task.inter;
      const [sn, sd] = simplifyFrac(union, 52);
      const correctLabel = fmtFrac(sn, sd);
      const { options, correctAnswer } = makeChoiceOptions(correctLabel, [
        `${task.a + task.b}/52`,
        '1/4',
        '1/13',
        fmtFrac(union - 2, 52),
      ]);
      return {
        ...base,
        id,
        prompt: `Iz standardnog špila od 52 karte slučajno izvlačimo jednu kartu. Kolika je vjerojatnost da izvučemo ${task.text}?`,
        options,
        correctAnswer,
        hint: 'Pazi na presjek: |A ∪ B| = |A| + |B| − |A ∩ B|.',
        steps: [
          { text: 'Broj povoljnih karata:', latex: `|A \\cup B| = ${task.a} + ${task.b} - ${task.inter} = ${union}` },
          { text: 'Vjerojatnost:', latex: `P(A \\cup B) = \\frac{${union}}{52} = ${fmtFracLatex(sn, sd)}` },
        ],
      };
    }

    case 'q-v6': {
      const pHundredths = randInt(1, 18) * 5; // 0.05 .. 0.90
      const pA = pHundredths / 100;
      const pComp = (100 - pHundredths) / 100;
      const pAStr = fmtDecHr(pA);
      const pCompStr = fmtDecHr(pComp);
      return {
        ...base,
        id,
        prompt: `Ako je vjerojatnost događaja A jednaka P(A) = ${pAStr}, kolika je vjerojatnost suprotnog događaja Ā?`,
        correctAnswer: pCompStr,
        acceptedAnswers: [pCompStr, pComp.toFixed(2)],
        inputPlaceholder: `Npr. ${pCompStr}`,
        hint: 'Vrijedi pravilo P(Ā) = 1 − P(A).',
        steps: [
          { text: 'Primijeni formulu za suprotni događaj:', latex: `P(\\bar{A}) = 1 - ${pAStr.replace(',', '{,}')} = ${pCompStr.replace(',', '{,}')}` },
        ],
      };
    }

    default:
      return base;
  }
}

function signOf(n: number): number {
  return n < 0 ? -1 : n > 0 ? 1 : 0;
}

/**
 * Generates a fresh, mathematically verified problem of the exact same type.
 * Retries up to 8 times if the generated prompt happens to match the previous one.
 */
export function generateSimilarQuestion(
  base: QuizQuestion,
  variantIndex: number,
  previousLatex?: string,
  previousPrompt?: string
): QuizQuestion {
  let candidate = generateQuestionVariant(base, variantIndex);
  for (let i = 0; i < 8; i++) {
    const samePrompt = candidate.prompt === previousPrompt;
    const sameLatex = (candidate.promptLatex ?? '') === (previousLatex ?? '');
    if (!samePrompt || !sameLatex) {
      return candidate;
    }
    candidate = generateQuestionVariant(base, variantIndex);
  }
  return candidate;
}
