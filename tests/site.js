// サイト版（dist/）の確認：ファイルの読み込み漏れ・テスト版の切り替え・オフライン・1ファイル版と同じ見た目か
// node tests/site.js（先に node tools/build.js）
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const DIST=path.join(__dirname,'../dist'),ONE=path.join(__dirname,'../build/single/taskarium.html'),OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.otf':'font/otf','.webmanifest':'application/manifest+json'};
let fails=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fails++};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(DIST,p);
  if(!f.startsWith(DIST)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}/`;
 const b=await chromium.launch();
 const open=async(ctx,url)=>{const p=await ctx.newPage();const bad=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
  p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});p.on('requestfailed',r=>{if(!/fonts\.g/.test(r.url()))bad.push('failed '+r.url())});
  await p.route('**/fonts.g*/**',r=>r.abort());await p.goto(url);await p.waitForTimeout(500);return {p,bad,errs}};
 const start=async p=>{await p.click('.title');await p.click('button[data-genre=work]');await p.waitForTimeout(400)};
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 {const {p,bad,errs}=await open(ctx,base);await start(p);
  ok(!bad.length,'読み込めないファイルがない '+bad.slice(0,3).join(' '));ok(!errs.length,'エラーがない '+errs.slice(0,2).join(' '));
  ok(await p.evaluate(()=>BUILD)==='fresh','index.html は通常版');
  const sw=await p.evaluate(()=>navigator.serviceWorker.ready.then(r=>!!r.active)).catch(()=>false);ok(sw,'オフライン用の仕組みが動く');
  const man=await p.evaluate(async()=>{const h=document.querySelector('link[rel=manifest]').href;const j=await (await fetch(h)).json();return j.icons.length&&j.start_url});ok(man==='./','ホーム画面に追加する設定');
  await p.evaluate(()=>{S.tasks.push(normTask({title:'オフライン確認',plannedDate:todayS(),mins:30},S.genre));save();window.__flushSave&&__flushSave()});
  await p.screenshot({path:OUT+'/site_home.png'});
  await ctx.setOffline(true);await p.reload();await p.waitForTimeout(600);await p.click('.title').catch(()=>{});await p.waitForTimeout(300);
  ok((await p.locator('#main').innerText().catch(()=>'')).includes('オフライン確認'),'電波がなくても開ける（保存も残る）');await ctx.setOffline(false);await p.close()}
 for(const [f,want] of [['lv8000.html','lv8000'],['max.html','max']]){const c2=await b.newContext({viewport:{width:390,height:844}});const {p,bad,errs}=await open(c2,base+f);
  ok(await p.evaluate(()=>BUILD)===want&&!bad.length&&!errs.length,f+' はテスト版（'+want+'）で開く');
  ok(await p.evaluate(()=>KEY)!=='sodateru-v1',f+' は通常版と別の保存先');await c2.close()}
 // 1ファイル版と同じ見た目か（水槽は魚の位置や飾りが毎回ちがうので隠して比べる）
 const shot=async url=>{const c3=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const {p}=await open(c3,url);
  await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});await start(p);
  await p.evaluate(()=>{S.tasks=[];S.game.idleAt=Date.now();go('today')});await p.addStyleTag({content:'.hscene{visibility:hidden!important}'});await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});await p.waitForTimeout(800);
  const buf=await p.screenshot();await c3.close();return buf};
 const A=await shot(base),B=await shot('file://'+ONE);fs.writeFileSync(OUT+'/cmp_site.png',A);fs.writeFileSync(OUT+'/cmp_single.png',B);
 const diff=await (await b.newPage()).evaluate(async([a,b])=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});const [x,y]=await Promise.all([ld(a),ld(b)]);
  const c=document.createElement('canvas');c.width=x.width;c.height=x.height;const g=c.getContext('2d');g.drawImage(x,0,0);const d1=g.getImageData(0,0,c.width,c.height).data;g.clearRect(0,0,c.width,c.height);g.drawImage(y,0,0);const d2=g.getImageData(0,0,c.width,c.height).data;
  let n=0;for(let i=0;i<d1.length;i+=4)if(Math.abs(d1[i]-d2[i])+Math.abs(d1[i+1]-d2[i+1])+Math.abs(d1[i+2]-d2[i+2])>30)n++;return n/(d1.length/4)},[A.toString('base64'),B.toString('base64')]);
 ok(diff<.01,'サイト版と1ファイル版の見た目の差 '+(diff*100).toFixed(2)+'%');
 await b.close();srv.close();console.log('fails',fails);process.exit(fails?1:0)})().catch(e=>{console.log('X',e);process.exit(1)});
