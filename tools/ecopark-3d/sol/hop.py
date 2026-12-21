import cv2,numpy as np,pytesseract,re,sys,json
def ocr1(c):
    v={}
    for fx in (4,6,8):
        for th in ('otsu','g'):
            z=cv2.resize(c,None,fx=fx,fy=fx,interpolation=cv2.INTER_CUBIC);g=cv2.cvtColor(z,cv2.COLOR_BGR2GRAY)
            if th=='otsu': g=cv2.threshold(g,0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)[1]
            g=cv2.copyMakeBorder(g,20,20,20,20,cv2.BORDER_CONSTANT,value=255)
            t=pytesseract.image_to_string(g,config='--psm 7 -c tessedit_char_whitelist=0123456789.m').strip()
            m=re.search(r'(\d{2,3})\.(\d{2})',t)
            if m:
                s=m.group(0)
                if len(s)==6 and not s.startswith('1'): s=s[1:]
                v[s]=v.get(s,0)+1
    return max(v,key=v.get) if v else '?' 
def hop(f):
    im=cv2.imread(f);b,g,r=cv2.split(im.astype(int))
    m=((abs(b-38)<18)&(abs(g-80)<18)&(abs(r-78)<18)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m);out=[]
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if 70<w<130 and 18<h<40 and a>w*h*.5:
            hd=cv2.resize(im[y:y+h,x:x+w],None,fx=5,fy=5,interpolation=cv2.INTER_CUBIC);hd=255-cv2.cvtColor(hd,cv2.COLOR_BGR2GRAY)
            t=pytesseract.image_to_string(hd,config='--psm 6').strip().split('\n')
            # các dòng: tìm vạch ngang trong thân hộp
            body=im[y+h:y+h+100,x:x+w];gr=cv2.cvtColor(body,cv2.COLOR_BGR2GRAY)
            col=gr[:,int(w*.3):w-3].mean(1)
            nums=[];y0=y+h
            rh=(100-8)/6.4
            for k in range(6):
                p=h*.49;a0=int(round(y0+1+k*p));c=im[a0:a0+int(p),x+int(w*.26):x+w-2]
                nums.append(ocr1(c))
            out.append(dict(x=int(x),y=int(y),w=int(w),h=int(h),hd=t,n=nums))
    return out
if __name__=='__main__':
    for o in hop(sys.argv[1]): print(o['x'],o['y'],o['hd'],o['n'])
