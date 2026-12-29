import {TAU,PI,gold,red,aqua,ivory,dark} from './models.js'
function image(name){
 const a=new Image();a.src='media/'+name+'.webp';return a
}
let poses=null
export function preparePoses(field,f,preview){
 if(!poses)poses=[image('pose-0'),image('pose-1'),null,null,null,image('pose-5')]
 if(!preview&&field.baked)field.back=image('valley-'+f.c)
}
export function available(){return poses&&[0,1,5].every(i=>poses[i].complete&&poses[i].naturalWidth)}
function sprite(g,atlas,id,pose,x,y,w,h){
 if(!poses[atlas])poses[atlas]=image('pose-'+atlas)
 if(!poses[atlas].complete||!poses[atlas].naturalWidth)atlas=1
 const side=poses[atlas].naturalWidth/18;g.drawImage(poses[atlas],(id%3*6+pose)*side,Math.floor(id/3)*side,side,side,x-w/2,y-h/2,w,h)
}
export function posePreview(field,a){
 sprite(field.ctx,a.t+1,a.k*12+a.b*3+a.w,5,field.w*.5,field.h*.49,field.h*1.25,field.h*1.25)
}
export function drawPoses(field,s,t,dt){
 const {ctx:g,w,h,f,zoom}=field,dx=w/14.7*zoom,dy=h/17.5*zoom
 if(field.baked){
    if(!field.back.complete||!field.back.naturalWidth)return field.map(s,{ground:'#32434a',path:'#bba581'})
    g.save()
    if(f.road.mirror){g.translate(w,0);g.scale(-1,1)}
    g.drawImage(field.back,w*(1-zoom)/2,h*(1-zoom)/2,w*zoom,h*zoom)
    g.restore()
 }
 g.save()
 const oval=(x,y,rx,ry,fill,stroke)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}}
 for(let i=0;i<3;i++){
   let z=f.nodes[i],[x,y]=field.project(i,z,.32),c=s.nodes[i]===1?aqua:s.nodes[i]===-1?red:i===f.rich?gold:ivory
   oval(x,y,.86*dx,.63*dy,'#0d182aa8',c)
   y-=dy*(.35+.052*Math.sin(t*2+i))
   g.fillStyle=c;g.beginPath();g.moveTo(x,y-.49*dy);g.lineTo(x+dx*.36,y);g.lineTo(x,y+.48*dy);g.lineTo(x-dx*.36,y);g.closePath();g.fill()
   g.fillStyle='#fff9';g.beginPath();g.moveTo(x,y-.49*dy);g.lineTo(x-.36*dx,y);g.lineTo(x,y+.09*dy);g.fill()
 }
 for(let sign of [-1,1])for(let i=0;i<14;i++){
    let x=w*.5+(-3.9+((i*.56+t*1.6)%7.84))*dx,y=h*.5+((sign*9.85+.64)*.761-.84*.648)*dy
    g.fillStyle=i%3?'#a56b31':'#ecb76a';g.fillRect(x,y,.28*dx,.23*dy)
 }
 for(let a of [...s.towers,...s.units].sort((a,b)=>a.z-b.z)){
   const boss=a.type==='boss',cart=a.type==='cart',bud=a.type==='bud'
   const special=a.tower||boss||cart||bud
   const cell=special?7.75:3.57
   const scale=a.type==='champion'||a.type==='vanguard'?1.12:1
   let atlas=special?5:a.side?0:1+a.t,id=a.tower?12:boss?f.c:cart?10:bud?11:a.k*12+a.b*3+a.w
   let smooth=field.smooth.get(a.id)
   if(!smooth)field.smooth.set(a.id,smooth={x:a.x,z:a.z,steps:a.steps||0})
   let lerp=Math.min(1,dt*12)
   if(!a.tower)for(let k of ['x','z','steps'])smooth[k]+=(a[k]-smooth[k])*lerp
   let [x,y]=a.tower?field.position(a,0):field.project(smooth.x,smooth.z,0)
   x+=(a.offset||0)*dx
   let pose=a.tower?(a.down?2:0)+a.side:a.swing?4:a.moving?Math.floor(smooth.steps*5.1/(PI/2))%4:5
   if(!a.tower){
     let span=(boss?1.18:.89)*dx
     g.save()
     g.translate(x+.18*dx,y+.14*dy);g.scale(1,.57)
     let shade=g.createRadialGradient(0,0,.15*span,0,0,span)
     shade.addColorStop(0,'#070e1ab0');shade.addColorStop(1,'#070e1a00')
     g.fillStyle=shade;g.fillRect(-span,-span,span*2,span*2);g.restore()
     if(boss||!a.side&&s.shield)oval(x,y,span,.41*dy,'#11141e30',boss?red:aqua)
   }
   const offset=(special?2.25:1.05)*.648*scale
   sprite(g,atlas,id,pose,x,y-dy*offset,cell*dx*scale,cell*dy*scale)
   if(a.flash>0&&!a.down)oval(x,y-dy*.72,dx*.46,dy*.42,'#fff2b990')
 }
 g.restore()
}
