const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const B=path.join(__dirname,'node_modules/three/build');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:768,height:768}});p.on('pageerror',e=>console.log('ERR',e.message));
 const send=(r,f,t)=>r.fulfill({status:200,contentType:t,body:fs.readFileSync(f)});
 await p.route('http://x/**',r=>{const u=new URL(r.request().url()).pathname;
  if(u==='/')return r.fulfill({status:200,contentType:'text/html',body:`<!doctype html><body style="margin:0"><canvas id=c></canvas><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/furn_scene.js"></script>`});
  if(u.startsWith('/addons/'))return send(r,path.join(__dirname,'node_modules/three/examples/jsm',u.slice(8)),'text/javascript');
  if(u==='/furn_scene.js'||u==='/furn_cat.js')return send(r,path.join(__dirname,u.slice(1)),'text/javascript');
  return send(r,path.join(B,u.slice(1)),'text/javascript');
 });
 await p.goto('http://x/');await p.waitForFunction(()=>window.ready,{timeout:60000});
 const keys=await p.evaluate(()=>window.FK);let n=0;
 const OUT=process.env.OUT||'furn3';fs.mkdirSync(OUT,{recursive:true});for(const {k,kind} of (process.env.ONLY?keys.filter(x=>process.env.ONLY.split(',').includes(x.k)):keys))for(const v of (kind==='floor'?[0,2]:[0])){if(fs.existsSync(`${OUT}/${k}_${v}.png`))continue;const d=await p.evaluate(([k,v])=>window.shotF(k,v),[k,v]);fs.writeFileSync(`${OUT}/${k}_${v}.png`,Buffer.from(d.split(',')[1],'base64'));n++}
 console.log(keys.length,n);await b.close();
})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
