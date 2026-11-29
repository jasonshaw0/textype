import { Q, Poly, near, integrate, modPow, gcd, totient } from '../math';
import { type Template, VARS } from '../template';

function randPoly(rng: import('../rng').Rng, deg: number, max = 6): Poly {
  const c: number[] = [];
  for (let i = 0; i <= deg; i++) c.push(rng.bool(i === deg ? 1 : 0.75) ? rng.nonzero(1, max) : 0);
  return new Poly(c);
}

const TRIG_VALUES: [string, string, string, number][] = [
  // [function, angle, value, numeric angle]
  ['\\sin', '\\frac{\\pi}{6}', '\\frac{1}{2}', Math.PI / 6],
  ['\\sin', '\\frac{\\pi}{4}', '\\frac{\\sqrt{2}}{2}', Math.PI / 4],
  ['\\sin', '\\frac{\\pi}{3}', '\\frac{\\sqrt{3}}{2}', Math.PI / 3],
  ['\\cos', '\\frac{\\pi}{6}', '\\frac{\\sqrt{3}}{2}', Math.PI / 6],
  ['\\cos', '\\frac{\\pi}{3}', '\\frac{1}{2}', Math.PI / 3],
  ['\\cos', '\\frac{2\\pi}{3}', '-\\frac{1}{2}', (2 * Math.PI) / 3],
  ['\\tan', '\\frac{\\pi}{3}', '\\sqrt{3}', Math.PI / 3],
  ['\\tan', '\\frac{\\pi}{6}', '\\frac{\\sqrt{3}}{3}', Math.PI / 6],
  ['\\sin', '\\frac{5\\pi}{6}', '\\frac{1}{2}', (5 * Math.PI) / 6],
  ['\\cos', '\\frac{3\\pi}{4}', '-\\frac{\\sqrt{2}}{2}', (3 * Math.PI) / 4],
  ['\\tan', '\\frac{3\\pi}{4}', '-1', (3 * Math.PI) / 4],
];
const TRIG_NUM: Record<string, string> = {
  '\\frac{1}{2}': '0.5',
  '\\frac{\\sqrt{2}}{2}': String(Math.SQRT2 / 2),
  '\\frac{\\sqrt{3}}{2}': String(Math.sqrt(3) / 2),
  '-\\frac{1}{2}': '-0.5',
  '\\sqrt{3}': String(Math.sqrt(3)),
  '\\frac{\\sqrt{3}}{3}': String(Math.sqrt(3) / 3),
  '-\\frac{\\sqrt{2}}{2}': String(-Math.SQRT2 / 2),
  '-1': '-1',
};
const TRIG_FN: Record<string, (x: number) => number> = { '\\sin': Math.sin, '\\cos': Math.cos, '\\tan': Math.tan };

