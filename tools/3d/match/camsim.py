"""Affine ref56 -> frame t (ECC, motion AFFINE on rows < ROWS) as the CAM_SIM string. usage: camsim.py frame.png [rows]"""
import sys, cv2, numpy as np
base = cv2.imread(__import__('os').environ.get('BASE_REF', 'ref56.png'), 0).astype(np.float32)
b = cv2.imread(sys.argv[1], 0).astype(np.float32); rows = int(sys.argv[2]) if len(sys.argv) > 2 else 1300
W = np.eye(2, 3, dtype=np.float32)
cc, W = cv2.findTransformECC(base[:rows], b[:rows], W, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-7), None, 5)
print(','.join('%.5f' % v for v in W.ravel()), '# cc %.4f' % cc)
