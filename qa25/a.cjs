'use strict'

// Bazı araçlar alt menüdeki kopyaya bağlanır, kalanları özgün denetimdedir.
async function control(p, id) {
  const tile = p.locator('twin-rail [data-for="' + id + '"]:visible')
  return await tile.count() ? tile : p.locator('#' + id)
}
async function click(p, id) {
  await (await control(p, id)).click()
}
async function range(p, id, value) {
  const slider = await control(p, id)
  await slider.waitFor({state:'visible'})
  await slider.evaluate((el, value) => {
    if (el.disabled) throw Error('Sürgü devre dışı ' + el.id)
    el.value = String(value)
    for (const type of ['input', 'change']) el.dispatchEvent(new Event(type, {bubbles:true}))
  }, value)
}
async function numberAt(p, selector) {
  const s = await p.locator(selector).textContent()
  const m = s.replace('−','-').match(/-?\d+(?:[.,]\d+)?/)
  if (!m) throw Error(selector + ' okunamadı ' + s)
  return Number(m[0].replace(',', '.'))
}
const setup = async () => {}
const pair = p => p.evaluate(() => window.readPair11())

module.exports = {
  ay: {
    inputs:[0,180,90], setup,
    step:async(p,n) => (await p.evaluateHandle(i=>window.twinRail.target(document.getElementById('p'+i)),n/45)).asElement().click(),
    read:async p => Number((await pair(p)).match(/%(\d+)/)[1]),
    expected:n => Math.round(50*(1-Math.cos(n*Math.PI/180))),
    fixed:'Dünya’dan bakış, aynı aydınlatma, yörünge açısına göre aydınlık yüzdesi', tol:0
  },
  isi: {
    inputs:['Alüminyum','Köpük levha','Ahşap'], setup,
    step:async (p,n) => {
      await p.locator('#choices button').filter({hasText:n}).click()
      await range(p,'hours',720)
    },
    read:async p => {
      const controlTemp = await numberAt(p,'#temp0')
      if (Math.abs(controlTemp-6.92) > 0.1) throw Error('A evinin sıcaklığı değişti ' + controlTemp)
      return numberAt(p,'#temp1')
    },
    expected:n => {
      const k = {'Alüminyum':205,'Köpük levha':0.04,'Ahşap':0.14}[n]
      const conductance = 50/(0.55+0.05/k) + 36/0.45 + 6*5.7 + 22
      return -5 + 27*Math.exp(-43200*conductance/12000000)
    },
    fixed:'B duvarı 5 cm, A kaplamasız, tek cam, 22 °C başlangıç, −5 °C dış hava, 12 saat', tol:0.051
  },
  optik: {
    inputs:[10,30,20],
    setup:async p => {
      await click(p,'fishMode')
      await click(p,'appear')
      await click(p,'showRays')
    },
    step:async (p,n) => {
      // Sürgü sınırları balığın görüntü boyuna göre değişir. Hedef fiziksel derinlik cm.
      const value = await p.locator('#stage').evaluate((svg,n) => {
        const {width:w,height:h} = svg.viewBox.baseVal
        const margin = Math.min(184,0.2*w,0.25*h)*0.31+8
        return 100*(n*h/60-margin-12)/(0.65*h-2*margin-12)
      },n)
      await range(p,'fishRange',value)
      const actual = await numberAt(p,'#fishInfo span:first-child b')
      if (Math.abs(actual-n)>0.1) throw Error('Gerçek derinlik ' + actual + ' cm')
    },
    read:p => numberAt(p,'#fishInfo span:nth-child(2) b'),
    // Küçük açılı ışınlar için görünür derinlik, sonlu açıklık ve 0,1 cm yuvarlama payı.
    expected:n => n/1.333,
    fixed:'Aynı su ve hava, yüzey düz, yukarıdan bakış, görünen derinlik (cm)', tol:0.18
  },
  renk: {
    inputs:[1,3,2], setup,
    step:(p,n) => click(p,'lamp'+n),
    read:pair,
    expected:n => ({
      1:'Kırmızı ışıkta A kırmızı, B kırmızı, C siyah görünür.',
      2:'Yeşil ışıkta A yeşil, B siyah görünür, C siyah görünür.',
      3:'Mavi ışıkta A mavi, B siyah görünür, C siyah görünür.'
    })[n],
    fixed:'A beyaz, B kırmızı, C siyah kumaş. Yalnız aydınlatma değişir.', tol:0
  },
  stadyum: {
    inputs:[20,40,30], setup:p => click(p,'duo'),
    step:(p,n) => range(p,'time',10*n),
    read:async p => {
      const d = await numberAt(p,'#b0')
      const t = await numberAt(p,'#clock')
      if (d!==5*t) throw Error('B koşucusunun aldığı yol ' + d)
      return numberAt(p,'#b1')
    },
    expected:n => 200-5*n,
    fixed:'İki koşucu, B 5 m/s, dönüş 100 m, dönüşten sonraki yer değiştirme büyüklüğü (m)', tol:0.05
  },
  gol: {
    inputs:[100,300,200], setup,
    step:async (p,n) => {
      await (await control(p,'amount')).selectOption({label:n+' g'})
      await click(p,'play')
      await p.waitForFunction(() => !document.querySelector('#amount').disabled &&
        document.querySelector('#matter').textContent.startsWith('Buz ·'), null, {timeout:10000})
      if (await numberAt(p,'#mass')!==n) throw Error('Donarken kütle değişti')
    },
    read:p => numberAt(p,'#volume'),
    expected:n => n/0.917,
    fixed:'0 °C, tamamı donmuş, buz yoğunluğu 0,917 g/cm³, son hacim (cm³)', tol:0.051
  },
  mevsim: {
    inputs:[92,275,186], setup,
    step:(p,n) => range(p,'calendar',n),
    read:p => numberAt(p,'article:first-of-type .data div:nth-child(2) b'),
    expected:n => 90-41+({92:23.44,275:-23.44,186:0})[n],
    fixed:'41° kuzey, 23,44° eksen eğikliği, öğle Güneş yüksekliği (°)', tol:0.5
  },
  golge: {
    inputs:[32,110,65], setup,
    step:(p,n) => range(p,'object',n),
    read:p => numberAt(p,'#size'),
    expected:n => 10*110/(n-10),
    fixed:'Işık 10 cm, perde 120 cm, tavşan boyu 10 cm, gölge boyu (cm)', tol:0.051
  }
}
