# 枠・光沢用の型・紋章をCSSに埋め込み、水槽アイコンを作り直す
import re,json,io,base64,sys
from PIL import Image,ImageDraw
D='/tmp/claude-0/-home-claude/3f8b963e-5258-5bce-adb8-d925147f67ae/scratchpad/'
P=sys.argv[1] if len(sys.argv)>1 else '/home/claude/sodateru/index.html'
s=open(P,encoding='utf8').read()
sp=json.load(open(D+'tank_fr10.json'))
U=52/75  # 1単位の表示px
CRS=1.3  # 紋章は少し大きく見せる
def webp(im,q=82,aq=88):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,alpha_quality=aq);return b.getvalue()
css=[];tot=0;crests={}
for k,v in sp.items():
    a=Image.open(D+f'frames10/{k}.png').convert('RGBA');d=webp(a);tot+=len(d)
    rule=f'.tfx-{k}{{border-image-source:url(data:image/webp;base64,{base64.b64encode(d).decode()});border-image-repeat:{v["rep"]}'
    if 'sheen' in v['fx']:
        al=a.getchannel('A').resize((200,160),Image.LANCZOS);mk=Image.new('RGBA',(200,160),(255,255,255,0));mk.putalpha(al);md=webp(mk,60,70);tot+=len(md)
        rule+=f';--m:url(data:image/webp;base64,{base64.b64encode(md).decode()});--rep:{v["rep"]}'
    css.append(rule+'}')
    if v['cr']:
        c=Image.open(D+f'crests10/{k}.png').convert('RGBA');bb=c.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox()
        cx=c.width//2;half=max(cx-bb[0],bb[2]-cx)+2;c=c.crop((cx-half,max(0,bb[1]-1),cx+half,min(c.height,bb[3]+2)));crests[k]=c
        d=webp(c,84,90);tot+=len(d)
        css.append(f'.tcr-{k}{{background-image:url(data:image/webp;base64,{base64.b64encode(d).decode()});width:{c.width/2*U*CRS:.1f}px;height:{c.height/2*U*CRS:.1f}px}}')
print('frames',len(sp),'crests',len(crests),'bytes',tot)
s,n=re.subn(r'<style id="tfxcss">.*?</style>',lambda m:'<style id="tfxcss">'+''.join(css)+'</style>',s,count=1,flags=re.S);assert n==1
# 水槽アイコン：枠を実際の見え方（9スライス）で縮めて、水と紋章を入れる
m=re.search(r'<style>\.gi\{background-image:url\(data:image/webp;base64,([^)]*)\)\}</style>',s);atlas=Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
ART=json.loads(re.search(r'^const ART=(\{.*?\});',s,flags=re.M).group(1));Z=atlas.width//40
for k,(cx,cy) in ART.items():
    if not k.startswith('set_tank_'):continue
    t=k[9:];fr=Image.open(D+f'frames10/{t}.png').convert('RGBA');W,H=fr.size
    w=Image.new('RGBA',(W,H));dr=ImageDraw.Draw(w)
    for y in range(H):
        u=y/H;dr.line([(0,y),(W,y)],fill=(int(150-70*u),int(212-60*u),int(232-46*u),255))
    dr.rectangle([0,int(H*.8),W,H],fill=(178,150,108,255))
    for x0,h0 in [(.2,.3),(.32,.22),(.74,.34),(.84,.2)]:
        dr.ellipse([W*x0-14,H*(.8-h0),W*x0+14,H*.82],fill=(60,140,80,255))
    mk=Image.new('L',(W,H),0);ImageDraw.Draw(mk).polygon([(x*2,y*2) for x,y in sp[t]['pts']],fill=255);w.putalpha(mk)
    w.alpha_composite(fr)
    if t in crests:
        c=crests[t];sc=1.0;c2=c.resize((int(c.width*sc),int(c.height*sc)),Image.LANCZOS);w.alpha_composite(c2,((W-c2.width)//2,0))
    w.thumbnail((Z-6,Z-6),Image.LANCZOS)
    atlas.paste((0,0,0,0),(cx*Z,cy*Z,cx*Z+Z,cy*Z+Z));atlas.paste(w,(cx*Z+(Z-w.width)//2,cy*Z+(Z-w.height)//2),w)
b=io.BytesIO();atlas.save(b,'WEBP',quality=72,method=5,alpha_quality=76);print('gi',len(b.getvalue()))
s=s[:m.start(1)]+base64.b64encode(b.getvalue()).decode()+s[m.end(1):]
open(P,'w',encoding='utf8').write(s);print('size',len(s))
