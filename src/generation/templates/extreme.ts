import { Q, Poly, near, factorial } from '../math';
import { type Template, matrix, matMul, det, randMatrix } from '../template';
import type { Rng } from '../rng';

function unimodular2(rng: Rng): number[][] {
  const k = rng.nonzero(1, 2);
  const m = rng.nonzero(1, 2);
  return rng.pick([
    [[1, k], [m, k * m + 1]],
    [[2, 1], [1, 1]],
    [[1, 1], [1, 2]],
    [[3, 2], [1, 1]],
  ]);
}

const eqMat = (a: number[][], b: number[][]) => a.every((r, i) => r.every((x, j) => near(x, b[i][j])));

/** 3×3 inverse via the adjugate. */
function inverse3(m: number[][]): Q[][] {
  const d = det(m);
  const cof = (i: number, j: number) => {
    const minor = m.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
    return ((i + j) % 2 ? -1 : 1) * det(minor);
  };
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => new Q(cof(j, i), d)));
}

/** Integer 3×3 matrix with determinant 1 (product of unitriangular factors). */
function unimodular3(rng: Rng): number[][] {
  const L = [
    [1, 0, 0],
    [rng.int(-2, 2), 1, 0],
    [rng.int(-2, 2), rng.int(-2, 2), 1],
  ];
  const U = [
    [1, rng.int(-2, 2), rng.int(-2, 2)],
    [0, 1, rng.int(-2, 2)],
    [0, 0, 1],
  ];
  return matMul(L, U);
}

