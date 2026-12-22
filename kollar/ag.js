'use strict'
// A..D use pairs of posts 0..7. The fixed switch leads to 9. Post 8 is negative.
const Ag=(()=>{
 const letters='ABCD',clone=x=>JSON.parse(JSON.stringify(x))
 const names=[...letters].flatMap(l=>[l+' sol',l+' sağ']).concat('Pil eksi','Anahtar çıkışı')
 const fmt=x=>Number(x.toFixed(3)).toString().replace('.',',')
 const score=p=>Math.round(p*1000)/1000
 function layout(m,k){
  if(k===0||m===1)return [[8,0],...Array.from({length:m-1},(_,i)=>[2*i+1,2*i+2]),[2*m-1,9]]
  // Two common conductors. Both terminals of every lamp are accessible.
  return [[8,0],[9,2*m-1],...Array.from({length:m-1},(_,i)=>[2*i,2*i+2]),...Array.from({length:m-1},(_,i)=>[2*i+1,2*i+3])]
 }
 function build(k=0,m=2,n=1){return {rev:84,w:layout(m,k),n,on:true,inPlace:Array(m).fill(true)}}
 function groups(w){
  const g=Array.from({length:10},(_,i)=>i)
  for(const [x,y] of w){const a=g[x],b=g[y];for(let i=0;i<10;i++)if(g[i]===b)g[i]=a}
  return g
 }
 // Walk actual leads (including shared ones) so unused tails never light up.
 function walk(w,present){
  const g=groups(w),adj=Array.from({length:10},()=>[]),paths=[]
  function link(a,b,k){adj[a].push([b,k]);adj[b].push([a,k])}
  w.forEach(([a,b],k)=>link(a,b,k))
  present.forEach((ok,i)=>{if(ok)link(2*i,2*i+1,letters[i])})
  function visit(i,seen,path,nets){
   if(i===8){paths.push(path);return}
   for(const [j,k] of adj[i]){
    // Enter an equipotential group only once, even if it contains many posts.
    const bit=1<<g[j]
    if(seen&(1<<j)||typeof k==='string'&&(nets&bit))continue
    visit(j,seen|(1<<j),path.concat(k),nets|bit)
   }
  }
  visit(9,1<<9,[],1<<g[9]);return paths
 }
 const lamps=path=>path.filter(k=>typeof k==='string')
 const validPin=(x,m)=>Number.isInteger(x)&&x>=0&&(x<2*m||x===8||x===9)
 function check(w,i,j,m=4){
  if(!validPin(i,m)||!validPin(j,m))return 'Masadaki iki ucu seç.'
  if(i===j)return 'Diğer vidayı seç.'
  const g=groups(w)
  if(g[i]===g[j])return 'Bu uçlar zaten bağlı. Başka bir uç seç.'
  const wires=w.concat([[i,j]]),next=groups(wires)
  if(next[8]===next[9])return 'Kısa devre riski. Pilin iki ucunu yalnız telle birleştirme.'
  for(let a=0;a<m;a++)if(next[2*a]===next[2*a+1])return letters[a]+' ampulünün iki ucunu telle birleştirmiş olursun. Başka bir uç seç.'
  const p=walk(wires,Array(m).fill(true))
  if(p.length>1&&p.some(x=>lamps(x).length>1))return 'Bu bağlantı karışık devre oluşturur. Bu masada seri veya paralel kurabilirsin.'
  return ''
 }
 function mixed(w,m){
  const paths=walk(w,Array(m).fill(true))
  return paths.length>1&&paths.some(p=>lamps(p).length>1)
 }
 function valid(s){
  if(!s||s.rev!==84||![1,2].includes(s.n)||typeof s.on!=='boolean'||!Array.isArray(s.w)||
    !Array.isArray(s.inPlace)||s.inPlace.length<1||s.inPlace.length>4||s.w.length>2*s.inPlace.length||!s.inPlace.every(x=>typeof x==='boolean'))return false
  if(!s.w.every((e,i)=>{if(!Array.isArray(e)||e.length!==2)return false
   const error=check(s.w.slice(0,i),e[0],e[1],s.inPlace.length)
   return !error||error.includes('karışık')
  }))return false
  return !s.on||!mixed(s.w,s.inPlace.length)
 }
 function restore(raw){
  if(valid(raw))return clone(raw)
  if(raw&&!raw.rev&&raw.inPlace?.length===2&&Array.isArray(raw.w)&&raw.w.every(e=>Array.isArray(e)&&e.every(x=>Number.isInteger(x)&&x>=0&&x<=5))){
   const s={...raw,rev:84,w:raw.w.map(e=>e.map(x=>x>=4?x+4:x))}
   if(valid(s))return s
  }
  return null
 }
 function read(s){
  const m=s.inPlace.length,all=walk(s.w,Array(m).fill(true))
  const blocked=all.length>1&&all.some(p=>lamps(p).length>1)
  const live=!s.on||blocked?[]:all.filter(p=>lamps(p).every(l=>s.inPlace[letters.indexOf(l)]))
  const power=Array(m).fill(0),segments=new Set(),connected=new Set(all.flatMap(lamps)).size
  for(const p of live){
   const ls=lamps(p)
   for(const b of ls)power[letters.indexOf(b)]=(s.n/ls.length)**2
   p.forEach(k=>segments.add(k))
  }
  const type=blocked?4:all.length>1?1:connected>1?0:connected===1?2:3
  const complete=!blocked&&connected===m,ok=complete&&s.on&&s.inPlace.every(Boolean)
  const label=['Seri','Paralel','Tek ampul','Eksik bağlantı','Yolu düzenle'][type]
  return {type,blocked,label,connected,complete,ok,live,all,power,segments,m}
 }
 function compare(x,y){
  const a=read(x),b=read(y)
  if(!a.ok||!b.ok)return 'Açık yol ya da eksik ampul var. Bunu arıza gözlemi olarak saklayabilirsin. Parlaklık deneyi için tüm ampulleri yak.'
  const changes=[x.n!==y.n?'pil sayısı':'',a.m!==b.m?'ampul sayısı':'',a.type!==b.type&&a.m>1&&b.m>1?'bağlantı biçimi':''].filter(Boolean)
  if(!changes.length)return 'İki düzeneğin koşulları aynı. Bir değişken seçip yeniden dene.'
  if(changes.length>1)return 'Birlikte değişenler • '+changes.join(', ')+'. Bağlantının etkisini ayırmak için pil ve ampul sayısını eşitle.'
  if(a.type!==b.type&&a.m>1&&b.m>1)return 'Yalnız bağlantı değişti. A ampulü · '+a.label+' '+fmt(a.power[0])+' puan · '+b.label+' '+fmt(b.power[0])+' puan. Hangi bağlantıda daha parlak?'
  if(a.m===1||b.m===1)return 'Yalnız '+changes[0]+' değişti. Seri ve paraleli karşılaştırmak için iki masaya da en az ikişer özdeş ampul tak.'
  return 'Yalnız '+changes[0]+' değişti. Bağlantının etkisini sınamak için iki masada da aynı sayıda pil ve ampul kullan.'
 }
 return {mixed,letters,names,fmt,score,clone,layout,build,valid,restore,read,walk,groups,check,compare}
})()
if(typeof module!=='undefined')module.exports=Ag
