import cv2, numpy as np, json
from pathlib import Path
root=Path('assets/inicio/cinema/layers')
src=cv2.imread('assets/inicio/inicio-cenario-meredith-v3.png')
assert src.shape[:2]==(941,1672)
# Coordinates traced on the original displayed at 1648 x 928.
polys={
'cachoeira-01':[(1220,350),(1242,344),(1265,343),(1253,366),(1248,404),(1243,425),(1211,428),(1212,399)],
'cachoeira-02':[(1205,470),(1234,465),(1262,466),(1245,490),(1237,525),(1231,552),(1193,561),(1195,529)],
'cachoeira-03':[(1301,574),(1327,572),(1342,578),(1321,599),(1307,634),(1295,657),(1283,651),(1290,618)],
'cachoeira-04':[(663,660),(690,663),(715,669),(717,715),(724,762),(710,781),(672,779),(670,728)],
'cachoeira-05':[(1300,741),(1324,740),(1327,759),(1318,783),(1304,784)],
'bandeira-esquerda':[(86,151),(143,184),(150,193),(137,240),(136,270),(119,285),(116,320),(96,342),(90,365),(75,384),(60,390),(66,329),(73,270),(79,210)]
}
manifest=json.loads((root/'posicoes.json').read_text())
out=root/'recuts';out.mkdir(exist_ok=True)
for name,points in polys.items():
    pts=np.rint(np.array(points)*[1672/1648,941/928]).astype(np.int32)
    x,y,w,h=cv2.boundingRect(pts)
    mask=np.zeros((h,w),np.uint8)
    cv2.fillPoly(mask,[pts-[x,y]],255)
    mask=cv2.GaussianBlur(mask,(3,3),.55)
    rgba=cv2.cvtColor(src[y:y+h,x:x+w],cv2.COLOR_BGR2BGRA)
    rgba[:,:,3]=mask
    assert cv2.imwrite(str(out/(name+'.png')),rgba)
    manifest['layers'][name]={'x':x,'y':y,'width':w,'height':h}
(out/'posicoes.json').write_text(json.dumps(manifest,indent=2))
