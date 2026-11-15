// ランダムに押し続けて、状態の矛盾（マイナス・NaN・上限超え）と表示の異常を探す
const {chromium}=require('playwright');const fs=require('fs');const file=process.argv[2]||require('path').join(__dirname,'../build/single/taskarium.html');const STEPS=+(process.argv[3]||500);const SEED=+(process.argv[4]||1);
let x=SEED;const R=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:800},hasTouch:true,isMobile:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));p.on('dialog',d=>d.dismiss());p.setDefaultTimeout(1200);
await p.route('**/fonts.g*/**',r=>r.abort());await p.goto('file://'+file);await p.waitForTimeout(500);await p.click('.title').catch(()=>{});if(await p.locator('button[data-genre=work]').count())await p.locator('button[data-genre=work]').click();await p.waitForTimeout(200);
await p.evaluate(()=>{window.__PGALL=1});
const found=new Map();const add=(m,step,trail)=>{const k=m.replace(/\d+(\.\d+)?/g,'#');if(!found.has(k)){found.set(k,{m,step,trail:trail.slice(-6).join(' > ')});console.log('  FOUND',m,'@',step,'|',trail.slice(-6).join(' > '))}};
const check=()=>p.evaluate(()=>{const o=[],g=S.game;if(!g)return o;const neg=(n,v)=>{if(typeof v!=='number'||!isFinite(v))o.push(`NaN ${n}=${v}`);else if(v<0)o.push(`NEG ${n}=${v}`)};
 ['coins','crystals','heavy','ore','pity'].forEach(k=>neg(k,g[k]||0));neg('totalXP',S.totalXP);if(g.aff<0||g.aff>100)o.push('aff '+g.aff);
 if(g.viv){if(!(g.viv.moist>=0&&g.viv.moist<=100))o.push('moist '+g.viv.moist);neg('drops',g.viv.drops);if(g.room.length>vivCap())o.push(`ROOM ${g.room.length}>${vivCap()}`);
  const cnt={};g.room.forEach(it=>cnt[it.key]=(cnt[it.key]||0)+1);Object.keys(cnt).forEach(k=>{if(cnt[k]>(g.furn[k]||0))o.push(`PLACED>OWN ${k} ${cnt[k]}>${g.furn[k]||0}`)});['tank','light','soil','water'].forEach(k=>{if(!(g.furn[g.viv[k]]>0))o.push('VIV not owned '+k+' '+g.viv[k])})}
 for(const t of ['mats','bag','furn','orns'])Object.entries(g[t]||{}).forEach(([k,v])=>neg(t+'.'+k,v));
 (g.items||[]).forEach(it=>{if(!ITEMS[it.key])o.push('ITEM? '+it.key);if(!(it.lv>=0&&it.lv<=MAX_ENH))o.push('lv '+it.lv);if(it.star!=null&&!(it.star>=0&&it.star<=5))o.push('star '+it.star);(it.orn||[]).forEach(q=>{if(!ORNS[q])o.push('ORN? '+q)})});
 Object.entries(g.equip||{}).forEach(([sl,id])=>{if(id&&!g.items.some(i=>i.id===id))o.push('EQUIP dangling '+sl)});
 const ids=new Set();(g.items||[]).forEach(i=>{if(ids.has(i.id))o.push('DUP item id');ids.add(i.id)});
 if(g.raid&&!(g.raid.hp>=0&&g.raid.hp<=g.raid.maxHp))o.push(`raid hp ${g.raid.hp}/${g.raid.maxHp}`);
 const t=(document.querySelector('#main')?.innerText||'')+(document.querySelector('#modalRoot')?.innerText||'');const m=t.match(/.{0,20}(NaN|undefined|Infinity|\[object).{0,20}/);if(m)o.push('TEXT '+m[0].replace(/\n/g,' '));
 const n=t.match(/.{0,12}-\d[\d.,]*%.{0,8}/);if(n)o.push('NEG% '+n[0].replace(/\n/g,' '));
 return o});
const trail=[];const T0=Date.now();
for(let i=0;i<STEPS;i++){
 if(i%60===0){await p.evaluate(k=>{const T=[()=>go('today'),()=>{palTab='care';go('pal')},()=>{palTab='battle';go('pal')},()=>{palTab='equip';go('pal')},()=>{palTab='room';go('pal')},()=>{palTab='shop';go('pal')},()=>go('cal'),()=>go('habits')];closeModal();T[k%T.length]()},Math.floor(R()*8)).catch(()=>{})}
 const els=p.locator('#modalRoot button:visible:not([disabled]),#main button:visible:not([disabled]),#main [data-rf]:visible,nav button:visible,#main select:visible');const n=await els.count();if(!n){await p.evaluate(()=>{closeModal();go('today')});continue}
 const el=els.nth(Math.floor(R()*n));const name=((await el.getAttribute('aria-label').catch(()=>''))||(await el.innerText().catch(()=>''))).slice(0,14).replace(/\n/g,' ');
 if(/リセット|削除|キー|保存|通知を|ブラウザ/.test(name)){continue}
 trail.push(name);
 try{const tag=await el.evaluate(e=>e.tagName);if(tag==='SELECT'){const opts=await el.locator('option').count();await el.selectOption({index:Math.floor(R()*opts)})}else await el.tap({timeout:400})}catch(e){}
 await p.waitForTimeout(25);if(i%100===0)console.log('step',i,Date.now()-T0);
 if(i%3===0){(await check()).forEach(m=>add(m,i,trail))}
}
(await check()).forEach(m=>add(m,STEPS,trail));
console.log('FILE',file.split('/').pop(),'seed',SEED,'steps',STEPS,'errors',[...new Set(errs)].slice(0,8));await b.close()})().catch(e=>{console.log('X',String(e).slice(0,300));process.exit(1)});
