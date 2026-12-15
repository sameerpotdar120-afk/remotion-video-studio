"""View-dependent drawing material: cross-fades the per-view textures (project.py's tex_<view>.png) by the camera's
azimuth in object space, so each drawn angle shows its own drawing."""
import math
import os
import bpy

BAND = 0.08     # fraction of the gap between drawn angles that cross-fades (0 = hard switch)
HULL_NEAR_FADE = True
FADE = 8.0      # degrees from a drawn angle over which its outline trim (texture alpha) fades out
GRAZE = float(os.environ.get('TOON_GRAZE', 0.0))   # off: tried 10 deg on C02, the albedo brought ghost eyes in (worse than the streaks); degrees off a drawn angle over which the texels it saw edge-on fade to the blended albedo (0 = off)
GRAZE_COS = (0.03, 0.15)
# texels a drawing saw edge-on, as the camera leaves that drawing's angle, take the NEXT drawing's colour (the one
# the camera is turning toward), not the all-view albedo: one drawing, so no doubled eyes (C03 at 20 deg: the side
# drawing's profile ink was stretched across the front of the face)
NGRAZE = float(os.environ.get('TOON_NGRAZE', 12.0))   # degrees off a drawn angle to full hand-over (0 = off); 12 on C03
NGRAZE_COS = tuple(float(x) for x in os.environ.get('TOON_NGRAZE_COS', '0.05,0.2').split(','))   # n.d at the drawn angle: below the first fully faded, above the second kept
# which way (sign of dd) the back drawing lies from each side drawing, and the degrees past the side over which the
# defaced texture (tex_sideB, project.py) takes over
BACK_SIGN = {'side': -1.0, 'sideM': 1.0}
DEFACE_DEG = tuple(float(x) for x in os.environ.get('TOON_DEFACE_DEG', '8,30').split(','))
KEYS = [('side', 0.0), ('34', 45.0), ('front', 90.0), ('34m', 135.0), ('sideM', 180.0), ('back', 270.0)]


def _azimuth(nt):
    """Camera azimuth in object space, degrees: t = atan2(-Iy, Ix) (90 front, 0 his left, 180 his right, 270 back)."""
    N = nt.nodes.new; L = nt.links.new
    geo = N('ShaderNodeNewGeometry')
    vt = N('ShaderNodeVectorTransform'); vt.vector_type = 'VECTOR'; vt.convert_from = 'WORLD'; vt.convert_to = 'OBJECT'
    L(geo.outputs['Incoming'], vt.inputs[0])
    sep = N('ShaderNodeSeparateXYZ'); L(vt.outputs[0], sep.inputs[0])
    neg = N('ShaderNodeMath'); neg.operation = 'MULTIPLY'; neg.inputs[1].default_value = -1; L(sep.outputs[1], neg.inputs[0])
    at = N('ShaderNodeMath'); at.operation = 'ARCTAN2'; L(neg.outputs[0], at.inputs[0]); L(sep.outputs[0], at.inputs[1])
    deg = N('ShaderNodeMath'); deg.operation = 'DEGREES'; L(at.outputs[0], deg.inputs[0])
    return deg.outputs[0]


