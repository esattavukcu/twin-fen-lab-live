const {chromium}=require('playwright-core'),fs=require('fs'),crypto=require('crypto'),sharp=require('sharp')
const tests={...require('./a.cjs'),...require('./b.cjs'),...require('./c.cjs')}
const manifest=require('./manifest.json'),base='http://127.0.0.1:8051/'
const keys=Object.keys(tests),results={}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
fs.mkdirSync('results',{recursive:true})
function sha(bytes){return crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')}
async function test(browser,k){
 const r=results[k]={steps:[],errors:[],images:[],tol:tests[k].tol??1e-5,fixed:tests[k].fixed,sha:manifest[k+'/index.html'][1]},t=tests[k]
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true,locale:'tr-TR'})
 page.setDefaultTimeout(4800)
 page.on('pageerror',e=>r.errors.push(e.message.slice(0,190)))
 page.on('response',a=>{if(a.status()>=400&&!a.url().endsWith('favicon.ico'))r.errors.push(a.status()+' '+a.url().slice(0,100))})
 await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
 async function shot(name,clean){
 const opts={type:'jpeg',quality:80,animations:'disabled',timeout:7000}
 if(clean)opts.style='body *,body *::before,body *::after{color:transparent!important;text-shadow:none!important;-webkit-text-fill-color:transparent!important}svg text{visibility:hidden!important}input,button,select,textarea,twin-rail,twin-corners{visibility:hidden!important}'
 const b=await page.screenshot(opts),f=k+'-'+name+'.jpg'
 fs.writeFileSync('results/'+f,b)
 const small=await sharp(b).resize(360).jpeg({quality:63}).toBuffer()
 r.images.push(f)
 console.log('PIC25 '+f+' '+small.toString('base64'))
 }
 try{
 const res=await page.goto(base+k+'/index.html?v=120',{waitUntil:'load'})
 if(sha(await res.body())!==r.sha)throw Error('version')
 await page.waitForTimeout(300)
 await t.setup?.(page)
 const [a,b,c]=t.inputs
 for(const [i,n] of [a,b,b,a,c].entries()){
 await t.step(page,n);await page.waitForTimeout(230)
 const got=await t.read(page),exp=t.expected(n)
 const label=await page.evaluate(()=>window.readPair11?.()??'')
 const ok=typeof exp==='number'?Math.abs(got-exp)<=(t.tol??1e-5)+1e-9:exp===got
 r.steps.push({n,got,exp,ok,label})
 if(i<2){await shot(i,false);await shot(i+'c',true)}
 }
 const hold=page.locator('#twinHold')
 await hold.tap({timeout:2700});r.tap=(await hold.innerText())==='İki an'
 await t.step(page,a);await page.waitForTimeout(180)
 const endLabel=await page.evaluate(()=>window.readPair11?.()??'')
 await hold.focus();await page.keyboard.press('Enter')
 const box=page.locator('#tw11 dialog[open]')
 await box.waitFor({state:'visible',timeout:2700})
 const tags=await box.locator('section small').allInnerTexts()
 r.record=[r.steps.at(-1).label,endLabel].every((x,i)=>x&&tags[i]?.includes(x))
 r.keys=tags.length===2;await page.waitForTimeout(660);await shot('pair',false)
 r.pixels=await box.locator('iframe').evaluateAll(frames=>frames.map(f=>Array.from(f.contentDocument.querySelectorAll('canvas')).filter(c=>c.clientWidth>50&&c.clientHeight>50).map(c=>{
 const probe=document.createElement('canvas');probe.width=80;probe.height=40
 const ctx=probe.getContext('2d');ctx.drawImage(c,0,0,80,40)
 try{return [c.id,ctx.getImageData(0,0,80,40).data.filter((v,i)=>i%4===3&&v>0).length]}catch{return [c.id,'external']}
 })))
 await box.locator('textarea').fill('İki ayrı gözlem')
 await box.getByText('Yorumumu sakla',{exact:true}).click()
 r.note=await box.locator('article').count()
 await box.getByText('İkinci anı koru',{exact:true}).click()
 r.retained=(await hold.innerText())==='İki an'
 await page.setViewportSize({width:1024,height:640})
 await page.waitForTimeout(260)
 await shot('small',false);r.layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,clip:document.documentElement.scrollHeight-innerHeight,broken:Array.from(document.images).filter(x=>x.getClientRects().length&&x.src&&!x.naturalWidth).length}))
 }catch(e){r.failure=e.message.slice(0,400);await shot('error',false).catch(()=>{})}
 finally{await page.close();console.log('ROW25 '+k+' '+JSON.stringify(r))}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const queue=keys.filter(k=>!process.env.ONLY||process.env.ONLY.split(',').includes(k))
 await Promise.all(Array.from({length:4},async()=>{while(queue.length)await test(browser,queue.shift())}))
 fs.writeFileSync('results/check.json',JSON.stringify(results,null,1))
 }finally{await browser.close()}
})()
