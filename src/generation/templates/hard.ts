import { Q, Poly, near, integrate, binom, primeFactors, totient, factorial } from '../math';
import { type Template, tuple } from '../template';
import { linearFactor } from '../math';
import type { Rng } from '../rng';

const signedTerm = (n: number, body: string) => `${n < 0 ? '-' : '+'} \\frac{${Math.abs(n)}}{${body}}`;

function taylor(rng: Rng) {
  const a = rng.int(1, 3);
  const n = rng.int(3, 5);
  const ax = a === 1 ? 'x' : `${a}x`;
  const kinds = [
    { lhs: `e^{${ax}}`, f: (x: number) => Math.exp(a * x), coef: (k: number) => new Q(a ** k, factorial(k)) },
    {
      lhs: `\\sin(${ax})`,
      f: (x: number) => Math.sin(a * x),
      coef: (k: number) => (k % 2 ? new Q((k % 4 === 1 ? 1 : -1) * a ** k, factorial(k)) : new Q(0)),
    },
    {
      lhs: `\\cos(${ax})`,
      f: (x: number) => Math.cos(a * x),
      coef: (k: number) => (k % 2 ? new Q(0) : new Q((k % 4 === 0 ? 1 : -1) * a ** k, factorial(k))),
    },
    {
      lhs: `\\ln(1 + ${ax})`,
      f: (x: number) => Math.log(1 + a * x),
      coef: (k: number) => (k === 0 ? new Q(0) : new Q((k % 2 ? 1 : -1) * a ** k, k)),
    },
    { lhs: `\\frac{1}{1 - ${ax}}`, f: (x: number) => 1 / (1 - a * x), coef: (k: number) => new Q(a ** k) },
  ];
  const kind = rng.pick(kinds);
  const coeffs: Q[] = [];
  for (let k = 0; k <= n; k++) coeffs.push(kind.coef(k));
  // Ensure at least 3 nonzero terms; extend order for sparse series.
  let order = n;
  while (coeffs.filter((c) => !c.isZero()).length < 3) {
    order++;
    coeffs.push(kind.coef(order));
  }
  const p = new Poly(coeffs);
  // ascending order reads more naturally for series
  const asc = ascending(p);
  return {
    latex: `${kind.lhs} = ${asc} + O(x^{${order + 1}})`,
    check: () => {
      const x = 0.01;
      return Math.abs(kind.f(x) - p.eval(x)) < 100 * (a * x) ** (order + 1);
    },
  };
}

