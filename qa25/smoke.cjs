const {chromium}=require('playwright-core'),fs=require('fs'),crypto=require('crypto')
const m=require('./manifest.json'),live=!!process.env.LIVE,base=live?'https://fen.tavukcu.cc/':'http://127.0.0.1:8051/'
const keys=[...new Set(Object.keys(m).map(x=>x.split('/')[0]))]
function sha(b){return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}
async function pool(items,fn,limit=3){const q=[...items];await Promise.all(Array.from({length:limit},async()=>{while(q.length)await fn(q.shift())}))}
;(async()=>{
 const verified=[],bad=[],results={}
 await pool(Object.keys(m),async path=>{
 try{const u=base+path+'?v=120&qa='+Date.now(),r=await fetch(u,{signal:AbortSignal.timeout(15000)})
 const got=sha(Buffer.from(await r.arrayBuffer()))
 if(r.ok&&got===m[path][1])verified.push(path);else bad.push([path,r.status,got])}catch(e){bad.push([path,e.message])}
 },4)
 console.log('FILES25',JSON.stringify({verified:verified.length,bad}))
 const browser=await chromium.launch({channel:'chrome'})
 try{
 await pool(keys,async k=>{
 const r=results[k]={errors:[]},p=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true,locale:'tr-TR'})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>r.errors.push(e.message.slice(0,130)))
 p.on('response',x=>{if(x.status()>=400&&!x.url().endsWith('favicon.ico'))r.errors.push(x.status()+' '+x.url().slice(0,100))})
 try{
 const url=base+'?v=120#deney/'+k
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:20000})
 const box=p.locator('#demo118[open]'),sim=p.frameLocator('#sim'),hold=sim.locator('#twinHold')
 await box.waitFor()
 const frame=box.locator('iframe')
 await frame.waitFor()
 r.guide=(await frame.getAttribute('src')).includes(k+'/index.html')
 await p.waitForTimeout(580)
 await p.keyboard.press('Escape')
 if(await box.isVisible())await p.evaluate(()=>window.twinGuide.close())
 await hold.waitFor()
 await hold.tap()
 r.first=(await hold.innerText())==='İki an'
 await p.evaluate(()=>window.sadeHost.how())
 await box.waitFor()
 await p.evaluate(()=>window.twinGuide.close())
 r.kept=(await hold.innerText())==='İki an'
 r.link=p.url().endsWith('#deney/'+k)
 }catch(e){r.failure=e.message.slice(0,210)}
 finally{console.log('SMOKE25 '+k+' '+JSON.stringify(r));await p.close()}
 })
 }finally{await browser.close()}
 fs.mkdirSync('results',{recursive:true});fs.writeFileSync('results/smoke.json',JSON.stringify({base,verified,bad,results},null,1))
 if(bad.length||Object.values(results).some(r=>r.failure||!r.first||!r.kept||!r.link||!r.guide||r.errors.length))process.exitCode=1
})()