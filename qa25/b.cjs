'use strict'

// The rail mirrors only some controls. Resolve the visible counterpart without
// changing either the page's model or its event handlers.
const control = async (p, selector) => {
  const node = await p.locator(selector).evaluateHandle(el => window.twinRail?.target(el) || el)
  return node.asElement()
}
const click = async (p, selector) => (await control(p, selector)).click()
const select = async (p, selector, value) => (await control(p, selector)).selectOption(String(value))
const range = async (p, selector, value) => {
  await (await control(p, selector)).evaluate((el, value) => {
    if (el.disabled) throw Error('Sürgü kapalı')
    el.value = String(value)
    for (const event of ['input', 'change']) el.dispatchEvent(new Event(event, {bubbles:true}))
    if (+el.value !== value) throw Error('Sürgü hedef değere ulaşmadı')
  }, value)
}
const number = async (p, selector) => {
  const s = await p.locator(selector).first().textContent()
  const value = s.match(/-?\d+(?:[.,]\d+)?/)
  if (!value) throw Error(selector+' ölçümü bulunamadı, '+s)
  return Number(value[0].replace(',', '.'))
}
const waitIdle = p => p.waitForFunction(() => !document.querySelector('#scene').classList.contains('busy'))
const alter = async (p, count, up, down, n) => {
  const start = await number(p, count)
  for (let j=0; j<Math.abs(start-n); j++) await click(p, n>start ? up : down)
  if (await number(p,count) !== n) throw Error(count+' istenen sayıya ulaşmadı')
}

module.exports = {
  denge: {
    inputs:[50,150,100],
    fixed:'A kabından 20 °C su, B kabından 60 °C su. A’dan değişen kütle, B’den 100 g. Isı kaybı yok.',
    setup:async p=>{await p.locator('#scene').waitFor()},
    step:async (p,n)=>{
      await click(p,'#new')
      await p.waitForFunction(()=>!window.twinRail.target(document.querySelector('.panel.a input[type=range]')).disabled)
      const jar = i=>click(p,'[data-jar="'+i+'"]')
      await jar(0)
      await jar(2)
      await click(p,'[data-amt="'+(n===150?0:n)+'"]')
      await jar(0)
      await jar(1)
      await waitIdle(p)
      await click(p,'[data-amt="100"]')
      await jar(2)
      await jar(1)
      await waitIdle(p)
      await click(p,'#read')
      await jar(1)
    },
    read:p=>number(p,'#message'),
    expected:n=>(n*20+100*60)/(100+n), tol:.051
  },
  kollar: {
    inputs:[1,4,2],
    fixed:'Bir pil ve kapalı anahtar. Seri bağlı özdeş ampullerde A ampulünün bağıl gücü.',
    setup:async p=>{
      await click(p,'[data-tab="bench"]')
      await click(p,'[data-way="0"]')
      if ((await p.locator('#toggleKey span').textContent()).includes('kapat')) await click(p,'#toggleKey')
    },
    step:(p,n)=>alter(p,'#lamps','#plusLamp','#minusLamp',n),
    read:p=>number(p,'#levels output'),
    expected:n=>1/(n*n), tol:.00051
  },
  surtunme: {
    inputs:[2,7,5],
    fixed:'Buz pisti, fren matı yok. Yavaşlama 0,8 m/s². Kızak durduğunda gidilen yol (m).',
    setup:async p=>{await p.locator('#craft').waitFor()},
    step:async (p,n)=>{
      await range(p,'#v',n)
      await range(p,'#time',1000)
      if (await number(p,'#speed')!==0) throw Error('Kızak henüz durmadı')
    },
    read:p=>number(p,'#distance'),
    expected:n=>n*n/(2*.8), tol:.0051
  },
  bezelye: {
    inputs:[0,2,1],
    fixed:'Tohum rengi. İkinci ebeveyn aa, ilk ebeveynde 0, 2 veya 1 çekinik alel. Dört eş olasılıklı kutudaki aa sayısı.',
    setup:async p=>{
      if (await p.locator('#a').isDisabled()) await click(p,'#explore')
      await select(p,'#b',2)
    },
    step:async (p,n)=>{
      await select(p,'#a',n)
      await click(p,'#odds')
      await p.locator('#square span').first().waitFor({state:'attached'})
    },
    read:async p=>{
      const cells=await p.locator('#square span b').allTextContents()
      if(cells.length!==4 || cells.some(v=>!['Aa','aa'].includes(v))) throw Error('Çaprazlama kutuları geçersiz')
      return cells.filter(v=>v==='aa').length
    },
    expected:n=>4*(n/2), tol:0
  },
  yansima: {
    inputs:[-8,-56,-32],
    fixed:'Serbest mod. Ayna 0° konumunda. Normalden ölçülen yansıma açısı (°).',
    setup:async p=>{await click(p,'#free'); await range(p,'#mirror',0)},
    step:(p,n)=>range(p,'#angle',n),
    read:p=>number(p,'#ref'),
    expected:n=>Math.abs(n), tol:0
  },
  seker: {
    inputs:[10,60,35],
    fixed:'Her iki bardakta 100 g su ve 5 g toz şeker, karıştırma yok. B 20 °C. A’da 20. saniyedeki katı kütle (g), temsili model.',
    setup:async p=>{
      await click(p,'#same')
      await click(p,'#rate')
    },
    step:async (p,n)=>{
      await click(p,'#new')
      await p.waitForFunction(()=>!window.twinRail.target(document.querySelector('.panel.a input[type=range]')).disabled)
      await range(p,'.panel.a input[type=range]',n)
      await select(p,'#alarm',20)
      await click(p,'#run')
      await p.waitForFunction(()=>document.querySelector('#time').textContent==='20 s' &&
        document.querySelector('#run').textContent==='Sürdür')
      const b=await number(p,'.panel.b .meters')
      if(Math.abs(b-1.70)>.0051) throw Error('B kontrolünde 1,70 g bekleniyordu, ölçülen '+b)
    },
    read:p=>number(p,'.panel.a .meters'),
    expected:n=>5*(1-20*(1+.02*(n-20))/48)**2, tol:.0051
  },
  akim: {
    inputs:[1,5,3],
    fixed:'Pil deneyi. Her pil 1,5 V, seri bağlantı, kapalı anahtar ve 12 Ω sabit direnç. Akım (A).',
    setup:async p=>{
      await click(p,'#pilMod')
      if(await p.locator('#lever').getAttribute('aria-pressed')!=='true') await click(p,'#lever')
    },
    step:(p,n)=>alter(p,'#supplyValue','#plus','#minus',n),
    read:p=>number(p,'#ammeter strong'),
    expected:n=>1.5*n/12, tol:.00051
  },
  is: {
    inputs:[2,4,3],
    fixed:'Tavan vinci yükü sabit süratle 2 m kaldırır. g = 10 N/kg. Vincin yaptığı iş (J).',
    setup:async p=>{await p.locator('#load').waitFor({state:'attached'})},
    step:async (p,n)=>{
      await click(p,'#item'+(n-2))
      await click(p,'#longLift')
      await p.waitForFunction(()=>!document.querySelector('#take').disabled)
      if(await number(p,'#delta')!==2) throw Error('Yük 2 m yükselmedi')
    },
    read:p=>number(p,'#work'),
    expected:n=>n*10*2, tol:0
  }
}
