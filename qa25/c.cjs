'use strict'

// The header actions have a visible copy in the open shadow root.
// Controls retained in each experiment's footer are used directly.
const rail=(p,id)=>p.locator('twin-rail [data-for="'+id+'"]')
const press=(p,id)=>rail(p,id).click()
const click=(p,id)=>p.locator('footer #'+id).click()
const idle=async()=>{}
async function adjust(control,n){
 await control.waitFor({state:'visible'})
 await control.evaluate((el,value)=>{
  el.value=String(value)
  for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}))
  if(Number(el.value)!==value)throw Error('Değer uygulanamadı '+value)
 },n)
}
function number(text){
 const value=text.replace(/−/g,'-').match(/-?\d+(?:[.,]\d+)?/)
 if(!value)throw Error('Okuma yok '+text)
 return Number(value[0].replace(',','.'))
}
const readNumber=async(p,sel)=>number(await p.locator(sel).textContent())
const until=async(p,fn)=>{await p.waitForFunction(fn,null,{timeout:9000})}

module.exports={
 mercek:{
  inputs:[20,40,30],fixed:'İnce kenarlı mercek, 20 cm odak, 6 cm paralel demet, üç ışın. Perde uzaklığı cm.',tol:0.01,
  setup:p=>press(p,'rays'),
  step:(p,n)=>adjust(rail(p,'depth'),n),
  read:p=>readNumber(p,'#measureBeam'),
  expected:n=>6*Math.abs(20-n)/20
 },
 ses:{
  inputs:[0,2,1],fixed:'Tek panel, aynı frekans ve 100 birim kaynak. Düz taş, sünger ve pürüzlü taş için temsili yüzdeler.',tol:0.01,
  setup:idle,
  step:async(p,n)=>{
   await click(p,'s'+n)
   await click(p,'send')
   await until(p,()=>!document.querySelector('#take').disabled)
  },
  read:async p=>{
   const [r,a,t]=await Promise.all(['#r','#a','#t'].map(sel=>readNumber(p,sel)))
   if(Math.abs(r+a+t-100)>0.01)throw Error('Enerji toplamı '+(r+a+t))
   return r
  },
  expected:n=>100-[10,18,52][n]-[6,6,40][n]
 },
 tepkime:{
  inputs:[0,1,2],fixed:'1 ölçek, başlangıç 250 g. Kapalı, açık, açık ve gaz torbası kefede. Temsili gaz kütlesi 0,4 g.',tol:0.01,
  setup:p=>press(p,'mass'),
  step:async(p,n)=>{
   await click(p,n?'vent':'closed')
   if(await readNumber(p,'#screen')!==250)throw Error('Başlangıç kütlesi değişti')
   await click(p,'action')
   await until(p,()=>document.querySelector('#action').textContent==='Yeniden kur')
   if(n===2)await press(p,'bag')
  },
  read:async p=>{
   const end=await readNumber(p,'#end'),gas=await readNumber(p,'#lost')
   if(Math.abs(end+gas-250)>0.01)throw Error('Gaz dahil toplam kütle değişti')
   return readNumber(p,'#screen')
  },
  expected:n=>n===1?249.6:250
 },
 sogurma:{
  inputs:['Siyah','Beyaz','Mavi'],fixed:'Güneşli, gölgesiz, 20 °C başlangıç, 15 dk, B beyaz. A sıcaklığı °C.',tol:0.051,
  setup:idle,
  step:async(p,n)=>{
   await press(p,'reset')
   await p.locator('twin-rail button[aria-label="A · '+n+'"]').click()
   for(let i=0;i<3;i++)await click(p,'skip')
  },
  read:async p=>{
   if(Math.abs(await readNumber(p,'#temp1')-(20+3.96*(1-Math.exp(-15/17))))>0.051)throw Error('Kontrol kabı değişti')
   return readNumber(p,'#temp0')
  },
  expected:n=>20+22*({Siyah:0.92,Beyaz:0.18,Mavi:0.55})[n]*(1-Math.exp(-15/17))
 },
 genlesme:{
  inputs:[20,140,80],fixed:'50 mm pirinç halka, 20 °C’de 50,06 mm çelik küre. Halka sıcaklığı °C, çap farkı mm.',tol:0.00051,
  setup:idle,
  step:async(p,n)=>{
   await adjust(p.locator('footer #temp'),n)
   await click(p,'run')
   await until(p,()=>!document.querySelector('#take').disabled)
  },
  read:async p=>{
   const delta=number((await p.locator('#numbers').textContent()).split('Çap farkı ')[1])
   const y=Number(await p.locator('#ball').getAttribute('cy'))
   if((delta>0)!==(y>0))throw Error('Küre konumu ile çap farkı tutarsız')
   return delta
  },
  expected:n=>0.00095*(n-20)-0.06
 },
 buz:{
  inputs:[1,5,3],fixed:'25 g buz, 250 W, 1 atm. Erime başlangıcı, sonu ve ortasında sıvı su (g).',tol:0.001,
  setup:idle,
  step:async(p,n)=>{
   await press(p,'reset')
   for(let i=0;i<n;i++)await click(p,'stop')
  },
  read:async p=>{
   const amounts=(await p.locator('#amounts').textContent()).split(' · ').map(number)
   if(await readNumber(p,'#temp')!==0||amounts[0]+amounts[1]!==25||amounts[2]!==0)throw Error('Erime sıcaklığı veya toplam kütle değişti')
   return amounts[1]
  },
  expected:n=>25*(n-1)/4
 },
 kutle:{
  inputs:[0,2,1],fixed:'Dinamometrede aynı 2 kg Ay taşı. Ekvator, Ay ve kutup. Ağırlık N.',tol:0.005,
  setup:p=>press(p,'dyn'),
  step:(p,n)=>press(p,'p'+n),
  read:p=>readNumber(p,'#fineNumber'),
  expected:n=>2*[9.78,9.83,1.62][n]
 },
 isin:{
  inputs:[0,2,0.6],fixed:'Fener açık, delik çapı 2 cm, A/B/C aynı hizada. İlk karttaki düşey sapma cm.',tol:0,
  setup:async p=>{
   for(let i=0;i<7;i++)await p.locator('.bar #a1').click()
   await click(p,'show')
  },
  step:(p,n)=>adjust(p.locator('footer #aim'),n),
  read:async p=>(await p.locator('#status').textContent()).trim(),
  expected:n=>{
   for(let i=1;i<=3;i++)if(Math.abs(i*n)>=1)return 'Demet '+ 'ABC'[i-1]+' kartında durdu.'
   return 'Demet ekrana ulaştı.'
  }
 },
 ayirac:{
  inputs:[0,2,1],fixed:'Serbest deneyde mor lahana özütü, taze sirke, sabun çözeltisi ve saf su. Temsili renkler.',tol:0,
  setup:p=>press(p,'0'),
  step:async(p,n)=>{
   if(await p.locator('#slots .res strong').count())await press(p,'undo')
   await p.locator('#tools [data-drag="tool"][data-idx="0"]').click()
   await p.locator('twin-rail button[aria-label^="'+ 'ABC'[n]+' · "]').click()
   await p.locator('#slots .slot.active .res strong').waitFor({state:'attached'})
  },
  read:async p=>(await p.locator('#slots .slot.active .res strong').textContent()).trim(),
  expected:n=>['Pembe','Mor','Mavi-yeşil'][n]
 }
}
