import { Q, Poly, splitSquare, gcd, near } from '../math';
import { type Template, VARS } from '../template';

const opSym = { add: '+', sub: '-', mul: '\\cdot', div: '\\div' } as const;

export const EASY_TEMPLATES: Template[] = [
  {
    id: 't-frac-arith',
    level: 0,
    generate(rng) {
      const op = rng.pick(['add', 'sub', 'mul', 'div'] as const);
      const b = rng.int(2, 9);
      const d = rng.int(2, 9);
      const a = rng.int(1, b - 1 || 1);
      const c = rng.int(1, 9);
      const x = new Q(a, b);
      const y = new Q(c, d);
      const r = op === 'add' ? x.add(y) : op === 'sub' ? x.sub(y) : op === 'mul' ? x.mul(y) : x.div(y);
      return {
        latex: `\\frac{${a}}{${b}} ${opSym[op]} \\frac{${c}}{${d}} = ${r.tex()}`,
        check: () => near(eval1(op, a / b, c / d), r.value()),
      };
    },
  },
  {
    id: 't-exponent-rules',
    level: 0,
    generate(rng) {
      const v = rng.pick(VARS);
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const kind = rng.int(0, 2);
      if (kind === 0)
        return { latex: `${v}^{${a}} \\cdot ${v}^{${b}} = ${v}^{${a + b}}`, check: () => near(1.3 ** a * 1.3 ** b, 1.3 ** (a + b)) };
      if (kind === 1) {
        const hi = Math.max(a, b) + 2;
        const lo = Math.min(a, b);
        return { latex: `\\frac{${v}^{${hi}}}{${v}^{${lo}}} = ${v}^{${hi - lo}}`, check: () => near(1.3 ** hi / 1.3 ** lo, 1.3 ** (hi - lo)) };
      }
      return { latex: `(${v}^{${a}})^{${b}} = ${v}^{${a * b}}`, check: () => near((1.3 ** a) ** b, 1.3 ** (a * b)) };
    },
  },
  {
    id: 't-simplify-radical',
    level: 0,
    generate(rng) {
      const b = rng.pick([2, 3, 5, 6, 7, 10, 11]);
      const a = rng.int(2, 9);
      const n = a * a * b;
      const [ra, rb] = splitSquare(n);
      return { latex: `\\sqrt{${n}} = ${ra}\\sqrt{${rb}}`, check: () => near(Math.sqrt(n), ra * Math.sqrt(rb)) };
    },
  },
  {
    id: 't-nth-root',
    level: 0,
    generate(rng) {
      const k = rng.pick([3, 3, 4, 5]);
      const r = k === 3 ? rng.int(2, 9) : k === 4 ? rng.int(2, 5) : rng.int(2, 3);
      const m = r ** k;
      return { latex: `\\sqrt[${k}]{${m}} = ${r}`, check: () => near(m ** (1 / k), r) };
    },
  },
  {
    id: 't-binomial-square',
    level: 0,
    generate(rng) {
      const v = rng.pick(VARS);
      const p = rng.int(1, 3);
      const q = rng.nonzero(1, 9);
      const base = new Poly([q, p]);
      const sq = base.pow(2);
      const lhs = `(${p === 1 ? '' : p}${v} ${q < 0 ? '-' : '+'} ${Math.abs(q)})^2`;
      return { latex: `${lhs} = ${sq.tex(v)}`, check: () => near((p * 1.7 + q) ** 2, sq.eval(1.7)) };
    },
  },
  {
    id: 't-foil',
    level: 0,
    generate(rng) {
      const v = rng.pick(VARS);
      const a = rng.nonzero(1, 9);
      const b = rng.nonzero(1, 9);
      const prod = new Poly([a, 1]).mul(new Poly([b, 1]));
      const f = (n: number) => `(${v} ${n < 0 ? '-' : '+'} ${Math.abs(n)})`;
      return { latex: `${f(a)}${f(b)} = ${prod.tex(v)}`, check: () => near((2.3 + a) * (2.3 + b), prod.eval(2.3)) };
    },
  },
  {
    id: 't-difference-of-squares',
    level: 0,
    generate(rng) {
      const v = rng.pick(VARS);
      const p = rng.int(1, 5);
      const q = rng.int(1, 9);
      const pv = `${p === 1 ? '' : p}${v}`;
      const lhs = `${p === 1 ? '' : p * p}${v}^2 - ${q * q}`;
      return { latex: `${lhs} = (${pv} - ${q})(${pv} + ${q})`, check: () => near(p * p * 4 - q * q, (p * 2 - q) * (p * 2 + q)) };
    },
  },
  {
    id: 't-linear-solve',
    level: 0,
    generate(rng) {
      const v = rng.pick(VARS);
      const s = rng.nonzero(1, 12);
      const a = rng.int(2, 9);
      const b = rng.nonzero(1, 20);
      const c = a * s + b;
      return { latex: `${a}${v} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${c} \\implies ${v} = ${s}`, check: () => a * s + b === c };
    },
  },
  {
    id: 't-pythagorean-triple',
    level: 0,
    generate(rng) {
      const n = rng.int(1, 5);
      const m = rng.int(n + 1, 8);
      const k = gcd(m, n) === 1 && (m - n) % 2 === 1 ? 1 : rng.int(1, 2);
      const a = k * (m * m - n * n);
      const b = k * 2 * m * n;
      const c = k * (m * m + n * n);
      return { latex: `${a}^2 + ${b}^2 = ${c}^2`, check: () => a * a + b * b === c * c };
    },
  },
  {
    id: 't-arithmetic-sequence',
    level: 0,
    generate(rng) {
      const a1 = rng.int(-5, 9);
      const d = rng.nonzero(2, 7);
      const n = rng.int(8, 30);
      const an = a1 + (n - 1) * d;
      return {
        latex: `a_{${n}} = a_1 + ${n - 1}d = ${a1} + ${n - 1} \\cdot ${d < 0 ? `(${d})` : d} = ${an}`,
        check: () => an === a1 + (n - 1) * d,
      };
    },
  },
  {
    id: 't-geometric-sequence',
    level: 0,
    generate(rng) {
      const a1 = rng.int(1, 5);
      const r = rng.pick([2, 3, -2, 5]);
      const n = rng.int(4, r === 5 ? 5 : 7);
      const an = a1 * r ** (n - 1);
      const rr = r < 0 ? `(${r})` : String(r);
      return {
        latex: `a_{${n}} = a_1 r^{${n - 1}} = ${a1 === 1 ? '' : `${a1} \\cdot `}${rr}^{${n - 1}} = ${an}`,
        check: () => an === a1 * r ** (n - 1),
      };
    },
  },
  {
    id: 't-triangle-angles',
    level: 1,
    generate(rng) {
      const a = rng.int(20, 80);
      const b = rng.int(20, 150 - a);
      const c = 180 - a - b;
      return {
        latex: `\\alpha = ${a}^{\\circ}, \\ \\beta = ${b}^{\\circ} \\implies \\gamma = 180^{\\circ} - \\alpha - \\beta = ${c}^{\\circ}`,
        check: () => a + b + c === 180 && c > 0,
      };
    },
  },
  {
    id: 't-scientific-notation',
    level: 1,
    generate(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const m = rng.int(2, 12);
      const n = rng.int(-6, 12);
      let c = a * b;
      let e = m + n;
      if (c >= 10) {
        c /= 10;
        e += 1;
      }
      const cs = Number.isInteger(c) ? String(c) : c.toFixed(1);
      return {
        latex: `(${a} \\times 10^{${m}})(${b} \\times 10^{${n}}) = ${cs} \\times 10^{${e}}`,
        check: () => near(a * b * 10 ** (m + n), Number(cs) * 10 ** e),
      };
    },
  },
  {
    id: 't-radical-product',
    level: 1,
    generate(rng) {
      const s = rng.pick([2, 3, 5, 6, 7]);
      const p = rng.int(1, 4);
      const q = rng.int(2, 4);
      const x = s * p * p;
      const y = s * q * q;
      return { latex: `\\sqrt{${x}} \\cdot \\sqrt{${y}} = \\sqrt{${x * y}} = ${s * p * q}`, check: () => near(Math.sqrt(x) * Math.sqrt(y), s * p * q) };
    },
  },
  {
    id: 't-negative-exponent',
    level: 1,
    generate(rng) {
      const b = rng.int(2, 6);
      const n = rng.int(2, b > 3 ? 3 : 5);
      return { latex: `${b}^{-${n}} = \\frac{1}{${b}^{${n}}} = \\frac{1}{${b ** n}}`, check: () => near(b ** -n, 1 / b ** n) };
    },
  },
  {
    id: 't-rational-exponent',
    level: 1,
    generate(rng) {
      const q = rng.pick([2, 3]);
      const r = q === 2 ? rng.int(2, 9) : rng.int(2, 5);
      const p = rng.pick([2, 3]);
      const base = r ** q;
      return { latex: `${base}^{\\frac{${p}}{${q}}} = (\\sqrt[${q}]{${base}})^{${p}} = ${r ** p}`, check: () => near(base ** (p / q), r ** p) };
    },
  },
  {
    id: 't-mean',
    level: 0,
    generate(rng) {
      const n = rng.int(3, 5);
      const xs = Array.from({ length: n }, () => rng.int(1, 20));
      const sum = xs.reduce((s, x) => s + x, 0);
      const m = new Q(sum, n);
      return { latex: `\\mu = \\frac{${xs.join(' + ')}}{${n}} = ${m.tex()}`, check: () => near(sum / n, m.value()) };
    },
  },
];

function eval1(op: 'add' | 'sub' | 'mul' | 'div', x: number, y: number) {
  return op === 'add' ? x + y : op === 'sub' ? x - y : op === 'mul' ? x * y : x / y;
}
