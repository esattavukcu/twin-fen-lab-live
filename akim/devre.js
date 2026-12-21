'use strict'
// One ideal source, up to three resistive lamps. Infinite voltmeter resistance.
// Work in terminal space: positions on the desk never determine connectivity.
const Masa=(()=>{
 const pins=['neg','pos','l','r','s','t','an','ap','l2','r2','l3','r3']
 const resistances=[4,8,12]
 const empty=()=>({cells:[1,1],dc:false,u:3,kind:1,bulb:true,closed:true,
  wires:[],measure:[null,null],place:{}})
 const wire=(a,b,color='black',route='')=>({a,b,color,route})
 function start(ready=false){
  const d=empty()
  d.wires=[wire('r','s','red'),wire('t','neg','black','bottom')]
  if(ready){
   d.wires.push(wire('pos','l','red'))
   split(d,2)
   d.measure=['l','r']
  }
  return d
 }
 function split(d,index){
  if(d.wires.some(e=>[e.a,e.b].some(p=>p==='an'||p==='ap')))return false
  const e=d.wires[index]
  if(!e)return false
  const rev=calc(d).way[index]===-1
  const ends=rev?['an','ap']:['ap','an']
  d.wires.splice(index,1,wire(e.a,ends[0],e.color,e.route==='bottom'?'return':''),wire(ends[1],e.b,e.color,e.route==='bottom'?'left':''))
  return true
 }
 // A module's sign is relative to traversal, from the left socket to the right.
 function pack(cells){
  const rows=cells.map((s,i)=>{
   const backwards=i%2!==0
   return {input:backwards?'right':'left',output:backwards?'left':'right',positiveRight:backwards?s<0:s>0,volts:1.5*s}
  })
  return {rows,volts:rows.reduce((a,r)=>a+r.volts,0)}
 }
 const source=d=>d.dc?d.u:pack(d.cells).volts
 // Each connection joins actual terminals. The ideal voltmeter adds no path.
 const pairs=[['l','r'],['l2','r2'],['l3','r3']]
 const kinds=d=>[d.bulb?d.kind:null,...(d.extra||[])]
 // A wiring hint is only appropriate if the outside leads already form the
 // two ends of this exercise. Never replace the student's custom wiring.
 const links={series:[['r','l2']],parallel:[['l','l2'],['r','r2']]}
 function pairBench(d){
  if(d.extra?.length!==1)return null
  const find=([p,q])=>d.wires.findIndex(({a,b})=>a===p&&b===q||a===q&&b===p)
  const bare=[['pos','l']],measured=[['pos','ap'],['an','l']]
  const supply=find(bare[0])>=0?bare:measured
  if(![...supply,['r2','s'],['t','neg']].every(pair=>find(pair)>=0))return null
  const series=links.series.map(find),parallel=links.parallel.map(find)
  if(d.wires.length!==supply.length+2+[...series,...parallel].filter(i=>i>=0).length)return null
  const shape=series[0]>=0?(parallel.every(i=>i<0)?'series':'bridge'):
    parallel.every(i=>i>=0)?'parallel':parallel.every(i=>i<0)?'gap':'partial'
  return {series,parallel,shape}
 }
 function twoLamps(parallel=false){
  const t=start(true)
  t.extra=[t.kind]
  t.wires[0].a='r2'
  for(const [a,b] of links[parallel?'parallel':'series'])t.wires.push(wire(a,b,'red'))
  return t
 }
 function addLamp(d){
  const k=kinds(d),n=k.length
  if(n>=3)return false
  const a=pairs[n-1][1],[l,r]=pairs[n]
  if(pairBench(d)?.shape==='parallel'){
   const out=d.wires.find(e=>[e.a,e.b].includes('s')&&[e.a,e.b].includes(a))
   if(out.a===a)out.a=r;else out.b=r
   d.wires.push(wire('l2',l,'red'),wire(a,r,'red'))
   d.extra.push(k[1]??d.kind)
   return true
  }
  // Insert the socket into the outgoing lead. Measuring probes stay on their screws.
  d.wires=d.wires.map(e=>({...e,a:e.a===a?r:e.a,b:e.b===a?r:e.b}))
  d.wires.push(wire(a,l,'red'))
  ;(d.extra??=[]).push(k[n-1]??d.kind)
  return true
 }
 function removeLamp(d){
  if(!d.extra?.length)return false
  const n=d.extra.length,[l,r]=pairs[n],a=pairs[n-1][1]
  const chained=d.wires.some(e=>(e.a===a&&e.b===l)||(e.b===a&&e.a===l))
  const joined=d.wires.some(e=>(e.a===a&&e.b===r)||(e.b===a&&e.a===r))
  const wires=[]
  for(let {a:x,b:y,color,route} of d.wires){
   if(x===l||y===l||(!chained&&!joined&&(x===r||y===r)))continue
   if(x===r)x=a
   if(y===r)y=a
   if(x===y||wires.some(e=>(e.a===x&&e.b===y)||(e.a===y&&e.b===x)))continue
   wires.push(wire(x,y,color,route))
  }
  const trial={...d,extra:d.extra.slice(0,-1),wires,measure:d.measure.map(p=>p===l||p===r?null:p)}
  if(calc(trial).short)trial.wires=d.wires.filter(e=>![l,r].includes(e.a)&&![l,r].includes(e.b))
  Object.assign(d,trial)
  return true
 }
 function calc(d){
  const E=source(d),wireCount=d.wires.length,types=kinds(d)
  const edge=d.wires.slice()
  const sw=edge.length;edge.push(d.closed?wire('s','t'):null)
  const meter=edge.length;edge.push(wire('ap','an'))
  const load=edge.length
  const lamps=types.map((kind,i)=>{
   const [a,b]=pairs[i]
   return {kind,a,b,R:kind==null?null:resistances[kind]}
  })
  const present=lamps.filter(o=>o.R)
  function reach(p,edges,omit=-1){
   const s=new Set([p])
   for(const node of s)edges.forEach((e,j)=>{
    if(!e||j===omit)return
    if(e.a===node)s.add(e.b)
    if(e.b===node)s.add(e.a)
   })
   return s
  }
  const at=new Map()
  for(const p of pins)if(!at.has(p))for(const q of reach(p,edge))at.set(q,p)
  const root=p=>at.get(p),same=(a,b)=>root(a)===root(b)
  const short=same('pos','neg')
  const circuit=edge.concat(present)
  const live=reach('pos',circuit),low=reach('neg',circuit)
  const Vnode=new Map([[root('pos'),E],[root('neg'),0]])
  // Only solve nodes with a source reference. Floating islands have no absolute voltage.
  const free=[...new Set([...live,...low].map(root))].filter(p=>!Vnode.has(p))
  const N=free.length,mat=free.map(()=>Array(N+1).fill(0))
  for(const {a,b,R} of present)for(const [i,j] of [[root(a),root(b)],[root(b),root(a)]]){
   const k=free.indexOf(i)
   if(k<0||i===j)continue
   mat[k][k]+=1/R
   if(Vnode.has(j))mat[k][N]+=Vnode.get(j)/R
   else mat[k][free.indexOf(j)]-=1/R
  }
  for(let i=0;i<N;i++){
   const pivot=mat[i][i]
   for(let j=i;j<=N;j++)mat[i][j]/=pivot
   for(let k=0;k<N;k++)if(k!==i){
    const f=mat[k][i]
    for(let j=i;j<=N;j++)mat[k][j]-=f*mat[i][j]
   }
  }
  free.forEach((p,i)=>Vnode.set(p,mat[i][N]))
  const clean=x=>Math.abs(x)<1e-11?0:x
  function voltage(a,b){
   if(!a||!b||short)return null
   if(same(a,b))return 0
   const x=Vnode.get(root(a)),y=Vnode.get(root(b))
   if(x!=null&&y!=null)return clean(x-y)
   return reach(a,circuit).has(b)?0:null
  }
  const injection=Object.fromEntries(pins.map(p=>[p,0])),way={}
  for(const [i,o] of lamps.entries()){
   o.V=voltage(o.a,o.b)
   o.I=o.R&&o.V?o.V/o.R:0
   o.power=o.I*o.I*o.R
   if(o.I)way[load+i]=Math.sign(o.I)
   injection[o.a]-=o.I;injection[o.b]+=o.I
  }
  const sum=points=>clean([...points].reduce((acc,p)=>acc+injection[p],0))
  const sourceI=-sum(reach('pos',edge))
  injection.pos+=sourceI;injection.neg-=sourceI
  const current=Math.abs(sourceI),flowing=current>0&&!short
  const through=['an','ap'].every(p=>d.wires.some(e=>e.a===p||e.b===p))
  const bypass=reach('ap',edge,meter).has('an')
  // A split between parallel ideal wires is undetermined. Only show unambiguous flows.
  const currents=edge.map((e,i)=>{
   if(!e||short)return 0
   const side=reach(e.a,edge,i)
   if(side.has(e.b))return null
   const I=sum(side)
   if(I)way[i]=Math.sign(I)
   return I
  })
  const A=through&&!short&&!bypass?currents[meter]:null
  const [red,black]=d.measure,V=voltage(red,black)
  const across=(p,q)=>!!red&&!!black&&!same(p,q)&&((same(red,p)&&same(black,q))||(same(red,q)&&same(black,p)))
  const exact=lamps.findIndex(o=>o.R&&[o.a,o.b].includes(red)&&[o.a,o.b].includes(black)&&across(o.a,o.b))
  const selected=exact>=0?exact:lamps.findIndex(o=>o.R&&across(o.a,o.b))
  const parallel=selected>=0,isSource=across('pos','neg')
  const serial=!!A&&flowing
  // U/I belongs to a single lamp only if no branch separates it from the ammeter.
  const cut=edge.slice(0,meter).concat(wire('pos','neg'))
  for(const lamp of present){
   const side=reach(lamp.a,cut.concat(present.filter(o=>o!==lamp)))
   lamp.inSeries=!side.has(lamp.b)&&side.has('ap')!==side.has('an')
  }
  const valid=!!(serial&&parallel&&V&&lamps[selected].inSeries)
  // Compare electrical nodes, not positions, brightness or meter values.
  // A missing bulb still has two socket terminals.
  const [left,right]=pairs[0]
  const parallelSockets=lamps.length>1&&!short&&!same(left,right)&&lamps.every(({a,b})=>
   same(a,left)&&same(b,right)||same(a,right)&&same(b,left))
  const totalMeter=flowing&&through&&!bypass&&!reach('pos',circuit,meter).has('neg')
  const whole=parallelSockets&&totalMeter&&parallel&&isSource&&present.length>1
  const R=lamps[selected>=0?selected:0].R??resistances[d.kind]
  const power=lamps[0].power,lampV=lamps[0].V
  return {E,R,short,flowing,through,bypass,serial,way,sw,meter,load,wireCount,current,power,A,V,lampV,parallel,isSource,valid,lamps,selected,parallelSockets,totalMeter,whole}
 }
 function recordOk(d){
  if(!d||!(d.extra===undefined||Array.isArray(d.extra)&&d.extra.length<=2&&d.extra.every(k=>k===null||[0,1,2].includes(k))))return false
  const validPins=pins.slice(0,8+(d.extra?.length||0)*2)
  return Array.isArray(d.cells)&&d.cells.length>=1&&d.cells.length<=5&&d.cells.every(x=>x===1||x===-1)&&
    typeof d.dc==='boolean'&&typeof d.closed==='boolean'&&typeof d.bulb==='boolean'&&
    Number.isFinite(d.u)&&d.u>=0&&d.u<=12&&[0,1,2].includes(d.kind)&&Array.isArray(d.wires)&&d.wires.length<=16&&
    d.wires.every(w=>w&&validPins.includes(w.a)&&validPins.includes(w.b)&&w.a!==w.b)&&Array.isArray(d.measure)&&d.measure.length===2&&d.measure.every(p=>p===null||validPins.includes(p))
 }
 function series(rows,k){
  const seen=new Map()
  for(const item of rows){
   const {valid,A,V,lamps,selected}=calc(item.d)
   if(valid&&lamps[selected].kind===k)seen.set(Math.abs(V),{u:Math.abs(V),i:Math.abs(A)})
  }
  return [...seen.values()].sort((a,b)=>a.u-b.u)
 }
 function fit(p){
  if(p.length<3)return null
  return p.reduce((s,m)=>s+m.u*m.i,0)/p.reduce((s,m)=>s+m.i*m.i,0)
 }
 return {pack,start,empty,wire,source,pins,resistances,calc,recordOk,series,fit,split,addLamp,removeLamp,kinds,pairs,pairBench,links,twoLamps}
})()
if(typeof module!=='undefined')module.exports=Masa
