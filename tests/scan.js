// 全画面・全ボタンを押した先で、表示の異常（NaN・負の%・はみ出し等）と数値の不変条件を調べる
const {chromium}=require('playwright');const fs=require('fs');const file=process.argv[2]||require('path').join(__dirname,'../build/single/taskarium.html');const LIM=+(process.argv[3]||40);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:+(process.env.VW||390),height:+(process.env.VH||800)},hasTouch:true,isMobile:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.setDefaultTimeout(1500);
await p.route('http://sb.test/**',r=>{const u=new URL(r.request().url()).pathname;if(u==='/')return r.fulfill({status:200,contentType:'text/html',body:`<!doctype html><body style="margin:0"><iframe id=f sandbox="allow-scripts allow-same-origin" src="/app" style="border:0;width:100vw;height:100vh"></iframe>`});return r.fulfill({status:200,contentType:'text/html',body:fs.readFileSync(file)})});
await p.route(/^https:/,r=>r.abort());await p.goto('http://sb.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);const fr=p.frameLocator('#f'),fh=p.frames()[1];await fr.locator('.title').tap();if(await fr.locator('button[data-genre=work]').count())await fr.locator('button[data-genre=work]').tap();await p.waitForTimeout(250);
await fh.evaluate(()=>{window.__PGALL=1});
const snap=await fh.evaluate(()=>JSON.stringify(S));
// 数値の不変条件
const inv=await fh.evaluate(()=>{const out=[];const bad=(m)=>out.push(m);
 for(const L of [1,50,500,3000,8000,30000,1e5,1e6,1e8,9.9e9]){const G=gachaRates(L);let sum=0;for(const k in G){if(!(G[k]>=0))bad(`gacha L${L} ${k}=${G[k]}`);sum+=G[k]}if(Math.abs(sum-100)>.01)bad(`gacha L${L} sum=${sum}`)}
 try{const st=calcStats();for(const k in st)if(typeof st[k]==='number'&&!isFinite(st[k]))bad('stat '+k+'='+st[k])}catch(e){bad('calcStats '+e.message)}
 try{const fx=equipFx();for(const k in fx)if(typeof fx[k]==='number'&&(!isFinite(fx[k])||fx[k]<0))bad('fx '+k+'='+fx[k])}catch(e){bad('equipFx '+e.message)}
 try{const o=omP();if(!(o>=0&&o<1))bad('omP '+o)}catch(e){bad('omP '+e.message)}
 if(typeof BLV!=='undefined')try{for(const k of Object.keys(BLV)){const c=blvCost(k,1);if(!(c>=0)||!isFinite(c))bad('blvCost '+k+' '+c)}}catch(e){}
 return out});
const seen=new Map();const add=(v,m)=>{const k=m.replace(/\d+/g,'#');if(!seen.has(k))seen.set(k,v+' :: '+m)};
inv.forEach(m=>add('INV',m));
const scan=(v)=>fh.evaluate((v)=>{const out=[];const W=innerWidth;const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
 const roots=[document.querySelector('#modalRoot'),document.querySelector('#main'),document.querySelector('.top'),document.querySelector('header')].filter(Boolean);
 roots.forEach(R=>{const tw=document.createTreeWalker(R,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){const t=n.textContent.trim();if(!t)continue;const el=n.parentElement;if(!el||!vis(el))continue;
   if(/NaN|undefined|Infinity|\[object|\bnull\b/.test(t))out.push('TEXT '+t.slice(0,60));
   if(/(^|[^\w])-\d[\d.,]*\s*%/.test(t))out.push('NEG% '+t.slice(0,60));
   if(/\d\.?\d*e[+-]?\d/.test(t))out.push('EXP '+t.slice(0,60));
   if(/\d{13,}/.test(t.replace(/,/g,'')))out.push('LONGNUM '+t.slice(0,60));
   const m=t.match(/(\d[\d.,]*)\s*%/g);if(m)m.forEach(x=>{const q=parseFloat(x.replace(/,/g,''));if(q>100&&!/[+＋×]/.test(t))out.push('>100% '+t.slice(0,60))});
 }});
 roots.forEach(R=>R.querySelectorAll('*').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
   // 横スクロール容器の中は除外
   let sc=e.parentElement,inScroll=false;while(sc&&sc!==document.body){const o=getComputedStyle(sc).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'){inScroll=true;break}sc=sc.parentElement}
   if(!inScroll&&(r.right>W+1||r.left<-1)&&e.children.length===0&&e.textContent.trim())out.push('OFFSCREEN '+e.className+' '+e.textContent.trim().slice(0,30)+' '+Math.round(r.left)+'-'+Math.round(r.right));
   if(e.children.length===0&&e.textContent.trim()&&cs.overflow==='visible'&&cs.whiteSpace!=='normal'&&e.scrollWidth>e.clientWidth+2&&e.clientWidth>0)out.push('SPILL '+e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth);
   // 子が親の箱からはみ出す（ボタン・タイル）
   if(/btn|tile|good|chip|pill|tag|rar|num/.test(e.className)&&e.parentElement){const pr=e.parentElement.getBoundingClientRect();const po=getComputedStyle(e.parentElement).overflow;if(po==='visible'&&(r.right>pr.right+3||r.left<pr.left-3)&&pr.width>0&&!inScroll)out.push('OVERPARENT '+e.className+' '+e.textContent.trim().slice(0,24))}
 }));
 return [...new Set(out)]},v);
const views={today:"go('today')",cal:"go('cal')",calday:"calView='day';go('cal')",habits:"calView='month';go('habits')",focus:"go('focus')",settings:"go('settings')",care:"palTab='care';go('pal')",battle:"palTab='battle';dgnSel=null;go('pal')",live:"palTab='battle';dgnSel=S.game.raid?'live':null;go('pal')",equipHave:"dgnSel=null;palTab='equip';eqMode='have';go('pal')",roomDecor:"palTab='room';rTab='decor';go('pal')",roomTank:"palTab='room';rTab='tank';go('pal')",roomLight:"palTab='room';rTab='light';go('pal')",shopB:"palTab='shop';shopCat='ブースト';go('pal')",shopM:"palTab='shop';shopCat='素材';go('pal')",shopT:"palTab='shop';shopCat='育成';go('pal')",shopF:"palTab='shop';shopCat='餌';go('pal')",equipOrn:"dgnSel=null;palTab='equip';eqMode='orn';go('pal')",equipCraft:"dgnSel=null;palTab='equip';eqMode='craft';go('pal')",equipMats:"dgnSel=null;palTab='equip';eqMode='mats';go('pal')",add:"go('today');addSheet()"};
let n=0;
for(const [v,code] of Object.entries(views)){const reset=async()=>{await fh.evaluate(([s,code])=>{document.querySelectorAll('.gx,.tour').forEach(x=>x.remove());try{tourI=-1}catch(e){};try{jkDone=null}catch(e){}S=JSON.parse(s);S.timer=null;closeModal();try{eval(code)}catch(e){console.log('view',e.message)}},[snap,code])};
 await reset();await p.waitForTimeout(60);(await scan(v)).forEach(m=>add(v,m));
 const total=await fr.locator('#modalRoot button:visible,#main button:visible').count();const limit=Math.min(total,LIM);
 for(let i=0;i<limit;i++){await reset();const loc=fr.locator('#modalRoot button:visible,#main button:visible').nth(i);if(!(await loc.count()))continue;if(await loc.isDisabled().catch(()=>true))continue;const name=((await loc.getAttribute('aria-label').catch(()=>''))||(await loc.innerText().catch(()=>''))).slice(0,14).replace(/\n/g,' ');n++;try{await loc.tap({timeout:1200})}catch(e){continue}await p.waitForTimeout(70);(await scan(v+'>'+name)).forEach(m=>add(v+'>'+name,m))}}
console.log('FILE',file.split('/').pop(),'tapped',n,'errors',errs.length,[...new Set(errs)].slice(0,6));for(const [k,m] of seen)console.log(' ',m);await b.close()})().catch(e=>{console.log('X',String(e).slice(0,300));process.exit(1)});