function ascending(p: Poly): string {
  const parts: string[] = [];
  p.c.forEach((q, i) => {
    if (q.isZero()) return;
    const neg = q.n < 0;
    const an = Math.abs(q.n);
    const mono = i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`;
    let body: string;
    if (i === 0) body = q.d === 1 ? String(an) : `\\frac{${an}}{${q.d}}`;
    else if (q.d === 1) body = (an === 1 ? '' : String(an)) + mono;
    else body = `\\frac{${an === 1 ? '' : an}${mono}}{${q.d}}`;
    parts.push(parts.length === 0 ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body);
  });
  return parts.join('');
}

export const HARD_TEMPLATES: Template[] = [
  {
    id: 't-partial-fractions',
    level: 1,
    generate(rng) {
      const a = rng.int(-5, 5);
      let b = rng.int(-5, 5);
      if (b === a) b = a + rng.int(1, 3);
      const A = rng.nonzero(1, 6);
      const B = rng.nonzero(1, 6);
      // A/(x-a) + B/(x-b) = ((A+B)x - (Ab + Ba)) / ((x-a)(x-b))
      const num = new Poly([-(A * b + B * a), A + B]);
      const fa = linearFactor('x', a);
      const fb = linearFactor('x', b);
      const den = (r: number) => (r === 0 ? 'x' : linearFactor('x', r).slice(1, -1));
      const numTex = num.tex('x');
      const lhsDen = a === 0 ? `x${fb}` : b === 0 ? `x${fa}` : `${fa}${fb}`;
      const first = `${A < 0 ? '-' : ''}\\frac{${Math.abs(A)}}{${den(a)}}`;
      return {
        latex: `\\frac{${numTex}}{${lhsDen}} = ${first} ${signedTerm(B, den(b))}`,
        check: () => {
          const x = 7.31;
          return near(num.eval(x) / ((x - a) * (x - b)), A / (x - a) + B / (x - b));
        },
      };
    },
  },
  {
    id: 't-continued-fraction',
    level: 2,
    generate(rng) {
      const depth = rng.int(2, 4);
      const terms = [rng.int(0, 3), ...Array.from({ length: depth }, () => rng.int(1, 6))];
      if (terms[terms.length - 1] === 1) terms[terms.length - 1] = 2;
      let val = new Q(terms[terms.length - 1]);
      for (let i = terms.length - 2; i >= 0; i--) val = new Q(terms[i]).add(new Q(1).div(val));
      let tex = String(terms[terms.length - 1]);
      for (let i = terms.length - 2; i >= 1; i--) tex = `${terms[i]} + \\cfrac{1}{${tex}}`;
      const rhs = terms[0] === 0 ? `\\cfrac{1}{${tex}}` : `${terms[0]} + \\cfrac{1}{${tex}}`;
      return {
        latex: `\\frac{${val.n}}{${val.d}} = ${rhs}`,
        check: () => {
          let x = terms[terms.length - 1];
          for (let i = terms.length - 2; i >= 0; i--) x = terms[i] + 1 / x;
          return near(x, val.value()) && val.d > 1;
        },
      };
    },
  },
  {
    id: 't-quotient-rule',
    level: 2,
    generate(rng) {
      const N = new Poly([rng.int(-5, 5), rng.int(-4, 4), rng.nonzero(1, 3)]);
      const r = rng.nonzero(1, 5);
      const D = new Poly([-r, 1]);
      const top = N.derivative().mul(D).sub(N.mul(D.derivative()));
      const dTex = linearFactor('x', r);
      return {
        latex: `\\frac{d}{dx} \\left( \\frac{${N.tex()}}{${D.tex()}} \\right) = \\frac{${top.tex()}}{${dTex}^{2}}`,
        check: () => {
          const f = (x: number) => N.eval(x) / D.eval(x);
          const x = r + 2.5;
          return near((f(x + 1e-6) - f(x - 1e-6)) / 2e-6, top.eval(x) / (x - r) ** 2, 1e-5);
        },
      };
    },
  },
  {
    id: 't-binomial-probability',
    level: 2,
    generate(rng) {
      const n = rng.int(3, 6);
      const k = rng.int(1, n - 1);
      const q = rng.pick([2, 3, 4, 5, 6]);
      const p = rng.int(1, q - 1);
      const P = new Q(p, q);
      const prob = new Q(binom(n, k)).mul(P.pow(k)).mul(new Q(1).sub(P).pow(n - k));
      const pq = new Q(p, q);
      const cq = new Q(q - p, q);
      return {
        latex: `P(X = ${k}) = \\binom{${n}}{${k}} \\left(${pq.tex()}\\right)^{${k}} \\left(${cq.tex()}\\right)^{${n - k}} = ${prob.tex()}`,
        check: () => near(binom(n, k) * (p / q) ** k * (1 - p / q) ** (n - k), prob.value()),
      };
    },
  },
  {
    id: 't-euler-totient',
    level: 2,
    generate(rng) {
      let n = rng.int(12, 120);
      while (primeFactors(n).size < 2) n++;
      const ps = [...primeFactors(n).keys()];
      const prod = ps.map((p) => `\\left(1 - \\frac{1}{${p}}\\right)`).join('');
      const phi = totient(n);
      return {
        latex: `\\varphi(${n}) = ${n} \\prod_{p \\mid ${n}} \\left(1 - \\frac{1}{p}\\right) = ${n} ${prod} = ${phi}`,
        check: () => {
          let c = 0;
          for (let i = 1; i <= n; i++) if (gcdLocal(i, n) === 1) c++;
          return c === phi;
        },
      };
    },
  },
  {
    id: 't-divisor-floor-sum',
    level: 2,
    generate(rng) {
      const n = rng.int(6, 30);
      let s = 0;
      for (let k = 1; k <= n; k++) s += Math.floor(n / k);
      return {
        latex: `\\sum_{k=1}^{${n}} \\left\\lfloor \\frac{${n}}{k} \\right\\rfloor = \\sum_{m=1}^{${n}} \\tau(m) = ${s}`,
        check: () => {
          let t = 0;
          for (let m = 1; m <= n; m++) for (let d = 1; d <= m; d++) if (m % d === 0) t++;
          return t === s;
        },
      };
    },
  },
  {
    id: 't-inner-product',
    level: 2,
    generate(rng) {
      const dim = rng.int(3, 4);
      const u = Array.from({ length: dim }, () => rng.int(-4, 5));
      const v = Array.from({ length: dim }, () => rng.int(-4, 5));
      const ip = u.reduce((s, x, i) => s + x * v[i], 0);
      return {
        latex: `u = ${tuple(u)}, \\ v = ${tuple(v)} \\implies \\langle u, v \\rangle =\\sum_{i=1}^{${dim}} u_i v_i = ${ip}`,
        check: () => ip === u.reduce((s, x, i) => s + x * v[i], 0),
      };
    },
  },
  {
    id: 't-euclidean-norm',
    level: 2,
    generate(rng) {
      const quads = [
        [1, 2, 2, 3],
        [2, 3, 6, 7],
        [1, 4, 8, 9],
        [4, 4, 7, 9],
        [2, 6, 9, 11],
        [6, 6, 7, 11],
        [3, 4, 12, 13],
        [2, 5, 14, 15],
        [2, 10, 11, 15],
      ];
      const [a, b, c, n] = rng.pick(quads);
      const xs = rng.shuffle([a, b, c].map((x) => (rng.bool(0.3) ? -x : x)));
      return {
        latex: `\\| ${tuple(xs)} \\| = \\sqrt{${xs.map((x) => (x < 0 ? `(${x})^2` : `${x}^2`)).join(' + ')}} = ${n}`,
        check: () => xs.reduce((s, x) => s + x * x, 0) === n * n,
      };
    },
  },
  {
    id: 't-gaussian-integral',
    level: 2,
    generate(rng) {
      const v = rng.pick(['x', 't', 'u']);
      const a = rng.int(2, 9);
      const sq = Math.sqrt(a);
      const rhs = Number.isInteger(sq) ? `\\frac{\\sqrt{\\pi}}{${sq}}` : `\\sqrt{\\frac{\\pi}{${a}}}`;
      return {
        latex: `\\int_{-\\infty}^{\\infty} e^{-${a}${v}^{2}}\\,d${v} = ${rhs}`,
        check: () => near(integrate((x) => Math.exp(-a * x * x), -10, 10, 4000), Math.sqrt(Math.PI / a), 1e-6),
      };
    },
  },
  {
    id: 't-mean-variance',
    level: 2,
    generate(rng) {
      const n = rng.int(4, 6);
      const mean = rng.int(2, 9);
      const xs = Array.from({ length: n - 1 }, () => mean + rng.int(-4, 4));
      xs.push(mean * n - xs.reduce((s, x) => s + x, 0));
      const variance = new Q(xs.reduce((s, x) => s + (x - mean) ** 2, 0), n);
      const sorted = [...xs].sort((a, b) => a - b);
      return {
        latex: `x = ${tuple(sorted)} \\implies \\bar{x} = \\frac{1}{${n}} \\sum_{i=1}^{${n}} x_i = ${mean}, \\quad \\sigma^{2} = \\frac{1}{${n}} \\sum_{i=1}^{${n}} (x_i - \\bar{x})^{2} = ${variance.tex()}`,
        check: () =>
          sorted.reduce((s, x) => s + x, 0) === mean * n && near(sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / n, variance.value()),
      };
    },
  },
  { id: 't-taylor-series', level: 2, generate: taylor },
  {
    id: 't-telescoping',
    level: 2,
    generate(rng) {
      const n = rng.int(5, 30);
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const r = new Q(n, n + 1);
        return {
          latex: `\\sum_{k=1}^{${n}} \\frac{1}{k(k + 1)} = 1 - \\frac{1}{${n + 1}} = ${r.tex()}`,
          check: () => {
            let s = 0;
            for (let k = 1; k <= n; k++) s += 1 / (k * (k + 1));
            return near(s, r.value());
          },
        };
      }
      if (kind === 1) {
        const r = new Q(n + 1, 2 * n);
        return {
          latex: `\\prod_{k=2}^{${n}} \\left(1 - \\frac{1}{k^{2}}\\right) = \\frac{${n + 1}}{2 \\cdot ${n}} = ${r.tex()}`,
          check: () => {
            let s = 1;
            for (let k = 2; k <= n; k++) s *= 1 - 1 / (k * k);
            return near(s, r.value());
          },
        };
      }
      return {
        latex: `\\prod_{k=2}^{${n}} \\left(1 - \\frac{1}{k}\\right) = \\frac{1}{${n}}`,
        check: () => {
          let s = 1;
          for (let k = 2; k <= n; k++) s *= 1 - 1 / k;
          return near(s, 1 / n);
        },
      };
    },
  },
  {
    id: 't-exponential-limit',
    level: 2,
    generate(rng) {
      const v = rng.pick(['n', 'm', 'k']);
      const a = rng.nonzero(1, 5);
      const b = rng.int(1, 3);
      // (1 + a/n)^{bn} -> e^{ab}
      const exp = a * b;
      const frac = `\\frac{${Math.abs(a)}}{${v}}`;
      return {
        latex: `\\lim_{${v} \\to \\infty} \\left(1 ${a < 0 ? '-' : '+'} ${frac}\\right)^{${b === 1 ? '' : b}${v}} = e^{${exp}}`,
        check: () => {
          const N = 1e7;
          return near((1 + a / N) ** (b * N), Math.exp(exp), 1e-4);
        },
      };
    },
  },
  {
    id: 't-binomial-coefficient',
    level: 2,
    generate(rng) {
      const n = rng.int(5, 12);
      const k = rng.int(2, n - 2);
      return {
        latex: `\\binom{${n}}{${k}} = \\frac{${n}!}{${k}! \\, ${n - k}!} = ${binom(n, k)}`,
        check: () => factorial(n) / (factorial(k) * factorial(n - k)) === binom(n, k),
      };
    },
  },
];

function gcdLocal(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}
