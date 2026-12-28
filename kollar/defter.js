'use strict'
const keys=['twin-lab-3-kollar','liman-not-1','liman-plan-83','liman-yazi-83']
let stored=true,chosen=[]
function load(i,f){try{return JSON.parse(localStorage.getItem(keys[i]))??f}catch{return f}}
function put(i,v){try{localStorage.setItem(keys[i],JSON.stringify(v))}catch{stored=false}}
const rows=[],notes=Array.isArray(load(1,[]))?load(1,[]):[],old=load(0,[])
if(Array.isArray(old))for(const item of old){
 let s=Ag.restore(item?.circuit)
 if(!s&&item?.v&&[0,1].includes(+item.v.p)){
  s=build(+item.v.p);s.on=!!item.v.on;s.inPlace=[!item.v.a,!item.v.b]
 }
 if(s)rows.push({circuit:s,plan:String(item.plan||item.note||''),probe:item.probe||{},origin:item.origin})
}
let plan=String(load(2,''))
const initialDraft=load(3,{}),comments=initialDraft&&typeof initialDraft==='object'?initialDraft:{legacy:initialDraft}
const draftKey=()=>chosen.map(i=>rows.length-i).sort((a,b)=>a-b).join('-')||'plan'
function show(heading,html){
 $('heading').textContent=heading;$('paper').innerHTML=html
 $('modal').showModal();$('modal').scrollTop=0
}
const hide=()=>$('modal').close()
$('exit').onclick=hide
$('modal').onclick=e=>{if(e.target===$('modal')){
 const r=e.target.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()
}}
const modelText='<h3>Parlaklık puanı ve ışıkölçer</h3><p>Bir pilin tek ampule verdiği elektriksel gücü 1 kabul ettik. Çubuklar her ampulün gücünü aynı ölçekte gösteriyor. Virgülden sonra en fazla üç basamak gösteriyoruz.</p><p>Işıkölçeri bir ampule sürükle veya seçip camına dokun. Sensör her defasında aynı uzaklığa oturur. Seçili ampulün modeldeki göreli ışık puanını gösterir. Bu puanı sabit ışık verimi varsayımıyla göreli güce eşit alıyoruz. Gerçek lüks ölçümü yapmıyoruz. Algılanan parlaklık güçle aynı oranda artmayabilir.</p><p>Piller ideal ve seri bağlı. Ampuller özdeş ve sabit dirençli. Pilin tükenmesi, kablo direnci ve filaman sıcaklığının dirence etkisi modele dâhil değil. Loş ortam yalnızca görünümü değiştirir.</p>'
$('units').onclick=()=>show('Nasıl ölçüyoruz?',modelText)
$('guide').onclick=()=>show('Kendi deneyini kur',`<h3>Bir ampul ne zaman daha parlak yanar?</h3>
<p>Defterim’e bir tahmin yaz. Neyi değiştireceksin? Neler aynı kalmalı? Seri ve paralel bağlantıları aynı pil ve ampullerle sına. Pil yuvasına dokunarak pil sayısını değiştir. Alttaki ampul düğmeleriyle masaya duy ekle veya kaldır. Cama dokunursan yalnızca o ampulü sökersin.</p>
<h3>Serbest masa ve Bilim gözlüğü</h3>
<p>Serbest masa’ya geç. Temizle ile kabloları sök. Pilin artı ucu anahtara sabit bağlı. Pilin eksi ucundan başlayıp iki vidaya sırayla dokun veya aralarında sürükle. Aynı vidaya birden fazla kablo takabilirsin. Teller yalnızca uçlarda birleşir. Tele dokunarak sök. Kısa devreye ve bir ampulün iki ucunu telle birleştirmeye izin verilmez. Bu deneyde yalnız seri ve paralel bağlantıları inceliyoruz. Karışık bağlantı oluşursa simülasyon anahtarı açar. Bu, deneyin bir sınırlamasıdır. Devreni tamamlayınca anahtarı kapat.</p>
<p>Bilim gözlüğü devreni sembollerle gösterir. Uzun pil çizgisi artı ucu, çarpı işaretli daire ampulü gösterir. Serbest masada çizdiğin teller gözlüğü çıkarınca kabloya dönüşür. Deney masası, şemayı okumayı kolaylaştırmak için tamamlanmış seri devreyi tek sıra, paralel devreyi ayrı kollar hâlinde gösterir. Özgün çizimini görmek için Serbest masa’ya dön. Yolu izle ile çalışan yolları gör. İz akımın yönünü veya miktarını göstermez.</p>
<h3>Yan yana</h3><p>Üstteki masa adına dokun. Alttaki araçlar seçtiğin masayı değiştirir. İki masayı da kaydet. Defterindeki sıra numaralarından ikisini seçerek şemalarını karşılaştır. Önce kendi çıkarımını yaz. Masaya geri dönmek için Kur’a dokun.</p>
<h3>Fırtına</h3><p>Ayrı bir iki fener düzeneğinde tek ampul arızasını dene. Arızayı onarmadan bağlantıyı değiştir. Bu gözlemi iki ampulün de takılı olduğu parlaklık deneyiyle karıştırma.</p>${modelText}`)
$('hint').onclick=()=>{
 show('Hangi bağlantıyı kuracaksın?',`<p>Bir plan seçersen yalnızca masadaki kabloları kaldırıp her adımda iki ucu işaretleyeceğim. Birden çok doğru çizim olabilir.</p><div class="actions"><button data-hint="0"><svg><use href="#serial"/></svg>${circuit().inPlace.length===1?'Tek ampul':'Seri · Tek yol'}</button>${circuit().inPlace.length>1?'<button data-hint="1"><svg><use href="#parallel"/></svg>Paralel · Ayrı yollar</button>':''}<button id="own">Kendim deneyeyim</button></div>`)
 all('[data-hint]').forEach(el=>el.onclick=()=>{
  hide();dropTools();guide=+el.dataset.hint;change(()=>{circuit().w=[]},'lift')
 })
 $('own').onclick=()=>{hide();guide=-1;markPins();explain()}
}
function record(){
 const indices=dual()?[0,1]:[state.idx]
 const batch=indices.map(i=>({circuit:clone(state.sides[i]),plan:plan.trim(),probe:clone(samples[i]),origin:dual()?side(i):storm()?'Fırtına':wire()?'Serbest':''}))
 rows.unshift(...batch);chosen=rows.slice(0,2).map((_,i)=>i)
 put(0,rows);$('count').textContent=rows.length;play('save')
 if(!stored)return say('Ölçümler yalnızca bu oturumda saklanıyor.','Defterim',openBook)
 if(dual())return say('İki masa da kaydedildi. Şemaları ve değerleri karşılaştır.','Karşılaştır',openBook)
 const s=circuit(),r=read(s)
 if(r.m===1)return say('Tek ampul kaydedildi. Aynı pil ile ikinci bir ampul ekle.','Defterim',openBook)
 if(!r.ok)return say('Gözlemin defterde. Karşılaştırma için tüm ampuller takılıyken de ölç.','Defterim',openBook)
 const match=rows.findIndex(({circuit:b},i)=>i&&read(b).ok&&s.n===b.n&&r.m===b.inPlace.length&&read(b).type!==r.type)
 if(match>0){chosen=[0,match];return say('Aynı pil ve ampul sayısıyla iki bağlantı da hazır.','Karşılaştır',openBook)}
 if(wire())return say((Object.keys(batch[0].probe||{}).length?'Devren ve ışıkölçer örneğin':'Devren ve hesaplanan değerler')+' kaydedildi. Şimdi diğer bağlantıyı kur.','Defterim',openBook)
 say('Ölçüm defterde. Pil ve ampul sayısını değiştirmeden yeniden dene.',r.type?'Seri bağla':'Paralel bağla',()=>way(1-r.type))
}
$('save').onclick=record
function review(){
 if($('resultK'))$('resultK').value=comments[draftKey()]||''
 const node=$('compare');if(!node)return
 all('[data-select]').forEach(el=>press(el,chosen.includes(+el.dataset.select)))
 node.textContent=chosen.length===2?Ag.compare(...chosen.map(i=>rows[i].circuit)):'Numarasına dokunarak bir ölçüm daha seç.'
 $('diagrams').replaceChildren()
 for(const i of chosen){
  const row=rows[i],s=row.circuit,r=read(s)
  const fig=document.createElement('figure')
  fig.innerHTML=Scene.mini(s)
  const caption=document.createElement('figcaption')
  caption.textContent=`#${rows.length-i} · ${r.label} · ${s.n} pil · ${r.m} duy, ${s.inPlace.filter(Boolean).length} takılı ampul`
  fig.prepend(caption);$('diagrams').append(fig)
  if(row.plan){const p=document.createElement('p');p.textContent='#'+(rows.length-i)+' · '+row.plan;node.append(p)}
 }
}
function showNotes(){
 $('answers').replaceChildren()
 for(const note of notes){
  if(!note)continue
  const a=document.createElement('article'),b=document.createElement('b'),p=document.createElement('p')
  b.textContent=note.ids;p.textContent=note.comment;a.append(b,p);$('answers').append(a)
 }
}
function openBook(){
 if(chosen.length===0)chosen=rows.slice(0,2).map((_,i)=>i)
 show('Deney defterim',`<p>Aynı pil ve ampullerle hangi bağlantı daha parlak ışık verdi? İki ölçümü seçip karşılaştır.</p>
 <div class="actions"><button class="go" id="return">Masaya dön</button><span id="storage"></span></div>
 ${!rows.length?'<p>Devreni kurup Kaydet’e dokun. Çizimin ve ampullerin değerleri buraya gelecek.</p>':`<br><h3>Ampul başına parlaklık puanı</h3><p class="legend">● Işıkölçerle örneklenen değer. İki kaydı numaralarına dokunarak seç.</p><div class="scrollTable"><table><thead><tr><th>Seç</th><th>Bağlantı</th><th>Pil</th><th>A</th><th>B</th><th>C</th><th>D</th><th>Devre</th></tr></thead><tbody>${rows.map(({circuit:c,probe:pr,origin},i)=>{
 const r=read(c),where=['Sol','Sağ','Fırtına','Serbest'].includes(origin)?origin:''
 const stateText=[where,!c.on?'Anahtar açık':'',...c.inPlace.map((x,i)=>!x?letters[i]+' yok':''),r.complete?'':r.connected+'/'+r.m+' bağlı'].filter(Boolean).join(' · ')
 const vals=[0,1,2,3].map(j=>'<td>'+(j<r.m?((pr?.[j]===Ag.score(r.power[j])?'<b>● </b>':'')+fmt(r.power[j])):'–')+'</td>').join('')
 return `<tr><td><button data-select="${i}" aria-label="Ölçüm ${rows.length-i} seç">${rows.length-i}</button></td><td>${r.label}<small>${stateText}</small></td><td>${c.n}</td>${vals}<td><button data-load="${i}" aria-label="Ölçüm ${rows.length-i} düzeneğini kur">Kur</button></td></tr>`
 }).join('')}</tbody></table></div><div id="diagrams"></div><div id="compare" role="status"></div>
 <p>Aynı sayıda pil ve ampul kullandın mı?</p>`}
 <label>Planım ve tahminim <textarea id="predictionK"></textarea></label> <label>Ölçümlerden ne öğrendim? <textarea id="resultK"></textarea></label><div id="answers"></div>`)
 const memory=()=>$('storage').textContent=stored?'Bu tarayıcıya kaydedilir.':'Bu oturumda saklanır.'
 $('return').onclick=hide
 memory();showNotes()
 const p=$('predictionK'),d=$('resultK')
 p.value=plan;d.value=comments[draftKey()]||''
 if(comments.legacy){
  const old=document.createElement('p');old.textContent='Önceki notum · '+comments.legacy;d.parentElement.after(old)
 }
 p.oninput=()=>{put(2,plan=p.value);memory()};d.oninput=()=>{comments[draftKey()]=d.value;put(3,comments);memory()}
 if(!rows.length)return
 all('[data-load]').forEach(el=>el.onclick=()=>{
  const row=rows[+el.dataset.load];hide();dropTools()
  change(()=>{
   if(storm()){state.sides=state.experiment;delete state.oldSamples;samples=[{},{}];state.idx=state.previous;delete state.experiment;delete state.previous}
   state.sides[state.idx]=clone(row.circuit);state.broken=-1
   state.mode=read(circuit()).complete?'bench':'wire'
  },'wire')
 })
 all('[data-select]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.select
  chosen=chosen.includes(i)?chosen.filter(x=>x!==i):[...chosen.slice(-1),i]
  review()
 })
 review()
}
$('notes').onclick=openBook
draw();explain()