export const MEDIUM_TEMPLATES: Template[] = [
  {
    id: 't-poly-derivative',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't', 'u']);
      const p = randPoly(rng, rng.int(2, 5));
      const d = p.derivative();
      return {
        latex: `\\frac{d}{d${v}} (${p.tex(v)}) = ${d.tex(v)}`,
        check: () => near((p.eval(1.3 + 1e-5) - p.eval(1.3 - 1e-5)) / 2e-5, d.eval(1.3), 1e-5),
      };
    },
  },
  {
    id: 't-poly-definite-integral',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't', 'u']);
      const p = randPoly(rng, rng.int(1, 3), 5);
      const a = rng.int(-2, 1);
      const b = rng.int(a + 1, 3);
      const F = p.integral();
      const val = F.evalQ(b).sub(F.evalQ(a));
      return {
        latex: `\\int_{${a}}^{${b}} (${p.tex(v)})\\,d${v} = ${val.tex()}`,
        check: () => near(integrate((x) => p.eval(x), a, b), val.value(), 1e-6),
      };
    },
  },
  {
    id: 't-poly-antiderivative',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't', 's']);
      const p = randPoly(rng, rng.int(1, 4), 9);
      const F = p.integral();
      return {
        latex: `\\int (${p.tex(v)})\\,d${v} = ${F.tex(v, { over: true })} + C`,
        check: () => F.derivative().sub(p).isZero(),
      };
    },
  },
  {
    id: 't-difference-quotient-limit',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't', 'h']);
      const n = rng.int(2, 4);
      const a = rng.nonzero(1, n === 4 ? 2 : 3);
      const an = a ** n;
      const val = n * a ** (n - 1);
      const sub = (k: number) => (k < 0 ? `+ ${-k}` : `- ${k}`);
      return {
        latex: `\\lim_{${v} \\to ${a}} \\frac{${v}^{${n}} ${sub(an)}}{${v} ${sub(a)}} = ${val}`,
        check: () => {
          const x = a + 1e-6;
          return near((x ** n - an) / (x - a), val, 1e-4);
        },
      };
    },
  },
  {
    id: 't-power-sum',
    level: 1,
    generate(rng) {
      const k = rng.pick(['k', 'i', 'j']);
      const n = rng.int(5, 20);
      const kind = rng.int(0, 3);
      const sum = (f: (i: number) => number) => {
        let s = 0;
        for (let i = 1; i <= n; i++) s += f(i);
        return s;
      };
      if (kind === 0) return { latex: `\\sum_{${k}=1}^{${n}} ${k} = \\frac{${n} \\cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}`, check: () => sum((i) => i) === (n * (n + 1)) / 2 };
      if (kind === 1) {
        const v = (n * (n + 1) * (2 * n + 1)) / 6;
        return { latex: `\\sum_{${k}=1}^{${n}} ${k}^2 = \\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6} = ${v}`, check: () => sum((i) => i * i) === v };
      }
      if (kind === 2) {
        const v = ((n * (n + 1)) / 2) ** 2;
        return { latex: `\\sum_{${k}=1}^{${n}} ${k}^3 = \\left(\\frac{${n} \\cdot ${n + 1}}{2}\\right)^2 = ${v}`, check: () => sum((i) => i ** 3) === v };
      }
      return { latex: `\\sum_{${k}=1}^{${n}} (2${k} - 1) = ${n}^2 = ${n * n}`, check: () => sum((i) => 2 * i - 1) === n * n };
    },
  },
  {
    id: 't-geometric-sum',
    level: 1,
    generate(rng) {
      const k = rng.pick(['k', 'n', 'j']);
      const r = rng.int(2, 5);
      const n = rng.int(3, r > 3 ? 5 : 8);
      const v = (r ** (n + 1) - 1) / (r - 1);
      return {
        latex: `\\sum_{${k}=0}^{${n}} ${r}^{${k}} = \\frac{${r}^{${n + 1}} - 1}{${r} - 1} = ${v}`,
        check: () => {
          let s = 0;
          for (let i = 0; i <= n; i++) s += r ** i;
          return s === v;
        },
      };
    },
  },
  {
    id: 't-geometric-series',
    level: 1,
    generate(rng) {
      const k = rng.pick(['n', 'k']);
      const q = rng.int(2, 9);
      const a = rng.int(1, 5);
      const start = rng.int(0, 1);
      // sum_{n>=start} a/q^n
      const val = start === 0 ? new Q(a * q, q - 1) : new Q(a, q - 1);
      return {
        latex: `\\sum_{${k}=${start}}^{\\infty} \\frac{${a}}{${q}^{${k}}} = ${val.tex()}`,
        check: () => {
          let s = 0;
          for (let i = start; i < 200; i++) s += a / q ** i;
          return near(s, val.value());
        },
      };
    },
  },
  {
    id: 't-log-rules',
    level: 1,
    generate(rng) {
      const b = rng.pick([2, 3, 5, 10]);
      const max = b === 2 ? 6 : b === 3 ? 4 : 3;
      const m = rng.int(1, max);
      const n = rng.int(1, max);
      const kind = rng.int(0, 2);
      if (kind === 0)
        return { latex: `\\log_{${b}} ${b ** m} + \\log_{${b}} ${b ** n} = \\log_{${b}} ${b ** (m + n)} = ${m + n}`, check: () => near(Math.log(b ** (m + n)) / Math.log(b), m + n) };
      if (kind === 1) {
        const hi = Math.max(m, n) + 1;
        const lo = Math.min(m, n);
        return { latex: `\\log_{${b}} \\frac{${b ** hi}}{${b ** lo}} = ${hi} - ${lo} = ${hi - lo}`, check: () => near(Math.log(b ** hi / b ** lo) / Math.log(b), hi - lo) };
      }
      const p = rng.int(2, 5);
      return { latex: `\\log_{${b}} (${b}^{${m}})^{${p}} = ${p} \\log_{${b}} ${b}^{${m}} = ${p * m}`, check: () => near((p * Math.log(b ** m)) / Math.log(b), p * m) };
    },
  },
  {
    id: 't-trig-value',
    level: 1,
    generate(rng) {
      const [f, ang, val, x] = rng.pick(TRIG_VALUES);
      return {
        latex: `${f} ${ang} = ${val}`,
        check: () => near(TRIG_FN[f](x), Number(TRIG_NUM[val])),
      };
    },
  },
  {
    id: 't-chain-rule',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't']);
      const a = rng.int(2, 9);
      const b = rng.nonzero(1, 9);
      const kind = rng.int(0, 3);
      const d = (f: (x: number) => number, x: number) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
      const x0 = 0.4;
      if (kind === 0)
        return { latex: `\\frac{d}{d${v}} \\sin(${a}${v}) = ${a} \\cos(${a}${v})`, check: () => near(d((x) => Math.sin(a * x), x0), a * Math.cos(a * x0), 1e-5) };
      if (kind === 1)
        return { latex: `\\frac{d}{d${v}} \\cos(${a}${v}) = -${a} \\sin(${a}${v})`, check: () => near(d((x) => Math.cos(a * x), x0), -a * Math.sin(a * x0), 1e-5) };
      if (kind === 2)
        return { latex: `\\frac{d}{d${v}} e^{${a}${v}^2} = ${2 * a}${v} e^{${a}${v}^2}`, check: () => near(d((x) => Math.exp(a * x * x), x0), 2 * a * x0 * Math.exp(a * x0 * x0), 1e-5) };
      const inner = `${a}${v} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
      const x1 = 2;
      return { latex: `\\frac{d}{d${v}} \\ln(${inner}) = \\frac{${a}}{${inner}}`, check: () => near(d((x) => Math.log(a * x + b), x1), a / (a * x1 + b), 1e-5) && a * x1 + b > 0 };
    },
  },
  {
    id: 't-fermat-little',
    level: 0,
    generate(rng) {
      const p = rng.pick([5, 7, 11, 13, 17]);
      const a = rng.int(2, p - 1);
      const useEuler = rng.bool(0.4);
      if (useEuler) {
        const n = rng.pick([8, 9, 10, 12, 14, 15, 16, 18, 20]);
        let b = rng.int(2, n - 1);
        while (gcd(b, n) !== 1) b++;
        const phi = totient(n);
        return {
          latex: `${b}^{\\varphi(${n})} = ${b}^{${phi}} \\equiv 1 \\pmod{${n}}`,
          check: () => gcd(b, n) === 1 && modPow(b, phi, n) === 1,
        };
      }
      return { latex: `${a}^{${p - 1}} \\equiv 1 \\pmod{${p}}`, check: () => modPow(a, p - 1, p) === 1 };
    },
  },
  {
    id: 't-complex-product',
    level: 0,
    generate(rng) {
      const [a, b, c, d] = [rng.nonzero(1, 6), rng.nonzero(1, 6), rng.nonzero(1, 6), rng.nonzero(1, 6)];
      const re = a * c - b * d;
      const im = a * d + b * c;
      const z = (x: number, y: number) => `${x} ${y < 0 ? '-' : '+'} ${Math.abs(y) === 1 ? '' : Math.abs(y)}i`;
      const res = im === 0 ? `${re}` : re === 0 ? `${im === 1 ? '' : im === -1 ? '-' : im}i` : z(re, im);
      return { latex: `(${z(a, b)})(${z(c, d)}) = ${res}`, check: () => re === a * c - b * d && im === a * d + b * c };
    },
  },
  {
    id: 't-trig-integral',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't', '\\theta']);
      const n = rng.int(1, 6);
      const kind = rng.int(0, 2);
      const nv = `${n === 1 ? '' : n}${v}`;
      const fx = (f: (x: number) => number) => (x: number) => f(n * x);
      if (kind === 0)
        return { latex: `\\int_{0}^{\\pi} \\sin^2(${nv})\\,d${v} = \\frac{\\pi}{2}`, check: () => near(integrate(fx((x) => Math.sin(x) ** 2), 0, Math.PI), Math.PI / 2, 1e-6) };
      if (kind === 1) {
        const m = n + rng.int(1, 3);
        return {
          latex: `\\int_{0}^{2\\pi} \\sin(${m}${v}) \\sin(${nv})\\,d${v} = 0`,
          check: () => near(integrate((x) => Math.sin(m * x) * Math.sin(n * x), 0, 2 * Math.PI) + 1, 1, 1e-6),
        };
      }
      return {
        latex: `\\int_{0}^{\\pi} ${v} \\sin(${nv})\\,d${v} = ${n % 2 ? '' : '-'}\\frac{\\pi}{${n}}`.replace('\\frac{\\pi}{1}', '\\pi'),
        check: () => near(integrate((x) => x * Math.sin(n * x), 0, Math.PI), ((n % 2 ? 1 : -1) * Math.PI) / n, 1e-6),
      };
    },
  },
  {
    id: 't-exp-integral',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't']);
      const k = rng.int(2, 6);
      const kind = rng.int(0, 1);
      if (kind === 0)
        return { latex: `\\int_{0}^{\\infty} e^{-${k}${v}}\\,d${v} = \\frac{1}{${k}}`, check: () => near(integrate((x) => Math.exp(-k * x), 0, 40 / k, 20000), 1 / k, 1e-6) };
      return {
        latex: `\\int_{0}^{1} e^{${k}${v}}\\,d${v} = \\frac{e^{${k}} - 1}{${k}}`,
        check: () => near(integrate((x) => Math.exp(k * x), 0, 1), (Math.exp(k) - 1) / k, 1e-6),
      };
    },
  },
  {
    id: 't-quadratic-roots',
    level: 1,
    generate(rng) {
      const v = rng.pick(['x', 't', 'z']);
      const r1 = rng.int(-6, 6);
      let r2 = rng.int(-6, 6);
      if (r2 === r1) r2 = r1 + rng.int(1, 4);
      const p = Poly.fromRoots([r1, r2]);
      const b = -(r1 + r2);
      const c = r1 * r2;
      const disc = b * b - 4 * c;
      const lo = Math.min(r1, r2);
      const hi = Math.max(r1, r2);
      const negb = -b;
      return {
        latex: `${p.tex(v)} = 0 \\implies ${v} = \\frac{${negb} \\pm \\sqrt{${disc}}}{2} \\in \\{${lo}, ${hi}\\}`,
        check: () => disc === (r1 - r2) ** 2 && (negb + Math.sqrt(disc)) / 2 === hi && (negb - Math.sqrt(disc)) / 2 === lo,
      };
    },
  },
  {
    id: 't-limit-trig-ratio',
    level: 1,
    generate(rng) {
      const v = rng.pick(VARS.slice(0, 3));
      const a = rng.int(2, 9);
      let b = rng.int(2, 9);
      if (b === a) b++;
      const f = rng.pick(['\\sin', '\\tan']);
      const g = rng.pick(['\\sin', '\\tan', '']);
      const den = g ? `${g}(${b}${v})` : `${b}${v}`;
      const r = new Q(a, b);
      return {
        latex: `\\lim_{${v} \\to 0} \\frac{${f}(${a}${v})}{${den}} = ${r.tex()}`,
        check: () => {
          const x = 1e-6;
          const F = f === '\\sin' ? Math.sin : Math.tan;
          const G = g === '\\sin' ? Math.sin : g === '\\tan' ? Math.tan : (y: number) => y;
          return near(F(a * x) / G(b * x), r.value(), 1e-4);
        },
      };
    },
  },
];
