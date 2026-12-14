from PIL import Image
import cv2,numpy as np
from pathlib import Path
p=Path('assets/financas')
im=Image.open(p/'01-banner-financas.webp').convert('RGB').resize((2048,683))
a=np.array(im); masks=[]
polys=[[[65,0],[138,0],[136,92],[111,123],[90,177],[70,145],[60,83]],[[949,0],[1008,0],[1011,157],[995,218],[972,270],[942,290],[935,245],[943,135]],[[172,76],[211,79],[252,88],[227,109],[208,160],[191,222],[171,342],[0,342],[0,216],[38,196],[82,183],[111,146],[122,113]],[[777,187],[799,186],[790,207],[783,225],[769,237],[749,238],[758,230],[770,216]]]
for name,poly in zip(['flag-left','flag-right','cape','water'],polys):
 m=np.zeros(a.shape[:2],np.uint8)
 cv2.fillPoly(m,[np.array(poly,dtype=np.int32)*2],255)
 masks.append(m)
 Image.fromarray(np.dstack([a,m])).save(p/('motion-'+name+'.png'))
mask=cv2.bitwise_or(cv2.bitwise_or(masks[0],masks[1]),masks[2])
bg=cv2.inpaint(a,mask,9,cv2.INPAINT_TELEA)
Image.fromarray(bg).save(p/'motion-background.webp',quality=95)
