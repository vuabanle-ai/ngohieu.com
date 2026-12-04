# Đọc bản đồ gốc rất lớn mà ít tốn RAM: giải mã 1 lần ra file thô (vips .v) rồi mmap.
import os, subprocess, json
import numpy as np, pyvips
SRC = {l.split('|')[1]: l.split('|')[0] for l in open('nguon.txt').read().split('\n') if l and not l.startswith('#')}
def path(ten):
    p = '/tmp/g/' + ten; os.makedirs('/tmp/g', exist_ok=True)
    if not os.path.exists(p):
        subprocess.run(['curl', '-sSL', '--retry', '3', '-o', p, f'https://drive.usercontent.google.com/download?id={SRC[ten]}&export=download&confirm=t'], check=True)
    return p
def mm(ten):
    v = '/tmp/g/' + ten + '.v'
    if not os.path.exists(v):
        im = pyvips.Image.new_from_file(path(ten), access='sequential')
        if im.hasalpha(): im = im.flatten(background=[255, 255, 255])
        if im.bands == 1: im = im.colourspace('srgb')
        im = im.cast('uchar'); im.write_to_file(v)
    im = pyvips.Image.new_from_file(v)
    h, w = im.height, im.width
    size = os.path.getsize(v); off = size - w * h * 3
    # vips .v: đầu 64 byte, cuối có XML phụ -> dữ liệu ảnh nằm ngay sau đầu
    return np.memmap(v, np.uint8, 'r', offset=64, shape=(h, w, 3))
def small_gray(ten, maxside):
    im = pyvips.Image.thumbnail(path(ten), maxside, height=maxside)
    if im.hasalpha(): im = im.flatten(background=[255, 255, 255])
    g = im.colourspace('b-w')[0]
    return np.ndarray(buffer=g.write_to_memory(), dtype=np.uint8, shape=(g.height, g.width)), im.width
def size(ten):
    im = pyvips.Image.new_from_file(path(ten)); return im.width, im.height
