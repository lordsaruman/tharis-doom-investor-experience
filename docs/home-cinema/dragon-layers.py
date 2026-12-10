import cv2
import numpy as np
from pathlib import Path
src=Path('assets/inicio/inicio-cenario-meredith-v3.png')
out=src.parent/'cinema'
out.mkdir(exist_ok=True)
im=cv2.imread(str(src))
assert im is not None and im.shape[:2]==(941,1672)
x,y,w,h=1098,74,227,119
roi=im[y:y+h,x:x+w].copy()
# Conservative prototype: refine silhouette against exported preview before approval.
poly=np.array([(5,28),(30,12),(57,7),(84,20),(105,38),(128,31),(154,14),(183,5),(221,17),(199,36),(177,48),(154,65),(139,75),(125,94),(105,112),(110,88),(91,72),(65,55),(35,44)],np.int32)
mask=np.zeros((h,w),np.uint8)
cv2.fillPoly(mask,[poly],255)
mask=cv2.dilate(mask,np.ones((3,3),np.uint8))
alpha=cv2.GaussianBlur(mask,(3,3),0)
cut=cv2.cvtColor(roi,cv2.COLOR_BGR2BGRA)
cut[:,:,3]=alpha
bg=cv2.inpaint(roi,cv2.dilate(mask,np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA)
assert cv2.imwrite(str(out/'dragon-cut.png'),cut)
assert cv2.imwrite(str(out/'dragon-background.png'),bg)
