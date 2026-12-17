"""Plan a running (whip) suture on a Leg and simulate the thread. Pure numpy.

Path of the thread (as in the reference, measured): the needle end leaves the skin at E below the cut and runs taut
to the needle off-frame right. From E it runs under the skin to the bottom stitch. Each stitch comes out of the LEFT
skin at A_i, arcs over the cut and goes into the RIGHT lip at B_i, 6.3 mm higher; from B_i it crosses the gap level
(a white dash inside the cut, at the height of B_i) and runs under the left skin up to A of the stitch above, 1.6 mm
higher. The thread ends (knotted under the skin) at the top stitch's B.
"""
from __future__ import annotations

import os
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


def _bury(P, leg, clear, step=0.0001):
    """Densify a hidden polyline and push every point that is under the skin but shallower than `clear` down along the
    surface gradient. Points out in the open gap (sdf > 0: the white dash that should show) are left alone.
    (Points placed 'x mm under' along a rounded lip's normal ended up ~0.1 mm under the wall: a hump of tube.)"""
    P = np.asarray(P, float)
    out = [P[:1]]
    for a, b in zip(P[:-1], P[1:]):
        n = max(int(np.linalg.norm(b - a) / step), 1)
        t = np.linspace(0, 1, n + 1)[1:, None]
        out.append(a * (1 - t) + b * t)
    Q = np.vstack(out)
    for _ in range(4):
        sd = leg.sdf(Q)
        m = (sd > -clear) & (sd <= 0.0)
        if not m.any():
            break
        Q[m] = Q[m] - leg.sdf_grad(Q[m]) * (sd[m] + clear)[:, None]
    return Q


