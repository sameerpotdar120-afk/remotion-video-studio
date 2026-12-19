"""Thread physics: position-based dynamics for a stiff monofilament (nylon suture).

Each rope is a chain of particles with
- inextensible segments (stretch constraint),
- bending stiffness with a rest curl (nylon keeps a coil memory from its packet),
- clamped ends: the first two and last two particles are fixed, so the thread leaves and enters the skin along the
  needle's path, which is what makes the loops stand up in arcs (an elastica) instead of lying flat,
- collision with the skin (signed distance from leg.Leg) and with capsules (the scissor blades),
- a little gravity.
All ropes are solved together, vectorised, Gauss-Seidel style (even/odd segment passes) until they settle.
"""
from __future__ import annotations

import numpy as np


class Ropes:
    def __init__(self, starts, start_dirs, ends, end_dirs, lengths, n=48, radius=0.0005):
        self.R = len(starts)
        self.n = n
        self.radius = radius
        A = np.asarray(starts, float); B = np.asarray(ends, float)
        dA = _unit(np.asarray(start_dirs, float)); dB = _unit(np.asarray(end_dirs, float))
        self.L = np.asarray(lengths, float)
        self.seg = self.L / (n - 1)
        # initial guess: a raised arc between the ends
        t = np.linspace(0, 1, n)[None, :, None]
        mid_up = _unit(dA - dB)
        chord = np.linalg.norm(B - A, axis=-1)
        sag = np.sqrt(np.maximum(self.L ** 2 - chord ** 2, 0)) * 0.5
        self.x = A[:, None] * (1 - t) + B[:, None] * t + mid_up[:, None] * (np.sin(np.pi * t) * sag[:, None, None])
        self.pinned = np.zeros((self.R, n), bool)
        self.pinned[:, [0, 1, n - 2, n - 1]] = True
        self.x[:, 0] = A; self.x[:, 1] = A + dA * self.seg[:, None]
        self.x[:, -1] = B; self.x[:, -2] = B - dB * self.seg[:, None]
        self.x_prev = self.x.copy()
        self.capsules = []        # (p0, p1, r)
        self.curl = np.zeros(self.R)   # rest bend angle per joint (radians)
        self.bend_k = 0.35
        self.gravity = np.array([0, 0, -9.81])

    def add_capsule(self, p0, p1, r):
        self.capsules.append((np.asarray(p0, float), np.asarray(p1, float), float(r)))

    def solve(self, leg=None, steps=260, iters=24, dt=1 / 600, damping=0.04, hole_radius=0.0016):
        x, xp = self.x, self.x_prev
        free = ~self.pinned
        n = self.n
        # the thread passes THROUGH the skin at its ends (the needle holes): no skin collision near them
        x0, x1 = x[:, :1], x[:, -1:]
        def coll_mask_now():
            near = (np.linalg.norm(x - x0, axis=-1) < hole_radius) | (np.linalg.norm(x - x1, axis=-1) < hole_radius)
            return ~near & ~self.pinned
        rest_bend = 2 * self.seg[:, None] * np.cos(self.curl[:, None] / 2)    # i <-> i+2 distance at rest
        for _ in range(steps):
            v = (x - xp) * (1 - damping)
            xp[:] = x
            x[free] += v[free] + (self.gravity * dt * dt)
            for _ in range(iters):
                for parity in (0, 1):
                    self._bend(x, rest_bend, parity)
                for _ in range(6):                       # length wins over bending: nylon does not stretch
                    for parity in (0, 1):
                        self._stretch(x, parity)
                coll_mask = coll_mask_now()
                if leg is not None:
                    self._collide_leg(x, leg, coll_mask)
                for (p0, p1, r) in self.capsules:
                    self._collide_capsule(x, p0, p1, r + self.radius, ~self.pinned)
                for parity in (0, 1):
                    self._stretch(x, parity)
        self.x, self.x_prev = x, xp
        return x

    # -------------------------------------------------------------- constraints
    def _stretch(self, x, parity):
        i = np.arange(parity, self.n - 1, 2)
        a, b = x[:, i], x[:, i + 1]
        d = b - a
        ln = np.linalg.norm(d, axis=-1, keepdims=True)
        err = (ln - self.seg[:, None, None]) / np.maximum(ln, 1e-12) * d
        wa = (~self.pinned[:, i]).astype(float)[..., None]
        wb = (~self.pinned[:, i + 1]).astype(float)[..., None]
        s = wa + wb
        s[s == 0] = 1
        x[:, i] += err * wa / s
        x[:, i + 1] -= err * wb / s

    def _bend(self, x, rest, parity):
        i = np.arange(parity, self.n - 2, 2)
        a, b = x[:, i], x[:, i + 2]
        d = b - a
        ln = np.linalg.norm(d, axis=-1, keepdims=True)
        err = (ln - rest[:, :1, None]) / np.maximum(ln, 1e-12) * d * self.bend_k
        wa = (~self.pinned[:, i]).astype(float)[..., None]
        wb = (~self.pinned[:, i + 2]).astype(float)[..., None]
        s = wa + wb
        s[s == 0] = 1
        x[:, i] += err * wa / s
        x[:, i + 2] -= err * wb / s

    def _collide_leg(self, x, leg, mask):
        p = x[mask]
        s = leg.sdf(p) - self.radius
        hit = s < 0
        if hit.any():
            g = leg.sdf_grad(p[hit])
            p[hit] -= s[hit, None] * g
            x[mask] = p

    def _collide_capsule(self, x, p0, p1, r, mask):
        p = x[mask]
        ab = p1 - p0
        t = np.clip(((p - p0) @ ab) / (ab @ ab), 0, 1)
        c = p0 + t[:, None] * ab
        d = p - c
        ln = np.linalg.norm(d, axis=-1)
        hit = ln < r
        if hit.any():
            p[hit] = c[hit] + d[hit] / np.maximum(ln[hit, None], 1e-12) * r
            x[mask] = p

    # -------------------------------------------------------------- diagnostics
    def tension_proxy(self):
        """Relative stretch of each rope (0 = slack): used to weight how hard each stitch pulls the skin."""
        d = np.linalg.norm(np.diff(self.x, axis=1), axis=-1)
        return d.sum(1) / self.L - 1.0


