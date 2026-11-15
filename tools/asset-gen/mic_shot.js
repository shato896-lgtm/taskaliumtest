const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SIZE=640,B=path.join(__dirname,'node_modules/three/build');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:SIZE,height:SIZE}});p.on('pageerror',e=>console.log('ERR',e.message));
 const send=(r,f,t)=>r.fulfill({status:200,contentType:t,body:fs.readFileSync(f)});
 await p.route('http://x/**',r=>{const u=new URL(r.request().url()).pathname;
  if(u==='/')return r.fulfill({status:200,contentType:'text/html',body:`<!doctype html><body style="margin:0"><canvas id=c data-size="${SIZE}"></canvas><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/s.js"></script>`});
  if(u==='/s.js')return send(r,path.join(__dirname,'mic_scene.js'),'text/javascript');
  if(u.startsWith('/addons/'))return send(r,path.join(__dirname,'node_modules/three/examples/jsm',u.slice(8)),'text/javascript');
  return send(r,path.join(B,u.slice(1)),'text/javascript');
 });
 await p.goto('http://x/');await p.waitForFunction(()=>window.ready,{timeout:60000});
 for(const sp of ['work','study','growth','hobby'])for(const f of ['base','steady','focus','explorer','s3','s4','s5','s6','s7','s8'])for(const l of ['cilia','body','eyes']){const d=await p.evaluate(([a,c,e])=>window.shotM(a,c,e),[sp,f,l]);fs.writeFileSync(`mic/${sp}_${f}_${l}.png`,Buffer.from(d.split(',')[1],'base64'))}
 await b.close();console.log('ok');
})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)});
