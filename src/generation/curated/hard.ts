import type { CuratedItem } from '../types';

export const ITEMS: CuratedItem[] = [
  // Combinatorics
  { id: 'h-binomial-theorem', level: 2, latex: String.raw`(x + y)^n = \sum_{@k = 0}^{n} \binom{n}{@k} x^{n - @k} y^@k`, vars: { k: ['k', 'j', 'i'] } },
  { id: 'h-vandermonde-identity', level: 2, latex: String.raw`\sum_{@k = 0}^{r} \binom{m}{@k} \binom{n}{r - @k} = \binom{m + n}{r}`, vars: { k: ['k', 'j', 'i'] } },
  { id: 'h-catalan-numbers', level: 2, latex: String.raw`C_n = \frac{1}{n + 1} \binom{2n}{n} = \frac{(2n)!}{(n + 1)! \, n!}` },
  { id: 'h-catalan-generating-function', level: 2, latex: String.raw`\sum_{@n = 0}^{\infty} C_@n x^@n = \frac{1 - \sqrt{1 - 4x}}{2x}`, vars: { n: ['n', 'k', 'm'] } },
  { id: 'h-binet-formula', level: 2, latex: String.raw`F_n = \frac{1}{\sqrt{5}} \left[ \left( \frac{1 + \sqrt{5}}{2} \right)^n - \left( \frac{1 - \sqrt{5}}{2} \right)^n \right]` },
  { id: 'h-derangements', level: 2, latex: String.raw`!n = n! \sum_{@k = 0}^{n} \frac{(-1)^@k}{@k!} = \left\lfloor \frac{n!}{e} + \frac{1}{2} \right\rfloor`, vars: { k: ['k', 'j', 'i'] } },
  { id: 'h-inclusion-exclusion', level: 2, latex: String.raw`\left| \bigcup_{i = 1}^{n} A_i \right| = \sum_{\emptyset \neq J \subseteq \{1, \ldots, n\}} (-1)^{|J| + 1} \left| \bigcap_{j \in J} A_j \right|` },
  { id: 'h-multinomial-theorem', level: 2, latex: String.raw`(x_1 + \cdots + x_m)^n = \sum_{k_1 + \cdots + k_m = n} \binom{n}{k_1, \ldots, k_m} \prod_{@t = 1}^{m} x_@t^{k_@t}`, vars: { t: ['t', 'j', 'i'] } },
  { id: 'h-pentagonal-number-theorem', level: 2, latex: String.raw`\prod_{@n = 1}^{\infty} (1 - x^@n) = \sum_{@k = -\infty}^{\infty} (-1)^@k x^{@k(3@k - 1)/2}`, vars: { n: ['n', 'm'], k: ['k', 'j'] } },
  { id: 'h-partition-generating-function', level: 2, latex: String.raw`\sum_{@n = 0}^{\infty} p(@n) x^@n = \prod_{@k = 1}^{\infty} \frac{1}{1 - x^@k}`, vars: { n: ['n', 'm'], k: ['k', 'j'] } },

  // Analysis: limits, products, inequalities
  { id: 'h-euler-mascheroni', level: 2, latex: String.raw`\gamma = \lim_{@n \to \infty} \left( \sum_{@k = 1}^{@n} \frac{1}{@k} - \ln @n \right)`, vars: { n: ['n', 'm', 'N'], k: ['k', 'j', 'i'] } },
  { id: 'h-stirling-limit', level: 2, latex: String.raw`\lim_{n \to \infty} \frac{n!}{\sqrt{2\pi n} \left( \frac{n}{e} \right)^n} = 1` },
  { id: 'h-sine-product', level: 2, latex: String.raw`\sin \pi x = \pi x \prod_{@n = 1}^{\infty} \left( 1 - \frac{x^2}{@n^2} \right)`, vars: { n: ['n', 'k', 'm'] } },
  { id: 'h-cauchy-schwarz-sums', level: 2, latex: String.raw`\left( \sum_{@i = 1}^{n} a_@i b_@i \right)^2 \leq \left( \sum_{@i = 1}^{n} a_@i^2 \right) \left( \sum_{@i = 1}^{n} b_@i^2 \right)`, vars: { i: ['i', 'k', 'j'] } },
  { id: 'h-holder-inequality', level: 2, latex: String.raw`\sum_{@i = 1}^{n} |x_@i y_@i| \leq \left( \sum_{@i = 1}^{n} |x_@i|^p \right)^{1/p} \left( \sum_{@i = 1}^{n} |y_@i|^q \right)^{1/q}, \quad \frac{1}{p} + \frac{1}{q} = 1`, vars: { i: ['i', 'k', 'j'] } },
  { id: 'h-jensen-inequality', level: 2, latex: String.raw`\varphi\left( \frac{1}{n} \sum_{@i = 1}^{n} x_@i \right) \leq \frac{1}{n} \sum_{@i = 1}^{n} \varphi(x_@i)`, vars: { i: ['i', 'k', 'j'] } },
  { id: 'h-binomial-series', level: 2, latex: String.raw`(1 + x)^\alpha = \sum_{@k = 0}^{\infty} \binom{\alpha}{@k} x^@k, \quad |x| < 1`, vars: { k: ['k', 'n', 'j'] } },
  { id: 'h-epsilon-delta-limit', level: 2, latex: String.raw`\forall \varepsilon > 0 \, \exists \delta > 0 : 0 < |x - a| < \delta \implies |f(x) - L| < \varepsilon` },
  { id: 'h-taylor-integral-remainder', level: 2, latex: String.raw`f(x) = \sum_{@k = 0}^{n} \frac{f^{(@k)}(a)}{@k!} (x - a)^@k + \frac{1}{n!} \int_{a}^{x} f^{(n + 1)}(t) (x - t)^n\,dt`, vars: { k: ['k', 'j', 'i'] } },
  { id: 'h-leibniz-integral-rule', level: 2, latex: String.raw`\frac{d}{dx} \int_{a(x)}^{b(x)} f(x, t)\,dt = f(x, b(x)) \, b'(x) - f(x, a(x)) \, a'(x) + \int_{a(x)}^{b(x)} \frac{\partial f}{\partial x}(x, t)\,dt` },

  // Floors and number theory
  { id: 'h-hermite-identity', level: 2, latex: String.raw`\sum_{@k = 0}^{n - 1} \left\lfloor x + \frac{@k}{n} \right\rfloor = \lfloor nx \rfloor`, vars: { k: ['k', 'j', 'i'] } },
  { id: 'h-legendre-formula', level: 2, latex: String.raw`\nu_p(n!) = \sum_{@k = 1}^{\infty} \left\lfloor \frac{n}{p^@k} \right\rfloor`, vars: { k: ['k', 'i', 'j'] } },
  { id: 'h-zeta-euler-product', level: 2, latex: String.raw`\zeta(s) = \sum_{@n = 1}^{\infty} \frac{1}{@n^s} = \prod_{p \text{ prime}} \frac{1}{1 - p^{-s}}, \quad \operatorname{Re}(s) > 1`, vars: { n: ['n', 'k', 'm'] } },
  { id: 'h-zeta-even-values', level: 2, latex: String.raw`\zeta(2k) = \frac{(-1)^{k + 1} B_{2k} (2\pi)^{2k}}{2 (2k)!}` },
  { id: 'h-bose-zeta-integral', level: 2, latex: String.raw`\zeta(s) \Gamma(s) = \int_{0}^{\infty} \frac{@x^{s - 1}}{e^@x - 1}\,d@x`, vars: { x: ['x', 't', 'u'] } },
  { id: 'h-mobius-inversion', level: 2, latex: String.raw`g(n) = \sum_{d \mid n} f(d) \iff f(n) = \sum_{d \mid n} \mu(d) \, g\left( \frac{n}{d} \right)` },
  { id: 'h-totient-product', level: 2, latex: String.raw`\varphi(n) = n \prod_{p \mid n} \left( 1 - \frac{1}{p} \right)` },
  { id: 'h-quadratic-reciprocity', level: 2, latex: String.raw`\left( \frac{p}{q} \right) \left( \frac{q}{p} \right) = (-1)^{\frac{p - 1}{2} \cdot \frac{q - 1}{2}}` },
  { id: 'h-euler-criterion', level: 2, latex: String.raw`\left( \frac{a}{p} \right) \equiv a^{\frac{p - 1}{2}} \pmod{p}` },

  // Special functions
  { id: 'h-gamma-reflection', level: 2, latex: String.raw`\Gamma(z) \Gamma(1 - z) = \frac{\pi}{\sin(\pi z)}, \quad z \notin \mathbb{Z}` },
  { id: 'h-legendre-duplication', level: 2, latex: String.raw`\Gamma(z) \Gamma\left( z + \frac{1}{2} \right) = 2^{1 - 2z} \sqrt{\pi} \, \Gamma(2z)` },

  // Vector calculus and PDE
  { id: 'h-divergence-theorem', level: 2, latex: String.raw`\iiint_V (\nabla \cdot \mathbf{F})\,dV = \oiint_{\partial V} \mathbf{F} \cdot \mathbf{n}\,dS` },
  { id: 'h-stokes-theorem', level: 2, latex: String.raw`\iint_S (\nabla \times \mathbf{F}) \cdot d\mathbf{S} = \oint_{\partial S} \mathbf{F} \cdot d\mathbf{r}` },
  { id: 'h-green-theorem', level: 2, latex: String.raw`\oint_C (L\,dx + M\,dy) = \iint_D \left( \frac{\partial M}{\partial x} - \frac{\partial L}{\partial y} \right) dx\,dy` },
  { id: 'h-gradient-cartesian', level: 2, latex: String.raw`\nabla f = \frac{\partial f}{\partial x} \mathbf{i} + \frac{\partial f}{\partial y} \mathbf{j} + \frac{\partial f}{\partial z} \mathbf{k}` },
  { id: 'h-curl-of-curl', level: 2, latex: String.raw`\nabla \times (\nabla \times \mathbf{A}) = \nabla(\nabla \cdot \mathbf{A}) - \nabla^2 \mathbf{A}` },
  { id: 'h-change-of-variables', level: 2, latex: String.raw`\int_{\varphi(U)} f(\mathbf{v})\,d\mathbf{v} = \int_{U} f(\varphi(\mathbf{u})) \, \lvert \det D\varphi(\mathbf{u}) \rvert\,d\mathbf{u}` },
  { id: 'h-heat-equation-2d', level: 2, latex: String.raw`\frac{\partial u}{\partial t} = \alpha \left( \frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2} \right)` },
  { id: 'h-laplace-equation', level: 2, latex: String.raw`\nabla^2 \phi = \frac{\partial^2 \phi}{\partial x^2} + \frac{\partial^2 \phi}{\partial y^2} + \frac{\partial^2 \phi}{\partial z^2} = 0` },
  { id: 'h-heat-kernel', level: 2, latex: String.raw`\Phi(x, t) = \frac{1}{(4\pi t)^{n/2}} e^{-\frac{|x|^2}{4t}}, \quad x \in \mathbb{R}^n, \; t > 0` },
  { id: 'h-dalembert-formula', level: 2, latex: String.raw`u(x, t) = \frac{\phi(x - ct) + \phi(x + ct)}{2} + \frac{1}{2c} \int_{x - ct}^{x + ct} \psi(@s)\,d@s`, vars: { s: ['s', 'y', 'z'] } },
  { id: 'h-heat-series-solution', level: 2, latex: String.raw`u(x, t) = \sum_{n = 1}^{\infty} b_n e^{-k(n\pi / L)^2 t} \sin \frac{n\pi x}{L}, \quad b_n = \frac{2}{L} \int_{0}^{L} f(x) \sin \frac{n\pi x}{L}\,dx` },
  { id: 'h-sturm-liouville', level: 2, latex: String.raw`\frac{d}{dx} \left[ p(x) \frac{dy}{dx} \right] + q(x) y = -\lambda w(x) y` },
  { id: 'h-laplace-beltrami', level: 2, latex: String.raw`\Delta f = \frac{1}{\sqrt{|g|}} \partial_i \left( \sqrt{|g|} \, g^{ij} \partial_j f \right)` },
  { id: 'h-gauss-bonnet', level: 2, latex: String.raw`\int_{M} K\,dA + \int_{\partial M} k_g\,ds = 2\pi \chi(M)` },

  // Complex and Fourier analysis
  { id: 'h-cauchy-differentiation-formula', level: 2, latex: String.raw`f^{(n)}(a) = \frac{n!}{2\pi i} \oint_\gamma \frac{f(z)}{(z - a)^{n + 1}}\,dz` },
  { id: 'h-cauchy-riemann', level: 2, latex: String.raw`\frac{\partial u}{\partial x} = \frac{\partial v}{\partial y}, \quad \frac{\partial u}{\partial y} = -\frac{\partial v}{\partial x}` },
  { id: 'h-rational-integral-residues', level: 2, latex: String.raw`\int_{-\infty}^{\infty} \frac{d@x}{(@x^2 + 1)^2} = \frac{\pi}{2}`, vars: { x: ['x', 't', 'u'] } },
  { id: 'h-fourier-cosine-lorentzian', level: 2, latex: String.raw`\int_{-\infty}^{\infty} \frac{\cos(a@x)}{@x^2 + 1}\,d@x = \pi e^{-|a|}`, vars: { x: ['x', 't', 'u'] } },
  { id: 'h-fourier-series', level: 2, latex: String.raw`f(x) = \frac{a_0}{2} + \sum_{@n = 1}^{\infty} \left( a_@n \cos \frac{2\pi @n x}{T} + b_@n \sin \frac{2\pi @n x}{T} \right)`, vars: { n: ['n', 'k', 'm'] } },
  { id: 'h-parseval-identity', level: 2, latex: String.raw`\frac{1}{2\pi} \int_{-\pi}^{\pi} |f(x)|^2\,dx = \sum_{@n = -\infty}^{\infty} |c_@n|^2`, vars: { n: ['n', 'k', 'm'] } },
  { id: 'h-plancherel', level: 2, latex: String.raw`\int_{-\infty}^{\infty} |f(x)|^2\,dx = \int_{-\infty}^{\infty} |\hat{f}(\xi)|^2\,d\xi` },
  { id: 'h-poisson-summation', level: 2, latex: String.raw`\sum_{@n = -\infty}^{\infty} f(@n) = \sum_{@k = -\infty}^{\infty} \hat{f}(@k)`, vars: { n: ['n', 'm'], k: ['k', 'j'] } },
  { id: 'h-dirichlet-kernel', level: 2, latex: String.raw`D_n(x) = \sum_{@k = -n}^{n} e^{i@kx} = \frac{\sin\left( \left( n + \frac{1}{2} \right) x \right)}{\sin \frac{x}{2}}`, vars: { k: ['k', 'j', 'm'] } },

  // Linear algebra and functional analysis
  { id: 'h-cauchy-schwarz-inner-product', level: 2, latex: String.raw`\lvert \langle u, v \rangle \rvert \leq \lVert u \rVert \, \lVert v \rVert` },
  { id: 'h-parallelogram-law', level: 2, latex: String.raw`\|x + y\|^2 + \|x - y\|^2 = 2\|x\|^2 + 2\|y\|^2` },
  { id: 'h-polarization-identity', level: 2, latex: String.raw`\langle x, y \rangle = \frac{1}{4} \left( \|x + y\|^2 - \|x - y\|^2 \right)` },
  { id: 'h-leibniz-determinant', level: 2, latex: String.raw`\det A = \sum_{\sigma \in S_n} \operatorname{sgn}(\sigma) \prod_{@i = 1}^{n} a_{@i, \sigma(@i)}`, vars: { i: ['i', 'k', 'j'] } },
  { id: 'h-matrix-exponential', level: 2, latex: String.raw`e^A = \sum_{@k = 0}^{\infty} \frac{A^@k}{@k!}, \quad \det e^A = e^{\operatorname{tr} A}`, vars: { k: ['k', 'n', 'j'] } },
  { id: 'h-rayleigh-quotient', level: 2, latex: String.raw`\lambda_{\max} = \max_{\mathbf{x} \neq \mathbf{0}} \frac{\mathbf{x}^T A \mathbf{x}}{\mathbf{x}^T \mathbf{x}}` },
  { id: 'h-frobenius-norm', level: 2, latex: String.raw`\|A\|_F = \sqrt{\sum_{i = 1}^{m} \sum_{j = 1}^{n} |a_{ij}|^2} = \sqrt{\operatorname{tr}(A^* A)}` },
  { id: 'h-lp-norm', level: 2, latex: String.raw`\|f\|_{L^p} = \left( \int_{\Omega} |f(@x)|^p\,d@x \right)^{1/p}`, vars: { x: ['x', 't', 'y'] } },
  { id: 'h-bessel-inequality', level: 2, latex: String.raw`\sum_{@n = 1}^{\infty} |\langle x, e_@n \rangle|^2 \leq \|x\|^2`, vars: { n: ['n', 'k', 'm'] } },

  // Algebra and measure theory
  { id: 'h-burnside-lemma', level: 2, latex: String.raw`|X / G| = \frac{1}{|G|} \sum_{g \in G} |X^g|` },
  { id: 'h-dihedral-presentation', level: 2, latex: String.raw`D_n = \langle r, s \mid r^n = s^2 = 1, \; srs^{-1} = r^{-1} \rangle, \quad |D_n| = 2n` },
  { id: 'h-countable-additivity', level: 2, latex: String.raw`\mu\left( \bigcup_{@i = 1}^{\infty} A_@i \right) = \sum_{@i = 1}^{\infty} \mu(A_@i), \quad A_@i \cap A_@j = \emptyset \text{ for } @i \neq @j`, vars: { i: ['i', 'n'], j: ['j', 'm'] } },

  // Probability and statistics
  { id: 'h-moment-generating-function', level: 2, latex: String.raw`M_X(t) = \mathbb{E}\left[ e^{tX} \right] = \sum_{@n = 0}^{\infty} \frac{t^@n \, \mathbb{E}[X^@n]}{@n!}`, vars: { n: ['n', 'k', 'm'] } },
  { id: 'h-bayes-continuous', level: 2, latex: String.raw`f_{\Theta \mid X}(\theta \mid x) = \frac{f_{X \mid \Theta}(x \mid \theta) \, f_\Theta(\theta)}{\int f_{X \mid \Theta}(x \mid t) \, f_\Theta(t)\,dt}` },
  { id: 'h-central-limit-theorem', level: 2, latex: String.raw`\lim_{n \to \infty} \Pr\left( \frac{S_n - n\mu}{\sigma \sqrt{n}} \leq z \right) = \frac{1}{\sqrt{2\pi}} \int_{-\infty}^{z} e^{-@t^2/2}\,d@t`, vars: { t: ['t', 'x', 'u'] } },
  { id: 'h-covariance', level: 2, latex: String.raw`\operatorname{Cov}(X, Y) = \mathbb{E}\left[ (X - \mathbb{E}[X])(Y - \mathbb{E}[Y]) \right] = \mathbb{E}[XY] - \mathbb{E}[X] \, \mathbb{E}[Y]` },

  // Classical mechanics
  { id: 'h-hamilton-equations', level: 2, latex: String.raw`\frac{dq_@i}{dt} = \frac{\partial H}{\partial p_@i}, \quad \frac{dp_@i}{dt} = -\frac{\partial H}{\partial q_@i}`, vars: { i: ['i', 'j', 'k'] } },
  { id: 'h-euler-lagrange', level: 2, latex: String.raw`\frac{d}{dt} \left( \frac{\partial L}{\partial \dot{q}_@i} \right) - \frac{\partial L}{\partial q_@i} = 0`, vars: { i: ['i', 'j', 'k'] } },
  { id: 'h-poisson-bracket', level: 2, latex: String.raw`\{f, g\} = \sum_{@i = 1}^{n} \left( \frac{\partial f}{\partial q_@i} \frac{\partial g}{\partial p_@i} - \frac{\partial f}{\partial p_@i} \frac{\partial g}{\partial q_@i} \right)`, vars: { i: ['i', 'j', 'k'] } },

  // Electromagnetism
  { id: 'h-biot-savart', level: 2, latex: String.raw`d\mathbf{B} = \frac{\mu_0}{4\pi} \frac{I \, d\boldsymbol{\ell} \times \hat{\mathbf{r}}}{r^2}` },
  { id: 'h-poynting-theorem', level: 2, latex: String.raw`\frac{\partial u}{\partial t} + \nabla \cdot \mathbf{S} = -\mathbf{J} \cdot \mathbf{E}, \quad \mathbf{S} = \frac{1}{\mu_0} \mathbf{E} \times \mathbf{B}` },

  // Quantum mechanics
  { id: 'h-schrodinger-equation', level: 2, latex: String.raw`i\hbar \frac{\partial}{\partial t} \Psi(\mathbf{r}, t) = \left( -\frac{\hbar^2}{2m} \nabla^2 + V(\mathbf{r}, t) \right) \Psi(\mathbf{r}, t)` },
  { id: 'h-ehrenfest-theorem', level: 2, latex: String.raw`\frac{d}{dt} \langle A \rangle = \frac{1}{i\hbar} \langle [A, H] \rangle + \left\langle \frac{\partial A}{\partial t} \right\rangle` },
  { id: 'h-harmonic-oscillator-hamiltonian', level: 2, latex: String.raw`\hat{H} = \hbar\omega \left( \hat{a}^\dagger \hat{a} + \frac{1}{2} \right), \quad E_n = \hbar\omega \left( n + \frac{1}{2} \right)` },
  { id: 'h-rydberg-formula', level: 2, latex: String.raw`\frac{1}{\lambda} = R_\infty Z^2 \left( \frac{1}{n_1^2} - \frac{1}{n_2^2} \right)` },
  { id: 'h-fermi-golden-rule', level: 2, latex: String.raw`\Gamma_{i \to f} = \frac{2\pi}{\hbar} \left| \langle f | H' | i \rangle \right|^2 \rho(E_f)` },
  { id: 'h-bell-states', level: 2, latex: String.raw`|\Phi^\pm\rangle = \frac{|00\rangle \pm |11\rangle}{\sqrt{2}}, \quad |\Psi^\pm\rangle = \frac{|01\rangle \pm |10\rangle}{\sqrt{2}}` },

  // Thermodynamics and statistical mechanics
  { id: 'h-maxwell-boltzmann-distribution', level: 2, latex: String.raw`f(v) = 4\pi \left( \frac{m}{2\pi k_B T} \right)^{3/2} v^2 e^{-\frac{mv^2}{2k_B T}}` },
  { id: 'h-fermi-dirac', level: 2, latex: String.raw`\langle n_i \rangle = \frac{1}{e^{(\varepsilon_i - \mu)/k_B T} + 1}` },
  { id: 'h-maxwell-relation', level: 2, latex: String.raw`\left( \frac{\partial T}{\partial V} \right)_S = -\left( \frac{\partial p}{\partial S} \right)_V` },

  // Fluids and relativity
  { id: 'h-euler-equations-fluid', level: 2, latex: String.raw`\frac{\partial \mathbf{u}}{\partial t} + (\mathbf{u} \cdot \nabla) \mathbf{u} = -\frac{1}{\rho} \nabla p + \mathbf{g}` },
  { id: 'h-geodesic-equation', level: 2, latex: String.raw`\frac{d^2 x^\mu}{d\tau^2} + \Gamma^\mu_{\alpha\beta} \frac{dx^\alpha}{d\tau} \frac{dx^\beta}{d\tau} = 0` },
  { id: 'h-schwarzschild-metric', level: 2, latex: String.raw`ds^2 = -\left( 1 - \frac{r_s}{r} \right) c^2\,dt^2 + \left( 1 - \frac{r_s}{r} \right)^{-1} dr^2 + r^2 (d\theta^2 + \sin^2 \theta \, d\varphi^2)` },
];
