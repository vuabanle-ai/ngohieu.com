import cv2,numpy as np,glob
from scipy.optimize import least_squares
T='/tmp/claude-tool-results/24699b3f-fc19-5fb5-94db-fbb26f38c783/mcp-remote-browser-blob-'
a=cv2.imread(glob.glob(T+'1798260881235*')[0]);b=cv2.imread(glob.glob(T+'1798260884763*')[0])
print(a.shape)
S=a.shape[1]/1500
def cr(i):
  M=np.float32([[1/S,0,-10],[0,1/S,-10]]); return cv2.warpAffine(i,M,(1480,960),flags=cv2.INTER_CUBIC)
A,B=cr(a),cr(b)
mo=np.zeros((1910,1480,3),np.uint8); mo[950:]=B; mo[:950]=A[:950]
cv2.imwrite('sat.png',mo)
# world w: x east (merc m from 11783852), y south from 2409558
s1=lambda p:((p[0]/S-10),(p[1]/S-10)); s2=lambda p:((p[0]/S-10),(p[1]/S-10+950))
sw=[s1(p) for p in [(385,570),(430,592),(480,640),(520,690),(545,740),(575,800),(595,840)]]+[s2(p) for p in [(630,40),(665,110),(700,170),(720,215),(748,287)]]
sw2=[s2(p) for p in [(748,287),(690,345),(664,385),(700,440),(745,520),(790,605),(805,680),(885,775)]]
rail=[s1(p) for p in [(455,275),(640,470),(755,590),(900,745),(1020,875)]]+[s2(p) for p in [(1110,95),(1200,185)]]
np.save('ln.npy',np.array([sw,sw2,rail],dtype=object),allow_pickle=True)
