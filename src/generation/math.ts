/** Exact arithmetic helpers used by parameterised templates. */

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

export function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function primeFactors(n: number): Map<number, number> {
  const f = new Map<number, number>();
  for (let p = 2; p * p <= n; p++) {
    while (n % p === 0) {
      f.set(p, (f.get(p) ?? 0) + 1);
      n /= p;
    }
  }
  if (n > 1) f.set(n, (f.get(n) ?? 0) + 1);
  return f;
}

export function totient(n: number): number {
  let r = n;
  for (const p of primeFactors(n).keys()) r = (r / p) * (p - 1);
  return r;
}

export function modPow(base: number, exp: number, mod: number): number {
  let r = 1;
  base %= mod;
  while (exp > 0) {
    if (exp & 1) r = (r * base) % mod;
    base = (base * base) % mod;
    exp >>= 1;
  }
  return r;
}

/** n = a^2 * b with b square-free; returns [a, b]. */
export function splitSquare(n: number): [number, number] {
  let a = 1;
  let b = n;
  for (let p = 2; p * p <= b; p++) {
    while (b % (p * p) === 0) {
      a *= p;
      b /= p * p;
    }
  }
  return [a, b];
}

export class Q {
  readonly n: number;
  readonly d: number;
  constructor(n: number, d = 1) {
    if (d === 0) throw new Error('zero denominator');
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d) || 1;
    this.n = n / g;
    this.d = d / g;
  }
  static of(x: number | Q): Q {
    return x instanceof Q ? x : new Q(x);
  }
  add(o: number | Q): Q {
    const b = Q.of(o);
    return new Q(this.n * b.d + b.n * this.d, this.d * b.d);
  }
  sub(o: number | Q): Q {
    return this.add(Q.of(o).neg());
  }
  mul(o: number | Q): Q {
    const b = Q.of(o);
    return new Q(this.n * b.n, this.d * b.d);
  }
  div(o: number | Q): Q {
    const b = Q.of(o);
    return new Q(this.n * b.d, this.d * b.n);
  }
  neg(): Q {
    return new Q(-this.n, this.d);
  }
  pow(k: number): Q {
    let r = new Q(1);
    for (let i = 0; i < k; i++) r = r.mul(this);
    return r;
  }
  isZero() {
    return this.n === 0;
  }
  isInt() {
    return this.d === 1;
  }
  eq(o: number | Q) {
    const b = Q.of(o);
    return this.n === b.n && this.d === b.d;
  }
  value() {
    return this.n / this.d;
  }
  /** `3`, `-2`, `\frac{1}{2}`, `-\frac{3}{4}` */
  tex(): string {
    if (this.d === 1) return String(this.n);
    const s = `\\frac{${Math.abs(this.n)}}{${this.d}}`;
    return this.n < 0 ? `-${s}` : s;
  }
}

/** Polynomial with rational coefficients; coeffs[i] multiplies x^i. */
export class Poly {
  readonly c: Q[];
  constructor(coeffs: (number | Q)[]) {
    const c = coeffs.map(Q.of);
    while (c.length > 1 && c[c.length - 1].isZero()) c.pop();
    this.c = c.length ? c : [new Q(0)];
  }
  static fromRoots(roots: number[], lead = 1): Poly {
    let p = new Poly([lead]);
    for (const r of roots) p = p.mul(new Poly([-r, 1]));
    return p;
  }
  get degree() {
    return this.c.length - 1;
  }
  add(o: Poly): Poly {
    const n = Math.max(this.c.length, o.c.length);
    const out: Q[] = [];
    for (let i = 0; i < n; i++) out.push((this.c[i] ?? new Q(0)).add(o.c[i] ?? new Q(0)));
    return new Poly(out);
  }
  sub(o: Poly): Poly {
    return this.add(o.scale(-1));
  }
  scale(k: number | Q): Poly {
    return new Poly(this.c.map((x) => x.mul(k)));
  }
  mul(o: Poly): Poly {
    const out: Q[] = Array.from({ length: this.c.length + o.c.length - 1 }, () => new Q(0));
    this.c.forEach((a, i) => o.c.forEach((b, j) => (out[i + j] = out[i + j].add(a.mul(b)))));
    return new Poly(out);
  }
  pow(k: number): Poly {
    let r = new Poly([1]);
    for (let i = 0; i < k; i++) r = r.mul(this);
    return r;
  }
  derivative(): Poly {
    return new Poly(this.c.slice(1).map((x, i) => x.mul(i + 1)));
  }
  /** Antiderivative with zero constant term. */
  integral(): Poly {
    return new Poly([new Q(0), ...this.c.map((x, i) => x.div(i + 1))]);
  }
  evalQ(x: number | Q): Q {
    let r = new Q(0);
    for (let i = this.c.length - 1; i >= 0; i--) r = r.mul(x).add(this.c[i]);
    return r;
  }
  eval(x: number): number {
    let r = 0;
    for (let i = this.c.length - 1; i >= 0; i--) r = r * x + this.c[i].value();
    return r;
  }
  isZero() {
    return this.c.length === 1 && this.c[0].isZero();
  }
  /**
   * LaTeX in descending powers. `over` writes rational coefficients as
   * `\frac{3x^{2}}{4}` instead of `\frac{3}{4}x^{2}`.
   */
  tex(v = 'x', opts: { over?: boolean } = {}): string {
    const terms: { neg: boolean; body: string }[] = [];
    for (let i = this.c.length - 1; i >= 0; i--) {
      const q = this.c[i];
      if (q.isZero()) continue;
      const neg = q.n < 0;
      const an = Math.abs(q.n);
      const mono = i === 0 ? '' : i === 1 ? v : `${v}^{${i}}`;
      let body: string;
      if (i === 0) body = q.d === 1 ? String(an) : `\\frac{${an}}{${q.d}}`;
      else if (q.d === 1) body = (an === 1 ? '' : String(an)) + mono;
      else if (opts.over) body = `\\frac{${an === 1 ? '' : an}${mono}}{${q.d}}`;
      else body = `\\frac{${an}}{${q.d}}${mono}`;
      terms.push({ neg, body });
    }
    if (!terms.length) return '0';
    return terms.map((t, k) => (k === 0 ? (t.neg ? '-' : '') + t.body : (t.neg ? ' - ' : ' + ') + t.body)).join('');
  }
}

/** `(x - 3)`, `(x + 2)`, or `x` for a zero root. */
export function linearFactor(v: string, root: number): string {
  if (root === 0) return v;
  return root > 0 ? `(${v} - ${root})` : `(${v} + ${-root})`;
}

/** `+ 3`, `- 3` for joining a signed term. */
export function signed(n: number | Q, body = ''): string {
  const q = Q.of(n);
  const abs = q.n < 0 ? q.neg() : q;
  const mag = body && abs.eq(1) ? '' : abs.tex();
  return `${q.n < 0 ? '-' : '+'} ${mag}${body}`;
}

/** Coefficient prefix: 1 → '', -1 → '-', 3 → '3'. */
export function coef(n: number): string {
  return n === 1 ? '' : n === -1 ? '-' : String(n);
}

/** Numerical integration (composite Simpson) for verification. */
export function integrate(f: (x: number) => number, a: number, b: number, n = 2000): number {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

export const near = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
