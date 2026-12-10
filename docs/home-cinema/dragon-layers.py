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
# Traced against the actual 227x119 exported crop.
polys={
'left':[(7,71),(22,61),(40,55),(57,55),(73,60),(86,68),(93,76),(83,83),(73,76),(64,72),(56,81),(48,72),(36,65),(23,66)],
'right':[(106,79),(116,65),(124,42),(135,27),(155,15),(180,6),(203,2),(226,2),(208,8),(195,19),(189,28),(178,32),(168,45),(159,47),(152,61),(152,80),(138,74),(124,83)],
'body':[(76,86),(81,75),(88,70),(97,73),(103,80),(115,83),(129,91),(145,98),(157,101),(167,96),(178,91),(188,95),(193,101),(183,96),(177,96),(165,104),(151,109),(138,106),(132,103),(136,113),(130,116),(125,110),(121,101),(114,99),(108,108),(110,112),(104,113),(100,107),(105,97),(96,91),(88,83),(82,88)]
}
masks={}
for name,poly in polys.items():
 m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(poly,np.int32)],255);masks[name]=m
mask=np.maximum.reduce(list(masks.values()))
def write(name,alpha):
 cut=cv2.cvtColor(roi,cv2.COLOR_BGR2BGRA);cut[:,:,3]=alpha
 assert cv2.imwrite(str(out/name),cut)
write('dragon-cut.png',cv2.GaussianBlur(mask,(3,3),0))
for name,m in masks.items():write('dragon-'+name+'.png',cv2.GaussianBlur(m,(3,3),0))
expanded=cv2.dilate(mask,np.ones((5,5),np.uint8))
bg=cv2.inpaint(roi,expanded,5,cv2.INPAINT_TELEA)
# Only replace the masked sky, not a rectangular patch.
patch=cv2.cvtColor(bg,cv2.COLOR_BGR2BGRA);patch[:,:,3]=cv2.GaussianBlur(expanded,(5,5),0)
assert cv2.imwrite(str(out/'dragon-background.png'),patch)
