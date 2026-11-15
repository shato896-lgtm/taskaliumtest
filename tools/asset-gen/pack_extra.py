import re,json,io,base64
from PIL import Image,ImageFilter
P='/home/claude/sodateru/index.html'
s=open(P,encoding='utf8').read()
m=re.search(r'<style>\.gi\{background-image:url\(data:image/webp;base64,([^)]*)\)\}</style>',s);atlas=Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
mm=re.search(r'^const ART=(\{.*?\});',s,flags=re.M);ART=json.loads(mm.group(1));Z=atlas.width//40;rows=atlas.height//Z
assert rows==43,rows
X=json.load(open('extra.json'));new=Image.new('RGBA',(atlas.width,atlas.height+Z),(0,0,0,0));new.paste(atlas,(0,0))
for i,k in enumerate(X):
    g=Image.open(f'gx/{k}.png').convert('RGBA');bb=g.getbbox();g=g.crop(bb);g.thumbnail((Z-8,Z-8),Image.LANCZOS)
    cell=Image.new('RGBA',(Z,Z),(0,0,0,0));gl=Image.new('RGBA',(Z,Z),(0,0,0,0));gl.paste(g,((Z-g.width)//2,(Z-g.height)//2),g)
    al=gl.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda q:int(q*.55));col=X[k]['g'].lstrip('#');h=Image.new('RGBA',(Z,Z),tuple(int(col[j:j+2],16) for j in (0,2,4))+(0,));h.putalpha(al);cell.alpha_composite(h);cell.alpha_composite(gl)
    new.paste(cell,(i*Z,43*Z),cell);ART[k]=[i,43]
b=io.BytesIO();new.save(b,'WEBP',quality=72,method=5,alpha_quality=76);print('gi',new.size,len(b.getvalue()))
s=s[:m.start(1)]+base64.b64encode(b.getvalue()).decode()+s[m.end(1):]
mm=re.search(r'^const ART=(\{.*?\});',s,flags=re.M);s=s[:mm.start(1)]+json.dumps(ART,separators=(',',':'))+s[mm.end(1):]
assert s.count('background-size:4000% 4300%')==1;s=s.replace('background-size:4000% 4300%','background-size:4000% 4400%')
assert s.count('${c/39*100}% ${r/42*100}%')==1;s=s.replace('${c/39*100}% ${r/42*100}%','${c/39*100}% ${r/43*100}%')
open(P,'w',encoding='utf8').write(s);print('size',len(s))
