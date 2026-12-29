const {chromium}=require('playwright'),assert=require('assert/strict')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--disable-webgl','--no-sandbox','--disable-dev-shm-usage']})
 try{
  const page=await browser.newPage({viewport:{width:360,height:640},deviceScaleFactor:1,isMobile:true,hasTouch:true})
  const errs=[];page.on('pageerror',e=>errs.push(e.message))
  await page.addInitScript(()=>{
    if(window.top===window)return
    // Test clock advances the ordinary game loop. No state injection or mission skips.
    let tick=10,callbacks=[]
    window.requestAnimationFrame=cb=>callbacks.push(cb)
    window.cycle=async n=>{for(let j=0;j<n;j++){const q=callbacks;callbacks=[];tick+=400;for(let cb of q)cb(tick);if(!(j%26))await new Promise(r=>setTimeout(r,0))}}
  })
  await page.goto('http://127.0.0.1:8174/host.html')
  const game=page.frames().find(x=>x!==page.mainFrame())
  await game.locator('[data-action="campaign"]').waitFor()
  let action=code=>game.evaluate(code=>[...document.querySelectorAll('[data-action="'+code+'"]')].at(-1).click(),code)
  for(let code of ['audio','campaign','mission:0','start:0','introplay:0','ready'])await action(code)
  await game.waitForTimeout(450)
  for(let i=0;i<4;i++){
    let outcome=await game.evaluate(async i=>{
      let tap=code=>[...document.querySelectorAll('[data-action="'+code+'"]')].at(-1)?.click()
      for(let j=0;j<18;j++){
        let t=[0,2,1,3][j%4]
        tap('pick:'+t)
        tap('lane:'+j%3)
        if(j===1||j===5){
          tap('works');tap('buy:'+(j===1?0:2));tap('ready')
        }
        if(j%3===1)tap('blast')
        await cycle(22)
        tap('temper')
        await cycle(3)
      }
      await cycle(10)
      await new Promise(r=>setTimeout(r,80))
      return {dialog:document.querySelector('#modal h3')?.textContent||null,screen:document.querySelector('#screen h2')?.textContent,
         progress:document.querySelector('#progress')?.innerText,hp:document.querySelector('#hp')?.innerText,
         record:JSON.parse(localStorage.getItem('golemFactory_01'))?.records}
    },i)
    console.log('Front',i+1,JSON.stringify(outcome))
    if(i!==3){
      assert.equal(outcome.dialog,'Front secured')
      await game.locator('[data-action^="bless:"]').first().evaluate(b=>b.click())
      await action('ready')
    }
  }
  const progress=await game.evaluate(()=>JSON.parse(localStorage.getItem('golemFactory_01')))
  assert.equal(progress.unlocked,1);assert.equal(progress.records.fronts,4);assert.equal(progress.checkpoint,null);assert(progress.wins[0]>0);assert(!errs.length,errs.join(', '))
  console.log('PASS embedded first mission from fresh save, accelerated frames, all 4 fronts. No runtime exceptions.')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
