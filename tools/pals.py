#!/usr/bin/env python3
# 相棒の絵（art/pals/*.png、透明背景）を、アプリ用の正方形の webp（src/assets/pals/）に書き出す
# 使い方：python3 tools/pals.py   （Pillow が必要：pip install pillow）
# 絵を描き直したら、同じ名前で art/pals/ に置いてこれを実行する。名前と進化のつながりは src/js/app.js の PALS
import glob,os
from PIL import Image
ROOT=os.path.join(os.path.dirname(__file__),'..');SIZE=320;PAD=.04
for f in sorted(glob.glob(os.path.join(ROOT,'art/pals/*.png'))):
    im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').getbbox())
    s=SIZE*(1-2*PAD)/max(im.size);im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    out=Image.new('RGBA',(SIZE,SIZE),(0,0,0,0));out.alpha_composite(im,((SIZE-im.width)//2,(SIZE-im.height)//2))
    k=os.path.splitext(os.path.basename(f))[0];out.save(os.path.join(ROOT,'src/assets/pals',k+'.webp'),'WEBP',quality=88,method=6)
    print(k,im.size)
