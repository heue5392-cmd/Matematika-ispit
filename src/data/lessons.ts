import type { LessonContent, UnitId } from '../types/math';

export const LESSONS: Record<UnitId, LessonContent> = {
  binom: {
    unitId: 'binom',
    summary:
      'Nauči razlikovati algebarske izraze po broju članova, sigurno skraćivati faktorijele te brzo pronaći bilo koji član u razvoju binoma.',
    keyTakeaway:
      'Za traženi član s određenom potencijom x uvijek prvo napiši opći član Tₖ₊₁, odvoji brojeve od x-a i tek onda riješi jednadžbu za k.',
    blocks: [
      {
        heading: 'Monom, binom, trinom i polinom',
        body: 'Broj članova određuje se nakon što se izraz sredi i zbroje istovrsni članovi. Članove međusobno odvajaju znakovi + i −.',
        comparisons: [
          {
            label: 'Monom',
            description: 'Algebarski izraz s točno jednim članom (umnožak broja i potencija varijabli).',
            example: '5x^3y',
          },
          {
            label: 'Binom',
            description: 'Zbroj ili razlika dvaju monoma (2 člana).',
            example: '2x - 3',
          },
          {
            label: 'Trinom',
            description: 'Izraz od točno tri člana.',
            example: 'x^2 + 4x - 5',
          },
          {
            label: 'Polinom',
            description: 'Opći naziv za zbroj više monoma s nenegativnim cjelobrojnim eksponentima.',
            example: 'x^4 - 2x^2 + x + 7',
          },
        ],
      },
      {
        heading: 'Faktorijeli i binomni koeficijenti',
        body: 'Faktorijel prirodnog broja n umnožak je svih prirodnih brojeva od 1 do n. Posebno zapamti da je po definiciji 0! = 1. Kod skraćivanja veći faktorijel uvijek rastavi do manjeg.',
        math: 'n! = n \\cdot (n-1)! \\qquad \\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}',
        comparisons: [
          {
            label: 'Rubne vrijednosti',
            formula: '\\binom{n}{0} = \\binom{n}{n} = 1',
            description: 'Na početku i na kraju svakog retka Pascalova trokuta uvijek je 1.',
          },
          {
            label: 'Drugi element retka',
            formula: '\\binom{n}{1} = \\binom{n}{n-1} = n',
            description: 'Broj načina da odaberemo 1 element od n.',
          },
          {
            label: 'Simetričnost',
            formula: '\\binom{n}{k} = \\binom{n}{n-k}',
            description: 'Znatno skraćuje računanje kad je k veće od n/2 (npr. 10 povrh 8 = 10 povrh 2).',
          },
        ],
        example: {
          prompt: 'Pojednostavi izraz (12! − 11!) / 10!.',
          solution:
            '\\frac{12 \\cdot 11 \\cdot 10! - 11 \\cdot 10!}{10!} = \\frac{10!\\,(132 - 11)}{10!} = 121',
        },
      },
      {
        heading: 'Binomni poučak, Pascalov trokut i predznak',
        body: 'Svaki redak Pascalova trokuta sadrži binomne koeficijente za određeni n, a zbroj svih koeficijenata u n-tom retku iznosi 2ⁿ (uvrštimo a = 1, b = 1).',
        math: '(a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k \\qquad T_{k+1} = \\binom{n}{k} a^{n-k} b^k',
        note: 'Česta zamka na ispitu: zapamti pravilo za predznak (−1) na potenciju. Neparna potencija daje minus: (−1)^(2k−1) = −1. Parna potencija daje plus: (−1)^(2k) = 1.',
        example: {
          prompt: 'Nađi koeficijent uz x^3 u razvoju (2x − 1)^5.',
          solution:
            'T_{k+1} = \\binom{5}{k}(2x)^{5-k}(-1)^k \\Rightarrow 5 - k = 3 \\Rightarrow k = 2.\\\\ \\binom{5}{2} \\cdot 2^3 \\cdot (-1)^2 = 10 \\cdot 8 \\cdot 1 = 80.',
        },
      },
    ],
  },
  kompleksni: {
    unitId: 'kompleksni',
    summary:
      'Trigonometrijski prikaz povezuje algebarski zapis z = x + yi s duljinom radijvektora r i kutom φ u Gaussovoj ravnini.',
    keyTakeaway:
      'Prije nego što pročitaš kut φ, uvijek provjeri u kojem se kvadrantu nalazi točka (x, y) u Gaussovoj ravnini — to određuje točne predznake sin φ i cos φ.',
    blocks: [
      {
        heading: 'Gaussova ravnina i polarne koordinate',
        body: 'Svaki kompleksni broj z = x + yi prikazujemo kao točku (x, y) u Gaussovoj ravnini. Realni dio x je na vodoravnoj osi, a imaginarni dio y na okomitoj osi.',
        comparisons: [
          {
            label: 'Modul r = |z|',
            formula: 'r = \\sqrt{x^2 + y^2}',
            description: 'Udaljenost točke (x, y) od ishodišta. Uvijek je r ≥ 0.',
          },
          {
            label: 'Argument φ',
            formula: '\\cos\\varphi = \\frac{x}{r},\\; \\sin\\varphi = \\frac{y}{r}',
            description: 'Kut između pozitivnog dijela realne osi i vektora broja z (najčešće 0° ≤ φ < 360° ili [0, 2π)).',
          },
          {
            label: 'Trigonometrijski zapis',
            formula: 'z = r(\\cos\\varphi + i\\sin\\varphi)',
            description: 'Kompaktan zapis idealan za množenje, dijeljenje i visoke potencije.',
          },
        ],
      },
      {
        heading: 'Množenje, dijeljenje i De Moivreova formula',
        body: 'U trigonometrijskom obliku nema raspisivanja zagrada: module množimo ili dijelimo, a kutove zbrajamo ili oduzimamo.',
        math: 'z_1 \\cdot z_2 = r_1 r_2\\bigl(\\cos(\\varphi_1+\\varphi_2) + i\\sin(\\varphi_1+\\varphi_2)\\bigr)',
        comparisons: [
          {
            label: 'Dijeljenje',
            formula: '\\frac{z_1}{z_2} = \\frac{r_1}{r_2}\\bigl(\\cos(\\varphi_1-\\varphi_2) + i\\sin(\\varphi_1-\\varphi_2)\\bigr)',
            description: 'Module dijelimo, argumente oduzimamo.',
          },
          {
            label: 'De Moivreova formula',
            formula: 'z^n = r^n(\\cos n\\varphi + i\\sin n\\varphi)',
            description: 'Modul se potencira s n, a kut se množi s n.',
          },
        ],
        note: 'Kada dobiješ veliki kut nφ (npr. 360° ili 900°), oduzimaj višekratnike od 360° (odnosno 2π) dok ne dobiješ kut u prvom krugu.',
        example: {
          prompt: 'Izračunaj (1 + i)^8 koristeći De Moivreovu formulu.',
          solution:
            'r = \\sqrt{1^2+1^2} = \\sqrt{2},\\; \\varphi = 45^\\circ.\\\\ (1+i)^8 = (\\sqrt{2})^8(\\cos 360^\\circ + i\\sin 360^\\circ) = 16(1 + 0) = 16.',
        },
      },
    ],
  },
  aritmeticki: {
    unitId: 'aritmeticki',
    summary:
      'U aritmetičkom nizu razlika svaka dva susjedna člana je stalna i zove se diferencija d. Niz raste za d ako je d > 0, a pada ako je d < 0.',
    keyTakeaway:
      'Kad zadatak spominje tri uzastopna člana čiji je zbroj poznat, označi ih s x − d, x, x + d jer se tada diferencija d odmah poništi.',
    blocks: [
      {
        heading: 'Opći član, sredina i zbroj',
        body: 'Svaki član dobijemo tako da prvom članu a₁ pribrojimo (n − 1) puta diferenciju d. Ako zbrojimo prvi i zadnji član, drugi i pretposljednji itd., uvijek dobijemo isti zbroj.',
        math: 'a_n = a_1 + (n-1)d \\qquad S_n = \\frac{n(a_1 + a_n)}{2} = \\frac{n\\,[2a_1 + (n-1)d]}{2}',
        comparisons: [
          {
            label: 'Aritmetička sredina',
            formula: 'a_n = \\frac{a_{n-1} + a_{n+1}}{2}',
            description: 'Svaki unutarnji član jednak je prosjeku svojih dvaju susjeda.',
          },
          {
            label: 'Tri uzastopna člana',
            formula: 'x - d,\\; x,\\; x + d',
            description: 'Zbroj im je odmah 3x, što drastično pojednostavljuje sustave jednadžbi.',
          },
        ],
      },
      {
        heading: 'Sustavi i uvjetni zbrojevi',
        body: 'Kod sustava jednadžbi (npr. a₂ + a₅ = 17, a₃ − a₇ = 3) svaki član pretvori u izraz s a₁ i d. Kada se traži zbroj svih pozitivnih članova, prvo iz uvjeta aₙ > 0 pronađi zadnji pozitivni indeks n.',
        note: 'Razlikuj aritmetički niz (stalno pribrajanje +d) od geometrijskog niza (stalno množenje ·q).',
        example: {
          prompt: 'Za niz s a₁ = 15 i d = −4 odredi zbroj svih pozitivnih članova.',
          solution:
            '15 + (n-1)(-4) > 0 \\Rightarrow 19 > 4n \\Rightarrow n \\le 4.\\\\ a_4 = 3,\\; S_4 = \\frac{4(15+3)}{2} = 36.',
        },
      },
      {
        heading: 'Tekstualni zadaci (gibanje i proizvodnja)',
        body: 'Tijelo koje svake sekunde prijeđe za isti iznos veći put, ili tiskara koja svakog dana otisne fiksni broj primjeraka više, opisani su aritmetičkim nizom. Ukupni prijeđeni put ili ukupna količina je zbroj Sₙ.',
      },
    ],
  },
  geometrijski: {
    unitId: 'geometrijski',
    summary:
      'U geometrijskom nizu svaki se idući član dobiva množenjem prethodnog sa stalnim brojem q (količnikom). Kod negativnog q predznaci članova se naizmjenično mijenjaju.',
    keyTakeaway:
      'Kod traženja srednjeg člana iz jednadžbe a² = b·c nikada ne zaboravi oba rješenja: pozitivno i negativno (±)!',
    blocks: [
      {
        heading: 'Opći član, zbroj i alternirajući niz',
        body: 'Ako je q > 1, pozitivni članovi brzo rastu; ako je 0 < q < 1, smanjuju se prema nuli; ako je q < 0, niz je alternirajući (plus, minus, plus, minus).',
        math: 'a_n = a_1 \\cdot q^{n-1} \\qquad S_n = a_1 \\frac{q^n - 1}{q - 1} = a_1 \\frac{1 - q^n}{1 - q}\\quad (q \\ne 1)',
        comparisons: [
          {
            label: 'Geometrijska sredina',
            formula: 'a_n^2 = a_{n-1} \\cdot a_{n+1}',
            description: 'Kvadrat srednjeg člana jednak je umnošku susjeda. Daje ±√(aₙ₋₁·aₙ₊₁).',
          },
          {
            label: 'Alternirajući niz',
            formula: 'q < 0',
            description: 'Susjedni članovi imaju suprotne predznake (npr. 2, −6, 18, −54...).',
          },
          {
            label: 'Fibonaccijev niz',
            formula: 'F_n = F_{n-1} + F_{n-2}',
            description: 'Nije ni A-niz ni G-niz: svaki je član zbroj dvaju prethodnih (1, 1, 2, 3, 5, 8...).',
          },
        ],
      },
      {
        heading: 'Složene kamate i pad vrijednosti',
        body: 'Postotni rast ili pad svake godine množi početni iznos C₀ istim faktorom q, pa koristimo geometrijski niz. Ako je nepoznat broj godina n, jednadžbu rješavamo logaritmiranjem.',
        math: 'C_n = C_0 \\cdot q^n, \\qquad q = 1 \\pm \\frac{p}{100}',
        note: 'Pažnja kod oznake indeksa: nakon 1 godine vrijednost je C₁ = C₀·q (dakle eksponent je n, a ne n−1!).',
        example: {
          prompt: 'Umetni broj a tako da 4, a, 36 budu uzastopni članovi G-niza.',
          solution: 'a^2 = 4 \\cdot 36 = 144 \\Rightarrow a = \\pm 12.',
        },
      },
    ],
  },
  limesi: {
    unitId: 'limesi',
    summary:
      'Limes govori kojem se broju članovi niza približavaju kad indeks n neograničeno raste prema beskonačnosti (n → ∞). Geometrijski red zbraja beskonačno mnogo članova kada je |q| < 1.',
    keyTakeaway:
      'Kod limesa razlomka polinoma u n uspoređuješ samo najveće potencije brojnika i nazivnika. Ako je |q| ≥ 1, beskonačni geometrijski red nema konačnu sumu!',
    blocks: [
      {
        heading: 'Monotonost, omeđenost i konvergencija',
        body: 'Ova se tri pojma na ispitu često provjeravaju teorijskim pitanjima — zapamti točne odnose među njima.',
        comparisons: [
          {
            label: 'Monotono rastući / padajući',
            formula: 'a_{n+1} \\ge a_n \\;/\\; a_{n+1} \\le a_n',
            description: 'Kod strogo rastućeg niza vrijedi stroga nejednakost aₙ₊₁ > aₙ.',
          },
          {
            label: 'Omeđen niz',
            formula: 'm \\le a_n \\le M',
            description: 'Svi članovi leže između nekih konačnih realnih brojeva m i M.',
          },
          {
            label: 'Konvergentan niz',
            formula: '\\lim_{n\\to\\infty} a_n = L \\in \\mathbb{R}',
            description: 'Ima konačan realan limes, omeđen je i ima točno jedno gomilište.',
          },
          {
            label: 'Divergentan niz',
            description: 'Limes je +∞, −∞ ili ne postoji jer niz oscilira (npr. (−1)^n).',
          },
        ],
      },
      {
        heading: 'Pravilo za limes razlomka',
        body: 'Brojnik i nazivnik podijeli najvećom potencijom n koja se pojavljuje u nazivniku (svi članovi oblika c/n^k teže u 0).',
        comparisons: [
          {
            label: 'Isti stupanj gore i dolje',
            description: 'Limes je omjer vodećih koeficijenata (uz najveću potenciju n).',
            example: '\\lim \\frac{6n^2+1}{2n^2-5} = 3',
          },
          {
            label: 'Veći stupanj dolje',
            description: 'Nazivnik raste brže pa je limes uvijek 0.',
            example: '\\lim \\frac{5n+4}{n^2-1} = 0',
          },
          {
            label: 'Veći stupanj gore',
            description: 'Brojnik raste brže pa je limes ±∞ (niz divergira).',
            example: '\\lim \\frac{n^3}{2n^2+7} = +\\infty',
          },
        ],
      },
      {
        heading: 'Geometrijski i teleskopski red',
        body: 'Red je beskonačna suma članova niza. Geometrijski red konvergira isključivo kada je |q| < 1. Periodični decimalni broj zapisuješ kao geometrijski red.',
        math: 'S = \\frac{a_1}{1 - q}\\; (|q|<1) \\qquad \\sum_{k=1}^{n} \\frac{1}{k(k+1)} = \\frac{n}{n+1} \\xrightarrow{n\\to\\infty} 1',
        example: {
          prompt: 'Zapiši periodični decimalni broj 0,272727... kao skraćeni razlomak.',
          solution:
            'a_1 = 0{,}27,\\; q = 0{,}01 \\Rightarrow S = \\frac{0{,}27}{1 - 0{,}01} = \\frac{27}{99} = \\frac{3}{11}.',
        },
      },
    ],
  },
  kombinatorika: {
    unitId: 'kombinatorika',
    summary:
      'Kombinatorika odgovara na pitanje „na koliko načina?“. Ključnu odluku donosiš s dva pitanja: uzimamo li SVE elemente ili samo dio, i je li REDOSLIJED bitan?',
    keyTakeaway:
      'Predsjednik i blagajnik = različite uloge → redoslijed je BITAN (varijacije). Dva predstavnika ili trokut iz vrhova → redoslijed NIJE bitan (kombinacije).',
    blocks: [
      {
        heading: 'Skupovi i osnovni principi brojenja',
        body: 'Unija znači „ili“, presjek znači „i“, a razlika A\\B sadrži elemente koji su u A, ali nisu u B. Disjunktni skupovi nemaju zajedničkih elemenata (A ∩ B = ∅).',
        math: '|A \\cup B| = |A| + |B| - |A \\cap B| \\qquad |A \\times B| = |A| \\cdot |B|',
        comparisons: [
          {
            label: 'Princip sume',
            description: 'Biramo jednu opciju od međusobno isključivih mogućnosti (ključno pitanje: ILI).',
          },
          {
            label: 'Princip produkta',
            description: 'Donosimo više uzastopnih odluka jednu za drugom (ključno pitanje: I).',
          },
        ],
      },
      {
        heading: 'Permutacije vs. varijacije vs. kombinacije',
        body: 'Usporedba triju glavnih tipova izbora r elemenata iz skupa od n elemenata:',
        comparisons: [
          {
            label: 'Permutacije (bez ponavljanja)',
            formula: 'P_n = n!',
            description: 'Uzimamo SVE elemente, redoslijed je bitan (npr. slovo riječi SPLIT).',
          },
          {
            label: 'Permutacije s ponavljanjem',
            formula: 'P_n^{k_1,k_2,\\dots} = \\frac{n!}{k_1!\\,k_2!\\cdots}',
            description: 'Neki su elementi isti (npr. riječi MATURA, BARABA).',
          },
          {
            label: 'Varijacije (bez / s ponavljanjem)',
            formula: 'V_n^r = \\frac{n!}{(n-r)!},\\; \\bar{V}_n^r = n^r',
            description: 'Uzimamo DIO elemenata, redoslijed je BITAN (PIN kodovi, uloge).',
          },
          {
            label: 'Kombinacije (bez / s ponavljanjem)',
            formula: 'C_n^r = \\binom{n}{r},\\; \\bar{C}_n^r = \\binom{n+r-1}{r}',
            description: 'Uzimamo DIO elemenata, redoslijed NIJE bitan (delegacije, loto, kuglice s vraćanjem).',
          },
        ],
        note: 'Za mnogokut s n vrhova: broj trokuta iz vrhova je C(n, 3), a broj dijagonala D = n(n − 3)/2.',
      },
    ],
  },
  vjerojatnost: {
    unitId: 'vjerojatnost',
    summary:
      'Klasična vjerojatnost mjeri koliko je povoljnih ishoda u odnosu na sve jednako moguće ishode slučajnog pokusa. Vrijednost je uvijek između 0 i 1.',
    keyTakeaway:
      'Kod dvaju bacanja kockice svih mogućih uređenih parova ima 6 · 6 = 36 — pazi da npr. (2, 5) i (5, 2) brojiš kao dva različita ishoda!',
    blocks: [
      {
        heading: 'Događaji i prostor Ω',
        body: 'Svaki pojedini rezultat pokusa je elementarni događaj ω, a skup svih mogućih rezultata je Ω. Događaj A je podskup skupa Ω.',
        math: 'P(A) = \\frac{|A|}{|\\Omega|}, \\qquad 0 \\le P(A) \\le 1',
        comparisons: [
          {
            label: 'Siguran događaj (Ω)',
            description: 'Događaj koji se sigurno ostvaruje; P(Ω) = 1.',
          },
          {
            label: 'Nemoguć događaj (∅)',
            description: 'Događaj koji se ne može dogoditi; P(∅) = 0.',
          },
          {
            label: 'Suprotni događaj Ā',
            formula: 'A \\cap \\bar{A} = \\emptyset,\\; A \\cup \\bar{A} = \\Omega',
            description: 'Dogodi se upravo kad se A ne dogodi; P(Ā) = 1 − P(A).',
          },
          {
            label: 'Međusobno isključivi',
            formula: 'A \\cap B = \\emptyset',
            description: 'Ne mogu se dogoditi istovremeno; tada je P(A ∪ B) = P(A) + P(B).',
          },
        ],
      },
      {
        heading: 'Trikovi za kockice i karte',
        body: 'Kod bacanja dviju kockica nacrtaj tablicu 6 × 6. Kod karata provjeri koristi li zadatak standardni špil od 52 karte (4 boje po 13 karata: 4 asa, 12 slika) ili špil od 32 karte (mađarice).',
        example: {
          prompt: 'Kolika je vjerojatnost da pri bacanju dviju kockica zbroj bude 7?',
          solution:
            '\\Omega:\\; 36 \\text{ ishoda}.\\; A = \\{(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)\\},\\; |A|=6.\\\\ P(A) = \\frac{6}{36} = \\frac{1}{6}.',
        },
      },
    ],
  },
};
