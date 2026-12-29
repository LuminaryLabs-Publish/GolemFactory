const {chromium}=require('playwright'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage']})
 try{
 let p=await b.newPage()
 p.on('pageerror',e=>console.log(e))
 p.on('console',m=>console.log(m.text().slice(0,120)))
 await p.goto('about:blank')
 await p.addScriptTag({path:'atlas/bake.js'})
 if(!process.env.TERRAIN)for(let i=0;i<6;i++){
   let data=await p.evaluate(mode=>window.bake(mode),i)
   fs.writeFileSync('stage/media/pose-'+i+'.webp',Buffer.from(data,'base64'));console.log(i,data.length)
 }
 if(!process.env.POSES)for(let i=0;i<10;i++){let data=await p.evaluate(k=>window.landscape(k),i);fs.writeFileSync('stage/media/valley-'+i+'.webp',Buffer.from(data,'base64'));console.log(i,data.length)}
 }finally{await b.close()}
})()
