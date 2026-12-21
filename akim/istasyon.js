'use strict'
const g=id=>document.getElementById(id),el=t=>document.createElement(t),txt=(id,v)=>g(id).textContent=v
const num=n=>Number(n.toFixed(4)).toLocaleString('tr-TR',{maximumFractionDigits:4})
const colors=['#1c7776','#b04916','#5f44b3'],keys=['#69f3d9','#ffcb83','#d3bfff']
const storage='twin-olcu-37'
function load(key){try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}}
let graphOpen=false,initialPair=null
let fault=null,round=0
const fixes=['a','v','switchOn']
const contact=()=>globalThis.temas?.([1120,.047,.1,0,260,'triangle'],[640,.055,.07,.05,250])
const finish=()=>globalThis.temas?.([587,.125,.095],[880,.20,.095,.11])
function restore(){
 if(!fault)return
 ;({d,sourceProbe,graphOpen,initialPair}=fault.before)
 fault=null
}
g('fault').onclick=()=>{
 if(secret)return
 if(fault&&!fault.done){txt('tip',({a:'Akım yolundaki boşluğa ampermetreyi tak.',v:'Ampul yanıyor. Ampulün iki ucuna voltmetreyi bağla.',switchOn:'İki alet de sıfır gösteriyor. Açık anahtarı kapat.'})[fault.broken]);return}
 const before=fault?.before||{d,sourceProbe,graphOpen,initialPair}
 const broken=fixes[round++%3]
 fault={before,broken,done:false}
 graphOpen=sourceProbe=false;initialPair=null
 d={...Ohm.initial(),r:before.d.r,n:before.d.src?2:before.d.n,[broken]:false}
 contact();refresh()
}
function inspectFault(){
 const live=Ohm.read(d)
 if(live.valid&&!fault.done){fault.done=true;finish()}
 const why={a:'Ampermetre seri bağlanınca akım yolu tamamlandı.',v:'Voltmetre paralel bağlandı. Ampulün ışığı değişmedi.',switchOn:'Anahtar kapanınca ampulden yeniden akım geçti.'}
 if(!fault.done){
  txt('explainA','Ampermetre akım yoluna seri bağlanır. Ekranında ne görüyorsun?')
  txt('explainV','Voltmetre ampulün iki ucuna paralel bağlanır. Bir değer okuyor musun?')
 }
 txt('question',fault.done?'Onardın! İki değeri karşılaştır.':'İki ekrandan da ölçüm alabilir misin?')
 txt('step',fault.done?why[fault.broken]:'Çizgi ölçüm yok demek. Sıfır ise bir ölçüm. Ampul yanıyor mu?')
 txt('tip',fault.done?'Şimdi '+num(live.A)+' A ve '+num(live.V)+' V ölçüyorsun.':'Anahtara, ampermetreye veya voltmetreye dokunarak onar.')
 txt('graph','Deneye dön');txt('repair',fault.done?'Yeni arıza':'İpucu')
 g('fault').dataset.done=fault.done?'yes':'no'
 for(const id of ['pins','undo','mystery','more','less','replace','r0','r1','r2','save','open'])g(id).disabled=true
 for(const id of ['gate','a','v'])g(id).disabled=fault.done
}
g('graph').onclick=()=>{if(fault)restore();else graphOpen=!graphOpen;contact();refresh()}
let d=Ohm.initial(),history=[],rows=load(storage),lines=new Set(),secret=null,previous=0,notes=load(storage+'-yorum')
g('comment').value=typeof notes==='string'?notes:''
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{txt('warning','Bu tarayıcı kayıtları yalnızca bu oturumda saklıyor.')}}
g('comment').oninput=()=>write(storage+'-yorum',g('comment').value)
const button=(label,fn)=>{let b=el('button');b.textContent=label;b.onclick=fn;return b}
function draw(){
 const panel=g('plot');panel.replaceChildren()
 function make(t,attrs,label){const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in attrs)e.setAttribute(k,attrs[k]);if(label!=null)e.textContent=label;panel.append(e)}
 function text(x,y,v,anchor='middle'){make('text',{x,y,'text-anchor':anchor,fill:'#11283c','font-size':14},v)}
 function line(x1,y1,x2,y2,stroke='#ccd7dc',width=1){make('line',{x1,y1,x2,y2,stroke,'stroke-width':width})}
 const sets=Ohm.R.map((_,i)=>Ohm.series(rows,i))
 const now=Ohm.read(d),probe=now.valid&&!sourceProbe
 const big=(probe&&now.V>6)||sets.flat().some(o=>Ohm.read(o.d).supply>6)
 const x=a=>41+a*300/(big?3:1.5),y=u=>211-u*174/(big?12:6)
 for(let i=0;i<=6;i++){
  const a=i*(big?.5:.25),u=i*(big?2:1)
  line(x(a),211,x(a),37);line(41,y(u),341,y(u));text(x(a),230,num(a));text(29,y(u)+5,num(u),'end')
 }
 text(13,21,'Gerilim U (V)','start');text(350,249,'Akım I (A)','end')
 line(41,37,41,211,'#152838',2);line(41,211,341,211,'#152838',2)
 g('keys').replaceChildren()
 for(const [i,items] of sets.entries()){
  const key=el('span');key.style.color=keys[i];key.textContent='● '+(i+1)+' · '+items.length+' nokta';g('keys').append(key)
  if(lines.has(i)&&Ohm.fit(items)){let last=Ohm.read(items.at(-1).d);line(x(0),y(0),x(last.A),y(last.V),colors[i],2.5)}
  for(const row of items){const r=Ohm.read(row.d);make('circle',{cx:x(r.A),cy:y(r.V),r:5.3,stroke:'white','stroke-width':1.3,fill:colors[i]})}
 }
 if(probe){
  const a=x(now.A),v=y(now.V)
  make('path',{d:'M41 '+v+'H'+a+'V211',stroke:'#193c55','stroke-width':1.7,'stroke-dasharray':'5 4',fill:'none'})
  make('rect',{x:a-7,y:v-7,width:14,height:14,fill:'none',stroke:'#073549','stroke-width':2.4,transform:'rotate(45 '+a+' '+v+')'})
  text(341,20,'◇ Canlı','end')
 }else if(!sets.flat().length)text(193,125,'İlk ölçümünü al.')
 const current=sets[d.r],slope=Ohm.fit(current),visible=lines.has(d.r)&&!!slope
 txt('sample',secret?'Gizemli':'Ampul '+(d.r+1))
 txt('model',secret?'Tahminimi sına':visible?'Doğruyu gizle':'Doğruyu çiz')
 g('model').disabled=!secret&&!slope
 txt('progress',secret?'Gerilimi değiştir. Canlı işaret hangi ampulün ölçümlerini izliyor?':visible?'U / I = '+num(slope)+' Ω. Bu ampulde U = '+num(slope)+' Ω × I. Gerilimi iki katına çıkararak sına.':slope?'Noktaların nasıl sıralandığını anlat. U/I oranlarını defterinde karşılaştır.':(3-current.length)+' farklı pozitif gerilim daha ölç. Aynı ampulü kullan.')
}
let sourceProbe=false;
g('pins').onclick=()=>{
 if(!d.v||secret)return
 const r=Ohm.read(d),previous=sourceProbe?'Kaynak '+num(r.supply):'Ampul '+num(r.V)
 contact();sourceProbe=!sourceProbe
 refresh()
 txt('tip','Önce '+previous+' V · Şimdi '+(sourceProbe?'kaynak '+num(r.supply):'ampul '+num(r.V))+' V'+(sourceProbe?' · Grafik için ampule dön.':''))
}
function refresh(msg){
 for(const id of ['gate','a','v','replace','mystery','open'])g(id).disabled=false
 g('gate').setAttribute('aria-pressed',String(d.switchOn))
 g('gate').setAttribute('aria-label',d.switchOn?'Devreyi aç':'Devreyi kapat')
 g('fault').hidden=!!secret
 g('fault').dataset.done='no'
 txt('repair','Arızayı bul');txt('question','Bir pil daha takarsan ne değişir?')
 if(!d.v||secret)sourceProbe=false
 const r=Ohm.read(d),p=g('power');p.replaceChildren()
 if(d.src)p.textContent='−   Ayarlı kaynak   +'
 else for(let i=0;i<d.n;i++){let cell=el('img');cell.src='../set/pil.webp';cell.alt='1,5 V pil';p.append(cell)}
 g('pins').disabled=!d.v||!!secret
 txt('pins',sourceProbe?'Ampule bağla':'Kaynağa bağla')
 g('v').dataset.probe=sourceProbe?'source':'lamp'
 txt('meterName',!d.v?'Voltmetre':sourceProbe?'V · Kaynak uçları':'V · Ampul uçları')
 const path=g('leads'),ends=g('ends')
 path.setAttribute('d',!d.v?'':sourceProbe?'M331 423H38V60H182M469 423H768V60H618':'M286 350V423H331M469 423H514V350')
 if(ends)ends.setAttribute('opacity',d.v?'1':'0')
 if(ends?.children.length===2)for(let j=0;j<2;j++){const end=ends.children[j];end.setAttribute('cx',sourceProbe?[182,618][j]:[286,514][j]);end.setAttribute('cy',sourceProbe?60:350)}
 txt('supply','Kaynak  '+num(r.supply)+' V')
 txt('replace',d.src?'Ayarlı kaynak ⇄':'Pil yuvası ⇄');txt('level',d.src?num(d.u)+' V':d.n+' pil')
 g('more').disabled=d.src?d.u>=12:d.n>=4;g('less').disabled=d.src?d.u<=0:d.n<=1
 g('arm').setAttribute('d',d.switchOn?'M715 248V292':'M715 248L672 286')
 txt('gate',d.switchOn?'Devreyi aç':'Kapat')
 g('lamp').querySelector('i').style.opacity=(r.power/36)**.36
 txt('tag',secret?'Ampul ?':'Ampul '+(d.r+1))
 for(let i=0;i<3;i++){g('r'+i).setAttribute('aria-pressed',!secret&&d.r===i);g('r'+i).disabled=!!secret}
 for(const id of ['a','v']){
  const b=g(id),a=id==='a',value=a?r.A:sourceProbe?r.supply:r.V,name=a?'Ampermetre':'Voltmetre'
  b.className='meter'+(d[id]?'':' out');b.setAttribute('aria-label',name+(d[id]?'yi çıkar':'yi tak'));b.setAttribute('aria-pressed',d[id])
  txt(a?'amps':'volts',value==null?'— Tak':num(value)+(a?' A':' V'))
 }
 txt('save',secret?'Ölç ve bul':'Ölçümü al');g('save').disabled=sourceProbe||!(d.a&&d.v);g('undo').disabled=!!secret||!history.length;txt('count',rows.length)
 txt('mystery',secret?'Ampulü bul':'Gizemli ampul')
 txt('tip',sourceProbe?'Kaynak gerilimini ölçüyorsun. Grafik için ampule bağla.':msg||(!d.a?'Akım yolu açık. Ampermetreyi seri tak.':!d.v?'Voltmetreyi ampulün iki ucuna paralel tak.':!d.switchOn?'Anahtar açık. Ampulün uçları arasındaki gerilim sıfır.':!r.supply?'Kaynak sıfırda. Akım yok.':'Tek ampul · Sabit sıcaklık modeli · Aletlere dokunarak çıkarabilirsin.'))
 const plot=graphOpen||!!secret
 g('evidence').className=plot?'plotting':'measuring'
 txt('graph',plot?'Ölçümleri oku':'Grafiği aç')
 g('graph').disabled=!!secret
 txt('explainA',d.a?'Ampermetre ampulle seri bağlı. Ampulden geçen akımı ölçer.':'Ampermetre devrede yok. Seri bağlantı kesildi.')
 txt('explainV',!d.v?'Voltmetre bağlı değil. Bu ekrandan gerilim okuyamazsın.':sourceProbe?'Voltmetre kaynağın uçlarında. Ampulün gerilimini ölçmek için uçları taşı.':'Voltmetre ampulün iki ucuna paralel bağlı. Gerilimi ölçer.')
 const prev=initialPair&&initialPair.r===d.r?Ohm.read(initialPair):null
 for(const [key,unit] of [['A',' A'],['V',' V']]){
  const value=sourceProbe&&key==='V'?r.supply:r[key]
  txt('read'+key,(prev&&!(sourceProbe&&key==='V')?num(prev[key])+unit+' → ':'')+(value===null?'—':num(value)+unit))
 }
 const step=sourceProbe?'Uçları ampule geri taşı.':!d.a||!d.v?'Eksik ölçü aletini yerine tak.':!r.valid?'Anahtarı kapat ve kaynağı kontrol et.':!prev?'“Ölçümü al” ile ilk değerleri sakla.':prev.V===r.V?'Aynı ampulde + veya − ile kaynağı değiştir.':'İlk değerle karşılaştır. İkinci ölçümü kaydet.'
 txt('step',step)
 if(!plot&&!msg&&r.valid&&!sourceProbe)txt('tip','Sıcaklık sabit. Aynı ampulün direnci değişmiyor.')
 if(fault)inspectFault()
 draw()
}
function change(update){
 contact()
 if(fault){
  if(fault.done)return
  if(!Object.hasOwn(update,fault.broken)){
   txt('tip',update.v!==undefined?'Voltmetre bağlı. Akım yolunu kontrol et.':update.a!==undefined?'Ampermetre bağlı. Diğer bağlantılara bak.':'Anahtar zaten kapalı. İki alet de ölçüyor mu?')
   return
  }
 }
 if(!fault&&!secret)history.push({...d});Object.assign(d,update);refresh()}
