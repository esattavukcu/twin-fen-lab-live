'use strict'
const g=id=>document.getElementById(id),txt=(id,t)=>g(id).textContent=t,el=t=>document.createElement(t)
const num=n=>Number(n.toFixed(1)).toLocaleString('tr-TR'),pressed=(id,a)=>g(id).setAttribute('aria-pressed',a)
function read(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{txt('tip','Bu tarayıcı yalnızca geçici kayıt tutuyor.')}}
const panels=Ses.surfaces,key='twin-ses-layers87',memo=read(key+'-note')
let state=Ses.start(),half=0,seen=false,rows=read(key),selected=[],playing=0,muted=false,ctx=null,osc=null
g('note').value=typeof memo==='string'?memo:''
g('note').oninput=()=>save(key+'-note',g('note').value)
const title=s=>s.ratio===100?panels[s.one].name:'Önde '+panels[s.one].name+' · Arkada '+panels[s.two].name
function silence(){if(osc){try{osc.stop()}catch{}osc=null}}
function sound(E){
 if(muted||!E)return
 silence()
 try{
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended')ctx.resume().catch(()=>txt('tip','Tarayıcı sesi başlatamadı. Grafikten devam edebilirsin.'))
  const start=ctx.currentTime+.02,amp=Ses.amplitude(E)
  osc=ctx.createOscillator();osc.type='sine';osc.frequency.value=440
  const gain=ctx.createGain()
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(amp,start+.04)
  gain.gain.setValueAtTime(amp,start+.37);gain.gain.linearRampToValueAtTime(0,start+.45)
  osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.47)
 }catch{txt('tip','Tarayıcı ses çalamıyor. Enerji paylarını ekrandan karşılaştır.')}
}
let side=0,sequence=0,compared=false,pairReady=false
const adjacent=read(key+'-neighbor')
g('adjacent').value=typeof adjacent==='string'?adjacent:''
g('adjacent').oninput=()=>save(key+'-neighbor',g('adjacent').value)
g('listenRoom').onclick=()=>{side=(side+1)%3;display()}
const briefs=[
 ['Konuşma odası','Yansıma en çok %30, iletim en çok %25.',([r,a,t])=>r<=30&&t<=25],
 ['Yankı galerisi','Yansıma en az %70, iletim en çok %10.',([r,a,t])=>r>=70&&t<=10],
 ['Sesli geçit','İletim en az %50, yansıma en çok %20.',([r,a,t])=>t>=50&&r<=20]
]
g('venue').onclick=()=>{
 state.brief=((state.brief||0)+1)%briefs.length
 display()
}
function display(){
 txt('listenRoom',['İçeriyi incele','Komşuyu aç','İkisini göster'][side])
 const gauges=['r','a','t'].map(k=>g(k).parentNode?.parentNode)
 if(gauges.every(Boolean))gauges.forEach((e,i)=>e.classList.toggle('masked',side===1&&i!==0||side===2&&i!==2))
 const {parts,energy}=Ses.read(state),mix=state.ratio!==100
 for(let i=0;i<3;i++){
  const p=parts[i];txt(['r','a','t'][i],seen?'%'+num(p):'—')
  g('bar'+i).style.width=(seen?p:0)+'%';txt('amt'+i,seen?num(energy[i])+' birim':'Ölçülmedi')
  g('listen'+i).disabled=muted||!!playing||(i>0&&!seen)
 }
 g('take').disabled=!seen||!!playing
 txt('take',seen&&swap11?'İki sırayı kaydet':'Ölçümü al')
 g('compare').hidden=false;g('compare').disabled=!!playing
 txt('compare',mix?'Katmanları ters çevir':'Taş ve süngeri karşılaştır')
 for(const [id,key,label] of [['returning',0,'← Geri dönen'],['passing',2,'Komşuya →']]){
  g(id).hidden=!seen&&!sequence
  txt(id,label+(seen?' %'+num(parts[key]):''))
 }
 g('results').hidden=mix||!compared
 txt('results',[0,2,...(state.one===3&&seen?[3]:[])].map(i=>panels[i].name+'  ← %'+panels[i].r+'   → %'+panels[i].t).join('\n'))
 g('west').hidden=mix&&state.ratio<30;g('east').hidden=mix&&state.ratio>70
 txt('west',mix?'Önde · '+panels[state.one].name:'')
 txt('east',mix?'Arkada · '+panels[state.two].name:'')
 for(const [id,k] of [['part1',0],['part2',1]])g(id).setAttribute('aria-label',mix?g(k?'east':'west').textContent:title(state))
 const [name,target,pass]=briefs[state.brief||0]
 const rule=['Geri dönen sesi ve komşuya giden sesi azalt. ','Sesin çoğunu odaya geri gönder. ','Komşuya daha çok ses ulaştır. '][state.brief||0]+target
 g('venue').hidden=!mix;txt('venue',name+' ↻')
 txt('feedback',!mix?'Örnek enerji payları · Ses yüksekliğini göstermez.':!seen?rule:pass(parts)?'Her iki hedefe ulaştın. '+rule:'Tekrar dene. '+rule)
 txt('count',rows.length);txt('send',playing?'Durdur':'Ses gönder');g('speaker').setAttribute('aria-label',playing?'Durdur':'Ses gönder')
}
let swap11=null
function prepare(tip){
 swap11=null
 if(state.ratio!==100||![2,3].includes(state.one))compared=false;pairReady=false;sequence=0;cancelAnimationFrame(playing);playing=0;silence();seen=false;g('waves').replaceChildren()
 const mix=state.ratio!==100;pressed('test',!mix);pressed('design',mix);g('mix').hidden=!mix
 g('ratio').value=state.ratio;txt('mixTitle','Sol %'+state.ratio+' · Sağ %'+(100-state.ratio))
 g('sample1').src=panels[state.one].file+'.webp';g('sample2').src=panels[state.two].file+'.webp'
 g('part1').style.width=state.ratio+'%';g('part2').style.width=(100-state.ratio)+'%';g('part2').hidden=!mix
 txt('power','Kaynak · '+state.power+' birim');txt('surface',title(state))
 txt('tip',tip||(!mix&&compared&&state.one===3?'Ses gönder. Komşuya geçen payı süngerle karşılaştır.':mix?'Ses önce ön katmana, sonra arka katmana ulaşır.':'Taş ve süngeri karşılaştır. Hangisinden daha çok ses geri döner?'))
 highlight();display()
}
function highlight(){
 const mix=state.ratio!==100
 pressed('part1',mix&&!half);pressed('part2',mix&&!!half)
 for(let i=0;i<4;i++)pressed('s'+i,(half?state.two:state.one)===i)
}
function path(d,color,width,opacity){
 const e=document.createElementNS('http://www.w3.org/2000/svg','path')
 for(const [k,v] of Object.entries({d,stroke:color,'stroke-width':width,fill:'none',opacity,'stroke-linecap':'round'}))e.setAttribute(k,v)
 g('waves').append(e)
}
function frame(p){
 g('waves').replaceChildren()
 const {energy}=Ses.read(state)
 function packet(x,sign,amount,color,t){
  if(t<0||t>1)return
  const r=70+32*t,h=sign*33
  path('M'+x+' '+(256-r)+'q'+h+' '+r+' 0 '+2*r,color,3+7*Math.sqrt(amount/200),.92)
 }
 for(let i=0;i<4;i++){
  const t=p*2.38-i*.125
  if(t>=0&&t<1)packet(266+204*t,1,state.power,'#fff6e6',t)
  else if(t>=1){packet(490-201*(t-1),-1,energy[0],'#ffda88',t-1);packet(732+288*(t-1),1,energy[2],'#64f6dc',t-1)}
 }
 if(p>.42&&p<.77){
  const amount=Math.sqrt(energy[1]/200)
  for(let i=0;i<6;i++)path('M'+(535+i*28)+' 306q-14 -24 0 -48t0 -48','#ff8d63',5+7*amount,amount*Math.sin((p-.42)/.35*Math.PI))
 }
}
function pairStep(i){
 state.one=i;half=0;state.ratio=100;side=0
 prepare();sequence=i===0?1:2;send()
}
g('compare').onclick=()=>{
 if(state.ratio!==100){
  if(state.one===state.two)return txt('tip','İki katman aynı. Önce birinin malzemesini değiştir.')
  const before=seen?Ses.read(state).parts:null
  const first=seen?{...state}:null
  const swap=state.one;state.one=state.two;state.two=swap;half=0
  prepare(before?'Önceki yansıma %'+num(before[0])+' · İletim %'+num(before[2])+'. Aynı kaynakla tekrar ses gönder.':'Ön ve arka yer değiştirdi. Ses gönder.')
  swap11=first
  return
 }
 compared=false;pairStep(0)
}
function send(){
 pairReady=false
 if(playing){prepare('Gönderim durdu. Yeni bir ses gönderebilirsin.');return}
 seen=false;let begin=null,echo=false
 txt('tip','Yavaşlatılmış gösterim · Beyaz iz kaynaktan gelen sestir.')
 if(sequence)txt('tip',sequence+'/2 · '+title(state)+' · Önce kaynak, sonra geri dönen ses')
 sound(state.power)
 function step(t){
  if(begin===null)begin=t
  const u=Math.min(1,(t-begin)/2350)
  frame(u)
  if(sequence&&u>=.46&&!echo){
   echo=true;sound(Ses.read(state).energy[0])
   txt('tip',title(state)+' · Geri dönen enerji %'+num(Ses.read(state).parts[0]))
  }
  if(u<1)playing=requestAnimationFrame(step)
  else if(sequence===1){playing=0;pairStep(2)}
  else if(sequence===2){playing=0;seen=true;sequence=0;compared=true;pairReady=true;display();txt('tip','Şimdi ince kumaşı seçip ses gönder. Komşuya süngerden fazla ses geçer mi?')}
  else{playing=0;seen=true;txt('tip',swap11?'İlk sıra · Yansıma %'+num(Ses.read(swap11).parts[0])+' · İletim %'+num(Ses.read(swap11).parts[2])+'. İki sırayı kaydedebilirsin.':compared&&state.one===3&&state.ratio===100?'Kumaşta komşuya %76, süngerde %40 geçti. Soğurulan payları da karşılaştır.':'Sarı geri döndü, turuncu soğuruldu, yeşil karşıya geçti.');display()}
 }
 playing=requestAnimationFrame(step);display()
}
g('speaker').onclick=g('send').onclick=send
g('mute').onclick=()=>{muted=!muted;silence();txt('mute',muted?'Ses kapalı':'Ses açık');display()}
for(let i=0;i<3;i++)g('listen'+i).onclick=()=>{
 const e=Ses.read(state).energy
 txt('tip',['Kaynak · Gelen enerji','Yansıyan payı dinliyorsun.','İletilen payı dinliyorsun.'][i])
 sound([state.power,e[0],e[2]][i])
}
g('reset').onclick=()=>{state=Ses.start();compared=false;half=0;prepare()}
g('info').onclick=()=>g('guide').showModal()
g('test').onclick=()=>{state.ratio=100;half=0;prepare()}
g('design').onclick=()=>{state.ratio=50;half=0;prepare('Ses soldan gelir. İki katmanda aynı malzemeyi de deneyebilirsin.')}
g('ratio').oninput=()=>{state.ratio=+g('ratio').value;prepare()}
g('power').onclick=()=>{compared=false;state.power=state.power===200?50:state.power*2;prepare('Kaynak değişti. Enerji payları da değişecek mi?')}
for(let i=0;i<2;i++)g('part'+(i+1)).onclick=()=>{
 if(state.ratio===100){state.one=(state.one+1)%4;prepare();return}
 half=i;highlight();txt('tip',(half?'Arka':'Ön')+' taraf için bir yüzey seç.')
}
for(let i=0;i<4;i++)g('s'+i).onclick=()=>{state[half?'two':'one']=i;prepare()}
g('take').onclick=()=>{
 if(!seen)return
 const pair=pairReady&&compared&&state.one===2&&state.ratio===100
 const both=!!swap11
 if(both){
   const last=rows.at(-1)
   if(!last||!Ses.same(last,swap11)||last.power!==swap11.power)rows.push(swap11)
   swap11=null
 }
 if(pair)rows.push({...state,one:0})
 rows.push({...state})
 if(pair||both)selected=rows.slice(-2)
 else if(state.ratio!==100&&rows.length>=2&&rows.at(-2).one===state.two&&rows.at(-2).two===state.one&&rows.at(-2).ratio!==100)selected=rows.slice(-2)
 display();txt('tip',both?'İki katman sırası A ve B olarak defterde.':pair?'Taş ve sünger kaydedildi. Defterde iki satırı karşılaştır.':'Kaydedildi. Yalnızca bir koşulu değiştirip tekrar ölç.');save(key,rows)
}
function table(){
 g('guideOpen').hidden=!rows.length
 txt('guideBook',rows.length>1?'İki kaydı A ve B olarak seç. Eşit kaynak enerjisinde hangi yüzey daha fazla ses yansıttı?':rows.length?'İkinci yüzeyi seç, ses gönder ve ölçümü kaydet.':'Yüzey seç, ses gönder ve ölçümü kaydet.')
 const dest=g('rows');dest.replaceChildren()
 for(const o of [...rows].reverse()){
  const tr=el('tr'),i=selected.indexOf(o)
  function cell(v){const td=el('td');if(typeof v==='string')td.textContent=v;else td.append(v);tr.append(td)}
  function button(t,f){const b=el('button');b.textContent=t;b.onclick=f;return b}
  const b=button(['Seç','A','B'][i+1],()=>{if(i<0)selected=[...selected.slice(-1),o];else selected.splice(i,1);table()})
  b.setAttribute('aria-pressed',i>=0);cell(b)
  cell(button(title(o)+(o.ratio!==100?' · '+briefs[o.brief||0][0]:''),()=>{g('book').close();state={...o};compared=false;half=0;prepare('Kaydın geri geldi. Tekrar dinlemek için ses gönder.')}));cell(o.power+' birim')
  for(const p of Ses.read(o).parts)cell('%'+num(p))
  cell(button('Sil',()=>{rows=rows.filter(r=>r!==o);selected=selected.filter(r=>r!==o);save(key,rows);table();display()}));dest.append(tr)
 }
 txt('comparison',selected.length===2?Ses.compare(...selected):'')
 g('old').replaceChildren()
 for(const o of read('twin-lab-3-ses')){const p=el('p');p.textContent=['Eski model',o.params,o.observation,o.note].filter(Boolean).join(' · ');g('old').append(p)}
}
g('notes').onclick=()=>{table();g('book').showModal()}
prepare()

window.readPair11=()=>state.power+' birim · '+(seen?panels[state.one].name+(state.ratio===100?'':' + '+panels[state.two].name)+' · Yansıyan %'+num(Ses.read(state).parts[0])+' · Geçen %'+num(Ses.read(state).parts[2]):'Önce ses gönder')