export const EXTREME_TEMPLATES: Template[] = [
  {
    id: 't-matrix-product-3x3',
    level: 4,
    generate(rng) {
      const env = rng.pick(['pmatrix', 'bmatrix']);
      const A = randMatrix(rng, 3, 3, -3, 4);
      const B = randMatrix(rng, 3, rng.int(2, 3), -3, 4);
      const C = matMul(A, B);
      return {
        latex: `${matrix(A, env)} ${matrix(B, env)} = ${matrix(C, env)}`,
        check: () => A[0].length === B.length && eqMat(C, matMul(A, B)),
      };
    },
  },
  {
    id: 't-inverse-3x3',
    level: 4,
    generate(rng) {
      const A = unimodular3(rng);
      const inv = inverse3(A);
      const env = rng.pick(['pmatrix', 'bmatrix']);
      return {
        latex: `A = ${matrix(A, env)}, \\quad \\det A = ${det(A)}, \\quad A^{-1} = \\frac{1}{\\det A} \\operatorname{adj}(A) = ${matrix(inv, env)}`,
        check: () => {
          const prod = A.map((row) => [0, 1, 2].map((j) => row.reduce((s, x, k) => s.add(inv[k][j].mul(x)), new Q(0))));
          return prod.every((r, i) => r.every((x, j) => x.eq(i === j ? 1 : 0)));
        },
      };
    },
  },
  {
    id: 't-cramers-rule',
    level: 4,
    generate(rng) {
      let A = randMatrix(rng, 2, 2, -4, 6);
      while (det(A) === 0) A = randMatrix(rng, 2, 2, -4, 6);
      const sol = [rng.int(-5, 6), rng.int(-5, 6)];
      const b = A.map((r) => r[0] * sol[0] + r[1] * sol[1]);
      const D = det(A);
      const Ax = [
        [b[0], A[0][1]],
        [b[1], A[1][1]],
      ];
      const Ay = [
        [A[0][0], b[0]],
        [A[1][0], b[1]],
      ];
      const vm = (m: number[][]) => matrix(m, 'vmatrix');
      const term = (c: number, v: string, first: boolean) =>
        c === 0 ? '' : `${first ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}`;
      const row = (r: number[], rhs: number) => `${term(r[0], 'x', true)}${term(r[1], 'y', r[0] === 0)} &= ${rhs}`;
      return {
        latex:
          `\\left\\{ \\begin{aligned} ${row(A[0], b[0])} \\\\ ${row(A[1], b[1])} \\end{aligned} \\right. \\implies ` +
          `x = \\frac{${vm(Ax)}}{${vm(A)}} = \\frac{${det(Ax)}}{${D}} = ${sol[0]}, \\quad y = \\frac{${vm(Ay)}}{${vm(A)}} = \\frac{${det(Ay)}}{${D}} = ${sol[1]}`,
        check: () => det(Ax) === sol[0] * D && det(Ay) === sol[1] * D && A.every((r) => r.some((x) => x !== 0)),
      };
    },
  },
  {
    id: 't-lagrange-interpolation',
    level: 4,
    generate(rng) {
      const xs = rng.sample([-2, -1, 0, 1, 2, 3], 3).sort((a, b) => a - b);
      const ys = xs.map(() => rng.int(-4, 6));
      let p = new Poly([0]);
      const parts: string[] = [];
      xs.forEach((xi, i) => {
        const others = xs.filter((_, j) => j !== i);
        let basis = new Poly([1]);
        let denom = 1;
        for (const xj of others) {
          basis = basis.mul(new Poly([-xj, 1]));
          denom *= xi - xj;
        }
        p = p.add(basis.scale(new Q(ys[i], denom)));
        const fac = (r: number) => (r === 0 ? 'x' : `(x ${r > 0 ? '-' : '+'} ${Math.abs(r)})`);
        const dfac = (a: number, b: number) => `(${a} ${b < 0 ? '+' : '-'} ${Math.abs(b)})`;
        const coef = ys[i] < 0 ? `(${ys[i]})` : String(ys[i]);
        parts.push(`${coef} \\cdot \\frac{${others.map(fac).join('')}}{${others.map((xj) => dfac(xi, xj)).join('')}}`);
      });
      return {
        latex: `p(x) = ${parts.join(' + ')} = ${p.tex('x')}`,
        check: () => xs.every((x, i) => p.evalQ(x).eq(ys[i])) && p.degree <= 2,
      };
    },
  },
  {
    id: 't-row-reduction',
    level: 4,
    generate(rng) {
      let A = randMatrix(rng, 3, 3, -3, 4);
      while (det(A) === 0) A = randMatrix(rng, 3, 3, -3, 4);
      const x = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const b = A.map((r) => r.reduce((s, a, i) => s + a * x[i], 0));
      const aug = A.map((r, i) => [...r, b[i]]);
      const id = [
        [1, 0, 0, x[0]],
        [0, 1, 0, x[1]],
        [0, 0, 1, x[2]],
      ];
      const arr = (m: number[][]) => `\\left[ \\begin{array}{ccc|c} ${m.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{array} \\right]`;
      return {
        latex: `${arr(aug)} \\xrightarrow{\\text{RREF}} ${arr(id)} \\implies \\mathbf{x} = ${matrix(x.map((e) => [e]), 'pmatrix')}`,
        check: () => det(A) !== 0 && A.every((r, i) => r.reduce((s, a, j) => s + a * x[j], 0) === b[i]),
      };
    },
  },
  {
    id: 't-cofactor-expansion',
    level: 4,
    generate(rng) {
      const A = randMatrix(rng, 3, 3, -3, 6);
      const [[a, b, c], [d, e, f], [g, h, i]] = A;
      const m1 = e * i - f * h;
      const m2 = d * i - f * g;
      const m3 = d * h - e * g;
      const total = a * m1 - b * m2 + c * m3;
      const vm = (m: number[][]) => matrix(m, 'vmatrix');
      const p = (n: number) => (n < 0 ? `(${n})` : String(n));
      return {
        latex:
          `\\begin{aligned} ${vm(A)} &= ${p(a)} ${vm([[e, f], [h, i]])} - ${p(b)} ${vm([[d, f], [g, i]])} + ${p(c)} ${vm([[d, e], [g, h]])} \\\\ ` +
          `&= ${p(a)} \\cdot ${p(m1)} - ${p(b)} \\cdot ${p(m2)} + ${p(c)} \\cdot ${p(m3)} \\\\ &= ${total} \\end{aligned}`,
        check: () => total === det(A),
      };
    },
  },
  {
    id: 't-diagonalization',
    level: 4,
    generate(rng) {
      const l1 = rng.int(-3, 5);
      let l2 = rng.int(-3, 5);
      if (l2 === l1) l2 = l1 + rng.int(1, 3);
      const P = unimodular2(rng);
      const dP = det(P);
      const Pinv = [
        [P[1][1] / dP, -P[0][1] / dP],
        [-P[1][0] / dP, P[0][0] / dP],
      ];
      const D = [
        [l1, 0],
        [0, l2],
      ];
      const A = matMul(matMul(P, D), Pinv).map((r) => r.map(Math.round));
      const n = rng.int(3, 5);
      const Dn = [
        [l1 ** n, 0],
        [0, l2 ** n],
      ];
      const An = matMul(matMul(P, Dn), Pinv).map((r) => r.map(Math.round));
      const env = rng.pick(['pmatrix', 'bmatrix']);
      const dn = matrix([[`${l1 < 0 ? `(${l1})` : l1}^{${n}}`, 0], [0, `${l2 < 0 ? `(${l2})` : l2}^{${n}}`]], env);
      return {
        latex: `${matrix(A, env)}^{${n}} = ${matrix(P, env)} ${dn} ${matrix(Pinv, env)} = ${matrix(An, env)}`,
        check: () => {
          let M = [[1, 0], [0, 1]];
          for (let k = 0; k < n; k++) M = matMul(M, A);
          return eqMat(M, An) && Math.abs(dP) === 1;
        },
      };
    },
  },
  {
    id: 't-repeated-parts',
    level: 3,
    generate(rng) {
      const n = rng.int(2, 4);
      const a = rng.int(2, 5);
      // ∫ x^n e^{ax} dx = e^{ax} Σ_{k=0}^n (-1)^k n!/(n-k)! x^{n-k} / a^{k+1}
      const coeffs: Q[] = Array.from({ length: n + 1 }, () => new Q(0));
      for (let k = 0; k <= n; k++) coeffs[n - k] = new Q((k % 2 ? -1 : 1) * (factorial(n) / factorial(n - k)), a ** (k + 1));
      const p = new Poly(coeffs);
      const sum = `\\sum_{k=0}^{${n}} \\frac{(-1)^{k} \\, ${n}!}{(${n} - k)! \\, ${a}^{k+1}} \\, x^{${n} - k}`;
      return {
        latex: `\\int x^{${n}} e^{${a}x}\\,dx = e^{${a}x} ${sum} + C = e^{${a}x} \\left( ${p.tex('x', { over: true })} \\right) + C`,
        check: () => {
          const F = (x: number) => Math.exp(a * x) * p.eval(x);
          const x0 = 0.7;
          return near((F(x0 + 1e-6) - F(x0 - 1e-6)) / 2e-6, x0 ** n * Math.exp(a * x0), 1e-5);
        },
      };
    },
  },
  {
    id: 't-gram-schmidt',
    level: 4,
    generate(rng) {
      // Two independent vectors in R^3; orthogonalise the second against the first.
      const u = [rng.int(-2, 3), rng.int(-2, 3), rng.int(1, 3)];
      let v = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
      const cross = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      while (cross(u, v).every((x) => x === 0)) v = [rng.int(-3, 3), rng.int(-3, 3), rng.int(1, 3)];
      const uv = u.reduce((s, x, i) => s + x * v[i], 0);
      const uu = u.reduce((s, x) => s + x * x, 0);
      const k = new Q(uv, uu);
      const w = v.map((x, i) => new Q(x).sub(k.mul(u[i])));
      const col = (x: (number | Q)[]) => matrix(x.map((e) => [e]), 'pmatrix');
      return {
        latex:
          `\\begin{aligned} \\mathbf{e}_1 &= ${col(u)} \\\\ ` +
          `\\mathbf{e}_2 &= \\mathbf{v} - \\frac{\\langle \\mathbf{v}, \\mathbf{e}_1 \\rangle}{\\langle \\mathbf{e}_1, \\mathbf{e}_1 \\rangle} \\, \\mathbf{e}_1 ` +
          `= ${col(v)} - \\frac{${uv}}{${uu}} ${col(u)} = ${col(w)} \\end{aligned}`,
        check: () => uv !== 0 && w.reduce((s, x, i) => s.add(x.mul(u[i])), new Q(0)).isZero(),
      };
    },
  },
];
