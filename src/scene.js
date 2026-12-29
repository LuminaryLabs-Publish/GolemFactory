import {preparePoses,available,drawPoses,posePreview} from './poses.js'
import {T,chapters,mix,clamp,cores,laneX,TAU,PI,gold,bronze,char,slate,dark,aqua,red,ivory,onyx,color,Batch,terrain,turret,figure,forgeSet} from './models.js'
export class Field{
 constructor(r){
   this.r=r
   this.scene=new T.Scene()
   this.cam=new T.OrthographicCamera(-7.35,7.35,8.75,-8.75,.1,120)
   this.floor=document.createElement('canvas');this.canvas=document.createElement('canvas');this.hud=document.createElement('canvas')
   try{
    const gl=this.canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
    if(gl){
     const debug=gl.getExtension('WEBGL_debug_renderer_info')
     this.software=!!debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
     this.renderer=new T.WebGLRenderer({canvas:this.canvas,context:gl,alpha:true,antialias:true})
     this.renderer.outputColorSpace=T.SRGBColorSpace
    }
   }catch(e){console.warn('Using illustrated map view',e)}
   this.ctx=this.hud.getContext('2d')
   this.landscape=new T.Group();this.actors=new T.Group()
   this.scene.add(this.landscape,this.actors)
   this.static=new Batch(this.landscape,false);this.live=new Batch(this.actors,true)
   this.sun=new T.DirectionalLight(0xffe4c1,2.68);this.sun.position.set(-6,10,5)
   const fill=new T.HemisphereLight(0xfff4e0,0x657798,1.46)
   const rim=new T.DirectionalLight(0xafffff,1.2);rim.position.set(3,4,-6)
   this.scene.add(this.sun,fill,rim)
   this.sun.shadow.mapSize.set(1024,1024)
   Object.assign(this.sun.shadow.camera,{near:.5,far:51,left:-13,right:13,top:13,bottom:-13})
   this.sun.position.set(-12,20,10);this.sun.shadow.camera.updateProjectionMatrix()
   this.sun.shadow.bias=-.00055;this.sun.shadow.normalBias=.052
   if(this.renderer){
    this.renderer.shadowMap.enabled=true
    this.renderer.shadowMap.type=T.PCFShadowMap
    this.renderer.shadowMap.autoUpdate=false
   }
   this.rim=rim
   this.smooth=new Map();this.fx=[];this.yaw=-.37;this.zoom=1;this.pan=0;this.detail=1
 }
 attach(el,f,preview=false){
    this.el=el;this.drag=null;el.prepend(this.floor,this.canvas,this.hud);this.floor.hidden=preview||!this.renderer;this.cached=null;this.actors.visible=true;this.landscape.visible=true;this.f=f;this.preview=preview;this.smooth.clear();this.fx=[]
    if(!this.renderer||this.software)preparePoses(this,f,preview)
    if(!this.renderer&&!preview)this.f={...f,bend:0}
    this.canvas.hidden=false
    this.w=-1;this.cam.zoom=1;this.zoom=1;this.pan=0
    if(this.renderer){
      this.static.clear();this.live.clear()
      if(preview){
       forgeSet(this.static);this.scene.background=null;this.scene.fog=new T.FogExp2(0x0c131e,.046)
       this.cam.position.set(0,4.9,10);this.cam.lookAt(0,1.81,0)
      }else{
       terrain(this.static,f);this.scene.background=color(chapters[f.c].edge);this.scene.fog=null
       this.cam.position.set(0,27,22.36);this.cam.lookAt(0,0,-.64)
      }
      this.static.end()
      this.rim.color.set(preview?'#a2faff':chapters[f.c].color)
      this.rim.intensity=preview?2.3:1.25
      this.sun.castShadow=!preview
      this.landscape.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=o.receiveShadow=true})
    }
    this.resize()
 }
 resize(){
    const w=Math.max(2,this.el.clientWidth),h=Math.max(2,this.el.clientHeight)
    if(w===this.w&&h===this.h)return
    this.w=w;this.h=h;this.cached=null
    const cpu=this.software||!this.renderer
    let px=Math.min(2,Math.max(1.35,window.devicePixelRatio),(cpu?720:1080)/w),glpx=Math.min(px,1.65)*this.detail
    const budgetPx=(this.fpsLow||cpu&&w>600)&&!this.preview?Math.min(px,512/w):px;this.hud.width=Math.round(w*budgetPx);this.hud.height=Math.round(h*budgetPx)
    this.ctx.setTransform(budgetPx,0,0,budgetPx,0,0)
    if(this.renderer){
     this.renderer.setSize(Math.round(w*glpx),Math.round(h*glpx),false)
     let hh=this.preview?2.38:8.75,ww=this.preview?hh*w/h:7.35
     this.cam.left=-ww;this.cam.right=ww;this.cam.top=hh;this.cam.bottom=-hh;this.cam.updateProjectionMatrix()
    }
 }
 project(l,z,y=.2){
    let x=laneX(l,z,this.f)
    return [this.w*(.5+x/14.7*this.zoom),this.h*(.5+((z+.64-this.pan)*.761-y*.648)*this.zoom/17.5)]
 }
 position(a,y){let p=this.project(a.x+(a.offset||0)*.25,a.z,y);if(a.tower)p[0]+=(a.l===2?1:-1)*this.w*1.11*this.zoom/14.7;return p}
 locate(px,py,s){
   let rect=this.hud.getBoundingClientRect(),x=px-rect.left,y=py-rect.top
   let nearest=null,dist=this.w*.09
   for(let a of s.units)if(!a.side&&a.type!=='cart'){
     let [u,v]=this.position(a,1),d=Math.hypot(x-u,y-v)
     if(d<dist){nearest=a;dist=d}
   }
   let z=(y/this.h-.5)*17.5/this.zoom/.761-.64+this.pan
   let lane=clamp(Math.round(((x/this.w-.5)*14.7/this.zoom-this.f.bend*Math.cos(z*.55))/4)+1,0,2)
   return {lane,nearest,x,y}
 }
 event(k,a,b,v){
   if(!this.el||!this.el.isConnected||this.preview||this.fx.length>95)return
   if(!a||typeof a!=='object')return
   const p=this.position(a,a.tower?1.48:1),q=k==='attack'?this.position(b,.8):p
   let c=k==='heal'?'#aafa73':k==='mine'||k==='score'?'#ffce55':k==='blast'?'#7cffff':a.side?'#ff724f':'#a8ffff'
   this.fx.push({k,p,q,v,c,age:0,duration:k==='attack'?.29:k==='death'?.5:.71})
 }
 draw(s,p,t,dt){
   if(!this.el?.isConnected)return
   this.resize()
   let {ctx:g,w,h,f,live:batch}=this
   if(!p.opts.motion)t=0
   g.clearRect(0,0,w,h)
   if(this.preview){
     if(this.renderer){
       batch.begin()
       let {k,b,w:arm}=s
       figure(batch,{id:1,side:0,...s,steps:0,yaw:this.yaw+Math.sin(t*.65)*.15},this.r.skins[k*8+b*2],0,0,t,true)
       batch.end();this.renderer.render(this.scene,this.cam)
     }else if(available())posePreview(this,s);else this.glyph(w*.5,h*.8,h*.48,{...s,side:0})
     return
   }
   let v=chapters[f.c],b=batch.add.bind(batch)
   const wantsLite=!this.renderer||p.opts.render===2||(!p.opts.render&&(this.software||this.fpsLow))
   if(wantsLite&&this.renderer&&!available())preparePoses(this,f,false)
   const lite=wantsLite&&available()
   if(this.canvas.hidden!==lite)this.canvas.hidden=lite
   if(this.renderer){
    batch.begin()
    this.cam.zoom=this.zoom;this.cam.position.z=22.36+this.pan;this.cam.updateProjectionMatrix()
    if(this.cached!==this.zoom){
      this.landscape.visible=true;this.actors.visible=false
      this.scene.background=color(chapters[f.c].edge)
      this.renderer.shadowMap.needsUpdate=true
      this.renderer.render(this.scene,this.cam)
      this.floor.width=this.canvas.width;this.floor.height=this.canvas.height
      this.floor.getContext('2d',{alpha:false}).drawImage(this.canvas,0,0)
      this.cached=this.zoom;this.landscape.visible=false;this.actors.visible=true;this.scene.background=null
    }
    if(!lite){
    for(let a of s.towers)turret(batch,a,laneX(a.l,a.z,f))

    for(let l=0;l<3;l++){
     let z=f.nodes[l],x=laneX(l,z,f),c=s.nodes[l]===1?aqua:s.nodes[l]===-1?red:l===f.rich?gold:ivory
     b('gem',c,x,.78+.08*Math.sin(t*2+l),z,.52,.99,.55,0,t*.95,0,'glow')
     b('ring',c,x,.35,z,1.74,1.74,1.74,-PI/2,0,0,'glow')
    }
    for(let side of [-1,1])for(let j=0;j<14;j++)b('box',j%3?bronze:gold,-3.9+((j*.56+t*1.6)%7.84),.86,side*9.85,.35,.19,.41)
    for(let a of s.units){
     let smooth=this.smooth.get(a.id)
     if(!smooth)this.smooth.set(a.id,smooth={x:a.x,z:a.z,steps:a.steps})
     const t1=Math.min(1,dt*12)
     for(let k of ['x','z','steps'])smooth[k]+=(a[k]-smooth[k])*t1
     let x=laneX(smooth.x,smooth.z,f)+a.offset
     b('disc',dark,x+.13,.174,a.z-.14,a.type==='boss'?2.22:1.62,1.04,1,-PI/2,0,0,'shade')
     if(a.type==='boss'||!a.side&&s.shield||a.type==='champion')b('ring',a.side?red:aqua,x,.18,a.z,1.3,1.3,1.3,-PI/2,0,0,'glow')
     figure(batch,{...a,steps:smooth.steps},this.r.skins[a.k*8+a.b*2+a.side],x,smooth.z,t)
    }
    batch.end()
    this.renderer.render(this.scene,this.cam)
    }
   }
   if(lite)drawPoses(this,s,t,dt);else if(!this.renderer)this.map(s,v)
   // The overlay and hit tests use the same orthographic projection as the battlefield.
   g.save()
   const fs=Math.max(11,w*.031)
   g.textAlign='center';g.textBaseline='middle';g.font='bold '+fs+'px Cond, sans-serif'
   for(let i=0;i<3;i++){
     let mine=this.project(i,f.nodes[i],.5),bottom=this.project(i,7.3,.4),top=this.project(i,-8.8,1.29)
     if(p.opts.motion){
       let glow=g.createRadialGradient(mine[0],mine[1]-4,0,mine[0],mine[1]-4,20+4*Math.sin(i+t*2))
       glow.addColorStop(0,s.nodes[i]===1?'#3fffffc9':s.nodes[i]===-1?'#fe59289c':'#ffce788f')
       glow.addColorStop(1,'#ffdb9100')
       g.save();g.globalCompositeOperation='lighter';g.fillStyle=glow;g.fillRect(mine[0]-24,mine[1]-28,48,48);g.restore()
     }
     if(i===s.lane||i===s.warning){
       let c=i===s.warning?'#ff492c':'#6dfff0'
       g.lineWidth=w*.125;g.strokeStyle=c;g.globalAlpha=i===s.warning?.23+.1*Math.sin(t*12):.105
       g.beginPath();for(let j=-8;j<=8;j++){let pos=this.project(i,j,.23);g.lineTo(...pos)}g.stroke()
       g.globalAlpha=1
       for(let q=0;q<3;q++){
         let [x,y]=this.project(i,7.95-(t*1.8+q*.47)%1.45,.3)
         g.lineWidth=2.5;g.strokeStyle=c;g.beginPath();g.moveTo(x-7,y+3);g.lineTo(x,y-2);g.lineTo(x+7,y+3);g.stroke()
       }
     }
     g.beginPath();g.arc(...mine,w*.053,0,TAU);g.lineWidth=1.5;g.strokeStyle='#0f1a2c99';g.stroke()
     if(s.nodes[i]){g.beginPath();g.arc(...mine,w*.054,-PI/2,TAU*Math.abs(s.nodes[i])-PI/2);g.strokeStyle=s.nodes[i]>0?aqua:red;g.lineWidth=2.3;g.stroke()}
     if(s.shell?.lane===i)this.label('DEFEND',mine[0],mine[1]-w*.085,'#ffb394')
     if(f.goal==='R'&&f.lane===i)this.label('HOLD',mine[0],mine[1]+w*.077,gold)
     if(i===s.next.lane&&s.wave<18)this.label('▼ '+cores[s.next.core][0].toUpperCase(),top[0],Math.max(36,top[1]+4),'#ffac8f')
   }
   const m=this.r.missions[s.id]
   if(m.relic&&m.relic.front===s.index&&!s.trial&&!s.relic&&!p.relics.includes(s.id)){
     let [x,y]=this.project(m.relic.lane,-2.35,1)
     this.label('◆ RELIC',x,y+Math.sin(t*3)*2,'#ffe080')
   }
   for(let a of [...s.towers,...s.units]){
     if(a.hp<=0)continue
     let boss=a.type==='boss',cart=a.type==='cart'
     let [x,y]=this.position(a,boss?4.4:a.tower?2.47:2.19)
     let side=a.side?(p.opts.contrast?'#ff8c40':'#ff5246'):(p.opts.contrast?'#49d8ff':'#4bffdc')
     let width=(a.tower?.085:boss?.21:.053)*w
     g.fillStyle='#101222dd';g.fillRect(x-width/2-1,y-1,width+2,boss?8:5)
     g.fillStyle=cart?'#ffd95e':side;g.fillRect(x-width/2,y,width*Math.max(0,a.hp/a.max),boss?6:3)
     if(a.type==='champion')this.label('★',x,y-10,'#ffda72')
     if(a.type==='vanguard')this.label('◆',x,y-10,'#ffb671')
     if(boss)this.label(f.boss,x,Math.max(40,y-16),'#ffbe82')
     if(cart)this.label('◆',x,y-10,'#ffda52')
     if(a.stun||a.burn){g.fillStyle=a.stun?'#b3dfff':'#ffb83c';g.fillText(a.stun?'✦':'♦',x,y-6)}
   }
   if(p.opts.motion){
    for(let i=0;i<47;i++){
     let x=mix(2*i)*w+(Math.sin(t*.65+i)*10),y=(mix(i*3)*h+t*(v.fog==='Rain'?310:19+mix(i)*20))%h
     g.fillStyle=v.fog==='Ash'?'#ffbf6dbb':'#f4ffeb90';g.fillRect(x,y,1.5,v.fog==='Rain'?7:2.5)
    }
   }
   this.fx=this.fx.filter(e=>(e.age+=dt)<e.duration)
   for(let e of this.fx){
    const k=e.k,a=e.age/e.duration,[x,y]=e.p,[u,v]=e.q,progress=Math.min(1,a*2.7)
    g.globalAlpha=1-a
    g.strokeStyle=e.c;g.fillStyle=e.c;g.lineWidth=2
    if(k==='attack'){
      g.beginPath();g.moveTo(x+(u-x)*progress*.69,y+(v-y)*progress*.69);g.lineTo(x+(u-x)*progress,y+(v-y)*progress);g.stroke()
      g.fillStyle=ivory;g.beginPath();g.arc(x+(u-x)*progress,y+(v-y)*progress,3,0,TAU);g.fill()
    }else if(k==='storm'||k==='blast'){g.globalAlpha=(1-a)*.66;g.fillRect(x-w*.078,0,w*.156,h)}
    else {
      g.beginPath();g.arc(x,y,2+a*25,0,TAU);g.stroke()
      if(k==='death'&&p.opts.motion)for(let j=0;j<8;j++)g.fillRect(x+Math.cos(j)*a*26,y+Math.sin(j)*a*26-16*a+18*a*a,4,4)
    }
   }
   g.globalAlpha=1
   if(s.breaches>=s.gate&&p.opts.motion){
     for(let i=0;i<20;i++){
       let u=(t*.62+i*.29)%1
       g.fillStyle=i%2?'#ffe382':'#ff783a'
       g.globalAlpha=(1-u)*.85
       g.fillRect(w*(.35+.3*mix(i))+.07*w*u*Math.sin(i),h*(.102-u*.096),2.5,2.5)
     }
     g.globalAlpha=1
   }
   if(this.drag){
    let {x,y,pointer}=this.drag;g.strokeStyle='#fff7c5';g.lineWidth=2.5;g.setLineDash([4,5]);g.beginPath();g.moveTo(x,y);g.lineTo(pointer.x,pointer.y);g.stroke()
   }
   g.restore()
 }
 label(text,x,y,c){
   const g=this.ctx,ww=g.measureText(text).width+12
   g.fillStyle='#111823e6';g.beginPath();g.roundRect(x-ww/2,y-8,ww,16,3);g.fill()
   g.fillStyle=c;g.fillText(text,x,y+.8)
 }
 glyph(x,y,w,a){
   const c=this.ctx,side=a.side?red:aqua
   c.save();c.translate(x,y);c.scale(w,w);c.fillStyle='#162232';c.strokeStyle=side;c.lineWidth=.045
   for(let s of [-1,1]){c.fillRect(s*.24-.17,-.46,.34,.48);c.strokeRect(s*.24-.17,-.46,.34,.48)}
   c.fillStyle=a.type==='cart'?gold:cores[a.k][1];c.fillRect(-.43,-.94,.86,.61);c.strokeRect(-.43,-.94,.86,.61)
   c.fillStyle=onyx;c.fillRect(-.27,-1.25,.54,.39);c.fillStyle=side;c.fillRect(-.17,-1.11,.35,.11)
   for(let s of [-1,1]){c.fillStyle=slate;c.fillRect(s*.53-.19,-.93,.38,.53);c.strokeRect(s*.53-.19,-.93,.38,.53)}
   c.translate(0,-.63);c.rotate(PI/4);c.fillStyle=side;c.fillRect(-.13,-.13,.26,.26);c.restore()
 }
 map(s,v){
   let g=this.ctx,w=this.w,h=this.h
   g.fillStyle=v.ground;g.fillRect(0,0,w,h)
   for(let l=0;l<3;l++){
     g.strokeStyle=v.path;g.lineWidth=w*.16;g.beginPath();for(let z=-11;z<=11;z++)g.lineTo(...this.project(l,z));g.stroke()
     let [x,y]=this.project(l,this.f.nodes[l]);g.fillStyle=gold;g.beginPath();g.arc(x,y,w*.04,0,TAU);g.fill()
   }
   for(let a of s.towers.filter(a=>a.hp))this.glyph(...this.position(a,.3),w*.078,{k:0,side:a.side})
   for(let a of s.units)this.glyph(...this.position(a,.3),w*(a.type==='boss'?.12:.066),a)
 }
}
