import re,json,io,base64,glob,os,sys
from PIL import Image
P='/home/claude/sodateru/index.html'
s=open(P,encoding='utf8').read()
FURN=json.loads(re.search(r'^const FURN=(\{.*\});$',s,flags=re.M).group(1))
# 装飾アトラス
sp=[]
for f in sorted(glob.glob('viv2/*.png')):
    k=os.path.basename(f)[:-4]
    if k not in FURN:continue
    a=Image.open(f).convert('RGBA');bb=a.getbbox();assert bb,k
    sp.append((k,a.crop(bb),540-bb[0],540-bb[1]))
miss=[k for k in FURN if k.startswith('v_') and not os.path.exists(f'viv2/{k}.png')];assert not miss,miss[:5]
sp.sort(key=lambda t:-t[1].height)
AW=6144;x=y=rowh=0;pos=[];rects={}
for k,c,ax,ay in sp:
    if x+c.width>AW:x=0;y+=rowh+1;rowh=0
    pos.append((c,x,y));rects[k]=[x,y,c.width,c.height,ax,ay];x+=c.width+1;rowh=max(rowh,c.height)
AH=y+rowh;A=Image.new('RGBA',(AW,AH),(0,0,0,0))
for c,x,y in pos:A.paste(c,(x,y))
b3=io.BytesIO();A.save(b3,'WEBP',quality=70,method=5,alpha_quality=78);print('viv',len(sp),AW,AH,len(b3.getvalue()))
s,n=re.subn(r'<style>\.fsp\{background-image:url\(data:image/webp;base64,[^)]*\)\}</style>',lambda m:'<style>.fsp{background-image:url(data:image/webp;base64,'+base64.b64encode(b3.getvalue()).decode()+')}</style>',s,count=1);assert n==1
s,n=re.subn(r'^const FSP=\{.*\};$',lambda m:'const FSP='+json.dumps({'w':AW,'h':AH,'r':rects},separators=(',',':'))+';',s,count=1,flags=re.M);assert n==1
# 額
css=[];tot=0
for f in sorted(glob.glob('frames/*.png')):
    k=os.path.basename(f)[:-4];a=Image.open(f).convert('RGBA').resize((704,600),Image.LANCZOS);b=io.BytesIO();a.save(b,'WEBP',quality=80,method=6,alpha_quality=85);tot+=len(b.getvalue())
    css.append(f'.tfx-{k}{{background-image:url(data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()})}}')
print('frames',len(css),tot)
st='<style id="tfxcss">'+''.join(css)+'</style>'
if 'id="tfxcss"' in s:s=re.sub(r'<style id="tfxcss">.*?</style>',lambda m:st,s,count=1,flags=re.S)
else:
    i=s.index('<style>.fsp{background-image');s=s[:i]+st+'\n'+s[i:]
# 敵のアトラス
TIERS=json.loads(re.search(r'const E_TIERS=(\[\[.*?\]\])',s).group(1))
keys=[k for t in TIERS for k in t];CELL=384;CC,RR=7,5;E=Image.new('RGBA',(CC*CELL,RR*CELL),(0,0,0,0))
for i,k in enumerate(keys):
    a=Image.open(f'enem/{k[2:]}.png').convert('RGBA').resize((CELL,CELL),Image.LANCZOS);E.paste(a,((i%CC)*CELL,(i//CC)*CELL))
b4=io.BytesIO();E.save(b4,'WEBP',quality=80,method=5,alpha_quality=80);print('enemy',len(keys),len(b4.getvalue()))
s,n=re.subn(r'<style>\.ei\{background-image:url\(data:image/webp;base64,[^)]*\)\}</style>',lambda m:'<style>.ei{background-image:url(data:image/webp;base64,'+base64.b64encode(b4.getvalue()).decode()+')}</style>',s,count=1);assert n==1
SHAPES=json.load(open('tank_shapes.json'))
# 水槽のアイコン
m=re.search(r'<style>\.gi\{background-image:url\(data:image/webp;base64,([^)]*)\)\}</style>',s);atlas=Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
ART=json.loads(re.search(r'^const ART=(\{.*?\});',s,flags=re.M).group(1));Z=atlas.width//40
TI={'N':'#9fd6ea','R':'#8fd0e8','SR':'#86d8dc','SSR':'#7cc8ea','UR':'#70c0ea','LR':'#7cc4e4','ZR':'#a8c4f4','EX':'#5a68c8'}
for k,(cx,cy) in ART.items():
    if not k.startswith('set_tank_'):continue
    t=k[9:];f=Image.open(f'frames/{t}.png').convert('RGBA');bb=f.getbbox();rar=FURN[k]['rar'];cc=Image.new('RGBA',f.size,(0,0,0,0))
    from PIL import ImageDraw
    d=ImageDraw.Draw(cc);top=TI[rar];c0=tuple(int(top[i:i+2],16) for i in (1,3,5))
    for yy in range(0,900):
        u=min(1,max(0,(yy-132)/654));d.line([(0,yy),(1056,yy)],fill=(int(c0[0]*(1-.25*u)+40*u*.25),int(c0[1]*(1-.2*u)),int(c0[2]*(1-.12*u)),235))
    d.rectangle([0,235*3,1056,900],fill=(186,160,118,255))
    mk=Image.new('L',f.size,0);ImageDraw.Draw(mk).polygon([(x*3,y*3) for x,y in SHAPES[t]['pts']],fill=255);cc.putalpha(mk)
    cc.alpha_composite(f);cc=cc.crop(bb);cc.thumbnail((Z-6,Z-6),Image.LANCZOS)
    atlas.paste((0,0,0,0),(cx*Z,cy*Z,cx*Z+Z,cy*Z+Z));atlas.paste(cc,(cx*Z+(Z-cc.width)//2,cy*Z+(Z-cc.height)//2),cc)
# 器官のアイコン
import numpy as np
from PIL import ImageFilter
ORG=json.load(open('org.json'));gn=0
for k,v in ORG.items():
    if k not in ART or not os.path.exists(f'gear2/{k}.png'):continue
    cx,cy=ART[k];g=Image.open(f'gear2/{k}.png').convert('RGBA');bb=g.getbbox()
    if bb:g=g.crop(bb)
    g.thumbnail((Z-8,Z-8),Image.LANCZOS)
    cell=Image.new('RGBA',(Z,Z),(0,0,0,0))
    if v['r'] in ('SSR','UR','LR','ZR','EX'):
        gl=Image.new('RGBA',(Z,Z),(0,0,0,0));gl.paste(g,((Z-g.width)//2,(Z-g.height)//2),g);al=gl.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda q:int(q*.5))
        col=(v.get('g') or v.get('t') or '#ffffff').lstrip('#');rgb=tuple(int(col[i:i+2],16) for i in (0,2,4));h=Image.new('RGBA',(Z,Z),rgb+(0,));h.putalpha(al);cell.alpha_composite(h)
    cell.alpha_composite(g,((Z-g.width)//2,(Z-g.height)//2))
    atlas.paste((0,0,0,0),(cx*Z,cy*Z,cx*Z+Z,cy*Z+Z));atlas.paste(cell,(cx*Z,cy*Z),cell);gn+=1
print('gear',gn)
b=io.BytesIO();atlas.save(b,'WEBP',quality=72,method=5,alpha_quality=76);print('gi',len(b.getvalue()))
s=s[:m.start(1)]+base64.b64encode(b.getvalue()).decode()+s[m.end(1):]
open(P,'w',encoding='utf8').write(s);print('size',len(s))
