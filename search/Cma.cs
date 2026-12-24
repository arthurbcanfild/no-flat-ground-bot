// Plain CMA-ES with a full covariance matrix.
using System;
public sealed class Cma {
  public readonly int n, lam, mu; public double[] m, scale; public double sigma; public double[][] X, Y; public int gen;
  readonly double[] w, pc, ps, D; readonly double mueff, cc, cs, c1, cmu, damps, chiN; readonly double[,] C, B; readonly Random r; readonly int every;
  public Cma(double[] x0, double s, double[] scale0, int lambda, int seed) {
    n = x0.Length; m = (double[])x0.Clone(); sigma = s; scale = scale0; lam = lambda > 0 ? lambda : 4 + (int)(3 * Math.Log(n)); mu = lam / 2; w = new double[mu]; double t = 0, q = 0;
    for (int i = 0; i < mu; i++) { w[i] = Math.Log((lam + 1) / 2.0) - Math.Log(i + 1); t += w[i]; } for (int i = 0; i < mu; i++) { w[i] /= t; q += w[i] * w[i]; } mueff = 1 / q;
    cc = (4 + mueff / n) / (n + 4 + 2 * mueff / n); cs = (mueff + 2) / (n + mueff + 5); c1 = 2 / ((n + 1.3) * (n + 1.3) + mueff); cmu = Math.Min(1 - c1, 2 * (mueff - 2 + 1 / mueff) / ((n + 2.0) * (n + 2) + mueff));
    damps = 1 + 2 * Math.Max(0, Math.Sqrt((mueff - 1) / (n + 1)) - 1) + cs; chiN = Math.Sqrt(n) * (1 - 1.0 / (4 * n) + 1.0 / (21.0 * n * n));
    pc = new double[n]; ps = new double[n]; D = new double[n]; C = new double[n, n]; B = new double[n, n]; for (int i = 0; i < n; i++) { D[i] = 1; C[i, i] = 1; B[i, i] = 1; }
    r = new Random(seed); X = new double[lam][]; Y = new double[lam][]; for (int k = 0; k < lam; k++) { X[k] = new double[n]; Y[k] = new double[n]; } every = Math.Max(1, (int)(1 / (c1 + cmu) / n / 5));
  }
  double G() { double a = 1 - r.NextDouble(), b = r.NextDouble(); return Math.Sqrt(-2 * Math.Log(a)) * Math.Cos(2 * Math.PI * b); }
  public void Ask() { double[] z = new double[n]; for (int k = 0; k < lam; k++) { for (int i = 0; i < n; i++) z[i] = D[i] * G(); for (int i = 0; i < n; i++) { double s = 0; for (int j = 0; j < n; j++) s += B[i, j] * z[j]; Y[k][i] = s; X[k][i] = m[i] + sigma * scale[i] * s; } } }
  public void Tell(double[] f) {
    int[] id = new int[lam]; for (int k = 0; k < lam; k++) id[k] = k; Array.Sort((double[])f.Clone(), id); double[] ym = new double[n]; for (int i = 0; i < mu; i++) for (int j = 0; j < n; j++) ym[j] += w[i] * Y[id[i]][j];
    for (int j = 0; j < n; j++) m[j] += sigma * scale[j] * ym[j]; double[] a = new double[n], c = new double[n]; for (int i = 0; i < n; i++) { double s = 0; for (int j = 0; j < n; j++) s += B[j, i] * ym[j]; a[i] = s / D[i]; } for (int i = 0; i < n; i++) { double s = 0; for (int j = 0; j < n; j++) s += B[i, j] * a[j]; c[i] = s; }
    double kp = Math.Sqrt(cs * (2 - cs) * mueff), np = 0; for (int i = 0; i < n; i++) { ps[i] = (1 - cs) * ps[i] + kp * c[i]; np += ps[i] * ps[i]; } np = Math.Sqrt(np); gen++;
    double hs = np / Math.Sqrt(1 - Math.Pow(1 - cs, 2.0 * gen)) / chiN < 1.4 + 2.0 / (n + 1) ? 1 : 0, kc = Math.Sqrt(cc * (2 - cc) * mueff); for (int i = 0; i < n; i++) pc[i] = (1 - cc) * pc[i] + hs * kc * ym[i];
    double ca = 1 - c1 - cmu + (1 - hs) * c1 * cc * (2 - cc); for (int i = 0; i < n; i++) for (int j = 0; j <= i; j++) { double s = ca * C[i, j] + c1 * pc[i] * pc[j]; for (int k = 0; k < mu; k++) s += cmu * w[k] * Y[id[k]][i] * Y[id[k]][j]; C[i, j] = s; C[j, i] = s; }
    sigma *= Math.Exp(Math.Min(1, cs / damps * (np / chiN - 1))); if (gen % every == 0) Eig();
  }
  void Eig() { // cyclic Jacobi
    double[,] A = (double[,])C.Clone(); for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) B[i, j] = i == j ? 1 : 0;
    for (int v = 0; v < 30; v++) { double o = 0, d = 0; for (int i = 0; i < n; i++) { d += A[i, i] * A[i, i]; for (int j = i + 1; j < n; j++) o += A[i, j] * A[i, j]; } if (o < 1e-18 * d) break;
      for (int p = 0; p < n; p++) for (int q = p + 1; q < n; q++) { double g = A[p, q]; if (Math.Abs(g) < 1e-300) continue; double th = (A[q, q] - A[p, p]) / (2 * g), t = (th >= 0 ? 1 : -1) / (Math.Abs(th) + Math.Sqrt(th * th + 1)), c = 1 / Math.Sqrt(t * t + 1), s = t * c;
        for (int k = 0; k < n; k++) { double x = A[k, p], y = A[k, q]; A[k, p] = c * x - s * y; A[k, q] = s * x + c * y; } for (int k = 0; k < n; k++) { double x = A[p, k], y = A[q, k]; A[p, k] = c * x - s * y; A[q, k] = s * x + c * y; } for (int k = 0; k < n; k++) { double x = B[k, p], y = B[k, q]; B[k, p] = c * x - s * y; B[k, q] = s * x + c * y; } } }
    for (int i = 0; i < n; i++) D[i] = Math.Sqrt(Math.Max(1e-20, A[i, i])); }
}