def _unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def elastica(A, dA, B, dB, L, N=28, radius=0.0005, leg=None, weight=0.0, gdir=(0, 0, -1.0)):
    """Clamped elastic rod (Kirchhoff elastica, no twist) between holes A and B: the shape that minimises bending
    energy for a thread of length L leaving A along dA and entering B along dB, kept out of the skin.

    Solved directly as an energy minimisation over N fixed-length segments (stiff length penalty, discrete
    curvature^2, contact penalty against leg.sdf, and the thread's weight relative to its stiffness). This is what the
    PBD solver approximates; for short stiff loops (nylon, ~1 cm) PBD bending is too weak to carry the clamp angles
    along the loop, the minimisation is not.
    """
    from scipy.optimize import minimize
    A = np.asarray(A, float); B = np.asarray(B, float)
    dA = _unit(np.asarray(dA, float)); dB = _unit(np.asarray(dB, float))
    seg = L / N
    t = np.linspace(0, 1, N + 1)[:, None]
    up = _unit(dA - dB)
    sag = np.sqrt(max(L * L - np.sum((B - A) ** 2), 0)) * 0.45
    X0 = A * (1 - t) + B * t + up * np.sin(np.pi * t) * sag
    X0[1] = A + dA * seg; X0[-2] = B - dB * seg
    g = np.asarray(gdir, float)

    kk = np.arange(2, N - 1)
    ease = np.clip((np.minimum(kk, N - kk) - 3) / 3.0, -1.0, 1.0)

    def unpack(v):
        X = X0.copy(); X[2:N - 1] = v.reshape(-1, 3); return X

    def energy(v):
        X = unpack(v)
        e = np.diff(X, axis=0); ln = np.linalg.norm(e, axis=1)
        tt = e / ln[:, None]
        E = 1e3 * np.sum((ln / seg - 1) ** 2)
        E += np.sum(np.sum(np.diff(tt, axis=0) ** 2, 1)) / N
        if weight:
            E -= weight * np.sum(X[2:N - 1] @ g) / L
        if leg is not None:
            # contact eases in from the holes: a point m segments from an end may sit (1 - (m-3)/3) radii into the
            # skin (it is still in its hole); a hard constraint from the 3rd point on forced a sharp kink there
            s = leg.sdf(X[2:-2]) - radius * ease
            E += 1e7 * np.sum(np.minimum(s, 0) ** 2)
        return E

    res = minimize(energy, X0[2:N - 1].ravel(), method='L-BFGS-B', options=dict(maxiter=4000, maxfun=400000))
    return unpack(res.x)
