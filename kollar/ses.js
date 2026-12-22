'use strict'
const Ses=(()=>{
 let enabled=true,ctx,mix
 try{enabled=localStorage.getItem('twin-efektler')!=='off'}catch{}
 const button=document.getElementById('speaker')
 function paint(){
  button.setAttribute('aria-pressed',String(enabled))
  button.title=enabled?'Sesi kapat':'Sesi aç';button.setAttribute('aria-label',button.title)
  button.querySelector('use').setAttribute('href',enabled?'#audio':'#mute')
 }
 function start(){
  if(!enabled)return
  try{
   if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();mix=ctx.createGain();mix.gain.value=.55;mix.connect(ctx.destination)}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
 }
 function voice(t,offset,length,f,volume,end=f,q=1){
  const v=ctx.createGain(),at=ctx.currentTime+offset
  let o
  if(t==='dust'){
   const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate)
   const pcm=b.getChannelData(0)
   for(let j=0;j<pcm.length;j++)pcm[j]=Math.random()*2-1
   o=ctx.createBufferSource();o.buffer=b
   const filt=ctx.createBiquadFilter();filt.type='bandpass';filt.Q.value=q;filt.frequency.setValueAtTime(f,at);filt.frequency.exponentialRampToValueAtTime(end,at+length)
   o.connect(filt);filt.connect(v)
  }else{
   o=ctx.createOscillator();o.type=t;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+length);o.connect(v)
  }
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(volume,at+.002)
  v.gain.exponentialRampToValueAtTime(.0001,at+length)
  v.connect(mix);o.start(at);o.stop(at+length+.01)
 }
 const wood=['sine',0,.10,290,.24,118],snap=['dust',0,.044,3100,.65,980,1.3]
 const fx={
  thunder:[['dust',0,1.95,290,.39,75,.7],['dust',.04,1.8,140,.52,62,1],['dust',.17,2.9,320,.27,100,.5],['dust',.62,2.1,155,.32,48],['sine',.045,.68,90,.12,38]],
  surge:[['dust',0,1.35,960,.1,330,.5],['dust',.1,1.86,495,.11,170,.6],['sine',.2,.76,186,.075,157],['sine',.2,.71,370,.022,314]],
  wire:[snap,['dust',.055,.06,2400,.43,1000],['triangle',.04,.105,420,.13,122],['dust',.115,.04,3500,.43,950]],
  pick:[['dust',0,.035,2600,.23,850],['sine',0,.083,723,.06,690]],
  error:[['triangle',0,.132,300,.16,191],['sine',.105,.15,190,.135,183]],
  on:[snap,wood,['dust',.037,.07,1450,.49,480],['sine',.033,.1,920,.095,665]],
  off:[['dust',0,.062,1280,.68,3600],['triangle',.008,.067,550,.18,320],['dust',.062,.06,2750,.42,530]],
  cell:[['dust',0,.17,570,.38,2230],['sine',.016,.15,870,.05,555],['dust',.09,.062,2640,.69,810],['sine',.094,.127,285,.29,128]],
  remove:[['dust',0,.112,1800,.42,3650],['triangle',.017,.056,290,.17,512],['dust',.071,.113,480,.29,1190]],
  bulb:[['dust',0,.13,2100,.22,1240],['dust',.083,.12,1650,.27,2900],['sine',.145,.14,832,.11],['sine',.145,.26,2550,.047],['sine',.148,.20,3180,.028]],
  loose:[['sine',0,.13,1990,.065],['dust',.01,.11,1920,.28,3460],['dust',.086,.14,1640,.23,2820]],
  clip:[snap,['sine',.005,.074,1090,.085,780],['dust',.03,.056,4700,.4,1550]],
  save:[['dust',0,.054,2200,.42,665],['triangle',.01,.063,380,.18,170],['dust',.074,.065,2600,.47,1640]],
  meter:[['sine',0,.1,1320,.08],['sine',.055,.08,1760,.053]],
  lift:[wood,['dust',0,.073,560,.26,850]], success:[['sine',0,.22,587,.13],['sine',.09,.24,740,.13],['sine',.18,.34,880,.13]]
 }
 function play(name){
  start();if(!ctx||!enabled)return
  try{for(let v of fx[name]||fx.lift)voice(...v)}catch{}
 }
 button.onclick=()=>{enabled=!enabled;if(mix)mix.gain.value=enabled?.55:0;paint();try{localStorage.setItem('twin-efektler',enabled?'on':'off')}catch{}if(enabled)play('on')}
 document.addEventListener('pointerdown',start,{passive:true});paint()
 return {play}
})()
