import * as T from 'three';
import {RoomEnvironment} from '/addons/environments/RoomEnvironment.js';
const C=document.getElementById('c'),SIZE=+C.dataset.size;
const r=new T.WebGLRenderer({canvas:C,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(SIZE,SIZE);r.setClearColor(0,0);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const ENV=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
const mat=(c,o={})=>new T.MeshPhysicalMaterial({color:c,flatShading:o.flat??false,roughness:o.r??.38,metalness:o.m??0,clearcoat:o.cc??.5,clearcoatRoughness:.35,emissive:o.e??0,emissiveIntensity:o.ei??1,transparent:o.a!==undefined,opacity:o.a??1});
const gl=(c,ei=.8)=>mat(c,{e:c,ei,r:.3});
const M=(g,c,p=[0,0,0],rot=[0,0,0],s=[1,1,1])=>{const m=new T.Mesh(g,c.isMaterial?c:mat(c));m.position.set(...p);m.rotation.set(...rot);m.scale.set(...s);return m};
const ico=(a,d=1)=>new T.IcosahedronGeometry(a,d);
const G=(...a)=>{const g=new T.Group();a.flat(9).forEach(x=>x&&g.add(x));return g};
const tube=(pts,R,c,seg=28)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return new T.Mesh(new T.TubeGeometry(cv,seg,R,6),c.isMaterial?c:mat(c,{flat:false}))};
const wave=(x,y,z,dx,dy,len,amp,n=4,ph=0)=>{const a=[];for(let i=0;i<=n*3;i++){const t=i/(n*3),s=Math.sin(t*n*Math.PI*2+ph)*amp*(.4+t*.6);a.push([x+dx*t*len+(-dy)*s,y+dy*t*len+dx*s,z])}return a};
const PAL={work:{c:'#54bcb8',d:'#2d8d8e',l:'#e8f7ef',a:'#f2b92c',p:'#f5a8b8'},study:{c:'#6aa8ef',d:'#3d78c8',l:'#eaf3ff',a:'#ffd65c',p:'#ffb0c0'},growth:{c:'#7ed37e',d:'#3f9f58',l:'#f2fbdf',a:'#ffe27a',p:'#ffb0a8'},hobby:{c:'#f79aa8',d:'#d9607a',l:'#fff0ea',a:'#b48cff',p:'#ff8ab0'}};
const FORM={base:{},steady:{tint:'#f2c48a',k:.18},focus:{tint:'#7a5aff',k:.28},explorer:{tint:'#ffe27a',k:.16},s3:{tint:'#ffffff',k:.08},s4:{tint:'#a8e0ff',k:.14},s5:{tint:'#ffe9a8',k:.16},s6:{tint:'#d8c8ff',k:.2},s7:{tint:'#b8a0ff',k:.28},s8:{tint:'#fff0b8',k:.34}};
const GOLD=()=>mat('#f2c23a',{m:1,r:.2,cc:.8});
const glass=(c,a=.62)=>new T.MeshPhysicalMaterial({color:c,roughness:.08,metalness:.05,clearcoat:1,transparent:true,opacity:a,side:T.DoubleSide,emissive:c,emissiveIntensity:.18,iridescence:1,depthWrite:false});
const wingG=(L,W)=>{const sh=new T.Shape();sh.moveTo(0,0);sh.bezierCurveTo(W*.15,L*.62,W*.55,L*1.02,W,L);sh.bezierCurveTo(W*1.08,L*.62,W*.8,L*.2,W*.52,L*.02);sh.bezierCurveTo(W*.34,-L*.08,W*.12,-L*.04,0,0);return new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false,curveSegments:20})};
const wing=(q,L,W,c,rz,y,x=.5,z=-.32,a=.86)=>{const m=new T.Mesh(wingG(L,W),glass(c,a));m.position.set(q*x,y,z);m.rotation.set(.1,q<0?Math.PI:0,-rz);return m};
const mix=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
function bodyGeo(sp){
  if(sp==='work'){const g=ico(1,3);g.scale(1.02,.94,.95);return g}
  if(sp==='study'){const g=new T.CapsuleGeometry(.66,.72,5,14);g.rotateZ(.14);return g}
  if(sp==='growth'){const pts=[[0,-.98],[.42,-.86],[.72,-.5],[.84,-.05],[.74,.4],[.48,.78],[.2,1.02],[0,1.18]].map(p=>new T.Vector2(...p));return new T.LatheGeometry(pts,18)}
  const g=ico(1,4);const p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.atan2(v.y,v.x),b=1+.2*Math.sin(a*5+.6)*Math.pow(1-Math.abs(v.z),.8)+.03*Math.sin(v.z*6);v.multiplyScalar(b);p.setXYZ(i,v.x,v.y*.94,v.z*.92)}g.computeVertexNormals();return g.toNonIndexed()
}
const FACE={work:[0,.08,.93],study:[.04,.24,.66],growth:[0,.02,.82],hobby:[0,.04,.94]};
function build(sp,form,layer){
  const P=PAL[sp],F=FORM[form],c=F.tint?mix(P.c,F.tint,F.k):P.c,d=F.tint?mix(P.d,F.tint,F.k):P.d,[fx,fy,fz]=FACE[sp],out=[];
  if(layer==='body'){
    out.push(M(bodyGeo(sp),mat(c,{r:.32,cc:.7})));
    // お腹
    out.push(M(ico(.62,3),mat(P.l,{r:.45,cc:.2}),[fx*.7,sp==='study'?-.38:-.42,fz*.56],[0,0,0],[1,.8,.62]));
    // 頬と口
    [-1,1].forEach(s=>out.push(M(ico(.13,2),mat(P.p,{r:.6,cc:0}),[fx+s*.5,fy-.13,fz-.05+(sp==='study'?-.1:0)],[0,0,0],[1.1,.6,.3])));
    out.push(M(new T.TorusGeometry(.085,.021,6,12,Math.PI),mat('#3a2030',{flat:false,cc:0}),[fx,fy-.15,fz+.04],[0,0,Math.PI]));
    if(sp==='work'){[-1,1].forEach(s=>{out.push(M(ico(.26,2),mat(c,{r:.35}),[s*.66,.74,.1],[0,0,-s*.5],[.9,1.15,.7]));out.push(M(ico(.15,2),mat(P.p,{r:.5}),[s*.68,.76,.25],[0,0,-s*.5],[.85,1.1,.5]))});out.push(M(ico(.09,1),gl(P.a,.4),[0,-.32,.9]))}
    if(sp==='study'){out.push(M(ico(.06,1),gl(P.a,.5),[.1,-.3,.68]));[[-.3,.62],[.42,-.72],[-.38,-.7]].forEach(([x,y])=>out.push(M(ico(.07,1),mat(d),[x,y,.54])))}
    if(sp==='growth'){[[-.32,.44],[.34,.5],[-.42,-.1],[.44,-.22]].forEach(([x,y])=>out.push(M(ico(.09,1),gl('#3fbf5a',.25),[x,y,.68])));out.push(M(ico(.075,1),gl('#ff5a3a',.9),[0,.84,.42]))}
    if(sp==='hobby'){[[.56,.44],[-.6,.36],[.2,.8]].forEach(([x,y],i)=>out.push(M(ico(.09,1),mat(i?P.a:'#fff4a0'),[x,y,.68])))}
    if(form==='steady'){[-.28,.38].forEach(y=>out.push(M(new T.TorusGeometry(sp==='study'?.68:.98,.045,6,28),mat('#e8b84a',{m:.6,r:.28}),[0,y-.04,0],[1.57,0,0],[1,1,.96])));out.push(M(ico(.13,1),mat('#e8b84a',{m:.6,r:.25}),[0,.92,.2]))}
    if(form==='focus'){out.push(M(ico(.17,2),gl('#ffe27a',1.05),[0,-.34,.94]));[-.46,-.22,0,.22,.46].forEach((x,i)=>out.push(M(new T.ConeGeometry(.09,.36-Math.abs(i-2)*.05,5),mat('#b48cff',{m:.3,e:'#7a5aff',ei:.5}),[x,sp==='growth'?1.02-Math.abs(x)*.4:.98-Math.abs(x)*.28,.08],[0,0,-x*.7])))}
    const LV=form[0]==='s'?+form[1]:0;
    if(LV>=3){out.push(M(new T.OctahedronGeometry(.11),gl(P.a,.85),[fx,fy+.5,fz-.1]));[-1,1].forEach(q=>out.push(M(ico(.09,2),GOLD(),[fx+q*.3,fy+.46,fz-.16])))}
    if(LV>=5){out.push(M(ico(.17,3),gl(P.a,1),[0,-.36,sp==='study'?.68:.92]))}
    if(LV>=6){[-.24,.34].forEach(y=>out.push(M(new T.TorusGeometry(sp==='study'?.67:.97,.032,10,44),GOLD(),[0,y-.04,0],[1.57,0,0],[1,1,.96])))}
    if(LV>=7){[-.42,-.21,0,.21,.42].forEach((x,i)=>out.push(M(new T.ConeGeometry(.08,.46-Math.abs(i-2)*.08,6),glass('#d8c8ff',.9),[x,sp==='growth'?1.08-Math.abs(x)*.4:1.02-Math.abs(x)*.28,.02],[0,0,-x*.7])))}
    if(LV>=8){const cy=sp==='growth'?1.28:sp==='study'?1.32:1.14;out.push(M(new T.CylinderGeometry(.42,.34,.14,7,1,true),GOLD(),[0,cy,0]));for(let i=0;i<7;i++){const a=i/7*6.283;out.push(M(new T.ConeGeometry(.055,.2,5),GOLD(),[Math.cos(a)*.42,cy+.15,Math.sin(a)*.42]));out.push(M(ico(.035,2),gl(i%2?'#ff4a6a':'#5ac8ff',.9),[Math.cos(a)*.42,cy+.28,Math.sin(a)*.42]))}}
    if(form==='explorer'){[[.74,.2,.2,.2],[-.8,.05,.2,.16],[.42,.84,.1,.13],[-.5,-.78,.1,.14]].forEach(([x,y,z,s])=>out.push(M(ico(s,2),mat(mix(c,'#ffffff',.25)),[x,y,z])));[[-.5,.1],[.52,-.05],[.22,-.68]].forEach(([x,y])=>out.push(M(ico(.075,1),mat('#fff4b0'),[x,y,.76])))}
  }
  if(layer==='cilia'){
    const Hm=mat(d,{flat:false,r:.42}),n=form==='steady'?26:20,R=sp==='study'?[.72,1.1]:[.98,.95],hairL=form==='steady'?.13:.2;
    if(sp==='work'||sp==='hobby'){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a),y=Math.sin(a);out.push(tube([[x*R[0]*.9,y*R[1]*.9,-.05],[x*(R[0]+hairL*.6)+y*.03,y*(R[1]+hairL*.6)-x*.03,-.05],[x*(R[0]+hairL*1.1)+y*.07,y*(R[1]+hairL*1.1)-x*.07,-.05]],.024,Hm,6))}}
    if(sp==='study'){out.push(tube(wave(-.18,-1.1,-.08,-.25,-1,.74,.15,2),.04,Hm));for(let i=0;i<10;i++){const a=i/10*Math.PI*2;out.push(tube([[Math.cos(a)*.62,Math.sin(a)*1.04,-.05],[Math.cos(a)*.86,Math.sin(a)*1.26,-.05]],.022,Hm,4))}}
    if(sp==='growth'){out.push(tube(wave(0,1.12,-.06,.15,1,.72,.14,2),.035,Hm));out.push(tube(wave(.04,-.92,-.06,.1,-1,.76,.13,2,.8),.035,Hm))}
    if(form==='focus'){[-1,1].forEach(s=>out.push(tube(wave(s*.72,-.42,-.15,s*.8,-.6,.95,.13,2),.033,gl('#b48cff',.55))))}
    const LC=form[0]==='s'?+form[1]:0;
    if(LC>=3){[-1,1].forEach(s=>{out.push(tube([[s*.26,.84,-.05],[s*.42,1.16,-.03],[s*.6,1.34,0]],.022,mat(d)));out.push(M(ico(.06,2),gl(P.a,.7),[s*.62,1.37,0]))})}
    if(LC>=4){[-1,1].forEach(s=>out.push(wing(s,.62,.86,mix(P.c,'#ffffff',.45),-.45,-.3,.62,-.2,.9)))}
    if(LC>=5){out.push(M(new T.TorusGeometry(.66,.04,12,48),GOLD(),[0,1.42,-.12],[1.25,0,0]));for(let i=0;i<14;i++){const a=i/14*6.283;out.push(M(ico(.022,1),gl('#fff4b0',.9),[Math.cos(a)*.66,1.42+Math.sin(a)*.2,-.12+Math.sin(a)*.62]))}}
    if(LC>=6){[-1,1].forEach(s=>out.push(wing(s,1.12,1.0,'#dff0ff',.1,.14,.5,-.42)))}
    if(LC>=7){[[1.32,.42],[-1.34,.34],[.98,-.92],[-1.02,-.96]].forEach(([x,y],i)=>out.push(M(new T.OctahedronGeometry(.13),glass(i%2?'#ffd8f4':'#c8e8ff',.95),[x,y,.1],[.3,i,0])))}
    if(LC>=8){[-1,1].forEach(s=>{out.push(wing(s,1.4,1.2,'#fff0b8',-.02,.3,.46,-.5,.88));out.push(wing(s,.84,1.1,'#ffd8a0',.7,-.3,.6,-.46,.88))});for(let i=0;i<20;i++){const a=i/20*6.283;out.push(M(new T.ConeGeometry(.03,.42+(i%2)*.22,5),GOLD(),[Math.cos(a)*1.2,Math.sin(a)*1.2+.08,-.55],[0,0,a-1.57]))}}
    if(form==='explorer'){[-1,1].forEach(s=>{out.push(tube([[s*.3,.82,0],[s*.46,1.1,.02],[s*.62,1.28,.05]],.028,mat(d,{flat:false})));out.push(M(ico(.09,2),gl(P.a,.6),[s*.64,1.32,.06]))});[-1,1].forEach(s=>out.push(tube(wave(s*.82,-.3,-.1,s*.86,-.5,.72,.12,2),.03,Hm)))}
    if(form==='steady'){[-1,1].forEach(s=>out.push(M(ico(.26,1),mat('#d8a84a',{m:.45,r:.3}),[s*.92,-.3,-.25],[0,0,0],[1,1.15,.7])))}
  }
  if(layer==='eyes'){
    const big=sp==='study'?.145:.17,sep=sp==='study'?.3:.34;
    [-1,1].forEach(s=>{
      const x=fx+s*sep,y=fy+.1,z=fz-(sp==='study'?.04:.01);
      out.push(M(new T.SphereGeometry(big,18,14),mat('#1e1a28',{flat:false,r:.12,cc:1}),[x,y,z],[0,0,0],[1,1.16,.55]));
      out.push(M(new T.SphereGeometry(big*.42,12,10),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),[x-.04,y+.06,z+big*.42],[0,0,0],[1,1.1,.3]));
      out.push(M(new T.SphereGeometry(big*.18,10,8),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),[x+.05,y-.07,z+big*.44],[0,0,0],[1,1,.3]));
    });
  }
  return G(out);
}
const cam=new T.OrthographicCamera(-1.72,1.72,1.72,-1.72,.1,20);cam.position.set(0,.55,6);cam.lookAt(0,0,0);
window.shotM=(sp,form,layer)=>{const s=new T.Scene();s.environment=ENV;s.environmentIntensity=.6;const d=new T.DirectionalLight(0xfff4e6,2.1);d.position.set(-2,4,5);s.add(d);const rim=new T.DirectionalLight(0xbcd8ff,1.1);rim.position.set(3,1,-3);s.add(rim);const g=build(sp,form,layer);g.rotation.y=-.1;s.add(g);r.render(s,cam);const url=C.toDataURL('image/png');s.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});return url};
window.ready=true;
