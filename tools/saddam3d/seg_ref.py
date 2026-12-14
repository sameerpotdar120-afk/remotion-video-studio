import json, numpy as np, cv2
from PIL import Image
a=np.asarray(Image.open('ref.png').convert('RGB')).astype(int)
R,G,B=a[...,0],a[...,1],a[...,2]; S=R+G+B
H,W=S.shape
def box(m,x0,y0,x1,y1):
    o=np.zeros_like(m); o[y0:y1,x0:x1]=m[y0:y1,x0:x1]; return o
dark=S<150
out={}
def contours(m, minarea=8, eps=0.6):
    m=(m>0).astype(np.uint8)
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    res=[]
    for c in cs:
        if cv2.contourArea(c)<minarea: continue
        c=cv2.approxPolyDP(c,eps,True)[:,0,:].tolist()
        res.append(c)
    return res
# brows
brow=box(dark,95,155,265,197)
brow=cv2.morphologyEx(brow.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
out['brows']=contours(brow,30)
# moustache: dark brownish below nose
must=box(S<260,105,246,262,310)
must=cv2.morphologyEx(must.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
out['moustache']=contours(must,200)
# eye whites: light pixels in eye boxes
light=(R>195)&(G>150)
ew=np.zeros_like(light)
ew|=box(light,108,193,180,226); ew|=box(light,186,192,252,225)
ew=cv2.morphologyEx(ew.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
out['eye_white']=contours(ew,40)
pup=box(dark,140,196,180,215)|box(dark,222,195,250,214)
out['pupils']=contours(pup.astype(np.uint8),10)
json.dump(out,open('parts.json','w'))
for k,v in out.items(): print(k,len(v),[len(c) for c in v], [ (np.min(np.array(c),0).tolist(), np.max(np.array(c),0).tolist()) for c in v])
# overlay
big=cv2.resize(a.astype(np.uint8),(W*4,H*4),interpolation=cv2.INTER_LANCZOS4)[...,::-1].copy()
cols={'brows':(0,0,255),'moustache':(0,255,0),'eye_white':(255,0,0),'pupils':(0,255,255)}
for k,v in out.items():
    for c in v: cv2.polylines(big,[np.array(c)*4+2],True,cols[k],1)
cv2.imwrite('seg_overlay.png',big[140*4:340*4, 80*4:280*4])
