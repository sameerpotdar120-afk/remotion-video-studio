"""Plan a running (whip) suture on a Leg and simulate the thread. Pure numpy.

Path of the thread (as in the reference, measured): the needle end leaves the skin at E below the cut and runs taut
to the needle off-frame right. From E it runs under the skin to the bottom stitch. Each stitch comes out of the LEFT
skin at A_i, arcs over the cut and goes into the RIGHT lip at B_i, 6.3 mm higher; from B_i it crosses the gap level
(a white dash inside the cut, at the height of B_i) and runs under the left skin up to A of the stitch above, 1.6 mm
higher. The thread ends (knotted under the skin) at the top stitch's B.
"""
from __future__ import annotations

import numpy as np
from rope import Ropes, _unit, elastica


def plan(leg):
    """Holes, top stitch first: (z_A, d_A), (z_B, d_B) per stitch, then E (re-placed by the scene under the blade)."""
    zs = leg.plan_stitches()
    holes = []
    tab = getattr(leg, 'stitch_table', None)
    if tab:                                     # holes fitted stitch by stitch to the reference (rig.REF_STITCHES)
        for t in tab:
            holes.append((t['zA'], t['dA']))
            holes.append((t['zB'], t['dB']))
    else:
        for z in zs:
            holes.append((z, leg.D_LEFT))
            holes.append((z + leg.RISE, leg.D_RIGHT))
    zE = leg.Z0 - 0.006
    holes.append((zE, 0.010))
    leg.holes = holes
    return holes


