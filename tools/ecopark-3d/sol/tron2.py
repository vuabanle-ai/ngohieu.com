import cv2,numpy as np,pytesseract,re,sys
def tron(im):
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);S,V=hsv[...,1],hsv[...,2]
    wm=((S<30)&(V>235)).astype(np.uint8)*255
    b=cv2.GaussianBlur(wm,(7,7),2)
    cs=cv2.HoughCircles(b,cv2.HOUGH_GRADIENT,1.3,40,param1=100,param2=20,minRadius=15,maxRadius=26)
    keep=[]
    for x,y,r in (cs[0] if cs is not None else []):
        x,y,r=int(x),int(y),int(r)
        ring=np.zeros(S.shape,np.uint8);cv2.circle(ring,(x,y),r+6,1,3)
        if (S[ring>0]>25).mean()>.6: keep.append((x,y,r))
    return keep
def doc(im,x,y,r):
    c=im[y-r+2:y+r-2,x-r+2:x+r-2];g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
    g=cv2.resize(g,None,fx=5,fy=5,interpolation=cv2.INTER_CUBIC);_,g=cv2.threshold(g,150,255,cv2.THRESH_BINARY)
    g=cv2.copyMakeBorder(g,30,30,30,30,cv2.BORDER_CONSTANT,value=255)
    t=pytesseract.image_to_string(g,config='--psm 7 -c tessedit_char_whitelist=0123456789AS').strip()
    return t
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]);k=tron(im)
    print(sorted([(x,y,doc(im,x,y,r)) for x,y,r in k],key=lambda a:(a[1]//100,a[0])))