for(const id of ['a','v'])g(id).onclick=()=>change({[id]:!d[id]})
g('gate').onclick=()=>change({switchOn:!d.switchOn})
g('replace').onclick=()=>change({src:1-d.src})
for(const n of [-1,1])g(n>0?'more':'less').onclick=()=>change(d.src?{u:d.u+.5*n}:{n:d.n+n})
for(let i=0;i<3;i++)g('r'+i).onclick=()=>change({r:i})
g('undo').onclick=()=>{d=history.pop();refresh()}
g('reset').onclick=()=>{restore();sourceProbe=false;graphOpen=false;initialPair=null;if(!secret)history.push(d);secret=null;d=Ohm.initial();lines.clear();refresh('Düzenek başa döndü. Ölçümler defterde duruyor.')}
g('info').onclick=()=>g('guide').showModal()
g('model').onclick=()=>{if(secret)return ask();if(lines.has(d.r))lines.delete(d.r);else lines.add(d.r);draw()}
function persist(){write(storage,rows)}
g('save').onclick=()=>{if(sourceProbe||fault)return;
 const r=Ohm.read(d)
 if(secret)return ask()
 if(r.A===null||r.V===null)return
 let seen=Ohm.series(rows,d.r).some(o=>Ohm.read(o.d).V===r.V)
 if(r.valid){
  if(!initialPair||initialPair.r!==d.r)initialPair={...d}
  else if(Ohm.read(initialPair).V!==r.V)graphOpen=true
 }
 finish();rows.push({d:{...d},note:g('comment').value});persist()
 refresh(r.valid&&!graphOpen?'Ölçüm defterde. İlk değer solda, anlık değer sağda.':!r.valid?'Sıfır ölçümü defterde. 0/0 tanımsız olduğu için eğime katılmadı.':seen?'Tekrar ölçümü kaydedildi. Aynı noktayı ikinci kez saymadık.':'Deftere ve grafiğe eklendi. Şimdi tek değişkeni değiştir.')
}
function table(){
 const body=g('records');body.replaceChildren()
 for(const o of [...rows].reverse()){
  const r=Ohm.read(o.d),tr=el('tr')
  function cell(value){const e=el('td');if(typeof value==='string')e.textContent=value;else e.append(value);tr.append(e)}
  cell(button('Ampul '+(o.d.r+1)+' · '+(o.d.src?num(o.d.u)+' V':o.d.n+' pil')+(!o.d.switchOn?' · Açık':''),()=>{secret=null;change(o.d);g('book').close()}))
  cell(num(r.V)+' V');cell(num(r.A)+' A');cell(r.A?num(r.V/r.A)+' Ω':'Tanımsız');cell(o.note||'')
  cell(button('Sil',()=>{rows=rows.filter(x=>x!==o);persist();table();refresh()}));body.append(tr)
 }
 const old=g('old');old.replaceChildren()
 for(const o of load('twin-lab-3-akim')){let p=el('p');p.textContent=['Önceki defter',o.params,o.observation,o.note].filter(Boolean).join(' · ');old.append(p)}
 if(!rows.length&&!old.children.length)old.textContent='İlk ölçümünden sonra değerler burada görünecek.'
}
g('open').onclick=()=>{table();g('book').showModal()}
function ask(){
 g('guess').replaceChildren()
 const r=Ohm.read(d)
 txt('puzzle',!r.valid?'İki aleti bağla ve sıfırdan büyük bir gerilim uygula.':'Bu ampulde '+num(r.V)+' V ve '+num(r.A)+' A ölçtün. Hangi ampul aynı değerleri verir?')
 if(r.valid)for(let i=0;i<3;i++)g('guess').append(button('Ampul '+(i+1),()=>{
  if(i!==d.r){txt('puzzle','Bu gerilimde '+(i+1)+'. ampulden '+num(r.V/Ohm.R[i])+' A geçerdi. Ölçümünle karşılaştır.');return}
  finish();secret=null;g('secret').close();refresh('Buldun! '+num(r.V)+' V / '+num(r.A)+' A ≈ '+Ohm.R[i]+' Ω. Şimdi farklı bir gerilimde sına.')
 }))
 g('secret').showModal()
}
g('mystery').onclick=()=>{
 if(secret)return ask()
 previous=d.r;secret={};d.r=Math.floor(Math.random()*3);refresh('Kaç pil kullanacağına sen karar ver. Ölçüp hangi ampul olduğunu bul.')
}
g('leave').onclick=()=>{secret=null;d.r=previous;g('secret').close();refresh()}
refresh()
