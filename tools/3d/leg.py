"""Calf anatomy, a stitched cut, and skin pulled by the stitches. Pure numpy (runs inside Blender or plain Python).

Coordinates: metres, Z up along the leg (0 = ankle, 0.6 = knee), the back of the calf faces -Y.
The surface is a radius field R(theta, z) around a slightly bent axis. Everything the wound does (the cut, the lips,
the dimples where the thread pulls) is a height offset h(phi, z) along the surface normal, where phi is the angle
measured from the wound's centre line, so the mesh can be dense exactly where the wound is.
"""
from __future__ import annotations

import os

import numpy as np
from math import pi


SIL_TH_L, SIL_TH_R, SIL_SIG = 2.83, -0.52, 0.55   # leg angles that form the picture's left / right edges


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


class Leg:
    def __init__(self, wound_halfwidth=0.00125, depth=0.0030, n_stitches=12, seed=7, rscale=1.0):
        self.rng = np.random.default_rng(seed)
        self.rscale = rscale                 # overall calf girth (fitted to the reference silhouette)
        self.TH0 = -pi / 2 - 0.34          # wound sits on the back-inner (medial) calf
        self.Z0, self.Z1 = 0.258, 0.353      # cut runs 9.5 cm
        self.W = wound_halfwidth             # half the gap width, middle of the cut
        self.D = depth                       # depth of the cut
        # each side of the cut is a steep wall (EDGE / EDGE_R wide) topped by a quarter-round shoulder (SHOULDER_L / _R).
        # A smoothstep wall alone leaves a corner only ~0.05 mm round, which the camera never sees lit. In the reference
        # the right lip is brightest right at the gap and fades to plain skin over ~0.7 mm (a shoulder facing the key),
        # and the left lip darkens over ~1-2 mm into the gap (a shoulder facing away from it).
        self.EDGE = float(os.environ.get('LEG_EDGE_L', 0.0003))   # left wall width
        self.EDGE_R = 0.00015                # right wall width
        # LEG_EDGE_R_TOP = 't0,t1,width' (Dec 13): above cutz t0..t1 the right wall slopes over 'width' metres, its foot
        # moved into the gap so the rim (w + EDGE_R, where the thread enters) stays put. The reference's right wall at the
        # top of the cut is a beige face ~half the gap's visible width; ours was a 0.15 mm step. '' = off
        _et = os.environ.get('LEG_EDGE_R_TOP', '')
        self.EDGE_R_TOP = tuple(float(v) for v in _et.split(',')) if _et else None
        # 't0,t1[,v]': above cutz t0..t1 the wall's skin colour starts at v (fraction of the wall width; v < 0 reaches into
        # the floor so the whole wall face, foot included, shades as skin)
        _wt = [float(v) for v in os.environ.get('LEG_WCUT_TOP', '0.45,0.6,1.0').split(',')]
        self.WCUT_TOP = (_wt[0], _wt[1], _wt[2] if len(_wt) > 2 else 0.0)
        self.WCUT0 = float(os.environ.get('LEG_WCUT0', 0.7))    # (crop cgp11: gap-column cells 2.38 -> 1.85 dE with the two below)
        self.SHOULDER_L = 0.0015
        self.SHOULDER_R = float(os.environ.get('LEG_SHOULDER_R', 0.0003))   # (Dec 13: 0.6 mm lit a 6-7 px ramp to the rim; the reference steps in 2-4 px)
        # (Dec 12) the left shoulder's horizontal reach, if wider than its drop (an elliptical roll-off): the reference's
        # left lip darkens over ~28 px (~3.2 mm) into the gap where our 1.5 mm quarter-round took ~17 px (crop: 2.8 mm
        # follows the reference's gap-aligned profile within 5 levels from -44 to -16 px; 3.5 overshoots). 0 = round
        self.SHOULDER_LX = float(os.environ.get('LEG_SHOULDER_LX', 0.0028))
        self.LIP = float(os.environ.get('LEG_LIP', 0.00022))   # lips rise a little (swelling + stitches pressing them)
        self.LIP_L = 0.0                     # left lip ridge, relative to LIP (a left ridge lit a band the frame lacks)
        self.LIP_R = 0.5                     # right lip ridge: broad, so its far slope doesn't darken a band
        self.LIP_R_W = float(os.environ.get('LEG_LIP_R_W', 0.0025))
        self.n_st = n_stitches
        self.hole_off = 0.0029               # needle holes this far outside each edge
        self.R_REF = 0.055
        # stitch heights (top to bottom); filled in by plan_stitches()
        self.zs = None
        self.holes = []                      # (z, side) of every place the thread pierces the skin
        # tension crease: stitches pull the edges together and the skin beside the cut creases softly, parallel to
        # it (reference 5.6 s at 2x: a smooth lip and one faint crease ~5 mm left of the cut, none on the right)
        self.PUCKER_L = float(os.environ.get('PUCKER_L', 0.00005))
        self.PUCKER_R = float(os.environ.get('PUCKER_R', 0.0))
        self.crease = 0.0                    # optional ridge along the cut (off: the shading step is the light falloff)
        self.shelf = None                    # optional swell right of the cut (see radius)
        self.rshape = None                   # optional shape table right of the cut (see radius)
        self.sil_tab = None                  # optional (z knots, left dR, right dR) silhouette correction
        self.centre_tab = None               # optional (z, theta) table for the cut's line, e.g. fitted to a frame

    # ------------------------------------------------------------------ shape
    def axis(self, z):
        z = np.asarray(z, float)
        ax, ay = 0.004 * np.sin((z - 0.30) * 5.0), 0.010 * ((z - 0.30) / 0.30) ** 2
        # (Dec 19) LEG_BEND='z0,kx,ky': the thigh leans off the shin's line above z0 (a bent knee): the axis moves
        # kx, ky metres per metre of height past z0, eased in over 4 cm (30 s: the reference's thigh climbs to the right)
        _lb = os.environ.get('LEG_BEND', '')
        if _lb:
            z0, kx, ky = (float(v) for v in _lb.split(','))
            u = np.maximum(z - z0, 0.0)
            d = np.where(u < 0.04, u * u / 0.08, u - 0.02)
            ax, ay = ax + kx * d, ay + ky * d
        return ax, ay

    def base_radius(self, z):
        zk = np.array([0.00, 0.06, 0.12, 0.18, 0.24, 0.30, 0.36, 0.42, 0.48, 0.54, 0.62])
        rk = np.array([0.032, 0.031, 0.036, 0.043, 0.049, 0.052, 0.052, 0.049, 0.047, 0.049, 0.054])
        r = np.interp(z, zk, rk)
        # (Dec 19) LEG_LOW_K = 'z0,z1,k': the lower leg was never seen until the 26-30 s pull back; there the reference's
        # shin/ankle is ~25 % wider than this profile (28 s, row 1700: 274 px against ~205). Scale by k below z0,
        # easing back to 1 at z1
        _lk = os.environ.get('LEG_LOW_K', '')
        if _lk:
            z0, z1, k = (float(v) for v in _lk.split(','))
            w = np.clip((z1 - np.asarray(z, float)) / max(z1 - z0, 1e-6), 0, 1)
            w = w * w * (3 - 2 * w)
            r = r * (1.0 + (k - 1.0) * w)
        return r

    def radius(self, th, z):
        th = np.asarray(th, float); z = np.asarray(z, float)
        b = self.base_radius(z)

        def bump(th0, z0, sth, sz, a):
            dth = np.angle(np.exp(1j * (th - th0)))
            return a * np.exp(-(dth / sth) ** 2 - ((z - z0) / sz) ** 2)
        g = (bump(-pi / 2 - 0.50, 0.330, 0.62, 0.095, 0.17)     # medial gastrocnemius head (bigger, lower)
             + bump(-pi / 2 + 0.50, 0.370, 0.55, 0.080, 0.10)   # lateral head
             + bump(-pi / 2, 0.11, 0.45, 0.07, -0.10)           # Achilles: the back narrows above the heel
             + bump(pi / 2, 0.30, 0.25, 0.25, -0.03))           # shin is flatter at the front
        ell = 1.0 / np.sqrt((np.cos(th) / 1.05) ** 2 + (np.sin(th) / 0.95) ** 2)
        R = self.rscale * b * ell * (1.0 + g)
        # (Dec 19) LEG_LOW_DIR = 'd0_deg,kd': LEG_LOW_K's widening weighted to one side, x max(0, 1 + kd cos(dth - d0)),
        # dth from the cut's line. At 28 s the round 1.3 put the left edge 16-24 px out where the right needed it
        _ld = os.environ.get('LEG_LOW_DIR', '')
        if _ld and os.environ.get('LEG_LOW_K'):
            d0, kd = (float(v) for v in _ld.split(','))
            b1 = self.base_radius(z)
            os.environ['_LLK_SAVE'] = os.environ.pop('LEG_LOW_K')
            b0 = self.base_radius(z)
            os.environ['LEG_LOW_K'] = os.environ.pop('_LLK_SAVE')
            dth = np.angle(np.exp(1j * (th - self.centre(z))))
            wdir = np.maximum(0.0, 1.0 + kd * np.cos(dth - np.radians(d0)))
            R = R * (b0 + (b1 - b0) * wdir) / b1
        if self.shelf is not None:
            # a broad swell on the calf right of the cut (fitted to the reference's shading there): (th0, sigma, amp m,
            # z0, z half-width)
            t0, sg, amp, z0, zh = self.shelf
            dth = np.angle(np.exp(1j * (th - t0)))
            R = R + amp * np.exp(-(dth / sg) ** 2) * np.exp(-np.maximum(np.abs(z - z0) - zh, 0) ** 2 / 0.03 ** 2)
        if self.rshape is not None:
            # calf shape right of the cut, fitted to the reference's shading (rig.REF_RSHAPE): gaussian ridges at fixed
            # angles from the cut's line, amplitudes (m) per z knot
            zk, dk, A, sg = self.rshape
            dth = np.angle(np.exp(1j * (th - self.centre(z))))
            for k, d0 in enumerate(dk):
                R = R + np.interp(z, zk, A[:, k]) * np.exp(-((dth - d0) / sg) ** 2)
        if self.sil_tab is not None:
            # outline correction fitted to the reference silhouette (rig.REF_SIL_TAB): radius added (m) on the two
            # sides that form the picture's left and right edges, ~1.5 rad from the cut, so the cut itself is untouched
            zk, dl, dr = self.sil_tab
            for th0, dk in ((SIL_TH_L, dl), (SIL_TH_R, dr)):
                dth = np.angle(np.exp(1j * (th - th0)))
                R = R + np.interp(z, zk, dk) * np.exp(-(dth / SIL_SIG) ** 2)
        if self.crease:
            # a soft tent along the cut's line: both sides fall away from it, fading out over ~4 cm and past the ends
            s = np.angle(np.exp(1j * (th - self.centre(z)))) * 0.05
            c = 0.006
            zc, zh = 0.5 * (self.Z0 + self.Z1), 0.5 * (self.Z1 - self.Z0) + 0.02
            zw = np.exp(-np.maximum(np.abs(z - zc) - zh + 0.02, 0) ** 2 / 0.03 ** 2)
            R = R - self.crease * (np.sqrt(s * s + c * c) - c) * np.exp(-(s / 0.040) ** 2) * zw
        return R

    def centre(self, z):
        z = np.asarray(z, float)
        if self.centre_tab is not None:
            return np.interp(z, *self.centre_tab)
        t = (z - self.Z0) / (self.Z1 - self.Z0)
        return self.TH0 + 0.030 * np.sin(t * 5.2) + 0.012 * np.sin(t * 13.0 + 1.0) + 0.02 * (t - 0.5)

    def halfwidth(self, z):
        """Gap half-width: pointed ends, and pinched where each stitch pulls the lips together."""
        z = np.asarray(z, float)
        t = np.clip((z - self.Z0) / (self.Z1 - self.Z0), 0, 1)
        ge = os.environ.get('GAP_END', '0.0025,0.0035,0.9,0.35')   # (default since p81; GAP_END= for the old V ends)
        if ge:
            # (Dec 12) each end's own taper: 'L_lo,L_hi,p' (taper length in m at the bottom/top end, profile power).
            # The reference's gap ends blunt: at the bottom it keeps its width to ~1.5 mm from the end, where the
            # default (both ends 7.6 mm, power 0.6) drew a long V
            # (Dec 13: 'L_lo,L_hi,p_lo[,p_hi]': the reference's bottom end narrows over its last ~2.5 mm, near linear
            # (33 -> 20 -> 14 -> 11 px), the top keeps the round start of power 0.35)
            gv = [float(v) for v in ge.split(',')]
            l_lo, l_hi, p_lo = gv[:3]
            p_hi = gv[3] if len(gv) > 3 else p_lo
            w = self.W * (np.clip((z - self.Z0) / l_lo, 0, 1) ** p_lo) * (np.clip((self.Z1 - z) / l_hi, 0, 1) ** p_hi)
        else:
            w = self.W * np.clip(np.sin(pi * t) * 4.0, 0, 1) ** 0.6
        prof = getattr(self, 'w_prof', None)              # (z knots ascending, multipliers): width along the cut
        if prof is not None:
            w = w * np.interp(z, prof[0], prof[1])
        if self.zs is not None:
            pinch = np.zeros_like(z)
            for zc in self.zs:
                pinch = np.maximum(pinch, np.exp(-((z - (zc + 0.5 * self.RISE)) / 0.0022) ** 2))
            w = w * (1.0 - 0.08 * pinch)
        return w

    def in_cut(self, z):
        z = np.asarray(z, float)
        return (z > self.Z0) & (z < self.Z1)

    # stitch layout fitted to the reference loops (back-projected): left holes every 7.95 mm starting just below the
    # cut's bottom end, right hole 6.3 mm above its left hole, holes 3.8 mm left of the cut's line and 3.3 mm right
    # (just past the top of the sloped right wall, so the wall shows between the loop's end and the dash in the gap)
    SPACING, RISE, D_LEFT, D_RIGHT, Z_FIRST = 0.00795, 0.0063, -0.0038, 0.0033, -0.0009

    def plan_stitches(self):
        """Left-hole heights, top stitch first."""
        tab = getattr(self, 'stitch_table', None)
        if tab:
            self.zs = np.array([t['zA'] for t in tab])
        else:
            self.zs = (self.Z0 + self.Z_FIRST + self.SPACING * np.arange(self.n_st))[::-1]
        return self.zs

    # ------------------------------------------------------------------ height field (cut, lips, dimples)
    def height(self, phi, z, R):
        """Offset along the normal at (phi from wound line, z); R = local radius. Returns h and shading masks."""
        # arc distance from the cut's centre line; gap_dx moves the opening (not the line, the stitches or the solved
        # camera) toward + (picture right)
        d = phi * R - getattr(self, 'gap_dx', 0.0)
        w = self.halfwidth(z) * getattr(self, 'gap_k', 1.0)   # gap_k (rig LEG_GAP_K, after the solve): the gap closing
        inz = self.in_cut(z)
        ad = np.abs(d)
        t = np.clip((z - self.Z0) / (self.Z1 - self.Z0), 0, 1)
        depth = self.D * np.sin(pi * t) ** 0.35
        # the cut: steep walls with a rounded edge, a slightly rounded floor
        # LEG_RTOP = 't0,t1,metres' (Dec 13): the right half of the gap narrowed by 'metres' above cutz t0..t1, rim and
        # all. At y 480-780 the reference's left gap edge matches ours but its rim sits 6-8 px further left. '' = off
        # (applied after the camera solve: rig.setup sets self.rtop once it has solved, as WOUND_PROF; p92 narrowed it
        # during the solve, the camera moved 0.2 mm and the leg's silhouettes 5-8 px, and the frame-edge cells +3 dE)
        if getattr(self, 'rtop', None):
            r0, r1, rm = self.rtop
            w = w - np.where(d > 0, np.minimum(rm * smoothstep(r0, r1, t), 0.7 * w), 0.0)
        edge = np.where(d > 0, self.EDGE_R, self.EDGE)
        w_rim = w
        if self.EDGE_R_TOP is not None:
            extra = np.where(d > 0, (self.EDGE_R_TOP[2] - self.EDGE_R) * smoothstep(self.EDGE_R_TOP[0], self.EDGE_R_TOP[1], t), 0.0)
            extra = np.minimum(extra, 0.85 * w)               # (the top end tapers: never past the centreline)
            edge = edge + extra
            w = w - extra                                     # the foot moves in, the rim stays
        rs = np.minimum(np.where(d > 0, self.SHOULDER_R, self.SHOULDER_L), 0.5 * depth)
        x = ad - w                                            # outward from the wall's foot
        wall = 1.0 - smoothstep(0.0, edge, x)                 # 1 on the floor, 0 once the wall reaches the shoulder
        if self.EDGE_R_TOP is not None:
            # the sloped top wall is a plane (linear in x): a crisp foot against the dark floor, as the reference's
            # beige face meets its gap; the smoothstep rounded the foot into a 5-8 px dark-to-beige gradient
            s_top = np.where(d > 0, smoothstep(self.EDGE_R_TOP[0], self.EDGE_R_TOP[1], t), 0.0)
            wall = wall * (1.0 - s_top) + (1.0 - np.clip(x / np.maximum(edge, 1e-9), 0.0, 1.0)) * s_top
        floor = 1.0 - 0.25 * (ad / np.maximum(w, 1e-6)) ** 2
        sx = np.where(d > 0, rs, np.maximum(rs, self.SHOULDER_LX * rs / max(self.SHOULDER_L, 1e-9))) if self.SHOULDER_LX > 0 else rs
        xs = np.clip(x - edge, 0.0, sx)
        # -rs (vertical) .. 0 (flat skin); a quarter ellipse of reach sx (= rs: the old quarter-round)
        shoulder = -rs + rs * np.sqrt(np.maximum(1.0 - ((sx - xs) / sx) ** 2, 0.0))
        # (the floor term must not depend on rs: each side has its own rs, and a step at d=0 tilts the normal there,
        # which the camera, key light and scissors are all solved from)
        cut = np.where(x < edge, -depth * np.clip(floor, 0.6, 1.0) * wall - rs * (1.0 - wall), shoulder)
        cut = np.where(inz, cut, 0.0)
        # lips: a soft ridge on both sides, higher where a stitch presses them together
        ridge = np.where(d > 0,
                         self.LIP_R * np.exp(-((ad - w_rim - self.EDGE_R - self.SHOULDER_R) / self.LIP_R_W) ** 2),
                         self.LIP_L * np.exp(-((ad - w - 0.0007) / 0.0011) ** 2))
        ridge = ridge * (1.0 - wall)                          # the lips sit outside the wall, never on the floor
        lip_amp = self.LIP * np.sin(pi * t) ** 0.3
        if self.zs is not None:
            near = np.zeros_like(z)
            for zc in self.zs:
                near = np.maximum(near, np.exp(-((z - zc) / 0.003) ** 2))
            lip_amp = lip_amp * (1.0 + 0.6 * near)
        lips = np.where(inz | (np.abs(z - 0.5 * (self.Z0 + self.Z1)) < 0.5 * (self.Z1 - self.Z0) + 0.004),
                        lip_amp * ridge, 0.0)
        # dimples where the thread pulls the skin (thread tension drags the hole edge down and inward)
        dimple = np.zeros_like(d)
        for (zh, dh) in self.holes:
            r2 = (z - zh) ** 2 + (d - dh) ** 2
            dimple += -0.00030 * np.exp(-r2 / 0.0010 ** 2) + 0.00008 * np.exp(-r2 / 0.0024 ** 2)
        # tension crease (see PUCKER_*): ONE soft crease ~4.5 mm out, wandering slowly, stronger opposite a stitch.
        # (a field of cosine folds read as contour-line ripples at 2x; the reference has a smooth lip and at most a
        # faint crease.) Zero inside the wall so the cut's centre normal (the camera solve) is unchanged
        px = np.maximum(ad - w_rim - np.where(d > 0, self.EDGE_R + self.SHOULDER_R, self.EDGE + self.SHOULDER_L), 0.0)
        wander = 0.0004 * np.sin(z / 0.009 * 2 * pi + 1.3) + 0.0002 * np.sin(z / 0.0047 * 2 * pi + 0.4)
        amp = np.where(d > 0, self.PUCKER_R, self.PUCKER_L)
        if self.zs is not None:
            amp = amp * (0.4 + 0.6 * near)
        folds = np.where(inz, -amp * np.exp(-((px - 0.0045 - wander) / 0.0009) ** 2), 0.0)
        # (Dec 15) healing swell, set after the camera solve (rig LEG_SWELL = 'amp,width,offset,lobe' in metres): both lips
        # rise into a rounded band just outside the rim, pinched where each stitch holds them (lobe 0..1), as the
        # reference's lips do from 10 s on (puffed ridges, then glossy red lobes between the stitches at 11-14 s)
        swell = np.zeros_like(d)
        sw = getattr(self, 'swell', None)
        if sw is not None:
            s_amp, s_w, s_off, s_lobe = sw
            # LEG_SWELL_ZW / LEG_SWELL_Z = 'cutz:k,...' (0 = bottom end, 1 = top): the band's width and strength along
            # the cut. At 11 s the reference's red runs from cutz ~0.15 to ~0.8, widest (70-98 px a side) near 0.25
            _zw = os.environ.get('LEG_SWELL_ZW', '')
            s_wz = s_w * (np.interp(t, *zip(*sorted((float(a), float(b)) for a, b in (q.split(':') for q in _zw.split(','))))) if _zw else 1.0)
            # LEG_SWELL_R: the right side's width x this (the reference's right lobe ends at the needle holes, so the
            # loops cross it; at the left side's width ours ran ~40 px past them and the loops seemed to stop mid-lobe)
            s_wz = s_wz * np.where(d > 0, float(os.environ.get('LEG_SWELL_R', 1.0)), 1.0)
            band = np.exp(-((ad - w_rim - edge - s_off * (s_wz / s_w)) / s_wz) ** 2) * (1.0 - wall)
            pinch = np.zeros_like(z)
            if self.zs is not None:
                for zc in self.zs:
                    pinch = np.maximum(pinch, np.exp(-((z - zc) / 0.0018) ** 2))
            zt = np.sin(pi * np.clip((z - self.Z0 + 0.003) / (self.Z1 - self.Z0 + 0.006), 0, 1)) ** 0.5
            _zk = os.environ.get('LEG_SWELL_Z', '')
            if _zk:
                zt = np.interp(t, *zip(*sorted((float(a), float(b)) for a, b in (q.split(':') for q in _zk.split(',')))))
            swell = s_amp * band * (1.0 - s_lobe * pinch) * zt
        # (Dec 15) healing fill (rig LEG_FILL = 'level' 0..1, after the camera solve): a yellow fibrin layer rises from
        # the floor of the gap (reference 15-19 s: first a sliver low in the cut, then a flat strip near the rim).
        # level = how far up the wall it reaches (1 = flush with the rim's foot); LEG_FILL_Z = 'cutz:k,...' along the cut
        fillm = np.zeros_like(d)
        fl = getattr(self, 'fill', None)
        if fl is not None:
            _fz = os.environ.get('LEG_FILL_Z', '')
            lev = fl * (np.interp(t, *zip(*sorted((float(a), float(b)) for a, b in (q.split(':') for q in _fz.split(','))))) if _fz else 1.0)
            top = -depth * (1.0 - np.clip(lev, 0.0, 1.0)) - 0.00002
            fillm = (inz & (x < edge) & (cut < top) & (lev > 0.01)).astype(float)
            cut = np.where(fillm > 0, top, cut)
        # (Dec 16) the tissue network over the closed seam (rig LEG_VEIN = 'map.npz,amp_m[,soft]', after the camera solve):
        # a coverage map over (d, z) traced from the reference (match/veinmap.py) raised by amp, its edge softened by
        # a smoothstep over 'soft' (0..0.5 of the coverage). Reference 20-22 s: raised glossy orange strands; 23-24 s
        # the same network, dark red-brown
        veinm = np.zeros_like(d); veinc = None
        vn = getattr(self, 'vein', None)
        if vn is not None:
            vD, vZ, vM, v_amp, v_soft = vn
            cov = _bilinear(vD, vZ, vM, d, z)
            veinm = smoothstep(0.5 - v_soft, 0.5 + v_soft, cov)
            # (Dec 16) LEG_VEIN_CLO = 'lo,hi': the colour mask's own coverage ramp (default the height's): the 19 s clots
            # raised on a 0.35..0.65 ramp kept their beige flanks (only the peak took VEIN_COL)
            _clo = os.environ.get('LEG_VEIN_CLO', '')
            if _clo:
                c_lo, c_hi = (float(v) for v in _clo.split(','))
                veinc = smoothstep(c_lo, c_hi, cov)
        # (Dec 16) LEG_FILL_FLAT = 1: the fill's top face keeps none of the skin's lips/dimple/folds relief; with them it
        # met the lobes in a saw-tooth edge (19 s, f194-f195: 15-20 px teeth) where the reference's edge is smooth
        relief = lips + dimple + folds
        if fl is not None and os.environ.get('LEG_FILL_FLAT', ''):
            relief = relief * (1.0 - fillm)
        h = cut + relief + swell + (v_amp * veinm if vn is not None else 0.0)
        masks = {
            'wdepth': np.clip(-cut / np.maximum(depth, 1e-6), 0, 1) * inz,
            # (Dec 13) LEG_WCUT0: where across the wall the skin colour starts (fraction of the wall's width). At 0 the
            # upper half of the right wall shaded as lit skin, a 12 px ramp up to the rim the reference does not have
            # (LEG_WCUT_TOP: the top of the cut keeps the skin-coloured wall: there the reference's right wall shows lit
            # beige, 60 px cells L -4..-9 too dark with the dark wall; 'cutz' 0 at the bottom end, 1 at the top)
            'wcut': np.where(inz, 1.0 - smoothstep(w + edge * (self.WCUT0 + (self.WCUT_TOP[2] - self.WCUT0) * smoothstep(self.WCUT_TOP[0], self.WCUT_TOP[1], t)),
                                                   w + edge * 1.15, ad), 0.0),
            'cutz': t,
            # the right wall's face (foot to rim) plus LEG_RWALL_IN metres of the floor before it: 1 there, 0 elsewhere
            # (scene_v2 RWALL_TOP). (ctp16/17: with the wall alone darkened a red strip stayed: the floor's bowl rises
            # toward the right wall and faces the key over its last ~0.5-1 mm)
            'rwall': np.where(inz & (d > 0), (x > -float(os.environ.get('LEG_RWALL_IN', 0.0008))) * (x < edge + 0.00002), 0.0).astype(float),
            # the right rim: the rounded shoulder where the wall meets the skin (scene_v2 RIM_WET puts a wet film on it)
            # one-sided: 0 on the wall (ad < rim), so a pale rim never climbs down into the gap (crop ctp10: a
            # two-sided 0.4 mm band put a 15 px pale ramp on the wall where the reference steps in 3 px)
            'rim': np.where(inz & (d > 0), np.exp(-((ad - w_rim - self.EDGE_R - 0.5 * self.SHOULDER_R)
                                                    / float(os.environ.get('LEG_RIM_W', 0.0006))) ** 2)
                            * smoothstep(0.0, 0.5 * self.SHOULDER_R, ad - w_rim - self.EDGE_R), 0.0),
            'redness': np.where(inz | (np.abs(z - 0.305) < 0.06), np.exp(-((ad - w_rim) / 0.004) ** 2), 0.0),
            # signed distance across the cut, metres / 20 mm, clipped: which side a shader effect sits on (scene_v2 ISO_SIDE)
            'cutd': np.clip(d / 0.02, -1.0, 1.0),
            # the healing swell's height, 0..1 of its peak (scene_v2 INFLAM_* colours it)
            'swell': swell / max(sw[0], 1e-9) if sw is not None else np.zeros_like(d),
            # the healing fill's top face (scene_v2 FILL_COL colours it)
            'fill': fillm,
            # the tissue network (scene VEIN_*)
            'vein': veinm if veinc is None else veinc,
            # (Dec 16) every face inside the gap (floor and both walls up to the rim's foot): scene LEG_FILL_WALLS colours
            # it all with FILL_COL. Above the fill's level the walls kept the skin's beige and the fill's contour across
            # their relief drew a 15-20 px saw-tooth (19 s)
            'gapin': np.where(inz, (x < edge + 0.00002), 0.0).astype(float),
        }
        return h, masks

    # ------------------------------------------------------------------ sampling
    @staticmethod
    def _graded(total, steps):
        """Positions 0..total with spacing given by steps = [(upto, spacing), ...]."""
        out, x = [0.0], 0.0
        for upto, sp in steps:
            while x + sp <= min(upto, total) + 1e-12:
                x += sp; out.append(x)
        if out[-1] < total:
            out.append(total)
        return np.array(out)

    def phi_samples(self):
        half = pi * self.R_REF
        s = self._graded(half, [(0.0035, 0.00006), (0.010, 0.00012), (0.030, 0.00030),
                                (0.080, 0.0008), (half, 0.0025)])
        s = s / s[-1] * half
        phi = np.concatenate([-s[::-1], s[1:-1]]) / self.R_REF   # [-pi, pi) without duplicating the seam
        return phi

    def z_samples(self):
        a = self._graded(self.Z0 - 0.012, [(self.Z0 - 0.06, 0.003), (self.Z0 - 0.012, 0.0008)])
        b = self.Z0 - 0.012 + self._graded(self.Z1 - self.Z0 + 0.024, [(1.0, 0.00011)])
        c = self.Z1 + 0.012 + self._graded(0.62 - self.Z1 - 0.012, [(0.06, 0.0008), (1.0, 0.003)])
        z = np.unique(np.concatenate([a, b[1:], c[1:]]))
        # the graded runs can end a hair short of their join (0.24600 then 0.24601): a row that close makes a strip of
        # zero-height faces whose normals shade as a dark line across the leg, so drop near-duplicates
        keep = np.r_[True, np.diff(z) > 2e-5]
        return z[keep]

    def point(self, th, z, h=0.0):
        """Surface point (undeformed) at angle th, height z, pushed by h along the radial normal."""
        ax, ay = self.axis(z)
        R = self.radius(th, z) + h
        return np.stack([ax + R * np.cos(th), ay + R * np.sin(th), np.broadcast_to(z, np.shape(R))], -1)

    def build(self):
        """Grid mesh with the wound baked in. Returns dict of arrays."""
        if self.zs is None:
            self.plan_stitches()
        phi = self.phi_samples(); z = self.z_samples()
        PHI, Z = np.meshgrid(phi, z)
        TH = self.centre(Z) + PHI
        R = self.radius(TH, Z)
        h, masks = self.height(PHI, Z, R)
        P0 = self.point(TH, Z)
        # normals of the undeformed surface from grid derivatives (wrap around in phi)
        dphi = np.roll(P0, -1, 1) - np.roll(P0, 1, 1)
        dz = np.gradient(P0, axis=0)
        N = np.cross(dphi, dz)
        N /= np.linalg.norm(N, axis=-1, keepdims=True)
        out = (P0 - np.stack([*self.axis(Z), Z], -1))
        N *= np.sign(np.sum(N * out, -1, keepdims=True))
        P = P0 + N * h[..., None]
        self.grid = dict(phi=phi, z=z, h=h)
        return dict(P=P, N=N, phi=phi, z=z, masks=masks)

    # ------------------------------------------------------------------ collision distance for the rope solver
    def sdf(self, p):
        """Approximate signed distance from points p (...,3) to the deformed skin (positive = outside)."""
        p = np.asarray(p, float)
        z = p[..., 2]
        ax, ay = self.axis(z)
        vx, vy = p[..., 0] - ax, p[..., 1] - ay
        th = np.arctan2(vy, vx)
        phi = np.angle(np.exp(1j * (th - self.centre(z))))
        R = self.radius(th, z)
        g = self.grid
        h = _bilinear(g['phi'], g['z'], g['h'], phi, z)
        return np.hypot(vx, vy) - (R + h)

    def sdf_grad(self, p, eps=2e-5):
        g = np.zeros_like(p)
        for k in range(3):
            e = np.zeros(3); e[k] = eps
            g[..., k] = (self.sdf(p + e) - self.sdf(p - e)) / (2 * eps)
        return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)

    def surface_at(self, d, z, h_extra=0.0):
        """Point on the deformed skin at arc offset d from the cut line and height z, lifted by h_extra."""
        z = np.asarray(z, float); d = np.asarray(d, float)
        th0 = self.centre(z)
        R = self.radius(th0, z)
        phi = d / R
        th = th0 + phi
        g = self.grid
        h = _bilinear(g['phi'], g['z'], g['h'], phi, z) if hasattr(self, 'grid') else 0.0
        return self.point(th, z, h + h_extra)

    def frame_at(self, d, z):
        """Local frame at (d, z): outward normal n, across-the-cut direction a (toward +d), along-the-leg u."""
        e = 1e-4
        p = self.surface_at(d, z)
        a = self.surface_at(d + e, z) - self.surface_at(d - e, z); a /= np.linalg.norm(a)
        u = self.surface_at(d, z + e) - self.surface_at(d, z - e); u /= np.linalg.norm(u)
        n = np.cross(a, u); n /= np.linalg.norm(n)
        ax, ay = self.axis(z)
        if np.dot(n, p - np.array([ax, ay, z])) < 0:
            n = -n
        return p, n, a, u

    # ------------------------------------------------------------------ hair groom
    def hair(self, density_cm2=26.0, keep_out=0.0045, roots=None):
        """Short leg hairs lying down the leg, each a 5-point curve resting on the skin (cantilever that bends down).
        roots: optional (th, z, lean) arrays, e.g. the follicles of skin_maps, so hairs grow where the specks are."""
        rng = self.rng
        if roots is not None:
            th, z, lean_r = (np.asarray(a, float) for a in roots)
        else:
            area_th = (-pi / 2 - 1.5, -pi / 2 + 1.5)
            z_rng = (0.10, 0.52)
            circ = (area_th[1] - area_th[0]) * 0.05
            n = int(density_cm2 * circ * (z_rng[1] - z_rng[0]) * 1e4)
            th = rng.uniform(*area_th, n); z = rng.uniform(*z_rng, n); lean_r = rng.normal(0.30, 0.30, n)
        R = self.radius(th, z)
        d = np.angle(np.exp(1j * (th - self.centre(z)))) * R
        keep = ~((z > self.Z0 - 0.006) & (z < self.Z1 + 0.006) & (np.abs(d) < keep_out + self.halfwidth(z)))
        th, z, lean_r = th[keep], z[keep], lean_r[keep]; n = len(th)
        root = self.point(th, z, -0.00005)
        nrm = root - np.stack([*self.axis(z), z], -1); nrm[..., 2] = 0; nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
        tan_th = np.stack([-np.sin(th), np.cos(th), np.zeros(n)], -1)
        lean = lean_r[:, None]                                       # hair stream turns slightly sideways
        down = np.array([0, 0, -1.0])
        dirv = down * np.cos(lean) + tan_th * np.sin(lean)
        L = rng.lognormal(np.log(0.0012), 0.35, n)[:, None]
        rise0 = np.radians(rng.uniform(14, 32, n))[:, None]
        pts = []
        for k, f in enumerate(np.linspace(0, 1, 5)):
            ang = rise0 * (1 - f) ** 1.6                           # leaves the follicle steep, then lies down
            # integrate the bending curve
            if k == 0:
                cur = root.copy(); pts.append(cur); continue
            seg = L / 4
            cur = cur + dirv * (np.cos(ang) * seg) + nrm * (np.sin(ang) * seg)
            pts.append(cur)
        P = np.stack(pts, 1)
        # never below the skin
        for k in range(1, 5):
            s = self.sdf(P[:, k]) - 0.00003
            P[:, k] -= np.minimum(s, 0)[:, None] * nrm
        rad = np.array([0.000024, 0.000021, 0.000017, 0.000012, 0.000006])
        return P, rad


def _bilinear(xg, yg, F, x, y):
    """Bilinear lookup on a non-uniform grid F[len(yg), len(xg)] (x wraps as an angle)."""
    x = np.asarray(x, float); y = np.asarray(y, float)
    xi = np.clip(np.searchsorted(xg, x) - 1, 0, len(xg) - 2)
    yi = np.clip(np.searchsorted(yg, y) - 1, 0, len(yg) - 2)
    tx = np.clip((x - xg[xi]) / (xg[xi + 1] - xg[xi]), 0, 1)
    ty = np.clip((y - yg[yi]) / (yg[yi + 1] - yg[yi]), 0, 1)
    f00 = F[yi, xi]; f01 = F[yi, xi + 1]; f10 = F[yi + 1, xi]; f11 = F[yi + 1, xi + 1]
    return (f00 * (1 - tx) + f01 * tx) * (1 - ty) + (f10 * (1 - tx) + f11 * tx) * ty
