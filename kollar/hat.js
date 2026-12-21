'use strict'
const Liman=(()=>{
 // A0–A1, B0–B1, negative and positive source terminals.
 const examples=[[[4,0],[1,2],[3,5]],[[4,2],[2,0],[5,3],[3,1]]]
 const fresh=(p=0)=>({w:examples[p].map(e=>e.slice()),n:1,on:true,inPlace:[true,true]})
 function nets(edges){
   let groups=[0,1,2,3,4,5]
   for(const [i,j] of edges){const a=groups[i],b=groups[j];groups=groups.map(x=>x===b?a:x)}
   return groups
 }
 function add(edges,i,j){
   if(![i,j].every(u=>Number.isInteger(u)&&u>=0&&u<6))throw Error('Uç')
   if(i===j)return 'İkinci bir uç seç.'
   const w=[...edges,[Math.min(i,j),Math.max(i,j)]],g=nets(w)
   if(nets(edges)[i]===nets(edges)[j])return 'Bu uçlar zaten telle bağlı.'
   if(g[4]===g[5])return 'Kısa devre! Koruma, pil uçlarını birleştiren teli engelledi.'
   if(g[0]===g[1]||g[2]===g[3])return 'Bu tel ampulü devre dışı bırakır. Başka bir uç seç.'
   return w
 }
 function paths(g,installed){
   const walk=(x,used)=>{
     if(x===g[5])return [used]
     let out=[]
     for(let k=0;k<2;k++){
       if(!installed[k]||used.includes(k))continue
       const a=g[k*2],b=g[k*2+1]
       if(a===x||b===x)out.push(...walk(a===x?b:a,[...used,k]))
     }
     return out
   }
   return walk(g[4],[])
 }
 function read(s){
   const g=nets(s.w),full=paths(g,[true,true])
   if(g[4]===g[5]||g[0]===g[1]||g[2]===g[3])throw Error('Kısa devre')
   const mode=full.length===2?'Paralel':full[0]?.length===2?'Seri':full.length?'Tek ampul':'Eksik bağlantı'
   const closed=s.on?paths(g,s.inPlace):[]
   const power=[0,0]
   for(const path of closed)for(const k of path)power[k]=(s.n/path.length)**2
   return {mode,power,count:closed.length,valid:s.on&&s.inPlace.every(Boolean)&&['Seri','Paralel'].includes(mode)}
 }
 function analyse(s,t){
   const a=read(s),b=read(t)
   if(!a.valid||!b.valid)return 'Bağlantı etkisini sınamak için her iki denemede anahtarı kapat, iki ampulü tak ve bağlantıyı tamamla.'
   if(s.n!==t.n)return 'Pil sayısı da farklı. Önce pil sayılarını eşitle.'
   if(a.mode===b.mode)return 'Bağlantı biçimi aynı. Kabloları değiştirip diğer bağlantıyı kur.'
   return 'Pil sayısı ve ampuller aynı. Her ampulün iki ölçümünü karşılaştır. Farkın nedenini kendi sözlerinle yaz.'
 }
 const validState=s=>s&&[1,2].includes(s.n)&&typeof s.on==='boolean'&&Array.isArray(s.inPlace)&&s.inPlace.length===2&&s.inPlace.every(x=>typeof x==='boolean')&&Array.isArray(s.w)&&s.w.length<=4&&s.w.every((e,i)=>Array.isArray(e)&&e.length===2&&e.every(x=>Number.isInteger(x)&&x>=0&&x<6)&&Array.isArray(add(s.w.slice(0,i),...e)))
 function routes(s){
   // Walk actual terminals, including each physical lead. No lead to a dead end is lit.
   const paths=[]
   if(s.on){
    const edges=s.w.map(([a,b],i)=>[a,b,i])
    s.inPlace.forEach((ok,i)=>{if(ok)edges.push([i*2,i*2+1,'AB'[i]])})
    const visit=(x,seen,used)=>{
     if(x===4){paths.push(used);return}
     for(const [a,b,k] of edges){
      const to=a===x?b:b===x?a:null
      if(to!==null&&!seen.includes(to))visit(to,[...seen,to],[...used,k])
     }
    }
    visit(5,[5],[])
   }
   return paths
 }
 return{fresh,add,read,analyse,validState,routes}
})()
if(typeof module!=='undefined')module.exports=Liman