def simulate(leg, tail_target, tail_via=None, slack=1.42, thread_r=0.00052, capsules=(), steps=260, iters=24,
             dir_a=(0.78, 0.52, 0.20), dir_b=(-0.80, 0.48, 0.05), curl_deg=5.0, bend_k=0.45,
             lean_to=None, lean=0.0, loop_model='pbd', exit_deg=25.0, entry_deg=35.0):
    """Returns dict with the loops, under-skin dashes and the tail as polylines (each (k,3))."""
    H = leg.holes
    n_st = leg.n_st
    sink = thread_r * 1.1                      # hole: the thread sits this far below the skin at the ends
    A, dA, B, dB = [], [], [], []
    for i in range(n_st):
        zA, dA_ = H[2 * i]; zB, dB_ = H[2 * i + 1]
        pA, nA, aA, uA = leg.frame_at(dA_, zA)
        pB, nB, aB, uB = leg.frame_at(dB_, zB)
        A.append(pA - nA * sink)
        B.append(pB - nB * sink)
        if lean_to is not None and lean:
            # loops lean over (the stitch line's tension tips them): the arch's 'up' turns toward lean_to,
            # keeping it perpendicular to the chord
            ch = _unit(pB - pA)
            v = np.asarray(lean_to, float); v = _unit(v - (v @ ch) * ch)
            nA = _unit((1 - lean) * nA + lean * v); nB = _unit((1 - lean) * nB + lean * v)
        dA.append(_unit(dir_a[0] * nA + dir_a[1] * aA + dir_a[2] * uA))   # (normal, across the cut, up the leg)
        dB.append(_unit(dir_b[0] * nB + dir_b[1] * aB + dir_b[2] * uB))
    A, B = np.array(A), np.array(B)
    chord = np.linalg.norm(B - A, axis=-1)
    if loop_model == 'elastica':
        # each loop: a clamped elastica in the plane of its chord and lean direction (lean_to, e.g. toward the camera:
        # the running stitch's pull tips the loops over), exit/entry angles measured from that plane's 'up'
        loops_x, slacks = [], []
        for i in range(n_st):
            ch = _unit(B[i] - A[i])
            v = np.asarray(lean_to, float) if lean_to is not None else leg.frame_at(*H[2 * i][::-1])[1]
            pA_, nA_ = leg.frame_at(H[2 * i][1], H[2 * i][0])[:2]
            up = _unit(lean * _unit(v - (v @ ch) * ch) + (1 - lean) * _unit(nA_ - (nA_ @ ch) * ch))
            tab = getattr(leg, 'stitch_table', None)
            sl, e0, e1 = (tab[i]['slack'], tab[i]['exit'], tab[i]['entry']) if tab else (slack, exit_deg, entry_deg)
            tw = np.radians(tab[i].get('twist', 0.0)) if tab else 0.0
            if tw:                               # the loop's plane turned about its chord (an out-of-plane lean)
                side = np.cross(ch, up)
                up = _unit(np.cos(tw) * up + np.sin(tw) * side)
            slacks.append(sl)
            ea, eb = np.radians(e0), np.radians(e1)
            # sideways angles at each end (deg, about the normal): a whip stitch is pulled along the cut, so the
            # thread leaves A and enters B turned along it; with the two turned opposite ways the loop is no longer
            # planar and reads as the reference's S
            pa = np.radians(tab[i].get('side_a', 0.0)) if tab else 0.0
            pb = np.radians(tab[i].get('side_b', 0.0)) if tab else 0.0
            side = np.cross(ch, up)
            d0 = _unit(np.cos(ea) * up + np.sin(ea) * (np.cos(pa) * ch + np.sin(pa) * side))
            d1 = _unit(-np.cos(eb) * up + np.sin(eb) * (np.cos(pb) * ch + np.sin(pb) * side))
            loops_x.append(elastica(A[i], d0, B[i], d1, chord[i] * sl, N=30, radius=thread_r, leg=leg,
                                    weight=3e-4))
        class _L:                                # same interface as Ropes for the rest of this function
            pass
        loops = _L(); loops.x = np.array(loops_x)
        loops.tension_proxy = lambda: np.array([np.linalg.norm(np.diff(x, axis=0), axis=1).sum() / (c * sl) - 1
                                                for x, c, sl in zip(loops_x, chord, slacks)])
    else:
        loops = Ropes(A, dA, B, dB, chord * slack, n=48, radius=thread_r)
        # weight vs stiffness for 3-0 nylon (d 0.5 mm, E ~2.5 GPa, rho 1140): EI ~7.7e-6 N m^2, w ~2.2e-3 N/m, so
        # on a 1 cm loop w L^3 / EI ~ 3e-4: gravity cannot bend a stitch loop. It is kept at that physical ratio.
        loops.gravity = loops.gravity * 3e-4
        loops.curl[:] = np.radians(curl_deg)
        loops.bend_k = bend_k
        for c in capsules:
            loops.add_capsule(*c)
        loops.solve(leg, steps=steps, iters=iters)

    # under-skin crossings: B_i (stitch i) -> level across the gap at B_i's height -> under the left skin -> A_{i-1}
    dashes = [None]
    for i in range(1, n_st):
        zB, dB_ = H[2 * i + 1]; zA2, dA2 = H[2 * i - 2]
        w = float(leg.halfwidth(zB))
        sub = leg.D * 0.72                       # deep in the gap: the left lip shades it grey, as in the reference
        def under(d, z, s):
            # s below the skin as cut (the real surface, walls included), or below the uncut level inside the gap
            p, nn, aa, uu = leg.frame_at(d, z)
            level = leg.point(leg.centre(z) + d / leg.radius(leg.centre(z), z), z)
            return (level if abs(d) <= float(leg.halfwidth(z)) + 1e-6 else p) - nn * s
        # out of B it dives steeply under the right lip (deep under the sloped wall, so no white shows between the
        # gap and B: the reference shows the dash only inside the gap), then crosses the gap level
        wB = w + leg.EDGE_R
        # the loop ends exactly at its hole: if the path turns there, the half of the tube above the skin shows as a
        # ball on the loop's end (seen on every loop at 2x). So each loop's own direction is carried ~1.2 mm on into
        # the skin (and out of it at A) before the path turns, pushed deeper if that point is still shallow
        xi, xa = np.asarray(loops.x[i]), np.asarray(loops.x[i - 1])
        tB = _unit(xi[-1] - xi[-2]); tA = _unit(xa[1] - xa[0])
        def sunk(p, depth=1.6 * thread_r):
            for _ in range(6):
                sd = float(leg.sdf(p[None])[0])
                if sd < -depth:
                    break
                g = leg.sdf_grad(p[None])[0]
                p = p - g * (sd + depth + 1e-5)
            return p
        B_in = sunk(B[i] + tB * 0.0012); A_in = sunk(A[i - 1] - tA * 0.0012)
        pts = [B[i], B[i] + tB * 0.0004, B_in, under(dB_ - 0.35 * (dB_ - wB), zB, 0.0010),
               under(w + 0.5 * leg.EDGE_R, zB, 0.0008),
               under(w, zB, sub), under(0.0, zB, sub), under(-w, zB, sub),
               under(-w - 0.0012, zB + 0.0005, 0.0018), under(0.5 * (dA2 - w), 0.5 * (zB + zA2), 0.0015),
               A_in, A[i - 1] - tA * 0.0004, A[i - 1]]
        dashes.append(np.array(pts))

    # tail: the needle pulls it, so it is under tension: straight from E to where it bears on the scissor blade's
    # edge, then straight to the needle (tension >> the thread's weight, so no sag). Sampled finely for smooth bevels.
    zE, dE = H[-1]
    pE, nE, aE, uE = leg.frame_at(dE, zE)
    E = pE - nE * sink
    pts = [E] + [np.asarray(v, float) for v in (tail_via or [])] + [np.asarray(tail_target, float)]
    pieces = []
    for k in range(len(pts) - 1):
        a, b = pts[k], pts[k + 1]
        t = np.linspace(0, 1, 60)[:, None]
        pieces.append((a * (1 - t) + b * t) if k == 0 else (a * (1 - t) + b * t)[1:])
    tail = np.vstack(pieces)
    # from the bottom stitch's left hole, under the skin, out at E
    zA0, dA0 = H[2 * (n_st - 1)]
    mid = leg.surface_at(0.5 * (dA0 + dE), 0.5 * (zA0 + zE)) - nE * 0.0015
    under_tail = np.array([A[-1], mid, E])
    # same clean entry/exit at the two thread ends of the stitch run: out of the bottom stitch's A (arriving from
    # E) and into the top stitch's B, where the thread ends under the skin
    def _sunk(p, depth=1.6 * thread_r):
        for _ in range(6):
            sd = float(leg.sdf(p[None])[0])
            if sd < -depth:
                break
            p = p - leg.sdf_grad(p[None])[0] * (sd + depth + 1e-5)
        return p
    xb = np.asarray(loops.x[-1]); tA0 = _unit(xb[1] - xb[0])
    under_tail = np.array([A[-1], A[-1] - tA0 * 0.0004, _sunk(A[-1] - tA0 * 0.0012), mid, E])
    xt = np.asarray(loops.x[0]); tB0 = _unit(xt[-1] - xt[-2])
    end_stub = np.array([xt[-1] + tB0 * 0.0004, _sunk(xt[-1] + tB0 * 0.0012)])

    return dict(loops=list(loops.x), dashes=dashes, tail=tail, under_tail=under_tail, end_stub=end_stub,
                stretch=loops.tension_proxy(), A=A, B=B)


def path(sim):
    """One continuous polyline for the whole thread (so it can be grown along its length when animated)."""
    parts = [sim['tail'][::-1], sim['under_tail'][::-1][1:]]       # needle -> E -> bottom stitch's left hole
    loops = sim['loops']
    for i in range(len(loops) - 1, -1, -1):                        # bottom stitch first, climbing the cut
        parts.append(loops[i][1:])
        if i > 0:
            parts.append(sim['dashes'][i][1:])                     # B_i -> across the gap -> A_{i-1}
    if 'end_stub' in sim:
        parts.append(sim['end_stub'])                              # into the skin at the top stitch's B
    return np.vstack(parts)
