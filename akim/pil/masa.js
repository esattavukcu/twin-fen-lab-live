'use strict'
window.PilMasa=(()=>{
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  const bar='M3 2L5 0H19L21 2L19 4H5Z'
  const transforms=['','translate(24 0) rotate(90)','translate(24 20) rotate(90)','translate(0 40)','translate(4 20) rotate(90)','translate(4 0) rotate(90)','translate(0 20)']
  function digits(value,places){
    let x=1,markup=''
    const number=Number.isFinite(value)?value.toFixed(places):'-'
    for(const c of number){
      if(c==='-'){markup+='<rect x="'+(x+2)+'" y="20" width="18" height="4" rx="1"/>';x+=26;continue}
      if(c==='.'){
        markup+='<path transform="translate('+x+' 39)" d="M0 0h5v5l-4 4H-1l2-4H0Z"/>'
        x+=11
        continue
      }
      markup+='<g transform="translate('+x+' 0)">'
      for(const [i,k] of Array.from('abcdefg').entries()){
        markup+='<path d="'+bar+'" transform="'+transforms[i]+'" opacity="'+(segments[Number(c)].includes(k)?1:.047)+'"/>'
      }
      markup+='</g>'
      x+=30
    }
    return '<svg class="lcd" aria-hidden="true" viewBox="0 0 '+(x-5)+' 48">'+markup+'</svg>'
  }
  function dial(el,amp,value){
    const unit=amp?'A':'V'
    el.dataset.unit=unit
    el.dataset.max='lcd'
    el.querySelector('svg')?.remove()
    el.insertAdjacentHTML('afterbegin',digits(value,amp?3:1))
    el.querySelector('strong').textContent=val(value,unit)
    label(el,(amp?'Ampermetre':'Voltmetre')+' · '+val(value,unit)+' · büyüt')
  }
  function pack(n){
    $('holder').style.setProperty('--packRatio',478/(n*178))
    $('rack').innerHTML='<div class="packRow"></div>'.repeat(n)
    $('rack').setAttribute('role','img')
    $('rack').setAttribute('aria-label',n===1?'Tek pil, artı kutup sağda':n+' pil seri bağlı. Her pilin eksi kutbu sonraki pilin artı kutbuna bağlı.')
  }
  // Positions are derived from the actual photographed terminals, even when
  // height limits the battery pack or the graph resizes the bench.
  function cables(flow){
    const rect=$('desk').getBoundingClientRect(),w=rect.width,h=rect.height
    if(!(w&&h))return
    const point=(id,x,y)=>{
      const r=$(id).getBoundingClientRect()
      return [r.left-rect.left+x*r.width,r.top-rect.top+y*r.height]
    }
    const n=$('rack').childElementCount
    const terminal=(right,i)=>point('holder',right?.955:.045,(i+.5)/n)
    const pos=terminal(true,0),neg=terminal(n%2===0,n-1)
    const a=point('ammeter',.102,.492),b=point('ammeter',.899,.492)
    const vp=point('voltmeter',.102,.492),vn=point('voltmeter',.899,.492)
    const left=point('bulb',.134,.61),right=point('bulb',.868,.61)
    const swL=point('lever',.215,.711),swR=point('lever',.762,.711)
    const stroke=Math.min(.0094*w,.0165*h)
    let bottom='',probes='',top=''
    const wire=(path,red,measuring=false)=>{
      const width=stroke*(measuring?.74:1)
      const layer=(color,size,y=0,extra='')=>'<path d="'+path+'" stroke="'+color+'" stroke-width="'+width*size+'" transform="translate(0 '+(width*y)+')" '+extra+'/>'
      const body=layer(red?'#6f120d':'#101014',1.09)+layer(red?'#bc251e':'#25252b',.94,-.045)+
        layer(red?'#df3829':'#38373b',.55,-.14)+layer(red?'#ffae90':'#aaa4a0',.17,-.21,'opacity=".69"')
      if(measuring)probes+=body
      else bottom+=body
      if(flow&&!measuring)bottom+=layer('#ffe880',.67,0,'class="current"')
    }
    const defs=`<defs>
      <clipPath id="jaw86"><path d="M783 893 L800 893 804 887 809 885 820 889 839 891 839 878 829 871 806 867 802 858 808 857 919 875 951 881 953 888 947 885 943 889 940 885 935 889 931 884 925 888 920 883 913 886 906 883 901 883 897 889 903 895 921 895 920 902 877 906 840 908 821 909 817 913 811 913 807 908 784 907 Z"/></clipPath>
      <g id="clip86"><image href="serbest/kiskac.webp" x="780" y="852" width="180" height="66" clip-path="url(#jaw86)"/></g>
      <linearGradient id="brass86"><stop stop-color="#724424"/><stop offset=".18" stop-color="#c99345"/><stop offset=".32" stop-color="#fff3b6"/><stop offset=".78" stop-color="#c08c45"/><stop offset="1" stop-color="#835534"/></linearGradient>
      <radialGradient id="bolt86" cx=".35" cy=".25" r=".8"><stop stop-color="#fff4bc"/><stop offset=".6" stop-color="#c79140"/><stop offset="1" stop-color="#6c461a"/></radialGradient>
    </defs>`
    function bolt([x,y],radius){
      top+=`<circle cx="${x}" cy="${y}" r="${radius}" fill="url(#bolt86)" stroke="#573b21" stroke-width="1"/>
          <path d="M${x-radius*.6} ${y+radius*.32}l${radius*1.2} ${-radius*.64}" stroke="#533622" stroke-width="${radius*.31}"/>`
    }
    // A separate brass bridge joins adjacent, opposite poles. Only the
    // first (+) and final (-) terminals lead out of the holder.
    for(let i=1;i<n;i++){
      const end=i%2===0,[x,y]=terminal(end,i-1),to=terminal(end,i)
      const width=stroke*1.15
      top+=`<rect x="${x-width/2}" y="${y-width*.5}" width="${width}" height="${to[1]-y+width}" rx="${width*.5}" fill="url(#brass86)" stroke="#593119" stroke-width=".9"/>`
      bolt([x,y],width*.41);bolt(to,width*.41)
    }
    // Return the cable position at the crimp of a rotated crocodile clip.
    function clip([x,y],angle,mirror=1,length=.064){
      const s=Math.min(w,h*1.99)*length/164,rad=angle*Math.PI/180
      top+=`<use href="#clip86" transform="translate(${x} ${y}) rotate(${angle}) scale(${s*mirror} ${s}) translate(-946 -885)"/>`
      const dx=-161*s*mirror,dy=15*s
      return [x+dx*Math.cos(rad)-dy*Math.sin(rad),y+dx*Math.sin(rad)+dy*Math.cos(rad)]
    }
    function plug([x,y],red,angle){
      const r=stroke*.94,rad=angle*Math.PI/180
      top+=`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r})" stroke="none">
        <rect x="-.4" y="-.59" width="2.88" height="1.18" rx=".35" fill="${red?'#a21b12':'#1b1918'}"/>
        <rect x="0" y="-.34" width="2.18" height=".29" rx=".15" fill="${red?'#f68b6b':'#837a75'}"/>
        <circle r="1.03" fill="${red?'#731911':'#0e0b0a'}"/><circle cy="-.14" r=".89" fill="${red?'#c32e25':'#29282a'}"/>
        <path d="M-.59 -.46Q-.31 -.9 .22 -.78" stroke="#fff" stroke-width=".15" opacity=".55"/></g>`
      return [x+2.16*r*Math.cos(rad),y+2.16*r*Math.sin(rad)]
    }
    const input=plug(a,true,175),output=plug(b,false,4)
    const vRed=plug(vp,true,202),vBlack=plug(vn,false,-22)
    const L=clip(left,3),R=clip(right,2,-1)
    const Ltest=clip(left,-64,1,.054),Rtest=clip(right,64,-1,.054)
    const S=clip(swL,-6),T=clip(swR,4,-1)
    const redEnd=plug(pos,true,0),blackEnd=plug(neg,false,n%2?180:0)
    const dx=k=>k*w,dy=k=>k*h
    wire(`M${redEnd} C${redEnd[0]+dx(.045)} ${redEnd[1]} ${input[0]-dx(.045)} ${input[1]+dy(.012)} ${input}`,true)
    wire(`M${output} C${output[0]+dx(.04)} ${output[1]+dy(.014)} ${L[0]-dx(.035)} ${L[1]} ${L}`,true)
    const low=dy(.946),edge=dx(.966)
    wire(`M${R} C${edge} ${R[1]} ${edge} ${R[1]+dy(.04)} ${edge} ${dy(.52)}
      L${edge-dx(.003)} ${low-dy(.13)} Q${edge} ${low} ${edge-dx(.07)} ${low}
      C${dx(.78)} ${low} ${dx(.76)} ${low+dy(.009)} ${dx(.689)} ${low}
      C${dx(.612)} ${low} ${T[0]+dx(.071)} ${T[1]+dy(.01)} ${T}`,false)
    const bottomLeft=dy(.895),far=dx(.037)
    let back=`M${S} C${S[0]-dx(.061)} ${S[1]+dy(.005)} ${dx(.362)} ${bottomLeft} ${dx(.238)} ${bottomLeft}`
    if(n%2){
      back+=`C${dx(.058)} ${bottomLeft} ${far} ${bottomLeft} ${far} ${bottomLeft-dy(.112)}
        L${far} ${blackEnd[1]+dy(.083)} Q${far} ${blackEnd[1]} ${blackEnd}`
    }else{
      back=`M${S} C${S[0]-dx(.064)} ${S[1]+dy(.004)} ${blackEnd[0]+dx(.059)} ${blackEnd[1]} ${blackEnd}`
    }
    wire(back,false)
    wire(`M${Ltest} C${Ltest[0]-dx(.033)} ${Ltest[1]+dy(.1)} ${vRed[0]-dx(.048)} ${vRed[1]-dy(.031)} ${vRed}`,true,true)
    wire(`M${Rtest} C${Rtest[0]+dx(.033)} ${Rtest[1]+dy(.1)} ${vBlack[0]+dx(.048)} ${vBlack[1]-dy(.031)} ${vBlack}`,false,true)
    $('circuit').innerHTML=bottom
    $('connections').innerHTML=defs+probes+top
  }
  return {pack,dial,cables,digits}
})()
