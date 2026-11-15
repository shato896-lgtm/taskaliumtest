const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SIZE=384,B=path.join(__dirname,'node_modules/three/build');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:SIZE,height:SIZE}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 const send=(r,f,t)=>r.fulfill({status:200,contentType:t,body:fs.readFileSync(f)});
 await p.route('http://x/**',r=>{const u=new URL(r.request().url()).pathname;
  if(u==='/')return r.fulfill({status:200,contentType:'text/html',body:`<!doctype html><body style="margin:0"><canvas id=c data-size="${SIZE}"></canvas><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/scene.js"></script>`});
  if(u==='/scene.js')return send(r,path.join(__dirname,'assets_scene.js'),'text/javascript');
  if(u==='/catalog.js'||u==='/org_cat.js')return send(r,path.join(__dirname,u.slice(1)),'text/javascript');
  if(u.startsWith('/addons/'))return send(r,path.join(__dirname,'node_modules/three/examples/jsm',u.slice(8)),'text/javascript');
  return send(r,path.join(B,u.slice(1)),'text/javascript');
 });
 await p.goto('http://x/');await p.waitForFunction(()=>window.ready,{timeout:60000});
 const OUT=process.env.OUT||'assets3';fs.mkdirSync(OUT,{recursive:true});
 let keys=await p.evaluate(()=>window.KEYS);if(process.env.ONLY)keys=process.env.ONLY.split(',');
 for(const k of keys){if(fs.existsSync(`${OUT}/${k}.png`))continue;const d=await p.evaluate(k=>window.shot(k),k);fs.writeFileSync(`${OUT}/${k}.png`,Buffer.from(d.split(',')[1],'base64'))}
 if(!process.env.ONLY)fs.writeFileSync(`${OUT}/keys.json`,JSON.stringify(keys));console.log(keys.length);await b.close();
})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)});
