const extraLabs=new Set(["newton","piston","isiolc","cark","yoghes","teleskop","nefes","karisim","sinifla","yolmak","titresim","ikiolay","phdir","dayanim","amper","volt","lambaev","motor","dinamometre","tohum","ayna","yuk","kaldirac","yaprak","gunes","ayhareket","yuzey","reosta","tektel","tekne","iletken","ayirma","sema","ortam","isitme","sistem"])
window.twinWalk118.iletim=[[3,"#play"],[12.3,"#play"],[13.6,"#seek",90],[16,"#save"],[18,"#map"],[20,"#probe",2],[22,"#save"],[24,"#history"],[28,"#exit"],[29.3,"#map"],[31,"#probe",0],[32.5,"#water",22],[35,"#seek",90],[37,"#save"],[39,"#history"]];
const $=id=>document.getElementById(id), icons={
film:'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v18M17 3v18M3 9h4m-4 6h4M17 9h4m-4 6h4M7 12h10',
cc:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM10 10a3 3 0 1 0 0 4m8-4a3 3 0 1 0 0 4',
model:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
game:'M7 5h10c2.6 0 3.5 2.5 4 5l1 6c.5 3-2.4 4.1-4.1 2.3L15 15H9l-2.9 3.3C4.4 20.1 1.5 19 2 16l1-6c.5-2.5 1.4-5 4-5ZM6 10h4M8 8v4m7-1h.1M18 9h.1',
layers:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
mark:'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5z',
book:'M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
shrink:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0ZM16 16l5 5',
chev:'m6 9 6 6 6-6',x:'m6 6 12 12M18 6 6 18',play:'M6 4v16l14-8Z',
video:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 0 1 19 0ZM10 8.5v7l5.5-3.5z',
clock:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 0 1 19 0ZM12 6v6l4 2',
flask:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8'}
function ico(n,w=20){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',ico(el.dataset.i)))
const outcomes=units.flatMap(u=>u.goals.map((text,i)=>({text,u,code:'FB.'+u.g+'.'+u.i+'.'+(i+1)})))
const lookup=code=>outcomes.find(o=>o.code===code), lesson=id=>lessons.find(l=>l.id===id), forCode=code=>lessons.find(l=>l.code===code||l.also===code)
const labels=l=>[l.code,l.also].filter(Boolean).join(' · ')
function get(k,init){try{return JSON.parse(localStorage.getItem('twin.'+k))??init}catch{return init}}
function set(k,v){try{localStorage.setItem('twin.'+k,JSON.stringify(v));return true}catch{return false}}
let saved=get('pins',[]),page,slide=0,only=false,current='',timer,oldtop=0
function notify(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2300)}
function norm(x){return x.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'')}
function btn(label,a,d,icon='',cls=''){return '<button class="'+cls+'" data-op="'+a+'" data-id="'+d+'" aria-label="'+label+'" title="'+label+'">'+(icon?ico(icon):'')+label+'</button>'}
const start=l=>btn(l.verb||'Deneyi başlat','start',l.id,'play','primary')
const games=lessons.filter(l=>l.kind==='Keşif oyunu')
const gameIds=games.map(l=>l.id)
const models=lessons.filter(l=>l.kind==='Etkileşimli model')
const isModel=id=>models.some(l=>l.id===id)
const films=lessons.filter(l=>l.kind==='Kısa animasyon')
const isFilm=id=>films.some(l=>l.id===id)
const simulations=lessons.filter(l=>!gameIds.includes(l.id)&&!isModel(l.id)&&!isFilm(l.id))
const typeSection=id=>isFilm(id)?'animasyonlar':isModel(id)?'modeller':gameIds.includes(id)?'oyunlar':'simulasyonlar'
const resumeLabel=id=>isFilm(id)?'Filme dön':isModel(id)?'Modele dön':gameIds.includes(id)?'Oyuna dön':'Deneye dön'
const sections={
 simulasyonlar:{label:'Simülasyonlar',icon:'flask',back:'Simülasyonlara dön',items:simulations,search:'Simülasyon ara'},
 oyunlar:{label:'Oyunlar',icon:'game',back:'Oyunlara dön',items:games,search:'Oyun ara'},
 modeller:{label:'Etkileşimli Modeller',icon:'model',back:'Modellere dön',items:models,search:'Model ara'},
 animasyonlar:{label:'Kısa Animasyonlar',icon:'film',back:'Animasyonlara dön',items:films,search:'Animasyon ara'},
 harita:{label:'Kazanım haritası',icon:'layers',back:'Haritaya dön',items:lessons,search:'Konu veya kod ara'},
 kayit:{label:'Kaydedilenler',icon:'mark',back:'Kaydedilenlere dön',items:lessons,search:'Kayıtlarda ara'}
}
const video=l=>extraLabs.has(l.id)||l.id==='iletim'||isFilm(l.id)||isModel(l.id)||l.id==='lamba'||gameIds.includes(l.id)?'':btn('Giriş videosu','video',l.id,'video','soft')
const info=l=>'<div class="meta"><em>'+lookup(l.code).u.g+'. sınıf</em>'+(l.kind?'<span>'+l.kind+'</span>':'')+'<span>'+labels(l)+'</span><span>'+ico('clock',17)+(l.duration||l.minutes+' dk')+'</span></div>'
function hero(){
 let l=simulations[slide];$('hero').innerHTML='<img src="'+l.id+'.webp'+(extraLabs.has(l.id)?'?v=130':l.id==='kollar'?'?v=88':l.id==='lamba'?'?v=81':l.id==='ses'?'?v=40':l.id==='surtunme'?'?v=31':l.id==='denge'?'?v=6149e51981':'')+'" alt=""><div class="copy">'+info(l)+'<h1>'+l.title+'</h1><p>'+l.lead+'</p><div class="links">'+start(l)+video(l)+'</div></div><div class="switch">'+Array.from({length:Math.min(7,simulations.length)},(_,i)=>simulations.length<=7?i:(slide+i-3+simulations.length)%simulations.length).map(j=>'<button aria-pressed="'+(j===slide)+'" aria-label="'+simulations[j].title+' kapağını göster" data-op="show" data-id="'+j+'" class="'+(j===slide?'on':'')+'"></button>').join('')+'</div>'
}
function pinButton(l){
 const pinned=saved.includes(l.id)
 return '<button class="pin" data-op="pin" data-id="'+l.id+'" aria-pressed="'+pinned+'" aria-label="'+l.title+(pinned?' kaydını kaldır':' kaydet')+'">'+ico('mark')+'</button>'
}
function modelTile(l){
 return '<article class="tile modelCard">'+
  '<div class="modelArt"><img src="'+l.id+'.webp" alt=""></div>'+pinButton(l)+
  '<div class="modelCopy"><div class="meta"><em>'+lookup(l.code).u.g+'. sınıf</em><span>'+labels(l)+'</span><span>'+ico('clock',16)+l.minutes+' dk</span></div>'+
  '<h3>'+l.title+'</h3><p>'+l.lead+'</p><div class="links">'+
  '<button class="primary" data-op="start" data-id="'+l.id+'" aria-label="'+l.title+' modelini aç">'+ico('model')+'Modeli aç</button>'+
  '<button class="soft" data-op="guide" data-id="'+l.id+'" aria-label="'+l.title+' ders planı">'+ico('book')+'Ders planı</button></div></div></article>'
}
function gameTile(l){
 const film=isFilm(l.id)
 return `<article class="tile game${film?' filmCard':''}">
  <img src="${l.id}.webp" alt="">
  <span class="tag">${lookup(l.code).u.g}. sınıf · ${labels(l)}</span>
  ${pinButton(l)}
  <div class="gameInfo">
   <h3>${l.title}</h3>
   <div class="meta"><span>${l.name}</span><span>${ico('clock',16)}${l.duration||l.minutes+' dk'}</span></div>
   <p>${l.lead}</p>
  </div>
  <div class="gameActions">
   <button class="primary" data-op="start" data-id="${l.id}" aria-label="${l.title} ${film?'izle':'oyununu aç'}">${ico('play',17)}${film?'İzle':'Oyunu aç'}</button>
   <button data-op="guide" data-id="${l.id}" aria-label="${l.title} ders planı">${ico('book',19)}Ders planı</button>
  </div>
 </article>`
}
function tile(l){
 if(isFilm(l.id))return gameTile(l)
 if(isModel(l.id))return modelTile(l)
 return '<article class="tile"><button class="cover" data-op="guide" data-id="'+l.id+'" aria-label="'+l.title+' ders planı"><img src="'+l.id+'.webp'+(extraLabs.has(l.id)?'?v=130':l.id==='kollar'?'?v=88':l.id==='lamba'?'?v=81':l.id==='ses'?'?v=40':l.id==='surtunme'?'?v=31':l.id==='denge'?'?v=6149e51981':'')+'" alt=""><span class="tag">'+lookup(l.code).u.g+'. sınıf'+(l.kind?' · '+l.kind:'')+'</span><span class="txt"><strong>'+l.title+'</strong><span class="meta"><span>'+l.name+'</span><span>'+ico('clock',16)+l.minutes+' dk</span></span></span></button>'+pinButton(l)+'<div class="bottom">'+btn('Ders planı','guide',l.id,'book')+'<button aria-label="'+l.title+(l.verb?' oyununu aç':' deneyini başlat')+'" title="'+(l.verb||'Deneyi başlat')+'" data-op="start" data-id="'+l.id+'">'+ico('play',18)+'</button></div></article>'
}
const source=u=>'<a target="_blank" rel="noopener" href="https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/'+u.id+'">MEB öğretim programında incele</a>'
const grade=()=>+$('grade').value,q=()=>norm($('find').value.trim())
function matches(o){let l=forCode(o.code);return (!grade()||o.u.g===grade())&&norm([o.code,o.text,o.u.unit,l?.name,l?.title,l?.lead,l?.kind,ideas[o.code]?.[0]].join(' ')).includes(q())}
function tools(){
 $('mapTools').hidden=page!=='harita'
 $('mapTools').innerHTML=page!=='harita'?'':'<label class="select"><select id="unit" aria-label="Ünite"><option value="">Tüm üniteler</option>'+units.filter(u=>!grade()||u.g===grade()).map(u=>'<option value="'+u.id+'">'+(grade()?'':u.g+'. sınıf · ')+u.i+'. '+u.unit+'</option>').join('')+'</select><i>'+ico('chev')+'</i></label><button aria-pressed="'+only+'" id="only" class="'+(only?'chosen':'')+'">'+ico('grid')+'Hazır içerikler</button>'
 if($('unit')){
  $('unit').onchange=render
  $('only').onclick=()=>{only=!only;$('only').classList.toggle('chosen',only);$('only').setAttribute('aria-pressed',only);render()}
 }
}
function render(){
 const map=page==='harita',fav=page==='kayit',play=page==='oyunlar',model=page==='modeller',film=page==='animasyonlar'
 $('hero').hidden=page!=='simulasyonlar'||!!grade()||!!q()
 $('items').className=map?'':model?'grid models':film?'grid games films':play?'grid games':'grid'
 $('heading').textContent=film?(grade()?grade()+'. sınıf kısa animasyonları':'Kısa Animasyonlar'):map||fav?sections[page].label:model?(grade()?grade()+'. sınıf etkileşimli modelleri':'Etkileşimli Modeller'):grade()?grade()+(play?'. sınıf oyunları':'. sınıf simülasyonları'):(play?'Tüm oyunlar':'Tüm simülasyonlar')
 const list=sections[page].items.filter(l=>(!fav||saved.includes(l.id))&&(matches(lookup(l.code))||(l.also&&matches(lookup(l.also)))))
 $('summary').textContent=fav?'Bu tarayıcıda kaydettiğin simülasyonlar, oyunlar, etkileşimli modeller ve kısa animasyonlar.':''
 let html=''
 if(map){
 const arr=outcomes.filter(o=>matches(o)&&(!$('unit').value||o.u.id===$('unit').value)&&(!only||forCode(o.code)))
 const ready=new Set(arr.map(o=>forCode(o.code)).filter(Boolean))
 const gameCount=games.filter(l=>ready.has(l)).length,modelCount=models.filter(l=>ready.has(l)).length,filmCount=films.filter(l=>ready.has(l)).length
 $('summary').textContent=arr.length+' kazanım · '+(ready.size-gameCount-modelCount-filmCount)+' simülasyon · '+gameCount+' oyun · '+modelCount+' etkileşimli model · '+filmCount+' kısa animasyon. Başlıklar MEB programının kısa özetleridir.'
 units.forEach(u=>{
  const rows=arr.filter(o=>o.u===u);if(!rows.length)return
  const n=rows.filter(o=>forCode(o.code)).length
  html+='<details class="group" '+(q()||$('unit').value||only||n?'open':'')+'><summary>'+ico('chev')+u.g+'. sınıf · '+u.i+'. '+u.unit+'<span>'+n+' / '+rows.length+' hazır</span></summary>'+rows.map(o=>{
   const l=forCode(o.code),idea=ideas[o.code]
   return '<button class="outcome" data-op="'+(l?'guide':'empty')+'" data-id="'+(l?.id||o.code)+'"><small>'+o.code+'</small><b>'+o.text+'</b><span class="'+(l?'ready':idea?'proposal':'')+'">'+(l?(isFilm(l.id)?'Animasyon · ':isModel(l.id)?'Model · ':gameIds.includes(l.id)?'Oyun · ':'')+l.title:idea?'Fikir · '+idea[0]:'İçerik yok')+'</span></button>'
  }).join('')+'</details>'
 })
 }else html=list.map(play?gameTile:tile).join('')
 let empty=fav&&!saved.length
 $('items').innerHTML=html||'<div class="empty"><h3>'+(empty?'Henüz bir şey kaydetmedin.':'Bu seçimle eşleşen sonuç yok.')+'</h3>'+(empty?'Karttaki yer imine dokunarak simülasyonları, oyunları, modelleri ve animasyonları buraya ekleyebilirsin.':!map?'Diğer öğrenme çıktılarını kazanım haritasında bulabilirsin.':'Aramayı veya sınıf filtresini değiştir.')+btn(empty?'Simülasyonlara dön':'Filtreleri temizle',empty?'home':'clear','','','soft')+(!map&&!empty?btn('Kazanım haritasında ara','findmap','','layers'):'')+'</div>'
}
function initPage(search='',g=0){
 only=false
 document.querySelectorAll('nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+page);if(a.classList.contains('active'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 $('grade').innerHTML='<option value="0">Tüm sınıflar</option>'+[5,6,7,8].filter(n=>page==='harita'||sections[page].items.some(l=>lookup(l.code).u.g===n)).map(n=>'<option value="'+n+'">'+n+'. sınıf</option>').join('')
 $('grade').value=g;$('find').value=search
 $('find').placeholder=sections[page].search;$('find').setAttribute('aria-label',sections[page].search)
 if(page==='simulasyonlar')hero()
 else $('hero').innerHTML=''
 tools();render()
}
function modal(title,html){$('modalTitle').textContent=title;$('content').innerHTML=html;if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0}
const challenges={
 "ay": "Ay’ı ilk dördüne getirip görüntüyü tut. Arkadaşın yörüngede aydınlık kısmın aynı büyüklükte, karşı tarafta göründüğü konumu bulsun. İki görüntüyü Güneş’in yönünü göstererek açıklayın.",
 "yogunluk": "Yağı çıkar. 16 cm³ plastik bloğun kütlesini oku ve suya bırak. Hacim düğmesinden aynı kütlede 8 cm³ özel blok yap. Arkadaşın bu kez bloğun nerede duracağını kapta işaretlesin. Kütle aynı kaldığı hâlde hangi ölçüm değişti?",
 "isi": "A evini B’ye kopyala. Biriniz yalnızca bir yapı parçasını değiştirsin. Diğeriniz aynı süre sonunda iki evin sıcaklıklarını karşılaştırsın. Hava ısındığında da aynı evi seçer misiniz?",
 "optik": "Fenerle suya eğik bir ışın gönder. Aynayı suyun içine koy ve ışını yeniden havaya çıkar. İzi tut. Arkadaşın feneri oynatmadan, yalnızca aynayı çevirerek çıkış noktasını değiştirsin. İki izin nerede ayrıldığını gösterin.",
 "renk": "Bir tişörtün kumaşını kırmızı, yeşil ya da mavi seç. Spot hazırla’ya dokun. Arkadaşın tek bir spot seçerek B ve C’den hangisinin siyah olduğunu bulsun. Hangi ışıkta iki kumaşı ayırt edemediniz?",
 "tutulma": "Yeni ayı 363.300 km’de hizala. Merkezden gördüğün görüntüyü tut. Arkadaşın Ay’ı oynatmadan gözlem noktasını önce Üst 15°, sonra Üst 45° yapsın. Aynı anda üç gözlemci neden farklı şeyler görüyor?",
 "kuvvet": "Yüksüz otomobili sola 1 m/s ile başlat. A sağa 3 N, B sağa 1 N olsun. Durduğu an düğmesiyle hareketi dondur. Arkadaşın aracın bir sonraki konumunu işaret etsin. Zamanı ilerletip kuvvet oklarıyla hızın yönünü karşılaştırın.",
 "stadyum": "Serbest Saha’da Parkurlar’dan Ters tur’u seç. İkiniz de karşılaşacağınız yeri gösterin. Zamanı 17. saniyeye, sonra 34. saniyeye taşıyın. Aynı konumdaki sporcuların o anki hareket yönleriyle başlangıçtan itibaren yer değiştirmelerini karşılaştırın.",
 "gol": "Buz İskelesi’nde iki saf buz kalıbının içine birer çakıl dondurun. Biriniz batan en ağır kalıbı, diğeriniz yüzen en hafif kalıbı bulsun. Kütleleri 5 g aralıklarla değiştirin. İki ölçümü suyun yoğunluğuyla karşılaştırın.",
 "enerji": "Topu tek vadide serbest bırak. Arkadaşın zamanı geri alıp inişte ve çıkışta aynı yükseklikte iki an bulsun. Süratleri karşılaştırın. Sürtünmeyi açınca ilk dönüş noktası nerede kaldı?",
 "mevsim": "Aynı tarih ve aynı yerde çubuğun boyunu yarıya indir. Arkadaşın gölgenin ucunu tahmin etsin. Gölge boyu, ışın açısı ve gündüz süresinden hangileri değişti?",
 "golge": "10 cm’lik kuklayı kaynaktan 44 cm uzağa koy ve gölgeyi sabitle. Arkadaşın 5 cm’lik kuklayla aynı boyda gölge yapsın. İki kuklanın ışık kaynağına uzaklıklarını karşılaştırın.",
 "denge": "Mataralar’dan 30 °C kupa hedefini aç. İki suyu ayrı ayrı ölç. Kupaya 50 g’lık porsiyonlarla su ekleyerek hedefi tuttur. Arkadaşın aynı iki suyla başka miktarda 30 °C su hazırlasın. İki tarifteki sıcak ve soğuk su miktarlarını karşılaştırın.",
 "lamba": "Gizemli kutu içinden Kutu hazırla’yı seç. Tahtadaki grup devreyi kursun ve gizlesin. Sınıf tahmin etsin. Aynı parlaklık için aynı sayıda pil ve ampul mü gerekir? Kutuyu açıp kontrol edin.",
 "kollar": "Biriniz iki ampullü bir devre çizsin. Diğeriniz aynı pil ve ampullerle farklı bir bağlantı kursun. A ampulünün iki ölçümünü karşılaştırın. Sonra Fırtına’da bir fener arızalanınca ne olduğunu deneyin.",
 "surtunme": "Buzda ilk sürati sabit tutup matı ser. Arkadaşın yalnızca matın uzunluğunu değiştirsin. Matın başladığı yeri değiştirmeden, uzun matla kısa matın aynı yerde durdurabildiği bir sürat bulabilir misiniz?",
 "direnc": "Tel uzunluğunu ve kalınlığını seçip ölçüm al. Telimi gizle’ye dokun. Arkadaşın bu iki ayarı koruyarak hangi makaranın aynı gösterge değerini verdiğini bulsun. Uzunluğu da değiştirseydi sonuçtan ne kadar emin olabilirdi?",
 "hal": "Saf suyla ısıtmaya başla ve erime sırasında eğriyi tut. Arkadaşın ısıtıcı gücünü koruyup kütleyi yarıya indirsin. İki eğride erimenin başladığı sıcaklıkla o sıcaklığa ulaşma süresini ayrı ayrı karşılaştırın.",
 "bezelye": "Aa × Aa çaprazlamasında ilk dört tohumu elde edip grubu tut. Arkadaşın aynı ebeveynlerle yeni baklalar açsın. Yeşil tohumların oranı her dört tohumda bir aynı mı? İkinizin verisini olasılık tablosuyla karşılaştırın.",
 "yansima": "Yıldızı yak bölümünde yıldızı kilitle. Fenerle aynayı ayarlayıp yıldızı aydınlat. Arkadaşın ikisinin de açısını değiştirerek aynı yıldızı yeniden yaksın. İki düzeneğin her birinde açıları yüzeyin normaline göre gösterin.",
 "seker": "Bardakların sıcaklığını ve şekerin biçimini eşitle. İlk 10 saniye yalnız A’yı karıştır. Arkadaşın sonraki 10 saniye yalnız B’yi karıştırsın. Her duruşta iki bardaktaki katı şeker miktarlarını karşılaştırın.",
 "akim": "Pil deneyi’nde bir, iki ve üç pille ölçüm alın. Dördüncü pili takmadan önce arkadaşın büyük grafikte tahmin ettiği noktaya dokunsun. Kontrol etmek için bir pil ekleyip turuncu işareti izleyin. Sonra siz yer değiştirin.",
 "is": "Teslim noktasına önce yukarı, sonra yana giderek ulaş. Arkadaşın aynı yükü bu kez önce yana, sonra yukarı götürsün. Sevk fişinde kaldırma kuvvetinin işini karşılaştırın. Yatay kısımda kuvvetin yönü neydi?",
 "mercek": "Odak avını aç. Paralel ışınları halkanın içinde buluştur. Arkadaşın ışık demetini daraltsın. Kesişme noktası da kaydı mı? Yeni bir halka deneyip hangi ayarın odağı değiştirdiğini gösterin.",
 "ses": "Oda tasarla bölümünde biriniz konuşma odasına, diğeriniz yankı galerisine uygun yüzeyler seçsin. Aynı sesi iki odada da deneyin. Geri dönmeyen ses enerjisinin ne kadarının iletildiğini karşılaştırın.",
 "tepkime": "İki hidrojen çiftiyle bir oksijen çifti seç. Kendim kurayım bölümünde iki su molekülü oluştur. Modeli sınamadan tahtayı arkadaşına bırak. Bir gruptaki hidrojenle öbür gruptaki oksijenin yerini değiştirip modeli sınasın. Toplam atom sayısı aynıysa hangi kanıt iki modelin farklı olduğunu gösterir?",
 "sogurma": "Aynı koşullarda farklı kılıflarla sıcaklıkları ölçün. Biriniz kılıfları değiş tokuş etsin. Yeni denemede aynı süre boyunca sıcaklık değişimlerini izleyin. Daha fazla ısınan taraf kılıfla birlikte yer değiştiriyor mu?",
 "genlesme": "Küreyle halkayı 20 °C’ye getir. Biriniz halkanın iç çapına eşit küreyi, diğeriniz biraz daha küçük küreyi denesin. Çapları büyütüp aradaki boşluğu inceleyin. Sadece halkayı ısıtırsanız ne olur?",
 "buz": "25 g suya 5 g’lık bir buz küpü bırak. Sıcaklığı ve kalan buzu kaydet. Arkadaşın ikinci küpü eklesin. Sıcaklık aynı miktarda mı düştü? İki ölçüm arasındaki farkı eriyen buz miktarıyla açıklayın.",
 "kutle": "Dünya’da bir yükü yaya asıp yay izini tut. Arkadaşın aynı yükü Ay’a götürsün. İki uzamayı ve kütle sayılarını karşılaştırın. Ardından Dünya’ya dönüp ilk iz ile yeni ölçümü üst üste getirin.",
 "isin": "Işığı yakala’ya dokun. Biriniz feneri hedefe yöneltsin, diğeriniz kartları kaydırarak ışığa yol açsın. Bir tek kartı biraz oynatın. Işığın son ulaştığı yeri parmağınızla gösterin."
}
function guide(l,tab='guide'){
 let o=lookup(l.code)
 let tabs='<div class="tabs">'+[['guide','Ders planı'],['activity','Sınıf etkinliği'],['proof','Kazanım']].map(([a,n])=>btn(n,a,l.id,'',tab===a?'on':'')).join('')+'</div>'
 const list=arr=>'<ol>'+arr.map(s=>'<li>'+s+'</li>').join('')+'</ol>'
 let html=tab==='guide'?'<h3>'+l.question+'</h3>'+list(l.steps)+'<div class="callout"><b>Öğrenme kanıtı</b><p>'+l.evidence+'</p></div>':tab==='activity'?'<h3>Malzemeler · 10–15 dk</h3><p>'+l.kit+'</p>'+list(l.activity)+'<div class="callout"><b>Grup çalışmasının ürünü</b><p>'+l.result+'</p></div>':'<h3>'+o.u.unit+'</h3><p>'+l.goal+'</p><h3>Kavram yanılgısına dikkat</h3><p>'+l.mis+'</p><h3>Gözlem ölçütü</h3><p>'+l.evidence+'</p>'+source(o.u)
 if(tab==='proof'&&l.id==='tutulma'&&l.proof)html+='<h3>Beş adımda öğrenci kanıtı</h3>'+list(l.proof.map(([code,name,action])=>'<b>'+code+' · '+name+'</b><br>'+action))+'<h3>Bilimsel denetim</h3><p>Deney görünümünde Güneş küçültülür ve uzaklıklar kısaltılır. Gerçek ölçek düğmesiyle çapları ve uzaklıkları aynı ölçekte karşılaştırın. Güneş’i göster seçeneğiyle üç cismi kadraja alın. Dünya’dan görünüm her iki geçişte sabit kalmalıdır. Çaplar ortalama yarıçaplardan, uzaklıklar merkezlerden hesaplanır. Güneş uzaklığı 1 astronomik birim kabul edilir. Model tarih tahmini yapmaz.</p><p>İki kontrol örneği deneyin. Merkez gözlem noktası seçiliyken tam hizada ve yeni ayda 363.300 km için tam, 405.500 km için halkalı Güneş tutulması görünür. Dolunayda aynı uzaklıklarda tam Ay tutulması görülür. 11.000 km sapmada ikisi de gerçekleşmez.</p><p>Alan uzmanı incelemesi ve gerçek sınıfta deneme ayrıca kaydedilmelidir.</p><p><a href="https://science.nasa.gov/eclipses/geometry/" target="_blank" rel="noopener">NASA · Tutulma geometrisi</a></p>'
 if(tab==='proof'&&l.science)html+='<h3>Öğrencinin göstereceği kanıtlar</h3>'+list(l.proof.map(([code,name,action])=>'<b>'+code+' · '+name+'</b><br>'+action))+'<h3>Bilimsel denetim</h3><p>'+l.science+'</p>'+(l.reference?'<a href="'+l.reference+'" target="_blank" rel="noopener">MEB · Öğretim programı</a>':l.id==='golge'?'<a href="https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/399" target="_blank" rel="noopener">MEB · Tam gölgenin oluşumu</a>':l.id==='mevsim'?'<a href="https://science.nasa.gov/earth/facts/" target="_blank" rel="noopener">NASA · Dünya’nın eğikliği ve dolanması</a>':l.id==='enerji'?'<a href="https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/429" target="_blank" rel="noopener">MEB · Kuvvet ve Enerjiyi Keşfedelim</a>':l.id==='gol'?'<a href="https://www.usgs.gov/water-science-school/science/water-density" target="_blank" rel="noopener">USGS · Suyun yoğunluğu</a>':l.id==='stadyum'?'<a href="https://www.physicsclassroom.com/class/1DKin/Lesson-1/Speed-and-Velocity" target="_blank" rel="noopener">The Physics Classroom · Sürat ve hız</a>':'<a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/" target="_blank" rel="noopener">NASA · Newton’un hareket yasaları</a>')
 if(tab==='guide'&&gameIds.includes(l.id))html+='<h3>Sınıfta ses</h3><p>İlk hamlede müzik başlar. Nota müziği, hoparlör efektleri açıp kapatır. Oyun alanındayken M tuşuyla tüm sesleri kapatabilir, tekrar basarak önceki ayarına dönebilirsin.</p>'
 if(tab==='guide'&&challenges[l.id])html+='<h3>Bir arkadaşınla dene</h3><p>'+challenges[l.id]+'</p>'
 if(l.id==='enerji'&&tab!=='activity'){
 let txt='<h3>FB.7.2.2 · Hareket, yükseklik ve esneklik</h3><p>Tek vadide sürtünmeyi kapat. Aynı topu önce yukarıda, sonra inişte, son olarak en altta incele.</p><div style="display:flex;justify-content:space-evenly;align-items:center;background:#eef3f4;color:#102236;border-radius:12px;padding:14px;text-align:center"><div><img src="enerji/amber.webp" height="46" alt="Top"><br>Salıncaktaki top</div><div><img src="dinamometre/art/1.webp" width="20" height="50" alt="Serbest yay"><br>Serbest yay</div><div><img src="dinamometre/art/1.webp" width="20" height="92" alt="Gerilmiş yay"><br>Gerilmiş yay</div></div>'
 html=txt+list(['Her anda topun süratini ve yerden yüksekliğini kaydet. Hangi anda hem hareket hem çekim potansiyel enerjisi var?','Gerilmiş yayla yukarıda bekleyen topun bir benzerliğini yaz. Hareketli top ile gerilmiş yayın iki farkını belirt.','Sarkaçta topu başka bir yükseklikten bırak. Önceki karşılaştırmanı yeni bir ölçümle sına.'])+'<p><b>Bu dersin kanıtı</b> · Üç anda sınıflama, bir benzerlik, iki fark ve yeni bir örnekte gerekçeli öngörü.</p><hr><h3>FB.7.2.3 · Dönüşüm ve korunum</h3>'+html
 }
 modal(l.title,info(l)+tabs+html+'<div class="links">'+(current?btn(resumeLabel(l.id),'return',l.id,'','primary'):start(l))+video(l)+'</div>')
}
function clip(l){
 modal(l.title+' · Giriş','<video controls muted playsinline autoplay src="'+l.id+'.mp4'+(extraLabs.has(l.id)?'?v=130':l.id==='kollar'?'?v=88':l.id==='lamba'?'?v=81':l.id==='ses'?'?v=40':l.id==='surtunme'?'?v=31':l.id==='denge'?'?v=2fefc28da3':'')+'" aria-label="'+l.name+' giriş videosu"></video><details><summary>Yazılı anlatım · 24 sn</summary><p>'+l.caption+'</p></details><h3>'+l.question+'</h3><div class="links">'+(current?btn('Deneye dön','return',l.id,'','primary'):start(l))+btn('Ders planı','guide',l.id,'book','soft')+'</div>')
}
function loadFilm(l){
 const movie=document.createElement('video'),cc=$('captions')
 movie.id='sim';movie.controls=true;movie.playsInline=true;movie.preload='metadata'
 movie.poster=l.id+'.webp';movie.setAttribute('aria-label',l.title)
 movie.src=l.id+'/film.mp4'
 const tr=document.createElement('track')
 tr.kind='captions';tr.label='Türkçe';tr.srclang='tr';tr.src=l.id+'/tr.vtt'
 movie.append(tr)
 function syncCC(){
  if(movie.isConnected)cc.setAttribute('aria-pressed',String(tr.track.mode==='showing'))
 }
 movie.textTracks.addEventListener('change',syncCC)
 tr.onerror=()=>{if(movie.isConnected)notify('Altyazı yüklenemedi. Filmi yeniden açabilirsin.')}
 movie.onerror=()=>{if(movie.isConnected)notify('Film yüklenemedi. Bağlantını kontrol edip tekrar dene.')}
 movie.onpointerdown=()=>{if($('stage').classList.contains('barOpen'))$('barHandle').click()}
 $('sim').replaceWith(movie)
 cc.hidden=false
 cc.onclick=()=>{tr.track.mode=tr.track.mode==='showing'?'disabled':'showing';syncCC()}
 syncCC()
 movie.focus({preventScroll:true})
}
function unloadFilm(){
 const movie=$('sim')
 if(movie.tagName!=='VIDEO')return
 movie.pause();movie.removeAttribute('src')
 movie.onerror=null;movie.load()
 $('captions').hidden=true;$('captions').onclick=null
}
function launch(id){
 if(current!==id)window.twinGuide?.close()
 if(current===id){
  if(id==='akim')$('sim').contentWindow?.openStation?.(location.hash.split('/')[2])
  return
 }
 unloadFilm()
 const section=sections[page]
 $('leave').innerHTML=ico(section.icon)+(page==='animasyonlar'?'Animasyonlar':section.label)
 current=id;oldtop=scrollY;$('playing').textContent=(id==='akim'?'Ölçü İstasyonu · ':'')+labels(lesson(id))+' · '+lesson(id).name
 $('stage').classList.toggle('simple',simulations.some(l=>l.id===id));$('stage').hidden=false;document.body.classList.add('live');document.querySelector('main').inert=true;document.querySelector('header').inert=true
 if(isFilm(id)){
  $('playing').textContent=lesson(id).title
  loadFilm(lesson(id));return
 }
 const frame=document.createElement('iframe');frame.id='sim';frame.title=lesson(id).title;frame.allowFullscreen=true;screenView.attach(frame);
 if(simulations.some(l=>l.id===id)){
  frame.addEventListener('load',()=>{if(frame===$('sim')&&current===id)window.twinGuide?.open(id,frame)},{once:true})
 }
 frame.src=["newton","piston","isiolc","cark","yoghes","teleskop","nefes","karisim","sinifla","yolmak","titresim","ikiolay","phdir","dayanim","amper","volt","lambaev","motor"].includes(id)?id+'/index.html?v=135':["dinamometre","tohum","ayna","yuk","kaldirac","yaprak"].includes(id)?id+'/index.html?v=131':extraLabs.has(id)?id+'/index.html?v=130':isModel(id)?id+'/index.html?v='+(lesson(id).version||102):gameIds.includes(id)?id+'/index.html?v=98':id==='golge'?'golge/index.html?v=120':id==='mevsim'?'mevsim/index.html?v=120':id==='enerji'?'enerji/index.html?v=118':id==='tutulma'?'tutulma/ana118.html?v=118':id==='renk'?'renk/index.html?v=120':id==='optik'?'optik/index.html?v=120':id==='isi'?'isi/index.html?v=120':id==='yogunluk'?'yogunluk/ana118.html?v=118':id==='ay'?'ay/index.html?v=120':id==='ayirac'?'ayirac/index.html?v=120':id==='isin'?'isin/index.html?v=120':id==='kutle'?'kutle/index.html?v=120':id==='buz'?'buz/index.html?v=120':id==='genlesme'?'genlesme/index.html?v=120':id==='sogurma'?'sogurma/index.html?v=120':id==='tepkime'?'tepkime/index.html?v=120':id==='ses'?'ses/index.html?v=120':id==='mercek'?'mercek/index.html?v=120':id==='is'?'is/index.html?v=120':id==='akim'?'akim/index.html?v=120'+(/^#deney\/akim\/(pil|sir|adim|kur)$/.test(location.hash)?'#'+location.hash.split('/')[2]:''):id==='seker'?'seker/index.html?v=120':id==='yansima'?'yansima/index.html?v=120':id==='bezelye'?'bezelye/index.html?v=120':id==='hal'?'hal/ana118.html?v=118':id==='direnc'?'direnc/index.html?v=118':id==='surtunme'?'surtunme/index.html?v=120':id==='kollar'?'kollar/index.html?v=120':id==='lamba'?'lamba/ana118.html?v=118':id==='denge'?'denge/index.html?v=120':id==='gol'?'gol/index.html?v=120'+(location.hash.endsWith('/iskele')?'#iskele':''):id==='kuvvet'?'kuvvet/ana118.html?v=118':id==='stadyum'?'stadyum/index.html?v=120'+(location.hash.endsWith('/serbest')?'#serbest':''):id+'/index.html?v=118';$('sim').replaceWith(frame);screenView.fit();($('playerBar').inert?$('barHandle'):$('leave')).focus({preventScroll:true})
}
function finish(){
 window.twinGuide?.close()
 if(!current)return
 unloadFilm();screenView.leave();current='';const blank=document.createElement('span');blank.id='sim';$('sim').replaceWith(blank);$('stage').hidden=true;document.body.classList.remove('live');document.querySelector('main').inert=false;document.querySelector('header').inert=false;scrollTo(0,oldtop)
}
function route(){
 $('sheet').close()
 let hash=location.hash.slice(1),id=hash.split('/')[1]
 if(hash.startsWith('deney/')&&lesson(id)){
  const via=history.state?.via
  const source=via==='kayit'||via==='harita'?via:typeSection(id)
  if(page!==source){page=source;initPage(history.state?.query||'',history.state?.grade||0)}
  launch(id);return
 }
 const live=!!current;finish()
 const name=Object.keys(sections).includes(hash)?hash:'simulasyonlar'
 if(live&&page===name)return
 page=name;initPage(history.state?.query||'',history.state?.grade||0);scrollTo(0,0)
}
$('close').onclick=()=>$('sheet').close()
$('sheet').onclose=()=>{if(!$('sheet').open)$('content').innerHTML=''}
$('sheet').onclick=e=>{if(e.target===$('sheet')){let b=$('sheet').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('sheet').close()}}
$('find').oninput=render;$('grade').onchange=()=>{tools();render()}
$('help').onclick=()=>{
 if(isFilm(current))$('sim').pause()
 guide(lesson(current))
}
$('leave').onclick=()=>isFilm(current)?returnToCatalog():modal(isModel(current)?'Modelden çıkılsın mı?':gameIds.includes(current)?'Oyundan çıkılsın mı?':'Simülasyondan çıkılsın mı?','<p>'+(current==='alyuvar'?'Çıkınca çektiğin kareler, kurduğun model ve öğretmen özeti silinecek. Özeti saklamak için önce Öğretmen menüsünden yazdırabilirsin.':current==='molekul'?'Çıkınca kurduğun modeller ve bu oturumdaki defter notların silinecek.':isModel(current)?'Çıkınca bu oturumdaki çizimler, gözlem listeleri ve kurduğun model sıfırlanacak.':current==='marti'?'Bu maç ve karnesi kapanacak. Tarayıcıya kaydedilen lig rekorları ve yıldızlar korunacak.':current==='pirpir'?'Uçuş ve gözlem defteri kapanacak. Tarayıcıya kaydedilen rozetler korunacak.':current==='kurtarma'?'Bu sınıf turu ve turdaki gözlemler silinecek. Sekiz görevli oyunda bu tarayıcıya kaydedilen ilerleme korunacak.':['tutulma','kuvvet','stadyum','gol'].includes(current)?'Düzenek sıfırlanır. Defterin bu sekmedeki oturum boyunca saklanır.':current==='lamba'?'Düzenek sıfırlanır. Defterdeki kayıtlar kalır.':current==='kollar'?'Masalar sıfırlanır. Defter kayıtların bu tarayıcıda saklanır.':current==='akim'?'Düzenek sıfırlanır. Kaydedilen ölçümleri bu tarayıcıda Defterim’den açabilirsin.':'Çıkınca bu deneydeki düzenek ve oturum notları sıfırlanır.')+'</p><div class="links">'+btn(resumeLabel(current),'return','','','soft')+btn(sections[page].back,'exit','','','primary')+'</div>')
// The outer document owns fullscreen, including its lesson dialogs.
// Resizing the same iframe preserves pending measurements and pointer targets.
const screenView=(()=>{
 const root=document.documentElement,stage=$('stage'),area=$('experiment')
 const bar=$('playerBar'),handle=$('barHandle')
 const controls=[$('full'),$('stageFull')]
 const element=()=>document.fullscreenElement||document.webkitFullscreenElement
 let pending=false,fromStage=false,windowMode=false,barTimer
 const presenting=()=>element()===root||windowMode
 function fit(){
  const frame=$('sim')
  if(stage.hidden||!frame||frame.tagName!=='IFRAME')return
  const w=area.clientWidth,h=area.clientHeight
  if(!w||!h)return
  const minHeight=stage.classList.contains('simple')?780:presenting()?720:672
  const scale=w>h?Math.min(1,w/1280,h/minHeight):1
  const width=Math.floor(w/scale+.001),height=Math.floor(h/scale+.001)
  const transform=scale<1?'scale('+scale+')':'none'
  if(frame.width===String(width)&&frame.height===String(height)&&frame.style.transform===transform)return
  frame.width=width;frame.height=height
  frame.style.width=width+'px';frame.style.height=height+'px';frame.style.transform=transform
 }
 function reveal(show,autoHide=false){
  clearTimeout(barTimer)
  bar.inert=presenting()&&!show
  stage.classList.toggle('barOpen',show&&presenting())
  handle.setAttribute('aria-expanded',String(show))
  handle.title=show?'Üst çubuğu gizle':'Ders planı ve ekran seçenekleri'
  handle.setAttribute('aria-label',handle.title)
  if(autoHide)barTimer=setTimeout(()=>{
   if(presenting()&&!$('sheet').open&&!bar.contains(document.activeElement)&&!bar.matches(':hover'))reveal(false)
  },2400)
 }
 function sync(){
  if(element()===root)windowMode=false
  const on=presenting()
  if(!on)fromStage=false
  stage.classList.toggle('presenting',on)
  for(const b of controls){
   b.title=on?(windowMode?'Pencere görünümünden çık':'Tam ekrandan çık'):'Tam ekran'
   b.setAttribute('aria-label',b.title)
   b.setAttribute('aria-pressed',String(on))
   b.innerHTML=ico(on?'shrink':'full',22)
  }
  if(on&&current){
   if(document.activeElement===$('stageFull'))handle.focus({preventScroll:true})
   reveal(false)
  }else reveal(!on)
  fit()
 }
 async function toggle(){
  if(pending)return
  pending=true
  const exiting=!!element()
  try{
   if(windowMode)windowMode=false
   else if(exiting)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else{
    fromStage=!!current
    if(root.requestFullscreen)await root.requestFullscreen()
    else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen()
    else throw Error('Fullscreen unavailable')
   }
  }catch{
   if(current&&!exiting){
    windowMode=true
    notify('Tarayıcı tam ekrana izin vermedi. Deney pencereye sığdırıldı.')
   }else notify(exiting?'Çıkmak için Esc tuşunu kullan.':'Tam ekran için tarayıcı menüsünü kullan.')
  }finally{pending=false;sync()}
 }
 function leave(){
  if(windowMode){windowMode=false;sync()}
  if(fromStage&&element()===root)toggle()
 }
 function escape(e){
  if(e.key!=='Escape'||e.defaultPrevented||$('sheet').open||!windowMode)return
  if(e.currentTarget.querySelector('dialog[open]'))return
  windowMode=false;sync();$('stageFull').focus({preventScroll:true})
 }
 function bindDoc(doc){
  if(!doc)return
  doc.addEventListener('pointerdown',()=>{if(presenting())reveal(false)},{passive:true})
  doc.addEventListener('keydown',escape)
  // Standalone labs keep their own control. Only suppress the duplicate in this player.
  const old=doc.querySelector('button#full,button#wide[aria-label="Tam ekran"]')
  if(old&&!doc.documentElement.hasAttribute('data-pilot'))old.style.setProperty('display','none','important')
 }
 function attach(frame){
  frame.addEventListener('load',()=>{
   if(!frame.isConnected)return
   const doc=frame.contentDocument
   if(!doc)return
   bindDoc(doc)
   const bench=doc.getElementById('workbench')
   if(bench){
    const update=()=>bindDoc(bench.contentDocument)
    bench.addEventListener('load',update)
    update()
   }
   fit()
  })
 }
 handle.onclick=()=>{
  const open=!stage.classList.contains('barOpen')
  reveal(open,true)
  if(open&&handle.matches(':focus-visible'))$('stageFull').focus({preventScroll:true})
 }
 bar.addEventListener('pointerleave',()=>{if(presenting()&&!bar.inert)reveal(true,true)})
 document.addEventListener('keydown',escape)
 for(const b of controls)b.addEventListener('click',toggle)
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync)
 if(typeof ResizeObserver==='function')new ResizeObserver(fit).observe(area)
 window.addEventListener('resize',fit)
 sync()
 return {attach,fit,leave}
})()

function returnToCatalog(){
 const id=current
 history.replaceState({query:$('find').value,grade:grade()},'','#'+page);route()
 document.querySelector('#items [data-id="'+id+'"][data-op="start"],#items [data-id="'+id+'"][data-op="guide"]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-op],[data-book]');if(!a)return
 let {op,id}=a.dataset,l=lesson(id)
 if(a.hasAttribute('data-book')){location.href='uretim.html';return}
 if(op==='start'){ $('sheet').close();history.pushState({via:page,query:$('find').value,grade:grade()},'','#deney/'+id);route()
  if(isFilm(id))$('sim').play().catch(()=>{ /* Native controls remain available. */ })
 }
 if(op==='show'){slide=+id;hero();$('hero').querySelector('.on').focus({preventScroll:true})}
 if(op==='pin'){
  let exists=saved.includes(id);saved=exists?saved.filter(x=>x!==id):saved.concat(id)
  let ok=set('pins',saved);render();notify(!ok?'Yalnızca bu oturumda saklanır.':exists?'Kayıt kaldırıldı.':'Kaydedilenlere eklendi.')
 }
 if(op==='video')clip(l)
 if(['guide','proof','activity'].includes(op))guide(l,op)
 if(op==='empty'){
  const o=lookup(id),idea=ideas[id];modal(o.code,'<p>'+o.u.g+'. sınıf · '+o.u.unit+'</p><h3>'+o.text+'</h3><p>Bu kazanım için henüz bir içerik yok.</p>'+(idea?'<div class="callout"><b>Atölye fikri · '+idea[0]+'</b><p>'+idea[1]+'</p></div>':'')+source(o.u))
 }
 if(op==='brief')location.href='uretim.html?kod='+id+'#form'
 if(op==='exit')returnToCatalog()
 if(op==='return'){
  $('sheet').close()
  if(isFilm(id))$('sim').focus({preventScroll:true})
 }
 if(op==='clear')initPage()
 if(op==='home')location.hash='simulasyonlar'
 if(op==='findmap'){history.pushState({query:$('find').value,grade:grade()},'','#harita');route()}
})
addEventListener('hashchange',route);route()

window.sadeHost={how:()=>window.twinGuide?.open(current,$('sim')),home:()=>{if(extraLabs.has(current)||current==='iletim')returnToCatalog();else location.hash='simulasyonlar'},plan:()=>$('help').click(),full:()=>$('stageFull').click()}