def _key_weight(nt, deg, i):
    """Weight socket of KEYS[i]: a tent between its neighbours, snapped to cross-fade only over the middle BAND."""
    N = nt.nodes.new; L = nt.links.new
    tk = KEYS[i][1]
    left = (tk - KEYS[i - 1][1]) % 360 or 360
    right = (KEYS[(i + 1) % len(KEYS)][1] - tk) % 360 or 360
    # diff = wrap(t - tk) into [-180, 180)
    sub = N('ShaderNodeMath'); sub.operation = 'SUBTRACT'; L(deg, sub.inputs[0]); sub.inputs[1].default_value = tk - 180
    wr = N('ShaderNodeMath'); wr.operation = 'FLOORED_MODULO'; L(sub.outputs[0], wr.inputs[0]); wr.inputs[1].default_value = 360
    dd = N('ShaderNodeMath'); dd.operation = 'SUBTRACT'; L(wr.outputs[0], dd.inputs[0]); dd.inputs[1].default_value = 180
    wl = N('ShaderNodeMapRange'); wl.clamp = True; L(dd.outputs[0], wl.inputs['Value'])
    wl.inputs['From Min'].default_value = -left; wl.inputs['From Max'].default_value = 0
    wrr = N('ShaderNodeMapRange'); wrr.clamp = True; L(dd.outputs[0], wrr.inputs['Value'])
    wrr.inputs['From Min'].default_value = right; wrr.inputs['From Max'].default_value = 0
    w0 = N('ShaderNodeMath'); w0.operation = 'MINIMUM'; L(wl.outputs['Result'], w0.inputs[0]); L(wrr.outputs['Result'], w0.inputs[1])
    # snap: cross-fade only over the middle BAND of the gap between two drawn angles (a long blend ghosts:
    # every drawing puts the eyes somewhere else); 1 = linear blend, 0 = hard switch at the midpoint
    w = N('ShaderNodeMapRange'); w.clamp = True; L(w0.outputs[0], w.inputs['Value'])
    w.inputs['From Min'].default_value = 0.5 - BAND / 2; w.inputs['From Max'].default_value = 0.5 + BAND / 2
    return w.outputs['Result'], dd.outputs[0]


SHARP = float(os.environ.get('TOON_SHARP', 8.0))   # 0 = off
# The per-texel choice above used the surface normal, which on a hull is bumpy: between two drawings (225 deg: side
# and back) neighbouring texels flipped between them and the side drawing's cheek and mouth came through the back
# drawing's hair in speckles. With NSM > 0 the choice reads a normal smoothed over the mesh (NSM Laplacian passes,
# ~100 px), so each region of the surface takes ONE drawing and the two meet along one smooth seam. A smooth normal
# changes slowly, so the exponent goes up (NSM_SHARP) to keep the hand-over between drawings narrow.
# Tried on C14 (150 and 30 passes): no gain at 225 (the side drawing's grin still shows at the jaw's edge: the
# drawings disagree there, which only back-3/4 drawings can settle) and holes on thin parts (socks at 110, the cap's
# peak at 300) where the smoothed normal picks a drawing that never saw the texel. Off by default.
NSM = int(os.environ.get('TOON_NSM', 0))
PAIRS = int(os.environ.get('TOON_PAIRS', 1))     # use pairs.py's seams when the pair maps exist (0 = the normal choice)
# the edge-on hand-over off a drawn angle follows the pair seams too (C11 p13: no doubled chin, nose or profile ink
# at 20, 60, 160; at 300 the seam moved but a grey smear stayed on the wreath)
PAIR_NG = int(os.environ.get('TOON_PAIR_NG', 1))
PAIR_NG_DEG0 = float(os.environ.get('TOON_PAIR_NG_DEG0', 5.0))   # degrees off a drawn angle where the seam hand-over starts (full at NGRAZE)
NSM_SHARP = float(os.environ.get('TOON_NSM_SHARP', 32.0))


def add_smooth_normals(ob, iters=None):
    """Store a smoothed vertex normal on ob as the point attribute 'nsm' (object space). Laplacian passes over the
    mesh's edges, so separate shells (cap, hands) never mix."""
    import numpy as np
    iters = NSM if iters is None else iters
    me = ob.data; n = len(me.vertices)
    nr = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', nr); v = nr.reshape(-1, 3).astype(np.float64)
    e = np.empty(len(me.edges) * 2, np.int64); me.edges.foreach_get('vertices', e); a, b = e[0::2], e[1::2]
    deg = np.bincount(a, minlength=n) + np.bincount(b, minlength=n) + 1.0
    for _ in range(iters):
        acc = v.copy()
        for c in range(3):
            acc[:, c] += np.bincount(a, v[b, c], minlength=n) + np.bincount(b, v[a, c], minlength=n)
        v = acc / deg[:, None]
    v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-12
    at = me.attributes.get('nsm') or me.attributes.new('nsm', 'FLOAT_VECTOR', 'POINT')
    at.data.foreach_set('vector', v.astype(np.float32).ravel())


