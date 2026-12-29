import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {chapters} from './chronicle.js'
import {mix,clamp,cores} from './factories.js'
import {laneX} from './battle.js'
export {T,chapters,mix,clamp,cores,laneX}
export const TAU=Math.PI*2, PI=Math.PI
export const gold='#efa948',bronze='#ae6235',char='#232434',slate='#414659',dark='#141a26',aqua='#57fff1',red='#ff775b',ivory='#fff3cc',onyx='#101729'
const tmp=new T.Object3D(),mx=new T.Matrix4(),parent=new T.Object3D(),colors=new Map()
export function color(c){if(c?.isColor)return c;if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
const tone=(c,n)=>color(c).clone().multiplyScalar(n)
const geo={box:new T.BoxGeometry(),bevel:new RoundedBoxGeometry(1,1,1,1,.115),rock:new T.DodecahedronGeometry(.59,0),gem:new T.OctahedronGeometry(.64),cyl:new T.CylinderGeometry(.5,.5,1,10),taper:new T.CylinderGeometry(.36,.52,1,8),cone:new T.ConeGeometry(.56,1,7),ring:new T.TorusGeometry(.5,.045,5,20),disc:new T.CircleGeometry(.5,18),rod:new T.CylinderGeometry(.5,.5,1,6)}
const mat={
 stone:new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.88}),
 metal:new T.MeshStandardMaterial({color:0xffffff,flatShading:true,metalness:.42,roughness:.4}),
 glow:new T.MeshBasicMaterial({color:0xffffff}),
 shade:new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,depthWrite:false}),
}
export class Batch{
 constructor(group,dynamic){this.group=group;this.dynamic=dynamic;this.pools={};this.root=null;this.growth=dynamic?256:512}
 begin(){for(let pool of Object.values(this.pools))pool.i=0;this.root=null}
 local(x,y,z,yaw,scale,pitch=0,roll=0){
   parent.position.set(x,y,z);parent.rotation.set(pitch,yaw,roll,'YXZ');parent.scale.setScalar(scale);parent.updateMatrix();this.root=parent.matrix
 }
 add(shape,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,type='stone'){
   let key=shape+type,pool=this.pools[key]??(this.pools[key]={i:0,parts:[]})
   let n=pool.i++,slot=n%this.growth,index=Math.floor(n/this.growth),o=pool.parts[index]
   if(!o){
    o=pool.parts[index]=new T.InstancedMesh(geo[shape],mat[type],this.growth);o.frustumCulled=false;this.group.add(o)
    if(this.dynamic)o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   }
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
   if(this.root)mx.multiplyMatrices(this.root,tmp.matrix);else mx.copy(tmp.matrix)
   o.setMatrixAt(slot,mx);o.setColorAt(slot,color(c))
 }
 end(){
   for(let pool of Object.values(this.pools))for(let i=0;i<pool.parts.length;i++){
     let o=pool.parts[i];o.count=clamp(pool.i-i*this.growth,0,this.growth);o.visible=o.count>0
     o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true
     if(o.instanceMatrix.addUpdateRange){o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,o.count*16);o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,o.count*3)}
   }
 }
 clear(){for(let pool of Object.values(this.pools))for(let o of pool.parts){this.group.remove(o);o.dispose()}this.pools={}}
}
export function terrain(batch,f){
 const b=batch.add.bind(batch),v=chapters[f.c],g=v.ground,path=v.path,rock=v.edge
 let seed=f.seed,rand=()=>mix(++seed),p=(c)=>tone(c,.71+rand()*.53)
 b('box',rock,0,-1.2,0,18,1.5,26)
 b('box',tone(g,.87),0,-.36,0,14.7,.62,25)
 for(let i=0;i<210;i++){
  let x=rand()*16-8,z=rand()*24-12
  b('rock',p(g),x,-.14,z,.8+rand()*1.6,.29,1+rand()*.95,0,rand()*PI)
 }
 b('box',tone(v.water,.8),0,.02,0,16,.06,1.6+f.bridge*.2)
 for(let i=0;i<40;i++)b('box',tone(v.water,.85+rand()*.8),rand()*14-7,.062,rand()*1.38-.69,.15+rand()*.62,.015,.035)
 for(let edge of [-1,1])for(let j=-14;j<15;j++)b('rock',p(rock),j*.53,.01,(.85+f.bridge*.1)*edge,.6,.21+rand()*.27,.52,0,rand())
 for(let l=0;l<3;l++){
   for(let n=-17;n<=17;n++){
    const z=n*.54,x=laneX(l,z,f),ang=Math.atan((laneX(l,z+.3,f)-laneX(l,z-.3,f))/.6),deck=Math.abs(z)<1.58
    b('box',deck?slate:tone(path,.88),x,.056,z,2.58,.082,.8,0,ang)
    for(let j=-1;j<=1;j++)b('box',p(deck?'#966945':path),x+j*.77*Math.cos(ang),.102,z-j*.77*Math.sin(ang),.735,.08,.5,0,ang)
    for(let a of [-1,1]){
     if(deck)b('box',n%2?gold:bronze,x+a*1.18,.2,z,.13,.22,.58,0,ang)
     else if(n%2)b('box',tone(path,.57),x+a*1.14,.13,z,.14,.12,.28,0,ang)
    }
   }
   let z=f.nodes[l],x=laneX(l,z,f)
   if(!f.emptyMine){b('cyl',char,x,.188,z,1.93,.12,1.93)
   b('cyl',bronze,x,.26,z,1.72,.08,1.72)
   b('cyl',dark,x,.29,z,1.48,.08,1.48)
   b('ring',gold,x,.34,z,1.24,1.24,1.24,-PI/2,0,0,'metal')}
   for(let a of [-1,1])for(let sign of [-1,1]){
     let xx=x+a*.92,zz=sign*1.32
     b('cyl',char,xx,.31,zz,.24,.52,.24)
     b('taper',gold,xx,.6,zz,.26,.12,.26)
     b('gem',ivory,xx,.77,zz,.12,.32,.12,0,0,0,'glow')
   }
 }
 const snow=f.c===2,desert=f.c===1||f.c===4||f.c===9
 function tree(x,z,h){
   b('cyl',tone(rock,.58),x,.32*h,z,.15*h,.88*h,.15*h)
   if(f.c===7||f.c===4||f.c===9){
     b('gem',p(v.color),x,.52*h,z,.49*h,1.7*h,.5*h,0,rand(),rand()-.5)
     b('gem',p(v.leaf),x+.28*h,.32*h,z,.4*h,.9*h,.35*h,0,rand(),-.26)
   }else if(f.c===3||f.c===6){
     b('rock',p(v.leaf),x,.94*h,z,1.35*h,.83*h,1.26*h,0,rand(),.1)
     b('rock',p(f.c===6?'#81bf44':'#de9bea'),x+.2*h,1.16*h,z,.86*h,.55*h,.84*h)
   }else{
     for(let k=0;k<3;k++)b('cone',snow&&k>0?p('#e1f5ff'):p(v.leaf),x,(.59+k*.29)*h,z,(1.03-k*.18)*h,.82*h,(1.03-k*.18)*h,0,rand())
   }
 }
 for(let sign of [-1,1]){
   for(let j=0;j<4;j++){
     let z=(j-1.5)*4.1, x=sign*(2+.36*Math.cos(z)), hue=f.c===4||f.c===9?v.water:v.ground
     b('disc',dark,x,.132,z,1.4,1.9,1,-PI/2,0,0,'shade')
     if(f.c===8||f.c===1||f.c===5){
       b('cyl',ivory,x,.68,z,.51,1.32,.51);b('taper',gold,x,1.35,z,.78,.28,.78)
       b('gem',v.color,x,1.76,z,.51,.83,.46,0,0,0,'glow')
     }else if(f.c===3||f.c===7||f.c===4||f.c===9){
       for(let m=-1;m<=1;m++)b('gem',m===0?v.color:v.leaf,x+m*.3,.62,z+.18*m,.55,m===0?1.85:1.09,.55,0,.4,-m*.42)
     }else tree(x,z,.8+rand()*.6)
   }
   for(let i=0;i<33;i++){
     let x=sign*(6.7+rand()*.8),z=i*.72-11.6,h=.38+rand()*1.42
     b('rock',p(rock),x,h*.18,z,2.25,h,1.78,rand()*.45,rand(),rand()*.47)
     b('rock',p(snow?'#e4f8ff':g),x,h*.49,z,1.78,h*.48,1.3,0,rand())
     if(i%2===0)b('disc',dark,x-sign*.63,.126,z,2.25,2.24,1,-PI/2,0,0,'shade')
     if(Math.abs(z)>1.7&&i%2)tree(sign*(6+rand()*.86),z,.66+rand()*1.1)
   }
   for(let i=0;i<112;i++){
    let x=sign*(rand()>.5?5.8+rand()*.6:2.08+rand()*.54),z=rand()*18-9
    if(Math.abs(z)<1.55||Math.abs(Math.abs(z)-6)<.6)continue
    let h=.1+rand()*.35
    if(i%5===1&&Math.abs(x)>5.6)tree(x,z,h*2.2)
    else b(i%3?'rock':'cone',p(i%2?rock:desert?path:v.leaf),x,.068,z,.33,h,.32,0,rand(),rand()*.5)
   }
   let c=sign>0?aqua:red,z=sign*9.38
   b('box',tone(rock,.52),0,.21,z,14.5,.38,2.55)
   for(let n=-9;n<=9;n++){
    b('box',p(slate),n*.76,.48,z,.71,.38,1.95)
    b('box',p(bronze),n*.76,.72,z+sign*.38,.32,.21,.59)
    b('box',c,n*.76,.69,z-sign*.81,.51,.065,.08,0,0,0,'glow')
   }
   batch.local(0,.39,z,sign>0?PI:0,1)
   b('taper',char,0,.34,0,4.35,.79,2.58)
   b('cyl',gold,0,.75,0,3.31,.15,2.36,0,0,0,'metal')
   b('taper',slate,0,1.03,0,3.47,.66,2.31)
   b('cyl',dark,0,1.42,0,2.61,.21,1.95)
   b('cyl',bronze,0,1.56,0,2.79,.13,2.15)
   b('cyl',c,0,1.66,0,1.83,.1,1.42,0,0,0,'glow')
   b('cyl',char,0,1.78,0,1.5,.13,1.21)
   b('gem',c,0,2.32,0,.9,1.52,.9,0,.1,0,'glow')
   for(let a=0;a<8;a++){
     const x=Math.cos(PI*a/4),z1=Math.sin(PI*a/4)
     b('box',bronze,x*1.28,1.21,z1*.92,.32,1.12,.36,0,-PI*a/4)
     b('box',gold,x*1.28,1.71,z1*.92,.4,.1,.42,0,-PI*a/4,0,'metal')
   }
   for(let k of [-1,1]){
    for(let i=0;i<3;i++){
     let x=k*(2.04+i*.5),h=1.9+.72*(i%2)
     b('taper',tone(slate,.77+i*.1),x,h/2,-.17,.6,h,.62)
     for(let j of [.23,.79,.98])b('cyl',bronze,x,h*j,-.17,.66,.16,.65)
     b('cyl',c,x,h+.07,-.17,.47,.08,.47,0,0,0,'glow')
    }
    b('rod',gold,k*3.14,1.2,.35,.085,2.39,.08)
    b('box',sign>0?'#0d918e':'#ad242b',k*3.48,1.81,.34,.68,.94,.09,0,.04,k*.15)
    b('box',gold,k*3.48,1.9,.399,.29,.29,.052,0,0,PI/4)
   }
   batch.root=null
 }
}
export function turret(batch,t,x){
 const b=batch.add.bind(batch),c=t.side?red:aqua
 batch.local(x+(t.l===2?1.11:-1.11),0,t.z,0,.89)
 b('disc',dark,.36,.16,-.26,2.1,1.47,1,-PI/2,0,0,'shade')
 b('cyl',dark,0,.18,0,1.59,.18,1.59)
 if(t.down){
  for(let i=0;i<5;i++)b('rock',i%2?slate:bronze,Math.cos(i*2)*.45,.25,Math.sin(i*2)*.36,.53,.63,.64,0,i)
 }else{
  b('taper',t.flash?ivory:slate,0,.64,0,1.25,.98,1.25)
  b('cyl',gold,0,.4,0,1.29,.12,1.29,0,0,0,'metal')
  b('cyl',t.side?'#8f3233':'#10686a',0,1.01,0,1.15,.36,1.15)
  b('cyl',gold,0,1.18,0,1.27,.11,1.27)
  b('gem',c,0,1.62,0,.65,1.16,.65,0,0,0,'glow')
  for(let i=0;i<4;i++)b('taper',char,.49*Math.cos(i*PI/2),1.36,.49*Math.sin(i*PI/2),.3,.46,.3)
 }
 batch.root=null
}
export function figure(batch,a,skin,x,z,time,preview=false){
 const b=batch.add.bind(batch), boss=a.type==='boss',team=skin.team,glow=a.flash?'#ffffff':team,gem=skin.accent
 let k=a.k,body=a.b,w=a.w,t=a.t
 const steel=a.flash?'#efdfc7':['#706056','#496176','#62468e','#7d3934','#417451'][k],trim=boss?'#ffcb52':gold, armor=a.side?'#be4136':'#127873',hand=a.side?'#6e2738':'#184657'
 let scale=skin.scale*(preview?.94:boss?1.09:a.type==='bud'?.35:.585)
 if(a.type==='champion'||a.type==='vanguard')scale*=1.12
 const gait=Math.sin(a.steps*5.1)*(a.moving?1:.12),swing=a.swing>0?Math.sin(a.swing/4*PI)*.74:0,breath=Math.sin(time*2+a.id)*.035
 batch.local(x,.18,z,preview?a.yaw:a.side?-.12:PI-.14,scale,0,gait*.05)
 if(a.type==='cart'){
   b('bevel',bronze,0,.63,0,1.54,.79,1.94);b('box',gold,0,1,0,1.67,.17,2)
   for(let s of [-1,1])for(let e of [-1,1])b('cyl',char,.77*s,.46,.62*e,.9,.23,.9,0,0,PI/2)
   b('gem','#ffd256',0,1.54,0,1.2,1.84,1.3,0,0,0,'glow');batch.root=null;return
 }
 let width=[1,.81,1.16,1.02][body],h=1.57+Math.abs(gait)*.08+breath
 for(let s of [-1,1]){
   let v=s*gait,lift=Math.max(0,v*.3)
   b('bevel',char,.38*s,.71,0,.5,.91,.52,.44*v)
   b('bevel',steel,.43*s,.34+lift,-v*.25+.1,.66,.63,.89,0,.09*s)
   b('box',hand,.43*s,.11+lift,-v*.25+.105,.69,.14,.9)
   if(preview||t>=1)b('bevel',bronze,.42*s,.62+lift,-v*.25+.07,.67,.17,.74)
   if(preview)b('box',trim,.43*s,.34+lift,-v*.25+.56,.28,.09,.04)
 }
 b('bevel',dark,0,h-.45,0,1.14*width,.64,.86)
 b('bevel',bronze,0,h-.33,0,1.29*width,.18,.95)
 b('bevel',steel,0,h+.18,0,1.65*width,1.09,1.05,-.06)
 b('bevel',armor,0,h+.46,.12,1.86*width,.54,1.09)
 b('bevel',char,0,h+.23,.51,.91,.91,.19,0,0,PI/4)
 b('bevel',trim,0,h+.23,.66,.72,.72,.18,0,0,PI/4,'metal')
 b('bevel',onyx,0,h+.23,.76,.59,.59,.13,0,0,PI/4)
 b('gem',glow,0,h+.24,.85,.59,.65,.39,0,.15,0,'glow')
 b('bevel',char,0,h+.95,.13,.94,.92,.86)
 b('bevel',steel,0,h+1.16,.1,1.02,.58,.91)
 b('bevel',dark,0,h+.92,.49,.85,.29,.36)
 b('box',glow,0,h+.92,.683,.69,.094,.08,0,0,0,'glow')
 b('bevel',bronze,0,h+.8,.683,.13,.37,.15)
 if(preview||t||boss){
   b('bevel',trim,0,h+1.17,.58,.25,.32,.15,0,0,PI/4,'metal')
   b('box',bronze,0,h+1.46,.13,.48,.1,.57)
 }
 for(let sign of [-1,1]){
   let v=gait*sign*.5+(sign>0?swing:0),xx=width*1.11*sign
   b('bevel',hand,xx,h-.02,.09,.64,1.04,.64,-v,0,.17*sign)
   b('bevel',steel,xx,h+.49,0,.85+(body===2?.24:0),.77,.98,0,.12*sign,-sign*.22)
   b('bevel',armor,xx,h+.72,.05,.91,.4,.99,0,.12*sign,-sign*.22)
   b('box',trim,xx,h+.57,.59,.76,.11,.09,0,0,-sign*.22,'metal')
   b('bevel',steel,xx*1.17,h-.51+v*.4,.28+v,.74,.82,.87,-v,0,.04*sign)
   b('bevel',bronze,xx*1.17,h-.29+v*.44,.29+v,.78,.21,.91,-v)
   if(preview){
    b('bevel',slate,sign*.33,h+.67,.63,.57,.14,.13,.07,0,sign*.2)
    for(let j=-1;j<=1;j++)b('bevel',char,xx*1.17+j*.19,h-.67+v*.41,.72+v,.155,.35,.22,-v)
    for(let j of [-1,1])b('cyl',trim,xx+.26*j,h+.81,.55,.095,.19,.095,PI/2,0,0,'metal')
    b('bevel',bronze,.47*sign,h+.98,.32,.19,.55,.57,0,0,-sign*.12)
    b('cyl',trim,xx*1.53,h+.5,.09,.55,.12,.55,0,0,PI/2,'metal')
    b('cyl',char,xx*1.607,h+.5,.09,.4,.04,.4,0,0,PI/2)
    b('gem',glow,xx*1.63,h+.5,.09,.12,.34,.27,0,0,0,'glow')
   }
   if(k===2||k===4||body===3||t>=2||boss)b(k===4?'cone':'gem',gem,xx,h+1,-.31,.52,1.24,.45,-.3,0,-sign*.4)
   if(k===3||body===3){
    b('taper',char,sign*.56,h+.65,-.67,.44,1.4,.4,-.23)
    b('cyl',gem,sign*.56,h+1.33,-.82,.46,.11,.46,-.23,0,0,'glow')
   }
   if(boss||a.type==='champion'||t===3)b('cone',trim,.45*sign,h+1.53,.06,.35,.96,.38,0,0,-sign*.52)
   if(k===1||body===2)b('bevel',trim,xx,h+.25,.57,.44,.39,.08,0,0,PI/4)
 }
 if(boss){
   let style=a.c%5
   for(let s of [-1,1]){
     b('cone',gold,s*1.44,h+1.37,-.14,.52,1.22,.54,0,0,s*-.48)
     for(let j=0;j<=style;j++)b('gem',a.c<5?gem:glow,s*(1.36+j*.19),h+1.14-j*.18,-.52,.44,1.45-j*.1,.42,0,0,-s*(.51+j*.09))
     if(a.c>=5)b('bevel',trim,s*.74,h+.42,-.82,.91,2.65,.3,-.25,0,s*-.32)
   }
   b('rod',gold,0,h+1.4,0,.21,1.31,.21)
   b('gem',gem,0,h+2.08,0,.55,.95,.58,0,0,0,'glow')
 }
 let xw=width*1.38,zw=.92+swing
 if(w===0){
    b('rod',bronze,xw,h-.12,zw,.15,1.78,.15,-.2+swing)
    b('bevel',dark,xw,h+.51,zw-.13+swing*.5,.83,.62,.76,swing)
    b('bevel',trim,xw,h+.5,zw-.13+swing*.5,.29,.69,.8,swing,0,0,'metal')
 }else if(w===1){
    b('rod',bronze,xw,h+.11,zw,.16,3,.16,.15+swing)
    b('gem',gem,xw,h+1.62,zw+.23+swing,.42,1.27,.46,.15+swing)
 }else{
    b('cyl',char,xw,h-.19,zw,.78,1.46,.78,1.26+swing)
    b('cyl',gold,xw,h-.01,zw+.63,.87,.23,.87,1.26+swing)
    b('cyl',glow,xw,h+.05,zw+.78,.58,.1,.58,1.26+swing,0,0,'glow')
 }
 if(t&&a.branch)b('gem',gem,0,h+1.64,0,.48,.7,.4,0,0,0,'glow')
 batch.root=null
}
export function forgeSet(batch){
 let b=batch.add.bind(batch)
 for(let i=0;i<4;i++)b('cyl',[char,bronze,dark,slate][i],0,-.21+i*.1,0,5.4-i*.2,.14,5.4-i*.2)
 b('ring',gold,0,.17,0,4.2,4.2,4.2,-PI/2,0,0,'metal')
 for(let j=0;j<32;j++){
  let a=TAU*j/32
  b('box',j%4?bronze:aqua,Math.sin(a)*2,.165,Math.cos(a)*2,.07,.025,j%4?.16:.32,0,a)
 }
 for(let j=0;j<8;j++){
  let x=3.5*Math.cos(PI*j/7),z=-3.95*Math.sin(PI*j/7)
  b('cyl',char,x,1.6,z,.62,5,.56)
  for(let y of [1,2.5,3.7])b('cyl',bronze,x,y,z,.77,.24,.76)
 }
}
