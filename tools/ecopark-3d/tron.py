import cv2,numpy as np,subprocess,re,sys
def tron(im):
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);S,V=hsv[...,1],hsv[...,2]
    wm=((S<32)&(V>228)).astype(np.uint8)*255
    wm=cv2.morphologyEx(wm,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    b=cv2.GaussianBlur(wm,(9,9),3)
    cs=cv2.HoughCircles(b,cv2.HOUGH_GRADIENT,1.5,60,param1=100,param2=22,minRadius=19,maxRadius=32)
    unit=((S>35)&(V>170)&~((hsv[...,0]>30)&(hsv[...,0]<50))).astype(np.uint8)
    keep=[]
    for x,y,r in (cs[0] if cs is not None else []):
        x,y,r=int(x),int(y),int(r)
        ring=np.zeros(S.shape,np.uint8);cv2.circle(ring,(x,y),r+8,1,4)
        if unit[ring>0].mean()>.7 and wm[y-r//2:y+r//2,x-r//2:x+r//2].mean()/255>.5: keep.append((x,y,r))
    return keep,unit
def doc(im,x,y,r):
    c=im[y-r:y+r,x-r:x+r];g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
    m=np.zeros(g.shape,np.uint8);cv2.circle(m,(r,r),r-3,255,-1);g[m==0]=255
    g=cv2.resize(g,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);_,g=cv2.threshold(g,140,255,cv2.THRESH_BINARY)
    vote={}
    for ang in range(-90,91,15):
        M=cv2.getRotationMatrix2D((g.shape[1]/2,g.shape[0]/2),ang,1);rr=cv2.warpAffine(g,M,g.shape[::-1],borderValue=255)
        rr=cv2.copyMakeBorder(rr,40,40,40,40,cv2.BORDER_CONSTANT,value=255);cv2.imwrite('/tmp/o.png',rr)
        t=subprocess.run(['tesseract','/tmp/o.png','-','--psm','7','-c','tessedit_char_whitelist=0123456789AG'],capture_output=True,text=True).stdout.strip()
        if re.fullmatch(r'(G?[0-9]{2}A?|[0-9]A)',t): vote[t]=vote.get(t,0)+1
    return max(vote,key=vote.get) if vote else '?'
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]);k,_=tron(im);print(len(k))
    for x,y,r in k: print(x,y,r,doc(im,x,y,r))