DASH_DEPTH = float(os.environ.get('SUT_DASH_DEPTH', 0.85))   # dash depth in the gap, x cut depth (0.72 read white)
DASH_RISE = float(os.environ.get('SUT_DASH_RISE', 0.3))   # where the under-cut dash crosses the gap (0 = level at B)
DASH_DEPTH_LOW = float(os.environ.get('SUT_DASH_DEPTH_LOW', 0.15))   # the lower stitches' depth (white bars near the top; 0.75 of the full D buried them)
DASH_LOCAL = os.environ.get('SUT_DASH_LOCAL', '1') == '1'
DASH_FLAT = float(os.environ.get('SUT_DASH_FLAT', 0.0004))   # level run past each wall on the lower bars (m; 0 = off)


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
            # (Dec 15) SUT_TIGHT 0..1: the loops pulled tight as the wound swells (reference 10-14 s: flat loops lying
            # across the swollen lips, little shadow). Slack goes toward 1 + SUT_TIGHT_MIN, the ends toward flat, and
            # the S (side angles) and twist ease out
            _t = float(os.environ.get('SUT_TIGHT', 0.0))
            if _t > 0:
                sl = 1.0 + (sl - 1.0) * (1.0 - _t) + float(os.environ.get('SUT_TIGHT_MIN', 0.06)) * _t
                e0 = e0 * (1.0 - _t) + float(os.environ.get('SUT_TIGHT_EXIT', 15.0)) * _t
                e1 = e1 * (1.0 - _t) + float(os.environ.get('SUT_TIGHT_ENTRY', 20.0)) * _t
            tw = np.radians(tab[i].get('twist', 0.0)) * (1.0 - _t) if tab else 0.0
            if tw:                               # the loop's plane turned about its chord (an out-of-plane lean)
                side = np.cross(ch, up)
                up = _unit(np.cos(tw) * up + np.sin(tw) * side)
            slacks.append(sl)
            ea, eb = np.radians(e0), np.radians(e1)
            # sideways angles at each end (deg, about the normal): a whip stitch is pulled along the cut, so the
            # thread leaves A and enters B turned along it; with the two turned opposite ways the loop is no longer
            # planar and reads as the reference's S
            pa = np.radians(tab[i].get('side_a', 0.0)) * (1.0 - _t) if tab else 0.0
            pb = np.radians(tab[i].get('side_b', 0.0)) * (1.0 - _t) if tab else 0.0
            side = np.cross(ch, up)
            d0 = _unit(np.cos(ea) * up + np.sin(ea) * (np.cos(pa) * ch + np.sin(pa) * side))
            d1 = _unit(-np.cos(eb) * up + np.sin(eb) * (np.cos(pb) * ch + np.sin(pb) * side))
            _x = elastica(A[i], d0, B[i], d1, chord[i] * sl, N=30, radius=thread_r, leg=leg, weight=3e-4)
            # (Dec 15) SUT_DRAPE: the healing swell rises around the holes after the loops were shaped for the flat
            # lips, and a loop's middle ran through the swollen right lip (11.0 s: every loop stopped at the gap).
            # Push any interior point that is under the skin out to rest on it, then smooth (ends stay in their holes)
            if os.environ.get('SUT_DRAPE', '1') != '0' and getattr(leg, 'swell', None) is not None:
                _x = np.array(_x, float)
                k0, k1 = 3, len(_x) - 3
                for _ in range(6):
                    sd = leg.sdf(_x[k0:k1]); m = sd < thread_r * 1.05
                    if not m.any():
                        break
                    g = leg.sdf_grad(_x[k0:k1][m])
                    _x[k0:k1][m] = _x[k0:k1][m] + g * (thread_r * 1.05 - sd[m])[:, None]
                    _x[k0:k1] = 0.25 * _x[k0 - 1:k1 - 1] + 0.5 * _x[k0:k1] + 0.25 * _x[k0 + 1:k1 + 1]
            loops_x.append(_x)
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

    # each loop dips to its deepest point just before its hole, then rises back to the hole: continuing from there
    # into the skin doubles the path back (a mitred hairpin that showed as a ball). Trim each loop at that dip.
    # The dip is where the loop crosses the right lip ridge (contact eases near the holes, so it sinks into the
    # ridge: a 'neck'); past it the loop rose out over the hole's dimple as a ball before going in. The reference's
    # loops end at the lip, where our neck is: search the last 12 of 31 points.
    trimmed = []
    for x in loops.x:
        x = np.asarray(x)
        K = min(12, len(x) - 2)
        tail_sd = leg.sdf(x[-K:])
        k = int(np.argmin(tail_sd))
        trimmed.append(x[:len(x) - K + k + 1] if tail_sd[k] < tail_sd[-1] else x)
    # (Dec 15) SUT_CUT_ENTRY = 'depth' (m, e.g. 0.0003): with the healing swell, the loop's far half runs under the
    # swollen right lobe and comes back out at hole B beyond it, a white blob past the lobe. The reference's loops end
    # where they meet the lobe, a short beige stub sinking in (17 s), and nothing re-emerges. Cut each loop where, past
    # its middle, it first sinks this far under the skin (the dash then starts there, buried)
    _ce = float(os.environ.get('SUT_CUT_ENTRY', 0.0))
    if _ce > 0:
        cut_l = []
        for x in trimmed:
            sd = leg.sdf(x)
            k = next((j for j in range(len(x) // 2, len(x)) if sd[j] < -_ce), None)
            cut_l.append(x[:k + 1] if k is not None and k >= 3 else x)
        trimmed = cut_l
    loops.x = trimmed
    B = np.array([x[-1] for x in trimmed])

    # under-skin crossings: B_i (stitch i) -> level across the gap at B_i's height -> under the left skin -> A_{i-1}
    dashes = [None]
    for i in range(1, n_st):
        zB, dB_ = H[2 * i + 1]; zA2, dA2 = H[2 * i - 2]
        w = float(leg.halfwidth(zB))
        # deep in the gap on the upper stitches: the left lip shades it grey, as in the reference; lower down the
        # reference's dashes are crisp white bars wall to wall, near the top of the gap (deep, the walls cut ours to
        # broken pills and dots)
        fade = float(np.clip((5.5 - i) / 3.0, 0.0, 1.0))
        # (Dec 12: as a fraction of the cut's LOCAL depth, SUT_DASH_LOCAL=1: the cut tapers to its ends, D sin(pi t)^0.35,
        # and a fraction of the full D buried the bottom stitches' bars under the floor; the reference shows them all)
        tz = float(np.clip((zB - leg.Z0) / (leg.Z1 - leg.Z0), 0.0, 1.0))
        # (the upper stitches, fade 1, keep the full D: there the reference shows no bar, and a local depth raised one
        # between the top two loops)
        dloc = leg.D * (fade + (1.0 - fade) * np.sin(np.pi * tz) ** 0.35) if DASH_LOCAL else leg.D
        sub = dloc * (DASH_DEPTH_LOW + (DASH_DEPTH - DASH_DEPTH_LOW) * fade)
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
        # (only the inward part of the end direction: the loop rises back to its hole, so its own tangent there
        # points OUT of the skin)
        nB = leg.sdf_grad(B[i][None])[0]; nA = leg.sdf_grad(A[i - 1][None])[0]
        tB = _unit(tB - 1.5 * max(tB @ nB, 0.0) * nB - 0.6 * nB)
        tA = _unit(tA + 1.5 * max(-(tA @ nA), 0.0) * nA + 0.6 * nA)
        # the thread U-turns under the skin here (it went in heading away from the cut and must come back across
        # it): make the turn at 1.2 mm depth, where even a tight mitre stays buried
        # straight down along the normal: heading on along the loop first ran the thick tube just under the skin
        # past the rim (invisible with a hair-thin thread, a ball at 0.41 mm)
        B_in = sunk(B[i] - nB * 0.0012, 0.0012); A_in = sunk(A[i - 1] - nA * 0.0012, 0.0012)
        # the crossing slants up toward A_{i-1}: the reference shows each grey dash in the gap ~30% of the way from
        # the loop's right end to the next stitch's left hole (a level crossing at B's height lay right under its
        # own loop, a bright second strand on every stitch at 6x)
        # ...but only on the upper stitches: lower down the reference shows each dash as a crisp white bar level
        # across the gap at B's height, so the rise fades out from stitch ~2 to ~6 (counted from the top)
        dz = (zA2 - zB) * fade
        pts = [B[i], B_in, under(dB_ - 0.35 * (dB_ - wB), zB + 0.05 * dz, 0.0010),
               under(w + 0.5 * leg.EDGE_R, zB + DASH_RISE * 0.5 * dz, 0.0008),
               under(w, zB + DASH_RISE * 0.7 * dz, sub), under(0.0, zB + DASH_RISE * dz, sub),
               under(-w, zB + DASH_RISE * 1.3 * dz, sub),
               under(-w - 0.0012, zB + max(DASH_RISE * 1.5, 0.0) * dz + 0.0005 * (DASH_RISE == 0), 0.0018),
               under(0.5 * (dA2 - w), zB + max(0.5, DASH_RISE * 1.8) * dz, 0.0015),
               A_in, A[i - 1]]
        if DASH_FLAT > 0 and fade < 0.5:
            # (Dec 12) the reference's lower bars run level wall to wall with square ends: the dive into the left
            # wall (sub -> 1.8 mm over 1.2 mm) and the climb to the right rim (0.8 mm) bent ours down at both ends,
            # so the walls showed a short pill with round caps. Run it level DASH_FLAT m past each wall first
            zr, zl = zB + DASH_RISE * 0.7 * dz, zB + DASH_RISE * 1.3 * dz
            pts[3] = under(w + DASH_FLAT, zr, sub)
            pts.insert(7, under(-w - DASH_FLAT, zl, sub))
        D = _bury(np.array(pts), leg, thread_r + 0.00015)
        D[0], D[-1] = B[i], A[i - 1]                 # the holes themselves stay where the loops end and begin
        dashes.append(D)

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
    xb = np.asarray(loops.x[-1]); tA0 = _unit(xb[1] - xb[0]); nA0 = leg.sdf_grad(A[-1][None])[0]
    tA0 = _unit(tA0 + 1.5 * max(-(tA0 @ nA0), 0.0) * nA0 + 0.6 * nA0)
    under_tail = _bury(np.array([A[-1], _sunk(A[-1] - tA0 * 0.0012), mid, E]), leg, thread_r + 0.00015)
    under_tail[0] = A[-1]
    xt = np.asarray(loops.x[0]); tB0 = _unit(xt[-1] - xt[-2]); nB0 = leg.sdf_grad(xt[-1][None])[0]
    tB0 = _unit(tB0 - 1.5 * max(tB0 @ nB0, 0.0) * nB0 - 0.6 * nB0)
    end_stub = _bury(np.array([xt[-1], _sunk(xt[-1] + tB0 * 0.0012)]), leg, thread_r + 0.00015)[1:]

    return dict(loops=list(loops.x), dashes=dashes, tail=tail, under_tail=under_tail, end_stub=end_stub,
                stretch=loops.tension_proxy(), A=A, B=B)


def _round_corners(P, step=0.00006, sigma=5.0):
    """Resample a polyline evenly (step, m) and smooth it along its length (sigma in samples, ~0.3 mm), ends pinned.
    (Corner cutting stalled at the holes, where the loop's last points nearly coincide: a ~90 degree mitre stayed.)"""
    from scipy.ndimage import gaussian_filter1d
    P = np.asarray(P, float)
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1)
    keep = np.r_[True, seg > 1e-7]
    P = P[keep]; seg = np.linalg.norm(np.diff(P, axis=0), axis=1)
    s = np.r_[0.0, np.cumsum(seg)]
    t = np.linspace(0.0, s[-1], max(int(s[-1] / step), 2) + 1)
    Q = np.stack([np.interp(t, s, P[:, k]) for k in range(3)], -1)
    S = gaussian_filter1d(Q, sigma, axis=0, mode='nearest')
    w = np.clip(np.minimum(np.arange(len(Q)), np.arange(len(Q))[::-1]) / (3 * sigma), 0, 1)[:, None]
    return Q * (1 - w) + S * w


def path(sim, leg=None, clear=None, keep_r=0.0005):
    """One continuous polyline for the whole thread (so it can be grown along its length when animated).

    Everything after the tail is resampled and its corners rounded: Blender bevels a poly path with mitred corners, and where a loop meets
    its hole the path nearly doubles back, so the mitre swelled the tube into a ball on every loop's end. The tail
    stays exact (it bears on the scissor blade's edge)."""
    tail = sim['tail'][::-1]
    parts = [sim['under_tail'][::-1][1:]]                           # E -> bottom stitch's left hole
    loops = sim['loops']
    for i in range(len(loops) - 1, -1, -1):                        # bottom stitch first, climbing the cut
        parts.append(loops[i][1:])
        if i > 0:
            parts.append(sim['dashes'][i][1:])                     # B_i -> across the gap -> A_{i-1}
    if 'end_stub' in sim:
        parts.append(sim['end_stub'])                              # into the skin at the top stitch's B
    rest = _round_corners(np.vstack([tail[-1:]] + parts))
    if leg is not None and clear:
        # smoothing pulls the buried runs back toward the surface (seen as beads ~1 mm past each loop's end: a hidden
        # run rising to 0.2 mm under the skin with a 0.41 mm tube), so bury again AFTER rounding, except within
        # keep_r (along the thread) of where it really crosses the surface. (Not within keep_r of a hole: a loop that
        # had already gone under 0.5 mm before its hole was buried to -0.53 mm, then climbed back to -0.18 mm at the
        # hole, and the top of the 0.36 mm tube showed as a knob on the loop's end)
        sd0 = leg.sdf(rest)
        s_arc = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(rest, axis=0), axis=1))]
        cross = np.nonzero(np.sign(sd0[:-1]) != np.sign(sd0[1:]))[0]
        near = np.zeros(len(rest), bool)
        if len(cross):
            sc = 0.5 * (s_arc[cross] + s_arc[cross + 1])
            k = np.searchsorted(sc, s_arc)
            dl = np.abs(s_arc - sc[np.clip(k - 1, 0, len(sc) - 1)]); dr = np.abs(sc[np.clip(k, 0, len(sc) - 1)] - s_arc)
            near = np.minimum(dl, dr) < keep_r
        for _ in range(4):
            sd = leg.sdf(rest)
            m = (sd > -clear) & (sd <= 0.0) & ~near
            m[0] = False
            if not m.any():
                break
            rest[m] = rest[m] - leg.sdf_grad(rest[m]) * (sd[m] + clear)[:, None]
    # (Dec 15) SUT_HIDE_BLIPS = 'len_mm,max_mm': with the healing swell the thread poked out 0.2-0.5 mm for ~2 mm where
    # each loop starts at its right hole, beyond the swollen lobe (17 s: white blobs past the lobe; the reference has
    # none). Every run above the skin shorter than len_mm and never higher than max_mm is pushed back under (the loops
    # stand 1.8-3.4 mm proud, so they are untouched)
    _hb = os.environ.get('SUT_HIDE_BLIPS', '')
    if leg is not None and _hb:
        _hbv = [float(v) * 1e-3 for v in _hb.split(',')]
        Lmax, Hmax = _hbv[:2]
        # (Dec 17) optional 3rd value 'join_mm': runs split by a dip to the skin shorter than this count as one. At 20 s
        # one 8.6 mm loop touched the skin at a single point, and its halves (4.6 / 4.0 mm) were buried as blips: a
        # whole stitch went missing where the reference shows one
        Gj = _hbv[2] if len(_hbv) > 2 else 0.0
        sd = leg.sdf(rest); s_arc = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(rest, axis=0), axis=1))]
        k, nb = 0, 0
        while k < len(sd):
            if sd[k] > 0:
                a = k
                while k < len(sd) and sd[k] > 0:
                    k += 1
                    if Gj > 0 and k < len(sd) and sd[k] <= 0:
                        j = k
                        while j < len(sd) and sd[j] <= 0 and s_arc[j] - s_arc[k - 1] < Gj:
                            j += 1
                        if j < len(sd) and sd[j] > 0 and s_arc[j] - s_arc[k - 1] < Gj:
                            k = j
                if os.environ.get('SUT_BLIP_DEBUG'):
                    print('SUT run', a, k, 'len_mm %.2f' % ((s_arc[k - 1] - s_arc[a]) * 1e3),
                          'h_mm %.2f' % (sd[a:k].max() * 1e3), 'z %.4f' % rest[a:k, 2].mean())
                if 0 < a and k < len(sd) and s_arc[k - 1] - s_arc[a] < Lmax and sd[a:k].max() < Hmax:
                    a0, b0 = max(a - 3, 1), min(k + 3, len(sd))
                    for _ in range(4):
                        sdd = leg.sdf(rest[a0:b0]); m = sdd > -(clear or 0.0005)
                        if not m.any():
                            break
                        seg = rest[a0:b0]
                        seg[m] = seg[m] - leg.sdf_grad(seg[m]) * (sdd[m] + (clear or 0.0005))[:, None]
                        rest[a0:b0] = seg
                    nb += 1
            k += 1
        print('SUT_HIDE_BLIPS buried', nb, 'runs')
    return np.vstack([tail, rest[1:]])
