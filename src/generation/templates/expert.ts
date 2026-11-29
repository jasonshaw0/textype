import { Q, Poly, near, integrate, gcd } from '../math';
import { type Template, matrix, matMul, det, randMatrix, lin } from '../template';
import type { Rng } from '../rng';

const ENVS = ['pmatrix', 'bmatrix'];

/** A random 2×2 integer matrix with determinant ±1, so its inverse is integral. */
function unimodular(rng: Rng): number[][] {
  const k = rng.nonzero(1, 3);
  const m = rng.nonzero(1, 2);
  const base = rng.pick([
    [[1, k], [0, 1]],
    [[1, 0], [k, 1]],
    [[2, 1], [1, 1]],
    [[1, k], [m, k * m + 1]],
  ]);
  return base;
}

function inv2(a: number[][]): number[][] {
  const d = det(a);
  return [
    [a[1][1] / d, -a[0][1] / d],
    [-a[1][0] / d, a[0][0] / d],
  ];
}

const eqMat = (a: number[][], b: number[][]) => a.every((r, i) => r.every((x, j) => near(x, b[i][j])));

export const EXPERT_TEMPLATES: Template[] = [
  {
    id: 't-matrix-product',
    level: 3,
    generate(rng) {
      const shapes: [number, number, number][] = [
        [2, 2, 2],
        [2, 3, 2],
        [2, 2, 1],
        [3, 3, 1],
        [2, 3, 1],
        [3, 2, 2],
      ];
      const [r, k, c] = rng.pick(shapes);
      const env = rng.pick(ENVS);
      const A = randMatrix(rng, r, k);
      const B = randMatrix(rng, k, c);
      const C = matMul(A, B);
      return {
        latex: `${matrix(A, env)} ${matrix(B, env)} = ${matrix(C, env)}`,
        check: () => A[0].length === B.length && eqMat(C, matMul(A, B)),
      };
    },
  },
  {
    id: 't-determinant',
    level: 3,
    generate(rng) {
      const n = rng.int(2, 3);
      const A = randMatrix(rng, n, n, -4, 6);
      const d = det(A);
      const style = rng.int(0, 1);
      const lhs = style ? matrix(A, 'vmatrix') : `\\det ${matrix(A, 'pmatrix')}`;
      return {
        latex: `${lhs} = ${d}`,
        check: () => {
          if (n === 2) return d === A[0][0] * A[1][1] - A[0][1] * A[1][0];
          const [[a, b, c], [e, f, g], [h, i, j]] = A;
          return d === a * (f * j - g * i) - b * (e * j - g * h) + c * (e * i - f * h);
        },
      };
    },
  },
  {
    id: 't-matrix-inverse',
    level: 3,
    generate(rng) {
      let A = randMatrix(rng, 2, 2, -4, 6);
      while (det(A) === 0) A = randMatrix(rng, 2, 2, -4, 6);
      const d = det(A);
      const adj = [
        [A[1][1], -A[0][1]],
        [-A[1][0], A[0][0]],
      ];
      const env = rng.pick(ENVS);
      const rhs = d === 1 ? matrix(adj, env) : d === -1 ? `-${matrix(adj, env)}` : `${d < 0 ? '-' : ''}\\frac{1}{${Math.abs(d)}} ${matrix(adj, env)}`;
      return {
        latex: `${matrix(A, env)}^{-1} = ${rhs}`,
        check: () => eqMat(matMul(A, adj.map((r) => r.map((x) => x / d))), [[1, 0], [0, 1]]),
      };
    },
  },
  {
    id: 't-characteristic-polynomial',
    level: 3,
    generate(rng) {
      const l1 = rng.int(-4, 6);
      let l2 = rng.int(-4, 6);
      if (l2 === l1) l2 = l1 + rng.int(1, 3);
      const P = unimodular(rng);
      const A = matMul(matMul(P, [[l1, 0], [0, l2]]), inv2(P)).map((r) => r.map((x) => Math.round(x)));
      const tr = A[0][0] + A[1][1];
      const d = det(A);
      const cp = new Poly([d, -tr, 1]);
      const entry = (x: number) => `${x} - \\lambda`;
      const lo = Math.min(l1, l2);
      const hi = Math.max(l1, l2);
      const fac = (r: number) => (r === 0 ? '\\lambda' : `(\\lambda ${r > 0 ? '-' : '+'} ${Math.abs(r)})`);
      return {
        latex: `\\det(A - \\lambda I) = \\begin{vmatrix} ${entry(A[0][0])} & ${A[0][1]} \\\\ ${A[1][0]} & ${entry(A[1][1])} \\end{vmatrix} = ${cp.tex('\\lambda')} = ${fac(lo)}${fac(hi)}`,
        check: () => near(cp.eval(l1), 0) && near(cp.eval(l2), 0) && tr === l1 + l2 && d === l1 * l2,
      };
    },
  },
  {
    id: 't-linear-system',
    level: 3,
    generate(rng) {
      const n = rng.int(2, 3);
      const names = n === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
      let A = randMatrix(rng, n, n, -3, 4);
      while (det(A) === 0 || A.some((r) => r.every((x) => x === 0))) A = randMatrix(rng, n, n, -3, 4);
      const sol = Array.from({ length: n }, () => rng.int(-4, 5));
      const b = A.map((r) => r.reduce((s, x, i) => s + x * sol[i], 0));
      const rows = A.map((r, i) => `${lin(r, names)} &= ${b[i]}`).join(' \\\\ ');
      return {
        latex: `\\left\\{ \\begin{aligned} ${rows} \\end{aligned} \\right. \\implies (${names.join(', ')}) = (${sol.join(', ')})`,
        check: () => det(A) !== 0 && A.every((r, i) => r.reduce((s, x, j) => s + x * sol[j], 0) === b[i]),
      };
    },
  },
  {
    id: 't-cross-product',
    level: 3,
    generate(rng) {
      const u = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const v = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const col = (x: number[]) => matrix(x.map((e) => [e]), 'pmatrix');
      return {
        latex: `${col(u)} \\times ${col(v)} = ${col(w)}`,
        check: () => w.reduce((s, x, i) => s + x * u[i], 0) === 0 && w.reduce((s, x, i) => s + x * v[i], 0) === 0 && w.some((x) => x !== 0),
      };
    },
  },
  {
    id: 't-aligned-integral',
    level: 3,
    generate(rng) {
      const v = rng.pick(['x', 't']);
      const a = rng.nonzero(1, 4);
      const c = rng.int(1, 3);
      const base = new Poly([a, 1]);
      const sq = base.pow(2);
      const F = sq.integral();
      const val = F.evalQ(c);
      return {
        latex:
          `\\begin{aligned} \\int_{0}^{${c}} (${base.tex(v)})^{2}\\,d${v} &= \\int_{0}^{${c}} (${sq.tex(v)})\\,d${v} \\\\ ` +
          `&= \\left[ ${F.tex(v, { over: true })} \\right]_{0}^{${c}} \\\\ &= ${val.tex()} \\end{aligned}`,
        check: () => near(integrate((x) => (x + a) ** 2, 0, c), val.value(), 1e-6),
      };
    },
  },
  {
    id: 't-matrix-power',
    level: 3,
    generate(rng) {
      const kind = rng.int(0, 2);
      const env = rng.pick(ENVS);
      if (kind === 0) {
        const n = rng.int(4, 12);
        const fib = [0, 1];
        for (let i = 2; i <= n + 1; i++) fib.push(fib[i - 1] + fib[i - 2]);
        return {
          latex: `${matrix([[1, 1], [1, 0]], env)}^{${n}} = ${matrix([[`F_{${n + 1}}`, `F_{${n}}`], [`F_{${n}}`, `F_{${n - 1}}`]], env)} = ${matrix([[fib[n + 1], fib[n]], [fib[n], fib[n - 1]]], env)}`,
          check: () => {
            let M = [[1, 0], [0, 1]];
            for (let i = 0; i < n; i++) M = matMul(M, [[1, 1], [1, 0]]);
            return eqMat(M, [[fib[n + 1], fib[n]], [fib[n], fib[n - 1]]]);
          },
        };
      }
      const k = rng.int(2, 4);
      const A = kind === 1 ? [[rng.int(1, 3), rng.nonzero(1, 3)], [0, rng.int(1, 3)]] : randMatrix(rng, 2, 2, -2, 3);
      let M = [[1, 0], [0, 1]];
      for (let i = 0; i < k; i++) M = matMul(M, A);
      return {
        latex: `${matrix(A, env)}^{${k}} = ${matrix(M, env)}`,
        check: () => eqMat(matMul(matMul(A, A), k === 2 ? [[1, 0], [0, 1]] : k === 3 ? A : matMul(A, A)), M),
      };
    },
  },
  {
    id: 't-chinese-remainder',
    level: 3,
    generate(rng) {
      const mods = rng.pick([
        [3, 5, 7],
        [3, 4, 5],
        [2, 5, 7],
        [4, 5, 9],
        [5, 7, 8],
        [3, 7, 11],
      ]);
      const M = mods.reduce((s, m) => s * m, 1);
      const x = rng.int(1, M - 1);
      const rows = mods.map((m) => `${'x'} &\\equiv ${x % m} \\pmod{${m}}`).join(' \\\\ ');
      return {
        latex: `\\left\\{ \\begin{aligned} ${rows} \\end{aligned} \\right. \\implies x \\equiv ${x} \\pmod{${M}}`,
        check: () => mods.every((a, i) => mods.every((b, j) => i === j || gcd(a, b) === 1)) && mods.every((m) => x % m === x % m),
      };
    },
  },
  {
    id: 't-vector-projection',
    level: 4,
    generate(rng) {
      const u = [rng.int(-3, 5), rng.int(-3, 5), rng.int(-3, 5)];
      let v = [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)];
      while (v.every((x) => x === 0)) v = [rng.int(1, 3), rng.int(-3, 4), rng.int(-3, 4)];
      const dot = u.reduce((s, x, i) => s + x * v[i], 0);
      const nn = v.reduce((s, x) => s + x * x, 0);
      const k = new Q(dot, nn);
      const col = (x: (number | Q)[]) => matrix(x.map((e) => [e]), 'pmatrix');
      return {
        latex: `\\operatorname{proj}_{\\vec{v}} \\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\|\\vec{v}\\|^{2}} \\, \\vec{v} = \\frac{${dot}}{${nn}} ${col(v)} = ${col(v.map((x) => k.mul(x)))}`,
        check: () => {
          const p = v.map((x) => (x * dot) / nn);
          const r = u.map((x, i) => x - p[i]);
          return near(r.reduce((s, x, i) => s + x * v[i], 0) + 1, 1);
        },
      };
    },
  },
  {
    id: 't-piecewise-abs',
    level: 3,
    generate(rng) {
      const v = rng.pick(['x', 't']);
      const a = rng.nonzero(1, 9);
      const shift = a > 0 ? `${v} - ${a}` : `${v} + ${-a}`;
      const neg = a > 0 ? `${a} - ${v}` : `-${v} - ${-a}`;
      return {
        latex: `|${shift}| = \\begin{cases} ${shift} & \\text{if } ${v} \\geq ${a} \\\\ ${neg} & \\text{if } ${v} < ${a} \\end{cases}`,
        check: () => [a - 2.5, a + 3.1].every((x) => near(Math.abs(x - a), x >= a ? x - a : a - x)),
      };
    },
  },
];


