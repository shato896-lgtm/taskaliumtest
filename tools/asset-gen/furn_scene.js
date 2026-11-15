import * as T from 'three';
import {RoomEnvironment} from '/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from '/addons/geometries/RoundedBoxGeometry.js';
import {FURN} from '/furn_cat.js';
const C=document.getElementById('c'),SIZE=768,PX=64;
const r=new T.WebGLRenderer({canvas:C,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(SIZE,SIZE);r.setClearColor(0,0);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;const ENV=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
const mat=(c,o={})=>c instanceof T.Material?c:new T.MeshStandardMaterial({color:c,flatShading:true,roughness:o.r??.5,metalness:o.m??0,transparent:o.a!==undefined,opacity:o.a??1,emissive:o.e??0,emissiveIntensity:o.ei??1});
const gl=(c,ei=.9)=>{const q=new T.Color(c),L=(q.r+q.g+q.b)/3;return mat(c,{e:c,ei:Math.min(ei,L>.75?.45:1),r:.3})};
const M=(g,c,p=[0,0,0],rot=[0,0,0],o)=>{const m=new T.Mesh(g,mat(c,o));m.position.set(...p);m.rotation.set(...rot);return m};
const box=(w,h,d,c,x=0,y=0,z=0,o)=>M(new RoundedBoxGeometry(w,h,d,1,Math.min(.035,Math.min(w,h,d)*.2)),c,[x,y+h/2,z],[0,0,0],o);
const cyl=(a,b,h,c,x=0,y=0,z=0,n=10,o)=>M(new T.CylinderGeometry(a,b,h,n),c,[x,y+h/2,z],[0,0,0],o);
const cone=(a,h,c,x=0,y=0,z=0,n=7)=>M(new T.ConeGeometry(a,h,n),c,[x,y+h/2,z]);
const ico=(a,c,x=0,y=0,z=0,d=0)=>M(new T.IcosahedronGeometry(a,d),c,[x,y,z]);
const oct=(a,c,x=0,y=0,z=0)=>M(new T.OctahedronGeometry(a,0),c,[x,y,z]);
const tor=(a,b,c,x=0,y=0,z=0,rot=[0,0,0],n=18)=>M(new T.TorusGeometry(a,b,5,n),c,[x,y,z],rot);
const G=(...a)=>{const g=new T.Group();a.flat(9).forEach(x=>x&&g.add(x));return g};
const legs=(w,d,h,c,t=.07)=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>box(t,h,t,c,a*(w/2-t),0,b*(d/2-t)));
const BK=['#d9492f','#3c8ad9','#f2b92c','#3ab07a','#8a5ad9','#ef7a3a'];
const B={
 bed:(c,t,g)=>G(box(1.8,.32,2.8,c),box(1.7,.24,2.7,'#f6f6f0',0,.32),box(1.72,.2,1.9,t,0,.42,.42),box(.7,.16,.5,'#fff',-.42,.56,-1),box(.7,.16,.5,'#fff',.42,.56,-1),box(1.8,1,.14,c,0,0,-1.36),g&&box(1.8,.08,.16,gl(g),0,1,-1.36)),
 sofa:(c,t,g)=>G(box(1.8,.36,.8,c,0,.12),box(1.8,.62,.2,c,0,.3,-.32),box(.2,.34,.8,c,-.86,.36),box(.2,.34,.8,c,.86,.36),box(.66,.14,.56,t,-.4,.48,.06),box(.66,.14,.56,t,.4,.48,.06),...legs(1.7,.7,.12,'#3a2a20'),g&&box(1.8,.05,.05,gl(g),0,.12,.4)),
 armchair:(c,t,g)=>G(box(.7,.1,.7,c,0,.42),box(.7,.72,.1,c,0,.46,-.3),box(.5,.5,.03,t,0,.56,-.25),...legs(.7,.7,.42,g?gl(g):t)),
 stool:(c,t,g)=>G(cyl(.3,.3,.1,t,0,.5),...[[1,1],[1,-1],[-1,0]].map(([a,b])=>box(.06,.5,.06,c,a*.2,0,b*.2)),tor(.2,.02,g?gl(g):c,0,.26,0,[1.57,0,0])),
 desk:(c,t,g)=>G(box(1.8,.08,.8,c,0,.68),...legs(1.8,.8,.68,t),box(.5,.3,.7,c,.62,.38),box(.4,.04,.03,t,.62,.52,.36),box(.5,.05,.35,'#f6f0df',-.3,.76),g&&box(1.8,.03,.03,gl(g),0,.66,.4)),
 rtable:(c,t,g)=>G(cyl(.82,.82,.08,c,0,.62,0,14),cyl(.09,.13,.62,t),cyl(.36,.4,.06,t),ico(.1,g?gl(g):'#fff',0,.78,0)),
 lowtable:(c,t,g)=>G(box(1.8,.08,.8,c,0,.28),...legs(1.7,.7,.28,t),box(1.8,.03,.8,g?gl(g):t,0,.27)),
 bookcase:(c,t,g)=>{const rows=[0.08,.72,1.36];return G(box(1.8,2,.1,t,0,0,-.3),...[-.86,.86].map(x=>box(.08,2,.6,c,x,0,-.05)),...[0,.68,1.32,1.96].map(y=>box(1.8,.06,.6,c,0,y,-.05)),...rows.flatMap((y,i)=>Array.from({length:8},(_,j)=>box(.16,.42+((i+j)%3)*.06,.36,BK[(i*3+j)%6],-.68+j*.2,y+.04,-.04))),g&&oct(.14,gl(g),0,2.2,0))},
 cabinet:(c,t)=>G(box(.8,1.05,.6,c),box(.36,.86,.03,t,-.2,.1,.31),box(.36,.86,.03,t,.2,.1,.31),box(.05,.14,.03,'#f2d07a',-.05,.55,.33),box(.05,.14,.03,'#f2d07a',.05,.55,.33),ico(.14,'#d9492f',0,1.2,0),box(.86,.05,.66,t,0,1.05)),
 wardrobe:(c,t)=>G(box(1.8,2,.7,c),box(.85,1.82,.03,t,-.44,.1,.36),box(.85,1.82,.03,t,.44,.1,.36),box(.05,.3,.04,'#f2d07a',-.08,.9,.38),box(.05,.3,.04,'#f2d07a',.08,.9,.38),box(1.88,.08,.76,t,0,2)),
 tv:(c,t,g)=>G(box(1.8,.42,.6,c),box(.8,.32,.02,t,-.42,.05,.31),box(.8,.32,.02,t,.42,.05,.31),box(.3,.08,.2,'#222',0,.42),box(1.5,.92,.06,'#141820',0,.5),box(1.38,.8,.02,g?gl(g,.7):gl('#6cc0f0',.55),0,.56,.04)),
 pc:(c,t,g)=>G(box(1.8,.08,.8,c,0,.68),...legs(1.8,.8,.68,t),box(.7,.44,.04,'#141820',-.1,.86,-.14),box(.62,.36,.02,g?gl(g,.8):gl('#7ae0ff',.6),-.1,.9,-.11),box(.1,.1,.1,'#333',-.1,.76,-.14),box(.56,.03,.2,'#eee',-.1,.76,.12),box(.22,.46,.5,t,.68,.76,0),g&&box(.03,.3,.5,gl(g),.56,.82,0),box(.1,.03,.14,'#ddd',.3,.76,.14)),
 lamp:(c,t,g)=>G(cyl(.26,.3,.06,t),cyl(.03,.03,1.5,t,0,.06),M(new T.CylinderGeometry(.22,.4,.46,9),g?gl(g,1):gl(c==='#2e3238'?'#ffe8a0':c,.5),[0,1.7,0])),
 fridge:(c,t)=>G(box(.8,1.9,.74,c),box(.8,.03,.76,'#555',0,1.26),box(.05,.5,.04,t,-.3,1.34,.39),box(.05,.5,.04,t,-.3,.6,.39)),
 piano:(c,t,g)=>G(box(1.8,1.3,.5,c,0,0,-.15),box(1.8,.14,.42,c,0,.6,.28),box(1.7,.05,.32,'#f6f6f0',0,.74,.3),...Array.from({length:12},(_,i)=>box(.05,.03,.18,'#111',-.72+i*.13,.79,.22)),box(.6,.46,.4,t,0,0,.74),box(1.1,.34,.03,'#f6f0df',0,1,.11),g&&box(1.8,.05,.05,gl(g),0,1.3,.1)),
 plant:(c,t)=>G(cyl(.26,.2,.36,c),cyl(.24,.24,.04,'#3a2a20',0,.36),...[0,1,2,3,4,5].map(i=>{const a=i*1.05;return M(new T.ConeGeometry(.14,.7,5),'#3fa55c',[Math.cos(a)*.2,.72,Math.sin(a)*.2],[Math.sin(a)*.5,0,-Math.cos(a)*.5])}),cone(.1,.76,'#58c070',0,.4,0)),
 bigplant:(c,t,g)=>G(cyl(.3,.24,.4,c),cyl(.06,.09,1.2,'#6b4a2a',0,.4),...[[0,1.9,0,.56],[-.34,1.6,.1,.42],[.34,1.62,-.1,.42],[.05,1.5,.34,.36]].map(([x,y,z,s])=>ico(s,g?gl(g,.5):'#3fa55c',x,y,z))),
 tank:(c,t,g)=>G(box(1.8,.6,.7,c),box(1.74,.84,.64,mat('#7ad0f0',{a:.42,r:.1}),0,.6),box(1.74,.08,.64,'#c9b98a',0,.6),...[[-.5,.95,.1,'#ff8a3c'],[.3,1.1,-.1,'#ffd03c'],[.55,.85,.15,'#ff5a7a']].map(([x,y,z,k])=>box(.16,.09,.05,g?gl(g):k,x,y,z)),cone(.05,.3,'#3fa55c',-.1,.68,0),box(1.8,.06,.7,t,0,1.44)),
 trophy:(c,t)=>G(box(.46,.14,.46,'#5a4030'),box(.26,.16,.26,'#7a5a40',0,.14),cyl(.05,.05,.3,c,0,.3),M(new T.CylinderGeometry(.28,.1,.46,9),mat(c,{m:.4,r:.25}),[0,.83,0]),tor(.14,.03,c,-.3,.86,0),tor(.14,.03,c,.3,.86,0),oct(.1,'#fff4a0',0,1.2,0)),
 books:(c,t)=>G(box(.6,.14,.46,c,0,0),box(.56,.12,.42,t,.03,.14,-.02),box(.6,.12,.44,'#d9492f',-.02,.26,.02),box(.54,.14,.4,'#3c8ad9',.02,.38,0),box(.5,.1,.38,c,-.02,.52,.02)),
 rug:(c,t,g)=>G(box(2.8,.03,1.8,c),box(2.5,.035,1.5,t),box(2.2,.04,1.2,g?gl(g,.3):c)),
 rrug:(c,t,g)=>G(cyl(.94,.94,.03,c,0,0,0,18),cyl(.72,.72,.035,t,0,0,0,18),cyl(.48,.48,.04,g?gl(g,.6):c,0,0,0,18)),
 window:(c,t)=>G(box(.86,1.2,.05,c,0,-.6),box(.72,1.06,.06,gl('#a8dcf5',.55),0,-.53),box(.72,.04,.08,c,0,-.02),box(.04,1.06,.08,c,0,-.53),box(1,.06,.14,c,0,-.66,.04)),
 curtain:(c,t)=>G(box(1.5,1.3,.05,'#fff',0,-.65),box(1.36,1.16,.06,gl('#a8dcf5',.55),0,-.58),box(1.8,.08,.1,t,0,.68),...[-.74,-.56,.56,.74].map(x=>box(.18,1.5,.08,c,x,-.8,.06))),
 picture:(c,t)=>G(box(.84,1,.05,c,0,-.5),box(.7,.86,.06,'#f6f0df',0,-.43),ico(.18,'#ef7a3a',.12,.1,.04),M(new T.ConeGeometry(.3,.4,3),'#3f8a6a',[-.08,-.16,.03])),
 clock:(c,t,g)=>G(M(new T.CylinderGeometry(.42,.42,.08,16),c,[0,0,0],[1.57,0,0]),M(new T.CylinderGeometry(.34,.34,.09,16),g?gl('#fff4d8',.8):'#fbf8ef',[0,0,.01],[1.57,0,0]),box(.04,.26,.02,'#111',0,0,.07),box(.2,.04,.02,g?gl(g):'#d9492f',.1,0,.07)),
 shelf:(c,t)=>G(box(1.7,.07,.3,c,0,-.1,.15),box(.05,.2,.2,t,-.6,-.3,.08),box(.05,.2,.2,t,.6,-.3,.08),...[0,1,2].map(i=>box(.1,.34,.2,BK[i],-.52+i*.12,-.03,.14)),ico(.14,'#3fa55c',.1,.12,.14),cyl(.09,.07,.14,t,.1,-.03,.14),box(.26,.26,.08,'#f2b92c',.56,-.03,.14)),
 poster:(c,t,g)=>G(box(.78,1.06,.03,c,0,-.53),box(.5,.5,.04,g?gl(g):t,0,-.2),box(.5,.05,.04,t,0,-.38),box(.34,.05,.04,t,0,-.47)),
 throne:()=>G(box(.8,.5,.8,'#a32a3a'),box(.84,.08,.84,'#f2c23a',0,.5),box(.8,1.6,.12,'#a32a3a',0,.5,-.34),box(.86,.1,.16,'#f2c23a',0,2.06,-.34),...[-.4,.4].map(x=>box(.1,.42,.8,'#f2c23a',x,.5)),...[-.3,0,.3].map(x=>cone(.08,.3,'#f2c23a',x,2.14,-.34)),oct(.1,gl('#5ad0ff'),0,1.5,-.26)),
 dragonfire:()=>G(box(1.8,1.5,.6,'#4a4048',0,0,-.1),box(1.1,.86,.06,'#120a0c',0,.1,.22),box(1.96,.1,.7,'#2e6a5a',0,1.5,-.1),...[[-.3,.14,.24,.3],[.2,.14,.24,.26],[0,.14,.26,.42]].map(([x,y,z,s])=>cone(s*.4,s*1.5,gl('#ff6a1a',1.3),x,y,z)),...[-1,1].map(s=>G(ico(.2,'#2e6a5a',s*.72,1.72,0),cone(.05,.2,'#fff4d8',s*.76,1.82,0))),oct(.14,gl('#ffd03c'),0,1.72,.05)),
 canopy:()=>G(box(1.8,.32,2.8,'#7a3a8a'),box(1.7,.24,2.7,'#fff',0,.32),box(1.72,.2,1.9,'#d9a0e0',0,.42,.42),box(.7,.16,.5,'#fff',-.42,.56,-1),box(.7,.16,.5,'#fff',.42,.56,-1),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>box(.09,2.5,.09,'#f2c23a',a*.86,0,b*1.36)),box(1.9,.12,2.9,'#f2c23a',0,2.5),box(1.9,.5,.04,mat('#d9a0e0',{a:.65}),0,2,1.42),...[-.9,.9].map(x=>box(.04,1.5,2.8,mat('#e8c0f0',{a:.45}),x,1)),oct(.16,gl('#ffe27a'),0,2.8,0)),
 planetarium:()=>G(box(.6,.2,.6,'#20285a'),cyl(.08,.12,.5,'#3a4a8a',0,.2),ico(.42,gl('#14184a',.5),0,1,0,1),...[[.24,1.2,.28],[-.3,1.02,.28],[.08,.9,.4],[-.1,1.3,.26],[.34,.9,.2]].map(([x,y,z])=>ico(.05,gl('#fff4a0',1.5),x,y,z)),tor(.56,.025,gl('#ffe27a'),0,1,0,[1.3,.3,0])),
 timeclock:()=>G(box(.7,2.3,.5,'#3a2436'),box(.56,.86,.04,'#120c14',0,.26,.25),cyl(.02,.02,.5,'#f2c23a',0,.58,.27),ico(.11,gl('#ffe27a'),0,.55,.28),box(.84,.1,.6,'#f2c23a',0,2.3),M(new T.CylinderGeometry(.32,.32,.04,16),gl('#fff4d8',.7),[0,1.84,.26],[1.57,0,0]),box(.03,.22,.02,'#111',0,1.84,.29),box(.15,.03,.02,'#c0203a',.07,1.84,.29),cone(.14,.3,'#f2c23a',0,2.4,0)),
 rocket:()=>G(box(.5,.1,.5,'#3a3a4a'),cyl(.22,.28,1.3,'#e8eef2',0,.3),cone(.22,.5,'#d9402c',0,1.6),...[0,1,2].map(i=>{const a=i*2.09;return box(.05,.42,.22,'#d9402c',Math.cos(a)*.26,.3,Math.sin(a)*.26)}),M(new T.CylinderGeometry(.09,.09,.04,12),gl('#7ae0ff',1.1),[0,1.2,.24],[1.57,0,0]),cone(.14,.3,gl('#ff8a1a',1.2),0,.04,0)),
 magiccircle:()=>G(cyl(1.44,1.44,.02,'#14103a',0,0,0,24),tor(1.28,.04,gl('#b48cff',1.2),0,.04,0,[1.57,0,0],28),tor(.78,.03,gl('#7ae0ff',1.2),0,.04,0,[1.57,0,0],24),...[0,1,2,3,4,5].map(i=>{const a=i*1.047;return G(oct(.1,gl('#ffe27a',1.3),Math.cos(a)*1.03,.08,Math.sin(a)*1.03),box(1.3,.02,.03,gl('#b48cff',1),0,.03,0))}).map((g,i)=>{g.children[1].rotation.y=i*1.047;return g})),
 stained:()=>G(box(1.5,1.6,.05,'#2a2436',0,-.8),...['#d9402c','#3c8ad9','#f2c23a','#3ab07a','#8a5ad9','#ef7a3a'].flatMap((k,i)=>box(.44,.72,.06,gl(k,.85),-.48+(i%3)*.48,-.76+Math.floor(i/3)*.76,0)),M(new T.ConeGeometry(.76,.4,3),gl('#ffe27a',.9),[0,1,.0])),
 torii:()=>G(...[-.7,.7].map(x=>cyl(.1,.12,1.7,'#d9402c',x,0,0)),box(2,.14,.2,'#d9402c',0,1.7),box(2.2,.09,.26,'#2a2020',0,1.84),box(1.7,.1,.14,'#d9402c',0,1.34),box(.14,.34,.05,'#2a2020',0,1.4,.09)),
 lava:()=>G(cyl(.2,.26,.28,'#4a4048'),M(new T.CylinderGeometry(.13,.2,.8,10),mat('#ff7a2a',{a:.55,e:'#ff4a1a',ei:.7}),[0,.68,0]),cyl(.13,.2,.2,'#4a4048',0,1.08),...[[.03,.5,.03,.08],[-.04,.74,0,.07],[.02,.93,.02,.05]].map(([x,y,z,s])=>ico(s,gl('#ffd03c',1.3),x,y,z,1))),
 treasure:()=>G(box(.8,.42,.56,'#8a5a30'),M(new T.CylinderGeometry(.28,.28,.8,10,1,false,0,Math.PI),'#7a4a24',[0,.42,0],[0,0,1.57]),...[-.28,.28].map(x=>box(.08,.62,.6,'#f2c23a',x,.0)),box(.14,.14,.04,'#f2c23a',0,.3,.3),ico(.12,gl('#ffd65c',1.2),-.1,.8,.1),oct(.12,gl('#5ad0ff',1.2),.16,.86,0)),
 galaxytank:()=>G(box(1.84,.6,.72,'#14103a'),box(1.76,1.16,.64,mat('#2a1a6a',{a:.6,e:'#3a20c0',ei:.45,r:.1}),0,.6),ico(.28,gl('#ff8a3c',.9),-.44,1.2,0,1),tor(.4,.02,gl('#ffe27a'),-.44,1.2,0,[1.25,.2,0]),ico(.15,gl('#7ae0ff',1),.38,.95,.12,1),ico(.09,gl('#fff',1),.6,1.4,0,1),...Array.from({length:9},(_,i)=>ico(.03,gl('#fff',1.6),-.8+i*.2,.72+((i*7)%5)*.18,.2)),box(1.84,.08,.72,'#f2c23a',0,1.76),box(1.84,.05,.74,gl('#b46cff'),0,.58)),
 crystaltree:()=>G(cyl(.72,.82,.14,'#2a2058',0,0,0,8),cyl(.09,.16,1.2,mat('#7ad0f0',{a:.8,e:'#3aa0e0',ei:.4}),0,.14),...[[0,1.7,0,.5,'#7ae0ff'],[-.42,1.34,.1,.36,'#b48cff'],[.44,1.36,-.08,.36,'#ff8ac8'],[.1,1.14,.42,.28,'#ffe27a'],[-.16,1.2,-.4,.28,'#8cf0a0']].map(([x,y,z,s,k])=>oct(s,gl(k,1),x,y,z)),...[[-.56,.28,.3],[.5,.26,.34],[.3,.24,-.44]].map(([x,y,z])=>oct(.15,gl('#7ae0ff',1.1),x,y,z))),
 portal:()=>G(box(1.9,.14,.7,'#2a2058'),...[-.76,.76].map(x=>box(.2,2.2,.26,'#3a2f6a',x,.14)),box(1.9,.24,.3,'#3a2f6a',0,2.3),box(1.34,2.16,.06,mat('#7a2ad9',{e:'#b46cff',ei:1,r:.2}),0,.14),...[.6,1.1,1.6].map((y,i)=>tor(.36-i*.08,.03,gl('#7ae0ff',1.3),0,y,.05)),oct(.18,gl('#ffe27a',1.2),0,2.42,.18)),
 goldpal:()=>G(box(.76,.16,.76,'#2a2058'),M(new T.SphereGeometry(.42,10,8),mat('#f2c23a',{m:.45,r:.25,e:'#ffb020',ei:.25}),[0,.62,0],[0,0,0]),...[-1,1].map(s=>cone(.11,.26,mat('#f2c23a',{m:.45,r:.25}),s*.24,.92,0)),...[-1,1].map(s=>ico(.05,'#3a2020',s*.14,.7,.38)),box(.16,.03,.03,'#3a2020',0,.54,.4),oct(.1,gl('#fff4a0',1.2),0,1.32,0)),
};
const lights=s=>{s.environment=ENV;s.environmentIntensity=.55;
  const d=new T.DirectionalLight(0xfff2e0,2.1);d.position.set(-3,8,6);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.radius=10;d.shadow.bias=-.0005;d.shadow.normalBias=.015;const sc=d.shadow.camera;sc.left=sc.bottom=-5;sc.right=sc.top=5;sc.near=.1;sc.far=24;s.add(d);
  const rim=new T.DirectionalLight(0xbcd4ff,.8);rim.position.set(6,3,-4);s.add(rim)};
const h=SIZE/PX/2,cam=new T.OrthographicCamera(-h,h,h,-h,.1,60);const D=20,A=Math.PI/4,E=Math.PI/6;
cam.position.set(Math.sin(A)*Math.cos(E)*D,Math.sin(E)*D,Math.cos(A)*Math.cos(E)*D);cam.lookAt(0,0,0);
window.FK=FURN.map(f=>({k:f.k,kind:f.kind}));
window.shotF=(k,view)=>{const f=FURN.find(x=>x.k===k);const s=new T.Scene();lights(s);const m=B[f.ty](f.c,f.t,f.g);const w=new T.Group();w.add(m);if(view===2)w.rotation.y=Math.PI;w.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});s.add(w);if(f.kind==='floor'){const pl=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.3}));pl.rotation.x=-Math.PI/2;pl.position.y=-.004;pl.receiveShadow=true;s.add(pl)}r.render(s,cam);const url=C.toDataURL('image/png');s.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}if(o.isLight&&o.shadow&&o.shadow.map){o.shadow.map.dispose()}});r.renderLists.dispose();return url};
window.ready=true;
