import * as T from 'three';
import {RoomEnvironment} from '/addons/environments/RoomEnvironment.js';
const C=document.getElementById('c');const r=new T.WebGLRenderer({canvas:C,antialias:true,preserveDrawingBuffer:true});r.setSize(1056,900);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const s=new T.Scene();s.background=new T.Color('#e8e2d8');s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.55;
const box=(w,h,d,c,x,y,z,o={})=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:o.r??.6,metalness:o.m??0,emissive:o.e??0,emissiveIntensity:o.ei??1}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;s.add(m);return m};
box(30,12,.2,'#f1ebe0',0,3,-5);box(30,12,.2,'#e4dccd',-9,3,0).rotation.y=1.57;
// 窓
box(3.4,4,.1,'#ffffff',-4.6,4.2,-4.85,{e:'#fff8e8',ei:1.3});box(.12,4,.12,'#a8967a',-4.6,4.2,-4.75);box(3.4,.12,.12,'#a8967a',-4.6,4.2,-4.75);
// 棚と小物
box(5,.14,.8,'#a0703f',4.4,4.2,-4.5);[['#d9604a',.5,.8,2.8],['#3c70d0',.42,1,3.5],['#f2c23a',.5,.7,4.2],['#3fa55c',.6,.5,5.2],['#efe8d4',.5,.9,6]].forEach(([c,w,h,x])=>box(w,h,.5,c,x,4.27+h/2,-4.5));
box(5,.14,.8,'#a0703f',4.4,2.4,-4.5);[['#7a5ad9',.7,.6,3],['#ef9a3a',.5,.8,4.2],['#d8e0e4',.9,.5,5.4]].forEach(([c,w,h,x])=>box(w,h,.5,c,x,2.47+h/2,-4.5));
// 机
const WOOD=['#b98a56','#c0935e','#ae8050','#b8895a','#c49a68','#a97c4c'];for(let i=0;i<9;i++)box(2.4,.28,9,WOOD[i%6],-9.6+i*2.41,0,0.5,{r:.42});
box(21.8,.5,.3,'#8a6238',0,-.3,5.1);
const d=new T.DirectionalLight(0xfff0dc,2.3);d.position.set(-5,9,6);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.radius=8;const sc=d.shadow.camera;sc.left=sc.bottom=-13;sc.right=sc.top=13;sc.far=40;s.add(d);
const cam=new T.PerspectiveCamera(26,1056/900,.1,100);cam.position.set(0,5.6,15);cam.lookAt(0,2.1,0);r.render(s,cam);window.url=C.toDataURL('image/png');window.ready=true;
