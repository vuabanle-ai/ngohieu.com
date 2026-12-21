import json,sys,subprocess,os
from PIL import Image
ket=json.load(open(sys.argv[1]));out=sys.argv[2];os.makedirs(out,exist_ok=True)
for t,K in ket.items():
    for key,k in K.items():
        f=f"{out}/{k['anh']}.webp"
        if os.path.exists(f): continue
        if k.get('img'):
            im=Image.open(k['img']).convert('RGB');im.save(f,quality=82,method=4);print(f,im.size);continue
        subprocess.run(['pdftoppm','-r',str(k['dpi']),'-f',str(k['page']+1),'-l',str(k['page']+1),'-png','-singlefile',k['pdf'],'/tmp/ra'],check=True)
        im=Image.open('/tmp/ra.png').convert('RGB');im.save(f,quality=82,method=4);print(f,im.size,os.path.getsize(f)//1024,'KB')
