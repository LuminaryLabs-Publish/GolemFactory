const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert/strict')
async function check(mode){
 let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage',...(mode==='fallback'?['--disable-webgl']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl'])]})
 try {
  let p=await b.newPage({viewport:{width:720,height:1280},hasTouch:true,deviceScaleFactor:1,isMobile:true})
  p.setDefaultTimeout(48000)
  let data=JSON.parse(fs.readFileSync('artifacts/std-shot59-3.json'))
  let problems=[]
  p.on('console',m=>{if(m.type()==='error')problems.push(m.text())})
  p.on('pageerror',e=>problems.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8174/')&&!r.url().startsWith('blob:'))problems.push(r.url())})
  data.opts.render=mode==='live'?1:0
  await p.addInitScript(data=>localStorage.setItem('golemFactory_01',JSON.stringify(data)),data)
  await p.goto('http://127.0.0.1:8174/')
  let tap=a=>p.locator('[data-action="'+a+'"]:visible').last().tap()
  await tap('resume');await tap('ready')
  await p.waitForTimeout(1450)
  let stats=await p.evaluate(()=>({view:[innerWidth,innerHeight],sizes:document.querySelector('#arena').getBoundingClientRect().toJSON(),overflow:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],live:!document.querySelectorAll('#arena canvas')[1].hidden,floor:!document.querySelectorAll('#arena canvas')[0].hidden,webgl:!!document.querySelectorAll('#arena canvas')[1].getContext('webgl2')}))
  console.log(mode,stats)
  assert.equal(stats.live,mode==='live');assert.equal(stats.webgl,mode!=='fallback')
  assert.deepEqual(stats.view,[720,1280]);assert.deepEqual(stats.overflow,stats.view)
  await p.screenshot({path:'artifacts/'+mode+'720.png'})
  await p.keyboard.press('KeyD');await p.keyboard.press('3');await p.keyboard.press('Space')
  let saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('golemFactory_01')).checkpoint)
  assert(saved.k===2&&saved.lane===2&&saved.tick>612)
  if(mode!=='live'){
    await tap('ready')
    let times=await p.evaluate(()=>new Promise(resolve=>{let now=performance.now(),n=0;function step(t){if(t-now<5500){n++;requestAnimationFrame(step)}else resolve({frames:n,ms:t-now,fps:n*1000/(t-now)})}requestAnimationFrame(step)}))
    console.log(mode,'720x1280 RAF',times)
  }
  assert(!problems.length,problems.join(';'));console.log(mode,'PASS')
 }finally{await b.close()}
}
(async()=>{for(let mode of ['auto','fallback','live'])await check(mode)})().catch(e=>{console.error(e);process.exitCode=1})
