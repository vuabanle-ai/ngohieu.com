# Thủy Tiên: ảnh mặt bằng ốp sàn vẽ lại thẳng từ PDF vector (6000 px) cho nét, thay bản 4000 px phóng từ ảnh 150 dpi; đổi op.m theo tỉ lệ.
# Chạy sau mk_thuytien.py + anh.py (ph.py chạy lại sau bước này).
import fitz,json,numpy as np,cv2
from PIL import Image
PDF='/home/claude/work/tt/mbt.pdf';R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/thuy-tien/';W=6000
d=fitz.open(PDF);H=json.load(open(R+'hinh-3d.json'))
for i,(ma,k) in enumerate([('TT1','a'),('TT1','b'),('TT2','a'),('TT2','b')]):
    g=next(x for x in H['toa'][ma]['nhom'] if x['mb']==k);f=R+'mb/'+g['anh']+'.webp'
    p=d[i];z=W/p.rect.width;pix=p.get_pixmap(matrix=fitz.Matrix(z,z),alpha=False);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
    cu=cv2.imread(f,0);moi=cv2.resize(np.array(im.convert('L')),(cu.shape[1],cu.shape[0]),interpolation=cv2.INTER_AREA)
    c=np.corrcoef(cu.ravel().astype(float),moi.ravel().astype(float))[0,1];print(ma,k,'tương quan với ảnh cũ',round(c,3))
    if g['op']['w']!=W:
        s=g['op']['w']/W;m=g['op']['m'];g['op']={'w':W,'h':im.size[1],'m':[round(m[0]*s,7),round(m[1]*s,7),m[2],round(m[3]*s,7),round(m[4]*s,7),m[5]]}
    im.save(f,quality=88,method=4)
json.dump(H,open(R+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
