const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const B=path.join(__dirname,'node_modules/three');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:700,height:560}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://x/**',r=>{const u=new URL(r.request().url()).pathname;if(u==='/')return r.fulfill({status:200,contentType:'text/html',body:`<!doctype html><body style="margin:0"><canvas id=c></canvas><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/s.js"></script>`});
 if(u==='/s.js')return r.fulfill({status:200,contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'frame10_scene.js'))});
 if(u.startsWith('/addons/'))return r.fulfill({status:200,contentType:'text/javascript',body:fs.readFileSync(path.join(B,'examples/jsm',u.slice(8)))});
 return r.fulfill({status:200,contentType:'text/javascript',body:fs.readFileSync(path.join(B,'build',u.slice(1)))})});
await p.goto('http://x/');await p.waitForFunction(()=>window.ready,{timeout:60000});
const ks=await p.evaluate(()=>window.KEYS);const sp=await p.evaluate(()=>window.specs());fs.mkdirSync('frames10',{recursive:true});fs.mkdirSync('crests10',{recursive:true});const only=process.env.ONLY?process.env.ONLY.split(','):null;
for(const k of ks){if(only&&!only.includes(k))continue;const d=await p.evaluate(k=>window.shot(k,false),k);fs.writeFileSync(`frames10/${k}.png`,Buffer.from(d.split(',')[1],'base64'));if(sp[k].cr){const e=await p.evaluate(k=>window.shot(k,true),k);fs.writeFileSync(`crests10/${k}.png`,Buffer.from(e.split(',')[1],'base64'))}}
fs.writeFileSync('tank_fr10.json',JSON.stringify(sp));console.log('ok');await b.close()})().catch(e=>{console.error(String(e).slice(0,400));process.exit(1)});
