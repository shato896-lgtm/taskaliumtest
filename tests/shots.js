const {chromium}=require('playwright');// 主な9画面のスクリーンショット。node tests/shots.js [1ファイル版のパス] [接頭辞]
const path=require('path'),fs=require('fs');const f=path.resolve(process.argv[2]||require('path').join(__dirname,'../build/single/taskarium.html')),pre=path.join(__dirname,'out',process.argv[3]||'s');fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});const q=await c.newPage();await q.route('**/fonts.g*/**',r=>r.abort());
await q.goto('file://'+f);await q.waitForTimeout(600);await q.click('.title').catch(()=>{});if(await q.locator('button[data-genre=work]').count())await q.locator('button[data-genre=work]').click();await q.waitForTimeout(300);
await q.evaluate(()=>{window.__PGALL=1});
const V=[['home',"go('today')"],['care',"palTab='care';go('pal')"],['battle',"palTab='battle';dgnSel=null;go('pal')"],['equip',"palTab='equip';go('pal')"],['room',"palTab='room';go('pal')"],['shop',"palTab='shop';shopCat='ガチャ';go('pal')"],['cal',"go('cal')"],['habits',"go('habits')"],['focus',"go('focus')"]];
let i=0;for(const [n,code] of V){await q.evaluate(c=>{closeModal();eval(c)},code);await q.waitForTimeout(250);await q.screenshot({path:`${pre}_${i++}_${n}.png`})}
await b.close()})();
