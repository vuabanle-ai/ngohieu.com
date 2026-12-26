import cv2,numpy as np,json
h=np.load('H.npy');i=cv2.imread('tmb0.png')
KM=1/np.cos(np.radians(21.1385)); C=(900,1130) # merc offset of centre
PX=8 # px per real m
X0,Z0,X1,Z1=-560,-790,470,730
def W(p): # px->? unused
  pass
S=np.array([[PX/KM,0,-PX*(C[0]/KM+X0)],[0,PX/KM,-PX*(C[1]/KM+Z0)],[0,0,1]])
G=S@h
w=cv2.warpPerspective(i,G,((X1-X0)*PX,(Z1-Z0)*PX),flags=cv2.INTER_CUBIC)
cv2.imwrite('or.png',w)
hsv=cv2.cvtColor(w,cv2.COLOR_BGR2HSV);H,Sa,V=cv2.split(hsv)
bd=np.array([(165,625),(400,400),(840,835),(1330,1225),(1270,1440),(1080,1880),(960,2090),(850,1900),(713,1590),(750,1437),(560,1060),(440,860),(285,725)],np.float32)
b=cv2.perspectiveTransform(bd[None],G)[0];M=np.zeros(H.shape,np.uint8);cv2.fillPoly(M,[np.int32(b)],255)
T={'FS':(17,26,150,150),'FT':(4,15,140,130),'BS':(165,180,120,110),'GT':(103,118,90,110),'IV':(68,88,90,80),'GV':(42,58,130,110)}
for k,(a,c,s,v) in T.items():
  m=((H>=a)&(H<=c)&(Sa>s)&(V>v)&(M>0)).astype(np.uint8)*255
  m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)))
  cv2.imwrite(f'm_{k}.png',m);n,l,st,_=cv2.connectedComponentsWithStats(m);print(k,n,sorted((st[1:,4]/PX/PX).round(),reverse=1)[:30])
