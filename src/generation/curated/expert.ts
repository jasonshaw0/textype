import type { CuratedItem } from '../types';

export const ITEMS: CuratedItem[] = [
  // Matrices and determinants
  { id: 'x-rotation-matrix', level: 3, latex: String.raw`R(\theta) = \begin{pmatrix} \cos \theta & -\sin \theta \\ \sin \theta & \cos \theta \end{pmatrix}` },
  { id: 'x-determinant-2x2', level: 3, latex: String.raw`\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = \begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc` },
  { id: 'x-determinant-3x3', level: 3, latex: String.raw`\begin{vmatrix} a & b & c \\ d & e & f \\ g & h & i \end{vmatrix} = a(ei - fh) - b(di - fg) + c(dh - eg)` },
  { id: 'x-inverse-2x2', level: 3, latex: String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}` },
  { id: 'x-matrix-multiplication', level: 3, latex: String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} e & f \\ g & h \end{pmatrix} = \begin{pmatrix} ae + bg & af + bh \\ ce + dg & cf + dh \end{pmatrix}` },
  { id: 'x-cramer-rule', level: 3, latex: String.raw`x_1 = \frac{\begin{vmatrix} b_1 & a_{12} \\ b_2 & a_{22} \end{vmatrix}}{\begin{vmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{vmatrix}}` },
  { id: 'x-characteristic-polynomial-2x2', level: 3, latex: String.raw`\det(A - \lambda I) = \begin{vmatrix} a - \lambda & b \\ c & d - \lambda \end{vmatrix} = \lambda^2 - (a + d)\lambda + (ad - bc)` },
  { id: 'x-eigenvector-example', level: 3, latex: String.raw`\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} \begin{pmatrix} 1 \\ 1 \end{pmatrix} = 3 \begin{pmatrix} 1 \\ 1 \end{pmatrix}, \quad \lambda \in \{1, 3\}` },
  { id: 'x-diagonalization-power', level: 3, latex: String.raw`A = PDP^{-1} \implies A^k = P \begin{pmatrix} \lambda_1^k & & \\ & \ddots & \\ & & \lambda_n^k \end{pmatrix} P^{-1}` },
  { id: 'x-jordan-block', level: 3, latex: String.raw`J_k(\lambda) = \begin{pmatrix} \lambda & 1 & & \\ & \lambda & \ddots & \\ & & \ddots & 1 \\ & & & \lambda \end{pmatrix}` },
  { id: 'x-fibonacci-matrix', level: 3, latex: String.raw`\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^n = \begin{pmatrix} F_{n + 1} & F_n \\ F_n & F_{n - 1} \end{pmatrix}` },
  { id: 'x-jacobian-matrix', level: 3, latex: String.raw`J = \begin{bmatrix} \frac{\partial f_1}{\partial x_1} & \cdots & \frac{\partial f_1}{\partial x_n} \\ \vdots & \ddots & \vdots \\ \frac{\partial f_m}{\partial x_1} & \cdots & \frac{\partial f_m}{\partial x_n} \end{bmatrix}` },
  { id: 'x-polar-jacobian', level: 3, latex: String.raw`\frac{\partial(x, y)}{\partial(r, \theta)} = \begin{vmatrix} \cos \theta & -r \sin \theta \\ \sin \theta & r \cos \theta \end{vmatrix} = r` },
  { id: 'x-hessian-test', level: 3, latex: String.raw`H = \begin{pmatrix} f_{xx} & f_{xy} \\ f_{yx} & f_{yy} \end{pmatrix}, \quad D = f_{xx} f_{yy} - f_{xy}^2` },
  { id: 'x-quadratic-form', level: 3, latex: String.raw`\begin{pmatrix} x & y \end{pmatrix} \begin{pmatrix} a & b \\ b & c \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = ax^2 + 2bxy + cy^2` },
  { id: 'x-wronskian', level: 3, latex: String.raw`W(y_1, y_2)(x) = \begin{vmatrix} y_1(x) & y_2(x) \\ y_1'(x) & y_2'(x) \end{vmatrix} = y_1 y_2' - y_1' y_2` },
  { id: 'x-rodrigues-rotation', level: 3, latex: String.raw`R = I + (\sin \theta) K + (1 - \cos \theta) K^2, \quad K = \begin{pmatrix} 0 & -k_z & k_y \\ k_z & 0 & -k_x \\ -k_y & k_x & 0 \end{pmatrix}` },
  { id: 'x-complex-matrix-representation', level: 3, latex: String.raw`a + bi \mapsto \begin{pmatrix} a & -b \\ b & a \end{pmatrix}, \quad |a + bi|^2 = \det \begin{pmatrix} a & -b \\ b & a \end{pmatrix}` },
  { id: 'x-augmented-matrix', level: 3, latex: String.raw`\left[ \begin{array}{ccc|c} 1 & 2 & 3 & 6 \\ 0 & 1 & 4 & 5 \\ 0 & 0 & 1 & 1 \end{array} \right] \implies x = y = z = 1` },
  { id: 'x-markov-stationary', level: 3, latex: String.raw`P = \begin{pmatrix} 1 - a & a \\ b & 1 - b \end{pmatrix}, \quad \pi P = \pi \implies \pi = \left( \frac{b}{a + b}, \frac{a}{a + b} \right)` },
  { id: 'x-bivariate-covariance', level: 3, latex: String.raw`\Sigma = \begin{pmatrix} \sigma_1^2 & \rho \sigma_1 \sigma_2 \\ \rho \sigma_1 \sigma_2 & \sigma_2^2 \end{pmatrix}, \quad \det \Sigma = \sigma_1^2 \sigma_2^2 (1 - \rho^2)` },

  // Quantum and relativistic matrices
  { id: 'x-pauli-matrices', level: 3, latex: String.raw`\sigma_x = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \quad \sigma_y = \begin{pmatrix} 0 & -i \\ i & 0 \end{pmatrix}, \quad \sigma_z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}` },
  { id: 'x-su2-matrix', level: 3, latex: String.raw`U = \begin{pmatrix} \alpha & -\bar{\beta} \\ \beta & \bar{\alpha} \end{pmatrix}, \quad |\alpha|^2 + |\beta|^2 = 1` },
  { id: 'x-dirac-gamma-matrices', level: 3, latex: String.raw`\gamma^0 = \begin{pmatrix} I_2 & 0 \\ 0 & -I_2 \end{pmatrix}, \quad \gamma^k = \begin{pmatrix} 0 & \sigma^k \\ -\sigma^k & 0 \end{pmatrix}, \quad \{\gamma^\mu, \gamma^\nu\} = 2\eta^{\mu\nu} I_4` },
  { id: 'x-hadamard-gate', level: 3, latex: String.raw`H = \frac{1}{\sqrt{2}} \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}, \quad H|0\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}}` },
  { id: 'x-cnot-gate', level: 3, latex: String.raw`\mathrm{CNOT} = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 1 \\ 0 & 0 & 1 & 0 \end{bmatrix}, \quad \mathrm{CNOT}|10\rangle = |11\rangle` },
  { id: 'x-bloch-density-matrix', level: 3, latex: String.raw`\rho = \frac{1}{2} (I + \vec{r} \cdot \vec{\sigma}) = \frac{1}{2} \begin{pmatrix} 1 + z & x - iy \\ x + iy & 1 - z \end{pmatrix}` },
  { id: 'x-electromagnetic-tensor', level: 3, latex: String.raw`F^{\mu\nu} = \begin{pmatrix} 0 & -E_x/c & -E_y/c & -E_z/c \\ E_x/c & 0 & -B_z & B_y \\ E_y/c & B_z & 0 & -B_x \\ E_z/c & -B_y & B_x & 0 \end{pmatrix}` },
  { id: 'x-perfect-fluid-stress-energy', level: 3, latex: String.raw`T^{\mu\nu} = \begin{pmatrix} \rho c^2 & 0 & 0 & 0 \\ 0 & p & 0 & 0 \\ 0 & 0 & p & 0 \\ 0 & 0 & 0 & p \end{pmatrix}` },
  { id: 'x-inertia-tensor', level: 3, latex: String.raw`I = \begin{pmatrix} I_{xx} & I_{xy} & I_{xz} \\ I_{yx} & I_{yy} & I_{yz} \\ I_{zx} & I_{zy} & I_{zz} \end{pmatrix}, \quad I_{xx} = \int (y^2 + z^2)\,dm` },

  // Differential geometry
  { id: 'x-frenet-serret', level: 3, latex: String.raw`\frac{d}{ds} \begin{pmatrix} \mathbf{T} \\ \mathbf{N} \\ \mathbf{B} \end{pmatrix} = \begin{pmatrix} 0 & \kappa & 0 \\ -\kappa & 0 & \tau \\ 0 & -\tau & 0 \end{pmatrix} \begin{pmatrix} \mathbf{T} \\ \mathbf{N} \\ \mathbf{B} \end{pmatrix}` },
  { id: 'x-fundamental-forms-curvature', level: 3, latex: String.raw`\mathrm{I} = \begin{pmatrix} E & F \\ F & G \end{pmatrix}, \quad \mathrm{II} = \begin{pmatrix} L & M \\ M & N \end{pmatrix}, \quad K = \frac{LN - M^2}{EG - F^2}` },
  { id: 'x-sphere-metric', level: 3, latex: String.raw`g_{ij} = \begin{pmatrix} R^2 & 0 \\ 0 & R^2 \sin^2 \theta \end{pmatrix}, \quad K = \frac{1}{R^2}` },

  // Piecewise definitions
  { id: 'x-sign-function', level: 3, latex: String.raw`\operatorname{sgn}(x) = \begin{cases} -1 & \text{if } x < 0 \\ 0 & \text{if } x = 0 \\ 1 & \text{if } x > 0 \end{cases}` },
  { id: 'x-dirichlet-function', level: 3, latex: String.raw`\mathbf{1}_{\mathbb{Q}}(x) = \begin{cases} 1 & x \in \mathbb{Q} \\ 0 & x \in \mathbb{R} \setminus \mathbb{Q} \end{cases}` },
  { id: 'x-collatz-map', level: 3, latex: String.raw`C(n) = \begin{cases} n/2 & \text{if } n \equiv 0 \pmod{2} \\ 3n + 1 & \text{if } n \equiv 1 \pmod{2} \end{cases}` },
  { id: 'x-kronecker-delta', level: 3, latex: String.raw`\delta_{ij} = \begin{cases} 1 & i = j \\ 0 & i \neq j \end{cases}, \quad \sum_{j} \delta_{ij} a_j = a_i` },
  { id: 'x-mobius-function', level: 3, latex: String.raw`\mu(n) = \begin{cases} 1 & \text{if } n = 1 \\ (-1)^k & \text{if } n = p_1 p_2 \cdots p_k, \; p_1 < p_2 < \cdots < p_k \\ 0 & \text{if } p^2 \mid n \end{cases}` },
  { id: 'x-uniform-density', level: 3, latex: String.raw`f(x) = \begin{cases} \frac{1}{b - a} & a \leq x \leq b \\ 0 & \text{otherwise} \end{cases}, \quad \mathbb{E}[X] = \frac{a + b}{2}` },
  { id: 'x-exponential-cdf', level: 3, latex: String.raw`F(x) = \begin{cases} 1 - e^{-\lambda x} & x \geq 0 \\ 0 & x < 0 \end{cases}, \quad \mathbb{E}[X] = \frac{1}{\lambda}` },
  { id: 'x-master-theorem-mergesort', level: 3, latex: String.raw`T(n) = \begin{cases} \Theta(1) & n = 1 \\ 2T(n/2) + \Theta(n) & n > 1 \end{cases} \implies T(n) = \Theta(n \log n)` },
  { id: 'x-ackermann-function', level: 3, latex: String.raw`A(m, n) = \begin{cases} n + 1 & m = 0 \\ A(m - 1, 1) & m > 0, \; n = 0 \\ A(m - 1, A(m, n - 1)) & m > 0, \; n > 0 \end{cases}` },
  { id: 'x-linear-system-solution', level: 3, latex: String.raw`\begin{cases} 2x + 3y = 7 \\ x - y = 1 \end{cases} \implies x = 2, \; y = 1` },
  { id: 'x-damped-oscillator-regimes', level: 3, latex: String.raw`x(t) = \begin{cases} e^{-\gamma t} (A \cos \omega_d t + B \sin \omega_d t) & \gamma < \omega_0 \\ (A + Bt) e^{-\gamma t} & \gamma = \omega_0 \\ A e^{r_+ t} + B e^{r_- t} & \gamma > \omega_0 \end{cases}` },
  { id: 'x-laplace-fundamental-solution', level: 3, latex: String.raw`\Phi(x) = \begin{cases} -\frac{1}{2\pi} \ln |x| & n = 2 \\ \frac{1}{n(n - 2)\alpha(n)} \frac{1}{|x|^{n - 2}} & n \geq 3 \end{cases}` },
  { id: 'x-heat-boundary-value-problem', level: 3, latex: String.raw`\begin{cases} u_t = k u_{xx} & 0 < x < L, \; t > 0 \\ u(0, t) = u(L, t) = 0 & t > 0 \\ u(x, 0) = f(x) & 0 < x < L \end{cases}` },

  // Aligned derivations and systems
  { id: 'x-completing-the-square', level: 3, latex: String.raw`\begin{aligned} ax^2 + bx + c &= a\left( x + \frac{b}{2a} \right)^2 + c - \frac{b^2}{4a} \\ &= a\left( x + \frac{b}{2a} \right)^2 - \frac{b^2 - 4ac}{4a} \end{aligned}` },
  { id: 'x-gaussian-integral-derivation', level: 3, latex: String.raw`\begin{aligned} I^2 &= \left( \int_{-\infty}^{\infty} e^{-x^2}\,dx \right)^2 = \int_{-\infty}^{\infty} \int_{-\infty}^{\infty} e^{-(x^2 + y^2)}\,dx\,dy \\ &= \int_{0}^{2\pi} \int_{0}^{\infty} e^{-r^2} r\,dr\,d\theta = \pi \end{aligned}` },
  { id: 'x-telescoping-sum-derivation', level: 3, latex: String.raw`\begin{aligned} \sum_{@k = 1}^{n} \frac{1}{@k(@k + 1)} &= \sum_{@k = 1}^{n} \left( \frac{1}{@k} - \frac{1}{@k + 1} \right) \\ &= 1 - \frac{1}{n + 1} \end{aligned}`, vars: { k: ['k', 'j', 'i'] } },
  { id: 'x-integration-by-parts-example', level: 3, latex: String.raw`\begin{aligned} \int @x e^@x\,d@x &= @x e^@x - \int e^@x\,d@x \\ &= (@x - 1) e^@x + C \end{aligned}`, vars: { x: ['x', 't', 'u'] } },
  { id: 'x-variance-derivation', level: 3, latex: String.raw`\begin{aligned} \operatorname{Var}(X) &= \mathbb{E}\left[ (X - \mu)^2 \right] \\ &= \mathbb{E}[X^2] - 2\mu \mathbb{E}[X] + \mu^2 \\ &= \mathbb{E}[X^2] - \mu^2 \end{aligned}` },
  { id: 'x-triple-angle', level: 3, latex: String.raw`\begin{aligned} \cos 3\theta &= 4\cos^3 \theta - 3\cos \theta \\ \sin 3\theta &= 3\sin \theta - 4\sin^3 \theta \end{aligned}` },
  { id: 'x-pythagorean-triples', level: 3, latex: String.raw`\begin{gathered} a = m^2 - n^2, \quad b = 2mn, \quad c = m^2 + n^2 \\ a^2 + b^2 = c^2 \end{gathered}` },
  { id: 'x-lorentz-transformation', level: 3, latex: String.raw`\begin{aligned} t' &= \gamma \left( t - \frac{vx}{c^2} \right) \\ x' &= \gamma (x - vt) \\ y' &= y, \quad z' = z \end{aligned}` },
  { id: 'x-thermodynamic-potentials', level: 3, latex: String.raw`\begin{aligned} dU &= T\,dS - p\,dV \\ dH &= T\,dS + V\,dp \\ dF &= -S\,dT - p\,dV \\ dG &= -S\,dT + V\,dp \end{aligned}` },
  { id: 'x-lotka-volterra', level: 3, latex: String.raw`\begin{aligned} \frac{dx}{dt} &= \alpha x - \beta xy \\ \frac{dy}{dt} &= \delta xy - \gamma y \end{aligned}` },
  { id: 'x-lorenz-system', level: 3, latex: String.raw`\begin{aligned} \dot{x} &= \sigma (y - x) \\ \dot{y} &= x(\rho - z) - y \\ \dot{z} &= xy - \beta z \end{aligned}` },
  { id: 'x-sir-model', level: 3, latex: String.raw`\begin{aligned} \frac{dS}{dt} &= -\frac{\beta SI}{N} \\ \frac{dI}{dt} &= \frac{\beta SI}{N} - \gamma I \\ \frac{dR}{dt} &= \gamma I \end{aligned}` },
  { id: 'x-oscillator-first-order-system', level: 3, latex: String.raw`\frac{d}{dt} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ -\omega^2 & 0 \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix}` },

  // Arrays and tables
  { id: 'x-truth-table-and', level: 3, latex: String.raw`\begin{array}{c|c|c} p & q & p \land q \\ \hline T & T & T \\ T & F & F \\ F & T & F \\ F & F & F \end{array}` },
  { id: 'x-cayley-table-z3', level: 3, latex: String.raw`\begin{array}{c|ccc} + & 0 & 1 & 2 \\ \hline 0 & 0 & 1 & 2 \\ 1 & 1 & 2 & 0 \\ 2 & 2 & 0 & 1 \end{array}` },
  { id: 'x-lagrange-interpolation', level: 3, latex: String.raw`L(x) = \sum_{j = 0}^{k} y_j \prod_{\substack{0 \leq m \leq k \\ m \neq j}} \frac{x - x_m}{x_j - x_m}` },

  // Accents: vectors, conjugates, means, time derivatives
  { id: 'x-cross-product-determinant', level: 3, latex: String.raw`\vec{a} \times \vec{b} = \begin{vmatrix} \hat{\imath} & \hat{\jmath} & \hat{k} \\ a_1 & a_2 & a_3 \\ b_1 & b_2 & b_3 \end{vmatrix}` },
  { id: 'x-angular-momentum-torque', level: 3, latex: String.raw`\vec{L} = \vec{r} \times \vec{p}, \quad \vec{\tau} = \vec{r} \times \vec{F} = \frac{d\vec{L}}{dt}` },
  { id: 'x-gram-schmidt', level: 3, latex: String.raw`\vec{u}_k = \vec{v}_k - \sum_{@j = 1}^{k - 1} \frac{\langle \vec{v}_k, \vec{u}_@j \rangle}{\langle \vec{u}_@j, \vec{u}_@j \rangle} \vec{u}_@j`, vars: { j: ['j', 'i', 'm'] } },
  { id: 'x-vector-projection', level: 3, latex: String.raw`\operatorname{proj}_{\vec{u}} \vec{v} = \frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\|^2} \vec{u}, \quad \vec{v} - \operatorname{proj}_{\vec{u}} \vec{v} \perp \vec{u}` },
  { id: 'x-spherical-gradient', level: 3, latex: String.raw`\nabla f = \frac{\partial f}{\partial r} \hat{r} + \frac{1}{r} \frac{\partial f}{\partial \theta} \hat{\theta} + \frac{1}{r \sin \theta} \frac{\partial f}{\partial \varphi} \hat{\varphi}` },
  { id: 'x-polar-acceleration', level: 3, latex: String.raw`\vec{a} = (\ddot{r} - r\dot{\theta}^2) \hat{r} + (r\ddot{\theta} + 2\dot{r}\dot{\theta}) \hat{\theta}` },
  { id: 'x-pendulum-lagrangian', level: 3, latex: String.raw`L = \frac{1}{2} m \ell^2 \dot{\theta}^2 + mg\ell \cos \theta \implies \ddot{\theta} + \frac{g}{\ell} \sin \theta = 0` },
  { id: 'x-rocket-equation', level: 3, latex: String.raw`m \dot{v} = -u \dot{m} \implies \Delta v = u \ln \frac{m_0}{m_f}` },
  { id: 'x-sample-mean-variance', level: 3, latex: String.raw`\bar{x} = \frac{1}{n} \sum_{@i = 1}^{n} x_@i, \quad s^2 = \frac{1}{n - 1} \sum_{@i = 1}^{n} (x_@i - \bar{x})^2`, vars: { i: ['i', 'k', 'j'] } },
  { id: 'x-least-squares', level: 3, latex: String.raw`\hat{\boldsymbol{\beta}} = (X^T X)^{-1} X^T \mathbf{y}, \quad \hat{\mathbf{y}} = X \hat{\boldsymbol{\beta}} = X (X^T X)^{-1} X^T \mathbf{y}` },
  { id: 'x-complex-conjugation', level: 3, latex: String.raw`\overline{z_1 z_2} = \bar{z}_1 \bar{z}_2, \quad \overline{z_1 + z_2} = \bar{z}_1 + \bar{z}_2, \quad |z|^2 = z \bar{z}` },
  { id: 'x-closure-union', level: 3, latex: String.raw`\overline{A \cup B} = \overline{A} \cup \overline{B}, \quad \overline{A \cap B} \subseteq \overline{A} \cap \overline{B}` },
  { id: 'x-commutation-relations', level: 3, latex: String.raw`[\hat{x}_i, \hat{p}_j] = i\hbar \delta_{ij}, \quad [\hat{L}_x, \hat{L}_y] = i\hbar \hat{L}_z, \quad \hat{L}^2 Y_\ell^m = \hbar^2 \ell(\ell + 1) Y_\ell^m` },
  { id: 'x-ladder-operator', level: 3, latex: String.raw`\hat{a} = \sqrt{\frac{m\omega}{2\hbar}} \left( \hat{x} + \frac{i}{m\omega} \hat{p} \right), \quad [\hat{a}, \hat{a}^\dagger] = 1` },
  { id: 'x-fourier-pair-tilde', level: 3, latex: String.raw`\tilde{f}(k) = \frac{1}{\sqrt{2\pi}} \int_{-\infty}^{\infty} f(x) e^{-ikx}\,dx, \quad f(x) = \frac{1}{\sqrt{2\pi}} \int_{-\infty}^{\infty} \tilde{f}(k) e^{ikx}\,dk` },

  // Continued fractions
  { id: 'x-continued-fraction-e', level: 3, latex: String.raw`e = 2 + \cfrac{1}{1 + \cfrac{1}{2 + \cfrac{1}{1 + \cfrac{1}{1 + \cfrac{1}{4 + \cdots}}}}}` },
  { id: 'x-brouncker-fraction', level: 3, latex: String.raw`\frac{4}{\pi} = 1 + \cfrac{1^2}{2 + \cfrac{3^2}{2 + \cfrac{5^2}{2 + \cfrac{7^2}{2 + \cdots}}}}` },
];
