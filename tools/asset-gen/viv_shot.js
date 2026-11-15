const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const VO=process.env.VO||'viv2';fs.mkdirSync(VO,{recursive:true});const SIZE=1080,B=path.join(__dirname,'node_modules/three/build');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:SIZE,height:SIZE}});p.on('pageerror',e=>console.log('ERR',e.message));
 const send=(r,f,t)=>r.fulfill({status:200,contentType:t,body:fs.readFileSync(f)});
 await p.route('http://x/**',r=>{const u=new URL(r.request().url()).pathname;
  if(u==='/')return r.fulfill({status:200,contentType:'text/html',body:`<!doctype html><body style="margin:0"><canvas id=c data-size="${SIZE}"></canvas><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/s.js"></script>`});
  if(u==='/s.js')return send(r,path.join(__dirname,'viv_scene.js'),'text/javascript');
  if(u==='/viv_cat.js')return send(r,path.join(__dirname,'viv_cat.js'),'text/javascript');
  if(u.startsWith('/addons/'))return send(r,path.join(__dirname,'node_modules/three/examples/jsm',u.slice(8)),'text/javascript');
  return send(r,path.join(B,u.slice(1)),'text/javascript');
 });
 await p.goto('http://x/');await p.waitForFunction(()=>window.ready,{timeout:60000});
 let keys=await p.evaluate(()=>window.VK);if(process.env.ONLY)keys=process.env.ONLY.split(',');for(const k of keys){if(fs.existsSync(`${VO}/${k}.png`))continue;const d=await p.evaluate(a=>window.shotV(a),k);fs.writeFileSync(`${VO}/${k}.png`,Buffer.from(d.split(',')[1],'base64'))}console.log(keys.length);
 await b.close();console.log('ok');
})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)});