def _obj_normal(nt):
    N = nt.nodes.new; L = nt.links.new
    if NSM > 0:
        at = N('ShaderNodeAttribute'); at.attribute_type = 'GEOMETRY'; at.attribute_name = 'nsm'
        nz = N('ShaderNodeVectorMath'); nz.operation = 'NORMALIZE'; L(at.outputs['Vector'], nz.inputs[0])
        return nz.outputs[0]
    geo = N('ShaderNodeNewGeometry')
    nob = N('ShaderNodeVectorTransform'); nob.vector_type = 'NORMAL'; nob.convert_from = 'WORLD'; nob.convert_to = 'OBJECT'
    L(geo.outputs['Normal'], nob.inputs[0]); return nob.outputs[0]


def _weights(nt, deg, md):
    """{key index: (weight, dd)} for the drawn views present. Inside a cross-fade (camera between two drawings) each
    texel goes to the drawing that faced it best, not to a mix: at 225 deg, halfway between the right-side and back
    drawings, a 50/50 mix put the side drawing's face over the back drawing's hair and doubled the rifle. Weight =
    camera weight x (n.d_k + 0.02)^SHARP, normalised; with one drawing at full camera weight it stays that drawing."""
    N = nt.nodes.new; L = nt.links.new
    raw = {}
    for i, (k, tk) in enumerate(KEYS):
        if not os.path.exists(os.path.join(md, 'tex_%s.png' % k)):
            continue
        raw[i] = _key_weight(nt, deg, i)
    if SHARP <= 0:
        return raw
    nob = _obj_normal(nt)
    prod = {}; tot = None
    ks = sorted(raw)
    for i, (w, dd) in raw.items():
        a = math.radians(KEYS[i][1])
        # pairs.py's seams: halfway to a neighbouring drawing each texel takes the drawing the min cut gave it
        # (pair_<A>_<B>.png, 255 = A), so the hand-over runs where the two drawings agree instead of by the normal
        pos_ = ks.index(i)
        nx, pv = ks[(pos_ + 1) % len(ks)], ks[pos_ - 1]
        pn = os.path.join(md, 'pair_%s_%s.png' % (KEYS[i][0], KEYS[nx][0]))
        pp = os.path.join(md, 'pair_%s_%s.png' % (KEYS[pv][0], KEYS[i][0]))
        if PAIRS and os.path.exists(pn) and os.path.exists(pp):
            tn = N('ShaderNodeTexImage'); tn.image = bpy.data.images.load(os.path.abspath(pn), check_existing=True)
            tn.image.colorspace_settings.name = 'Non-Color'; tn.interpolation = 'Linear'
            tp = N('ShaderNodeTexImage'); tp.image = bpy.data.images.load(os.path.abspath(pp), check_existing=True)
            tp.image.colorspace_settings.name = 'Non-Color'; tp.interpolation = 'Linear'
            ip = N('ShaderNodeMath'); ip.operation = 'SUBTRACT'; ip.inputs[0].default_value = 1; L(tp.outputs['Color'], ip.inputs[1])
            sd = N('ShaderNodeMath'); sd.operation = 'GREATER_THAN'; L(dd, sd.inputs[0]); sd.inputs[1].default_value = 0
            mxp = N('ShaderNodeMix'); mxp.data_type = 'FLOAT'; L(sd.outputs[0], mxp.inputs['Factor'])
            L(ip.outputs[0], mxp.inputs['A']); L(tn.outputs['Color'], mxp.inputs['B'])
            m = N('ShaderNodeMath'); m.operation = 'MULTIPLY'; L(w, m.inputs[0]); L(mxp.outputs['Result'], m.inputs[1])
            prod[i] = m.outputs[0]
            if tot is None:
                tot = m.outputs[0]
            else:
                t2 = N('ShaderNodeMath'); t2.operation = 'ADD'; L(tot, t2.inputs[0]); L(m.outputs[0], t2.inputs[1]); tot = t2.outputs[0]
            continue
        dk = N('ShaderNodeVectorMath'); dk.operation = 'DOT_PRODUCT'; L(nob, dk.inputs[0]); dk.inputs[1].default_value = (math.cos(a), -math.sin(a), 0)
        cl = N('ShaderNodeMath'); cl.operation = 'MAXIMUM'; L(dk.outputs['Value'], cl.inputs[0]); cl.inputs[1].default_value = 0.0
        ad = N('ShaderNodeMath'); ad.operation = 'ADD'; L(cl.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = 0.02
        pw = N('ShaderNodeMath'); pw.operation = 'POWER'; L(ad.outputs[0], pw.inputs[0]); pw.inputs[1].default_value = NSM_SHARP if NSM > 0 else SHARP
        m = N('ShaderNodeMath'); m.operation = 'MULTIPLY'; L(w, m.inputs[0]); L(pw.outputs[0], m.inputs[1])
        prod[i] = m.outputs[0]
        if tot is None:
            tot = m.outputs[0]
        else:
            t2 = N('ShaderNodeMath'); t2.operation = 'ADD'; L(tot, t2.inputs[0]); L(m.outputs[0], t2.inputs[1]); tot = t2.outputs[0]
    mx = N('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L(tot, mx.inputs[0]); mx.inputs[1].default_value = 1e-12
    out = {}
    for i, (w, dd) in raw.items():
        dv = N('ShaderNodeMath'); dv.operation = 'DIVIDE'; L(prod[i], dv.inputs[0]); L(mx.outputs[0], dv.inputs[1])
        out[i] = (dv.outputs[0], dd)
    return out


def _img(md, k):
    p = os.path.abspath(os.path.join(md, 'tex_%s.png' % k))
    if not os.path.exists(p):
        return None
    im = bpy.data.images.load(p, check_existing=True)
    # colour and alpha are separate data: with straight alpha Blender premultiplies, and a trimmed texel (alpha 0)
    # came back black wherever the trim had faded out
    im.alpha_mode = 'CHANNEL_PACKED'
    return im


def view_alpha(nt, md, deg=None, with_near=False):
    """Opacity socket: each drawn view's texture alpha (0 where the body reaches past that drawing's outline),
    weighted like the colours, and faded out within FADE degrees of its angle so the trim only acts at the angle."""
    N = nt.nodes.new; L = nt.links.new
    deg = deg or _azimuth(nt)
    acc = None
    W = _weights(nt, deg, md)
    for i, (k, _) in enumerate(KEYS):
        if i not in W:
            continue
        im = _img(md, k)
        w, dd = W[i]
        tx = N('ShaderNodeTexImage'); tx.image = im; tx.interpolation = 'Linear'
        ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L(dd, ab.inputs[0])
        # closeness: 1 at the angle, 0 from FADE degrees on (a reversed To range is not clamped, so 1 - ramp)
        cl = N('ShaderNodeMapRange'); cl.clamp = True; L(ab.outputs[0], cl.inputs['Value'])
        cl.inputs['From Min'].default_value = 0; cl.inputs['From Max'].default_value = FADE
        near = N('ShaderNodeMath'); near.operation = 'SUBTRACT'; near.inputs[0].default_value = 1; L(cl.outputs['Result'], near.inputs[1])
        inv = N('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L(tx.outputs['Alpha'], inv.inputs[1])
        cut = N('ShaderNodeMath'); cut.operation = 'MULTIPLY'; L(near.outputs[0], cut.inputs[0]); L(inv.outputs[0], cut.inputs[1])
        a = N('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[0].default_value = 1; L(cut.outputs[0], a.inputs[1])
        wa = N('ShaderNodeMath'); wa.operation = 'MULTIPLY'; L(w, wa.inputs[0]); L(a.outputs[0], wa.inputs[1])
        wn = N('ShaderNodeMath'); wn.operation = 'MULTIPLY'; L(w, wn.inputs[0]); L(near.outputs[0], wn.inputs[1])
        if acc is None:
            acc, nacc = wa.outputs[0], wn.outputs[0]
        else:
            ad = N('ShaderNodeMath'); ad.operation = 'ADD'; L(acc, ad.inputs[0]); L(wa.outputs[0], ad.inputs[1]); acc = ad.outputs[0]
            an = N('ShaderNodeMath'); an.operation = 'ADD'; L(nacc, an.inputs[0]); L(wn.outputs[0], an.inputs[1]); nacc = an.outputs[0]
    return (acc, nacc) if with_near else acc


def view_material(md, name='toon_vd'):
    """Emission material that cross-fades the per-view textures by the camera's azimuth in object space,
    piecewise linear between drawn angles."""
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    deg = _azimuth(nt)
    alb = None
    pa = os.path.abspath(os.path.join(md, 'albedo.png'))
    if os.path.exists(pa):
        alb = N('ShaderNodeTexImage'); alb.image = bpy.data.images.load(pa, check_existing=True); alb.interpolation = 'Linear'
    geo = N('ShaderNodeNewGeometry')
    nob = N('ShaderNodeVectorTransform'); nob.vector_type = 'NORMAL'; nob.convert_from = 'WORLD'; nob.convert_to = 'OBJECT'
    L(geo.outputs['Normal'], nob.inputs[0]); nob = nob.outputs[0]
    acc = None
    W = _weights(nt, deg, md)
    for i, (k, tk) in enumerate(KEYS):
        if i not in W:
            continue
        w, dd = W[i]
        tx = N('ShaderNodeTexImage'); tx.image = _img(md, k); tx.interpolation = 'Linear'
        col = tx.outputs['Color']
        if k in BACK_SIGN and _img(md, k + 'B') is not None:
            # project.py's defaced side drawing (no eye, brow or mouth) as the camera turns from the side toward the
            # back: at 225 deg the side drawing's face sat on the hull's side wall and ghosted through the hair
            sg = N('ShaderNodeMath'); sg.operation = 'MULTIPLY'; L(dd, sg.inputs[0]); sg.inputs[1].default_value = BACK_SIGN[k]
            fb = N('ShaderNodeMapRange'); fb.clamp = True; L(sg.outputs[0], fb.inputs['Value'])
            fb.inputs['From Min'].default_value = DEFACE_DEG[0]; fb.inputs['From Max'].default_value = DEFACE_DEG[1]
            tb = N('ShaderNodeTexImage'); tb.image = _img(md, k + 'B'); tb.interpolation = 'Linear'
            mb = N('ShaderNodeMix'); mb.data_type = 'RGBA'; L(fb.outputs['Result'], mb.inputs['Factor'])
            L(col, mb.inputs['A']); L(tb.outputs['Color'], mb.inputs['B']); col = mb.outputs['Result']
        if GRAZE > 0 and alb is not None:
            # a drawing seen off its angle shows the texels it saw edge-on stretched into streaks (the front of the
            # face at 160 deg, painted by the side drawing). Away from its angle those texels take the albedo (the
            # cos-weighted blend of every drawing) instead; at the angle they keep the drawing's own ink.
            ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L(dd, ab.inputs[0])
            off = N('ShaderNodeMapRange'); off.clamp = True; L(ab.outputs[0], off.inputs['Value'])
            off.inputs['From Min'].default_value = 0; off.inputs['From Max'].default_value = GRAZE
            a = math.radians(tk)
            dk = N('ShaderNodeVectorMath'); dk.operation = 'DOT_PRODUCT'; L(nob, dk.inputs[0])
            dk.inputs[1].default_value = (math.cos(a), -math.sin(a), 0)
            gz = N('ShaderNodeMapRange'); gz.clamp = True; L(dk.outputs['Value'], gz.inputs['Value'])
            gz.inputs['From Min'].default_value = GRAZE_COS[0]; gz.inputs['From Max'].default_value = GRAZE_COS[1]
            ng = N('ShaderNodeMath'); ng.operation = 'SUBTRACT'; ng.inputs[0].default_value = 1; L(gz.outputs['Result'], ng.inputs[1])
            g = N('ShaderNodeMath'); g.operation = 'MULTIPLY'; L(off.outputs['Result'], g.inputs[0]); L(ng.outputs[0], g.inputs[1])
            mxc = N('ShaderNodeMix'); mxc.data_type = 'RGBA'; L(g.outputs[0], mxc.inputs['Factor'])
            L(col, mxc.inputs['A']); L(alb.outputs['Color'], mxc.inputs['B']); col = mxc.outputs['Result']
        if NGRAZE > 0:
            nbrs = []
            for j in (i - 1, (i + 1) % len(KEYS)):
                kj = KEYS[j][0]
                if k == 'back' and kj in BACK_SIGN and _img(md, kj + 'B') is not None:
                    kj += 'B'           # the back drawing hands over to the defaced side drawing
                pj = os.path.join(md, 'tex_%s.png' % kj)
                tj = N('ShaderNodeTexImage'); tj.image = _img(md, kj); tj.interpolation = 'Linear'
                nbrs.append(tj.outputs['Color'] if os.path.exists(pj) else col)
            side = N('ShaderNodeMath'); side.operation = 'GREATER_THAN'; L(dd, side.inputs[0]); side.inputs[1].default_value = 0
            nb = N('ShaderNodeMix'); nb.data_type = 'RGBA'; L(side.outputs[0], nb.inputs['Factor'])
            L(nbrs[0], nb.inputs['A']); L(nbrs[1], nb.inputs['B'])
            ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L(dd, ab.inputs[0])
            off = N('ShaderNodeMapRange'); off.clamp = True; L(ab.outputs[0], off.inputs['Value'])
            off.inputs['From Min'].default_value = 0; off.inputs['From Max'].default_value = NGRAZE
            a = math.radians(tk)
            dk = N('ShaderNodeVectorMath'); dk.operation = 'DOT_PRODUCT'; L(nob, dk.inputs[0])
            dk.inputs[1].default_value = (math.cos(a), -math.sin(a), 0)
            gz = N('ShaderNodeMapRange'); gz.clamp = True; L(dk.outputs['Value'], gz.inputs['Value'])
            gz.inputs['From Min'].default_value = NGRAZE_COS[0]; gz.inputs['From Max'].default_value = NGRAZE_COS[1]
            ng = N('ShaderNodeMath'); ng.operation = 'SUBTRACT'; ng.inputs[0].default_value = 1; L(gz.outputs['Result'], ng.inputs[1])
            # with pairs.py's seams the hand-over follows the min cut too (the texels the neighbour wins at the midpoint
            # go to it), so off a drawn angle the seam sits where the two drawings agree instead of on an n.d contour:
            # at 300 deg the back drawing's hair met the side drawing's along a hard line across the back of the head
            sweep = None
            ks_ = [j for j, (kk, _) in enumerate(KEYS) if os.path.exists(os.path.join(md, 'tex_%s.png' % kk))]
            if PAIR_NG and PAIRS and i in ks_:
                p_ = ks_.index(i); nx_, pv_ = ks_[(p_ + 1) % len(ks_)], ks_[p_ - 1]
                pn_ = os.path.join(md, 'pair_%s_%s.png' % (k, KEYS[nx_][0])); pp_ = os.path.join(md, 'pair_%s_%s.png' % (KEYS[pv_][0], k))
                if os.path.exists(pn_) and os.path.exists(pp_):
                    tn_ = N('ShaderNodeTexImage'); tn_.image = bpy.data.images.load(os.path.abspath(pn_), check_existing=True)
                    tn_.image.colorspace_settings.name = 'Non-Color'
                    tp_ = N('ShaderNodeTexImage'); tp_.image = bpy.data.images.load(os.path.abspath(pp_), check_existing=True)
                    tp_.image.colorspace_settings.name = 'Non-Color'
                    # neighbour wins: toward the next drawing 1 - G_next, toward the previous G_prev
                    inn = N('ShaderNodeMath'); inn.operation = 'SUBTRACT'; inn.inputs[0].default_value = 1; L(tn_.outputs['Color'], inn.inputs[1])
                    sd_ = N('ShaderNodeMath'); sd_.operation = 'GREATER_THAN'; L(dd, sd_.inputs[0]); sd_.inputs[1].default_value = 0
                    mw = N('ShaderNodeMix'); mw.data_type = 'FLOAT'; L(sd_.outputs[0], mw.inputs['Factor'])
                    L(tp_.outputs['Color'], mw.inputs['A']); L(inn.outputs[0], mw.inputs['B'])
                    pg = N('ShaderNodeMapRange'); pg.clamp = True; L(mw.outputs['Result'], pg.inputs['Value'])
                    pg.inputs['From Min'].default_value = 0.4; pg.inputs['From Max'].default_value = 0.6
                    # near the drawn angle the 0-12 deg ramp mixed a third of the neighbour into the middle of the
                    # face (C03 p17 at 86 deg: a faint second eye), so the seam hand-over starts PAIR_NG_DEG0 deg off.
                    # (Gating it by n.d instead brought the doubled teeth back at 20/60/160 on C03 p18 and C11 p15.)
                    # and it sweeps instead of cross-fading: a texel switches once the camera's progress through the
                    # ramp passes its n.d to this drawing, so the grazing texels go first and the seam moves inward
                    # (a cross-fade showed a faint second face at 80 deg)
                    ab2 = N('ShaderNodeMath'); ab2.operation = 'ABSOLUTE'; L(dd, ab2.inputs[0])
                    rp = N('ShaderNodeMapRange'); rp.clamp = True; L(ab2.outputs[0], rp.inputs['Value'])
                    rp.inputs['From Min'].default_value = PAIR_NG_DEG0; rp.inputs['From Max'].default_value = NGRAZE
                    rp.inputs['To Max'].default_value = 1.05
                    sw = N('ShaderNodeMath'); sw.operation = 'SUBTRACT'; L(rp.outputs['Result'], sw.inputs[0]); L(dk.outputs['Value'], sw.inputs[1])
                    gt = N('ShaderNodeMapRange'); gt.clamp = True; L(sw.outputs[0], gt.inputs['Value'])
                    gt.inputs['From Min'].default_value = -0.04; gt.inputs['From Max'].default_value = 0.04
                    pm = N('ShaderNodeMath'); pm.operation = 'MULTIPLY'; L(pg.outputs['Result'], pm.inputs[0]); L(gt.outputs['Result'], pm.inputs[1])
                    sweep = pm      # applied after the 0-NGRAZE cross-fade below, not under it
            # texels past this drawing's outline (alpha < 1: the body is a little fat there) carry its outline ink
            # stretched outward (black blocks by the brow at 20 deg): off the angle they go to the neighbour too
            ia = N('ShaderNodeMath'); ia.operation = 'SUBTRACT'; ia.inputs[0].default_value = 1; L(tx.outputs['Alpha'], ia.inputs[1])
            gm = N('ShaderNodeMath'); gm.operation = 'MAXIMUM'; L(ng.outputs[0], gm.inputs[0]); L(ia.outputs[0], gm.inputs[1])
            g = N('ShaderNodeMath'); g.operation = 'MULTIPLY'; L(off.outputs['Result'], g.inputs[0]); L(gm.outputs[0], g.inputs[1])
            if sweep is not None:
                g2 = N('ShaderNodeMath'); g2.operation = 'MAXIMUM'; L(g.outputs[0], g2.inputs[0]); L(sweep.outputs[0], g2.inputs[1]); g = g2
            mxc = N('ShaderNodeMix'); mxc.data_type = 'RGBA'; L(g.outputs[0], mxc.inputs['Factor'])
            L(col, mxc.inputs['A']); L(nb.outputs['Result'], mxc.inputs['B']); col = mxc.outputs['Result']
        sc_ = N('ShaderNodeVectorMath'); sc_.operation = 'SCALE'; L(col, sc_.inputs[0]); L(w, sc_.inputs['Scale'])
        if acc is None:
            acc = sc_
        else:
            ad = N('ShaderNodeVectorMath'); ad.operation = 'ADD'; L(acc.outputs[0], ad.inputs[0]); L(sc_.outputs[0], ad.inputs[1]); acc = ad
    em = N('ShaderNodeEmission'); o = N('ShaderNodeOutputMaterial')
    L(acc.outputs[0], em.inputs[0])
    tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader')
    L(view_alpha(nt, md, deg), mx.inputs['Fac']); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2])
    L(mx.outputs[0], o.inputs[0])
    return mat


def outline_material(md, name='toon_vd_outline', color=(18, 12, 10)):
    """Inverted-hull ink for the body, trimmed with the same alpha as the body (the hull shares its UVs)."""
    import lib
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = lib.srgb(color)
    tr = N('ShaderNodeBsdfTransparent'); geo = N('ShaderNodeNewGeometry')
    # the hull shares the body's UVs, so it takes the same trim: where the body reaches past the drawing the hull is
    # cut with it (the drawing's own ink is the outline there); where the body falls short of the drawing it draws
    # the outline the drawing's ink can't (that ink lies outside the body). HULL_NEAR_FADE also fades it at the
    # drawn angles (off by default: it lost the outline wherever the body fell short, e.g. under the jaw)
    a, near = view_alpha(nt, md, with_near=True)
    if HULL_NEAR_FADE:
        nf = N('ShaderNodeMath'); nf.operation = 'SUBTRACT'; nf.inputs[0].default_value = 1; L(near, nf.inputs[1])
        an = N('ShaderNodeMath'); an.operation = 'MULTIPLY'; L(a, an.inputs[0]); L(nf.outputs[0], an.inputs[1]); a = an.outputs[0]
    f = N('ShaderNodeMath'); f.operation = 'MULTIPLY'; L(geo.outputs['Backfacing'], f.inputs[0]); L(a, f.inputs[1])
    mx = N('ShaderNodeMixShader'); L(f.outputs[0], mx.inputs['Fac']); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2])
    o = N('ShaderNodeOutputMaterial'); L(mx.outputs[0], o.inputs[0])
    return mat


def hide_at(mat, keys):
    """Make a material transparent where the camera is at one of the given drawn angles (e.g. a prop that the
    back drawing paints onto the body instead): opacity = 1 - sum of those keys' weights."""
    nt = mat.node_tree; N = nt.nodes.new; L = nt.links.new
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    surf = out.inputs['Surface'].links[0].from_socket
    deg = _azimuth(nt)
    acc = None
    for i, (k, _) in enumerate(KEYS):
        if k in keys:
            w, _ = _key_weight(nt, deg, i)
            if acc is None:
                acc = w
            else:
                ad = N('ShaderNodeMath'); ad.operation = 'ADD'; L(acc, ad.inputs[0]); L(w, ad.inputs[1]); acc = ad.outputs[0]
    tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader')
    L(acc, mx.inputs['Fac']); L(surf, mx.inputs[1]); L(tr.outputs[0], mx.inputs[2])
    L(mx.outputs[0], out.inputs['Surface'])
    return mat
