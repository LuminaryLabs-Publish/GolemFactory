import {select,initial,assign,price,quote,edge,material,refine,pattern,validOrders} from './orders.js'
import {travel} from './roads.js'
export {laneX} from './roads.js'
import {mix,clamp,cores,laneNames,goals} from './factories.js'
import {chapters} from './chronicle.js'
export const HZ=10, STEP=.1, PULSE=100, END=1800
export const count=(list,x)=>list.reduce((n,v)=>n+Number(v===x),0)
export const bonus=(p,i)=>p.relics.filter(id=>id%6===i).length
export const factoryCost=(l)=>[28,49,76][l]||0
export function design(r,p,k){let [b,w]=p.built[k];return r.designs[k*12+b*3+w]}
export function moldCost(r,p,k){return price(r,p,pattern(p,k))}
export function plant(r,s){let [d,sm,a]=s.line;return r.plants[d*48+sm*12+a*4+Math.min(3,count(s.buffs,0))]}

export function newBattle(r,p,id,index=0,buffs=[],line=[0,0,0,0],prior=null,trial=0){
 let m=r.missions[id],f=m.fronts[index],max=1000+250*count(buffs,5)
 let s={id,index,buffs,line:[...line],prior:prior||{kills:0,ore:0,forged:0,breaches:0,bosses:0,integrity:1,fails:0,relic:false,marks:0},trial,
   tick:0,uid:0,units:[],towers:[],max,hp:max,metal:44+bonus(p,0)*3,raw:13,heat:50,gate:f.goal==='A'?f.target:8+f.c,
   nodes:[0,0,0],kills:0,ore:0,forged:0,breaches:0,deliveries:0,captured:0,signal:0,broken:0,bosses:0,
   lane:f.goal==='R'?f.lane:1,k:p.core,form:0,next:null,wave:0,shield:0,over:0,lastHit:0,warning:-1,danger:0,
   relic:false,ended:'',boost:0,serial:0,progress:0,aiPulse:0,difficulty:p.difficulty,fails:0}
 for(let side=0;side<2;side++)for(let l=0;l<3;l++){
   let hp=Math.round((side?200+f.c*18:270)*(f.mut===1?1.4:1))
   s.towers.push({side,l,x:l,z:side?-5.9:5.9,hp,max:hp,cd:l*4,id:-(l+1+side*3),tower:true,flash:0})
 }
 s.orders=initial(p,s.lane);select(s,s.lane)
 s.next=forecast(s,f)
 return s
}
function forecast(s,f){
 const i=s.wave%18, [place,k,b,w]=f.orders[i]
 let lane=place,core=k
 if(i>1){
  const pressure=[0,0,0]
  for(let a of s.units)pressure[a.l]+=a.side?-1:1
  const priority=[0,1,2].map(l=>pressure[l]+(1-s.towers[l].hp/s.towers[l].max)*2)
  if(f.style===0&&i%2===0)lane=pressure.indexOf(Math.max(...pressure))
  if(f.style===1)lane=(place+i)%3
  if(f.style===2&&i%3)lane=priority.indexOf(Math.min(...priority))
  if(f.style===3&&i%2)lane=s.lane
  if(f.c>=2&&i%4===3)core=(s.orders[lane][0]+4)%5
  if(f.goal==='R'&&i%3===1)lane=f.lane
 }
 let n=2+(i%4===3?1:0)+Number(f.c>=3&&i%3===0)+Number(f.c>=7&&i%3!==0)+Number(s.difficulty===2&&i%2===1)+Math.floor(s.trial/4)
 if(s.id===0&&i<3)n=1
 return {lane,core,b,w,n:Math.min(8,n+Number(f.c>=2&&i%4===2)+Number(f.c>=5&&i%3===1)+Number(f.c>=7&&i>=10)+Number(s.difficulty===2&&i%2===0)+Number(i===5||i===11||i===16))}
}
export function objective(s,f){return ({H:Math.floor(s.tick/10),K:s.kills,C:Math.floor(s.captured/10),M:s.ore,E:s.deliveries,T:s.broken,R:Math.floor(s.signal/10),A:s.breaches,B:s.bosses})[f.goal]}
export function missionText(s,f){return f.goal==='R'?'Guard '+laneNames[f.lane].toLowerCase()+' mine':f.goal==='B'?f.boss:goals[f.goal][0]}
export function engineBattle(r,profile,state,fx=()=>{}){
 let s=state, p=profile,m,f
 const connect=()=>{m=r.missions[s.id];f=m.fronts[s.index]}
 connect()
 // Expand the single-core order on older checkpoints without changing deployed troops.
 if(!validOrders(s.orders))s.orders=[0,1,2].map(()=>pattern(p,s.k))
 select(s,s.lane)
 if(!s.trial)p.loadout=s.orders.map(v=>[...v])
 const effect=(kind,a,b,c)=>fx(kind,a,b,c)
 const gain=v=>{s.heat=Math.min(100,s.heat+v*(1+.35*count(s.buffs,3)+bonus(p,3)*.03))}
 const at=(l,z)=>({x:l,l,z})
 function spawn(side,l,k,b,w,type='',pos=0){
   if(s.units.length>=80&&!type)return
   let d=r.designs[k*12+b*3+w],branch=side?0:p.path[k],t=side?0:p.talents[k][branch],talent=branch*10+t
   let boss=type==='boss',cart=type==='cart',small=type==='bud'
   let threat=(.77+f.c*.052+f.j*.009+f.i*.019+s.trial*.045)*[.70,1,1.22][s.difficulty]
   let hp=d.hp*(side?threat:(1+count(s.buffs,1)*.16+bonus(p,1)*.02)), power=d.power*(side?threat:(1+count(s.buffs,2)*.14+bonus(p,2)*.02))
   let speed=d.speed*(f.mut===4?1.2:1)*(side?1:1+count(s.buffs,4)*.2),range=d.range*(f.mut===3?.79:1),delay=d.delay*(f.mut===7?.85:1)
   if(f.mut===9&&(k===2||k===4))hp*=1.2
   if(!side&&t){
     if(k===0){if(!branch)hp*=1.2;else{speed*=1.3;if(t>=2)power*=1.35}}
     if(k===1){if(!branch){power*=1.18;if(t>=2)delay*=.72}else if(t>=2)range+=.85}
     if(k===2){if(!branch)range+=1;else{power*=1.18;if(t>=2)delay*=.74}}
     if(k===3){if(branch)hp*=1.25;else if(t>=2)power*=1.25}
   }
   if(cart){hp=370;speed=.68;power=0;range=0}
   if(small){hp=t===3?93:43;speed=1.57;power=9;range=.86}
   if(boss){hp=(1290+f.c*129)*[.68,1,1.28][s.difficulty];speed=.54;range=3.6;power=52+f.c*2.4;delay=1.21}
   let id=++s.uid
   if(type==='champion'){hp*=1.44;power*=1.36}
   if(type==='vanguard'){hp*=1.66;power*=1.24;speed*=1.26}
   let a={id,c:f.c,side,l,x:l,z:(side?-1:1)*(8.15+Math.floor(pos/3)*.36),offset:((id%3)-1)*.174,k,b,w,type,hp,max:hp,power,speed,range,delay,branch,t,
    cd:Math.round(mix(id*13)*5),slow:0,flash:0,stun:0,burn:0,swing:0,steps:0,hits:0,moving:false,shielded:false,until:0}
   s.units.push(a)
   if(!side&&!cart)s.forged++
   effect('birth',a)
   return a
 }
 function dispatch(){
   let j=s.wave,next=s.next
   if(j===5||j===11){
    s.raid={lane:(f.rich+s.id+s.index+(j===11?1:0))%3,end:s.tick+300,progress:0,kind:j===5?'Supply':'Repair'}
    effect('toast',s.raid.kind+' train • seize '+laneNames[s.raid.lane].toLowerCase()+' mine')
   }
   const bill=quote(r,p,s,plant(r,s))
   if(!bill.orders.length){spawn(0,s.lane,0,0,0,'reserve');effect('toast','Free Stone guard · no ingots spent')}
   for(let [i,{l,item:[k,b,w]}] of bill.orders.entries()){
     spawn(0,l,k,b,w,i===0&&s.temper?'champion':'',i)
   }
   s.metal=bill.left
   if(bill.orders[0]?.item[0]===4&&p.path[4]&&p.talents[4][1]>=2&&s.units.length<80)spawn(0,bill.orders[0].l,4,1,0,'bud')
   s.bill={time:s.tick,count:bill.count,paid:bill.paid,cost:bill.cost,n:bill.orders.length}
   effect('invoice',s.bill)
   for(let i=0;i<next.n;i++){
     const l=i===0||i===3?next.lane:(next.lane+(j%2?i:3-i)+12)%3
     let elite=(j===5||j===11||j>=16)&&i<2&&s.id>0
     spawn(1,l,i===0?next.core:(i+f.element+j)%5,j<2&&f.c<2?0:next.b,i===0||i%3===2&&f.c>=2?next.w:0,elite?'vanguard':'',i)
   }
   if((j===6||j===12||j===16)&&s.id>0){
     // The enemy repairs one shattered tower and retakes contested roads.
     let t=s.towers[3+next.lane]
     if(t.down){t.down=false;t.hp=t.max*.78;t.cd=0;effect('toast','Watchtower raised • '+laneNames[t.l])}
     for(let u of s.units)if(!u.side&&u.z< -3.5&&u.type!=='cart'){
       hit(u,21+f.c*3);u.z+=1.65;u.stun=9
     }
   }
   if(f.goal==='E'&&j%3===0){spawn(0,s.lane,0,0,0,'cart');effect('toast','Carrier • '+laneNames[s.lane]+' road')}
   if(f.goal==='B'&&j===6){spawn(1,1,f.element,2,0,'boss');effect('boss',f.boss)}
   s.temper=false;s.wave++;s.next=forecast(s,f)
   effect('pulse',s.wave)
 }
 function produce(){
   let plantData=plant(r,s)
   const q=s.tick%100
   if(q%10===0){
     const minted=refine(s.raw,s.metal,material(s,f,plantData),plantData.capacity)
     s.raw=minted.raw;s.metal=minted.metal;s.ore+=minted.ore
     if(minted.ingots>0)effect('smelt',minted.ingots)
     gain(1.5); if(s.shield)s.shield--
     if(s.over)s.over--
   }
   if(q===0)dispatch()
   // Late waves use a ten-second siege telegraph, which can be countered by securing
   // the indicated crossing, a timed counterstroke, or a shield.
   if(s.id>0&&f.c+s.index>=1&&[300,900,1500].includes(s.tick)){
     s.shell={lane:(f.storm+s.wave+f.j)%3,end:s.tick+100}
     effect('toast','Siege • defend '+laneNames[s.shell.lane].toLowerCase()+' mine')
   }
   if(s.shell&&s.tick===s.shell.end-1){
     let mine=s.nodes[s.shell.lane]===1
     let damage=Math.round((80+f.c*10)*(mine?.4:1)*[.6,1,1.2][s.difficulty])
     if(s.shield||s.temper){effect('toast','Siege shell deflected')}
     else {s.hp-=damage;effect('hit',at(s.shell.lane,8));effect('toast','Siege hit • −'+damage+' HP')}
     s.shell=null
   }
   const freq=f.hazardEvery
   if(s.tick%freq===freq-45&&s.id!==0){
     s.warning=(f.storm+Math.floor(s.tick/freq))%3;s.danger=45
     effect('warn',chapters[f.c].hazard,s.warning)
   }
   if(s.danger>0&&--s.danger===0){
     for(let a of s.units)if(a.l===s.warning&&a.type!=='boss'&&!(s.shield&&!a.side)){
       if(f.c===2||f.c===6)a.stun=26
       else if(f.c===5){a.z=clamp(a.z+(a.side?-1.6:1.6),-8,8);a.slow=24}
       else if(f.c===1||f.c===3){a.slow=42;a.burn=25}
       else hit(a,28+f.c*2)
     }
     effect('storm',at(s.warning,0));s.warning=-1
   }
   if(s.tick%10===0){
     for(let a of s.units){
       if(a.hp<=0)continue
       if(a.k===4&&a.type!=='bud'){
         const range=a.t===3&&!a.branch?7:2.5
         for(let b of s.units)if(a.side===b.side&&Math.abs(a.z-b.z)<range&&Math.abs(a.x-b.x)*4<range&&b.hp<b.max&&b.hp>0&&(b!==a||(!a.branch&&a.t>=2))){
           b.hp=Math.min(b.max,b.hp+(!a.branch&&a.t?8:4));if(s.tick%20===0)effect('heal',b)
         }
       }
       if(a.k===3&&a.branch&&a.t>=2)area(a,1,2.2,7)
       if(f.mut===6&&!s.towers[(1-a.side)*3+a.l].hp&&(a.side?a.z>3:a.z< -3))hit(a,3)
       if(a.type==='boss'&&s.tick%112===0)bossAction(a)
     }
   }
 }
 function bossAction(a){
   effect('warn',chapters[f.c].power,a.l)
   switch(f.c){
     case 0:a.hp=Math.min(a.max,a.hp+95);break
     case 1:for(let i=0;i<3;i++)spawn(1,i,1,1,1);break
     case 2:for(let u of s.units)if(!u.side&&u.z<1)u.stun=31;break
     case 3:for(let u of s.units)if(u.side&&u.hp>0)u.hp=Math.min(u.max,u.hp+38);break
     case 4:for(let u of s.units)if(!u.side&&!s.shield)u.burn=35;break
     case 5:for(let u of s.units)if(!u.side)u.z=Math.min(8,u.z+2);break
     case 6:for(let l=0;l<3;l++)spawn(1,l,4,1,1,'bud');break
     case 7:for(let i=0;i<2;i++)spawn(1,(s.lane+i)%3,s.k,...p.built[s.k]);break
     case 8:for(let u of s.units)if(u.side)u.cd=0;break
     case 9:for(let u of s.units)if(!u.side)hit(u,24);s.hp-=s.shield?0:26;break
   }
 }
 function hit(target,v){
   if(!target.side){if(s.shield)v*=.38;if(target.shielded)v*=.78}
   target.hp=Math.max(0,target.hp-v);target.flash=2
 }
 function area(a,side,radius,v,exception=null){
   for(let b of s.units)if(b!==exception&&side===b.side&&Math.abs(b.z-a.z)<radius&&Math.abs(b.x-a.x)*4<radius)hit(b,v)
 }
 function attack(a,b){
   let tower=a.tower,side=a.side
   let power=tower?(side?10+f.c*.66:10*(1+s.line[3]*.4+bonus(p,4)*.04)):a.power
   if(!side&&s.over)power*=1.25
   if(!tower){
     if(b.tower)power*=a.k===1&&a.branch&&a.t?1.6:1
     else power*=edge(a.k,b.k)
     if(a.w===0)power*=1.07
     a.hits++
     if(a.k===3||a.k===1&&a.branch&&a.t===3||a.k===2&&!a.branch&&a.t===3)area(b,1-side,a.k===3&&a.t&&!a.branch?2.25:1.5,power*.45,b)
     if(!b.tower){
       if(a.k===2)b.slow=a.t>=2&&!a.branch?23:12
       if(a.k===0&&a.branch&&a.t===3&&a.hits%3===0)b.stun=10
       if(a.k===2&&a.branch&&a.t===3)area(b,1-side,4.4,power*.37,b)
       if(a.k===3&&!a.branch&&a.t===3)b.burn=31
       if(b.k===0&&!b.branch&&b.t===3)hit(a,power*.25)
     }
     if(a.k===1&&!a.branch&&a.t===3)a.hp=Math.min(a.max,a.hp+power*.18)
     a.swing=4
   }
   hit(b,power);a.cd=tower?13:Math.ceil(a.delay*10*(s.over&&!side?.8:1))
   effect('attack',a,b,Math.round(power))
 }
 function fight(){
   let alive=s.units.filter(u=>u.hp>0)
   for(let u of alive)u.shielded=false
   for(let a of alive)if(!a.side&&a.k===0&&!a.branch&&a.t>=2)for(let b of alive)if(b.side===0&&b.l===a.l&&Math.abs(a.z-b.z)<2.7)b.shielded=true
   const by=[[],[]]
   for(let a of alive)by[a.side].push(a)
   for(let t of s.towers)if(t.hp>0){
     if(t.flash)t.flash--
     if(t.cd>0){t.cd--;continue}
     let d=t.side?3.8:3.55,target
     for(let b of by[1-t.side])if(Math.abs(b.z-t.z)<d&&Math.abs(b.x-t.x)<.65&&b.hp>0){target=b;d=Math.abs(b.z-t.z)}
     if(target)attack(t,target)
   }
   for(let a of alive){
     if(a.hp<=0)continue
     if(a.flash)a.flash--;if(a.swing)a.swing--;if(a.cd)a.cd--;if(a.slow)a.slow--
     if(a.burn){if(--a.burn%5===0)hit(a,3)}
     a.moving=false
     if(a.stun){a.stun--;continue}
     const dir=a.side?1:-1,dx=a.l-a.x
     if(Math.abs(dx)>.005){
       const lateral=f.cut.some(z=>Math.abs(z-a.z)<.85)?.15:.069
       a.x+=clamp(dx,-lateral,lateral);a.moving=true
     }
     let foe=null,nearest=a.range+.01
     if(a.type!=='cart'&&Math.abs(dx)<.5){
       for(let b of by[1-a.side]){
         if(b.hp<=0||Math.abs(b.x-a.x)>.64)continue
         let d=Math.abs(b.z-a.z)
         if(d<=nearest){foe=b;nearest=d}
       }
       let t=s.towers[(1-a.side)*3+a.l]
       if(t.hp>0&&(t.z-a.z)*dir>=-.25&&Math.abs(t.z-a.z)<=nearest)foe=t
     }
     if(foe){if(a.cd===0)attack(a,foe)}
     else{
       let speed=a.speed*(a.slow?.52:1)*(Math.abs(dx)>.05?.45:1)*(f.mut===8&&a.l===1?.62:1)
       let advance=speed*STEP*travel(f,a.z,a.l)
       for(let b of by[a.side])if(b!==a&&Math.abs(b.x-a.x)<.22&&Math.abs(b.offset-a.offset)<.14&&b.hp>0&&(b.z-a.z)*dir>0&&(b.z-a.z)*dir<.66)advance=Math.min(advance,Math.max(0,(b.z-a.z)*dir-.57))
       if(a.type==='cart'&&s.towers[3+a.l].hp>0&&a.z< -4.9)advance=0
       if(advance>.002){a.z+=advance*dir;a.steps+=advance;a.moving=true}
     }
     if(a.z*dir>=8.3){
       if(a.side){
         if(a.type==='boss'){a.z=7.8;if(s.tick%20===0){s.hp-=s.shield?18:85;effect('hit',a)}}
         else {s.hp-=s.shield?16:73;s.lastHit=s.tick;a.reached=true;a.hp=0;effect('hit',a)}
       }else{
         if(a.type==='cart'){s.deliveries++;effect('toast','Carrier secured')}
         else {s.breaches++;gain(4);s.metal=Math.min(170,s.metal+2);if(s.breaches===s.gate)effect('breach',a)}
         a.reached=true;a.hp=0;effect('score',a,null,a.type==='cart'?0:2)
       }
     }
   }
 }

 function settle(){
   for(let t of s.towers)if(t.hp<=0&&!t.down){
     t.down=true;t.hp=0;effect('death',t)
     if(t.side){effect('reward',t,null,10);s.broken++;s.metal=Math.min(170,s.metal+10);gain(8)}
   }
   for(let a of s.units)if(a.hp<=0&&!a.reached&&!a.died){
     a.died=true
     if(a.side){s.kills++;gain(1.7);if(a.type==='boss'){s.bosses++;effect('toast',f.boss+' defeated')}}
     else if(a.k===3&&a.branch&&a.t===3)area(a,1,2.6,64)
     effect('death',a)
   }
   s.units=s.units.filter(a=>a.hp>0)
   const occupied=[0,0,0]
   for(let a of s.units){
     if(Math.abs(f.nodes[a.l]-a.z)<1.75&&Math.abs(a.l-a.x)<.5)occupied[a.l]+=a.side?-1:1
     if(!s.relic&&m.relic&&!a.side&&a.z<Math.min(-2.35,f.nodes[m.relic.lane]-.55)&&a.l===m.relic.lane&&m.relic.front===s.index&&!p.relics.includes(s.id)&&!s.trial){
       s.relic=true;effect('relic',m.relic.name)
     }
   }
   for(let i=0;i<3;i++){
     if(occupied[i]){
       let prev=s.nodes[i]
       s.nodes[i]=clamp(prev+Math.sign(occupied[i])*.072,-1,1)
       if(prev<1&&s.nodes[i]===1){gain(4);effect('mine',at(i,f.nodes[i]))}
     }
     if(s.nodes[i]>=1){s.captured++;if(i===f.lane)s.signal++}
   }
   if(s.raid){
     let q=s.raid
     if(s.nodes[q.lane]===1)q.progress++
     if(q.progress>=100){
       if(q.kind==='Supply')s.metal=Math.min(170,s.metal+38)
       else s.hp=Math.min(s.max,s.hp+160)
       gain(15);effect('toast',q.kind==='Supply'?'Convoy • +38 ingots':'Repair • +160 health');s.raid=null
     }else if(s.tick>=q.end){
       spawn(1,q.lane,f.element,1,0);effect('toast','Enemy seized the convoy');s.raid=null
     }
   }
   s.tick++
   s.progress=objective(s,f)
   if(s.hp<=0)s.ended='lost'
   else if(s.tick>=END)s.ended=s.progress>=f.target?'won':'lost'
 }
 function play(what,value,more){
   if(s.ended)return false
   switch(what){
    case 'temper':
       if(s.temper||s.tick%100<80||s.wave>=18)return false
       s.temper=true;s.metal=Math.min(170,s.metal+4);gain(4);effect('upgrade');return true
    case 'lane':return select(s,value)
    case 'core':return assign(p,s,value,more)
    case 'form':s.form=(s.form+1)%3;break
    case 'shift':{
      let unit=s.units.find(a=>a.id===value&&!a.side);if(!unit)return false
      let from=unit.l
      for(let a of s.units)if(!a.side&&a.l===from&&Math.abs(a.z-unit.z)<=2.4&&a.type!=='cart'){a.l=more;a.z=Math.max(a.z,-5.25)}
      select(s,more);effect('rally',at(more,unit.z));break
    }
    case 'upgrade':{let n=s.line[value],cost=factoryCost(n);if(n>=(value===2?2:3)||s.metal<cost)return false
     s.line[value]++;s.metal-=cost;effect('upgrade',value,cost);break}
    case 'blast':if(s.heat<36)return false
      s.heat-=36
      for(let a of s.units)if(a.side&&a.l===s.lane){hit(a,61+f.c*2);a.stun=a.type==='boss'?5:11}
      hit(s.towers[s.lane+3],62);effect('blast',at(s.lane,0));break
    case 'repair':if(s.heat<45)return false
      s.hp=Math.min(s.max,s.hp+210);s.shield=10;s.heat-=45
      for(let a of s.units)if(!a.side)a.hp=Math.min(a.max,a.hp+40)
      effect('barrier');break
    case 'rush':if(s.heat<50)return false
      s.heat-=50;s.over=21;effect('upgrade');break
    default:return false
   }
   return true
 }
 let scheduler=r.engine.scheduler
 // Reuse a single scheduler across checkpoints, leaving no old systems attached.
 if(!r.bound){
    for(let [k,phase] of [['produce','input'],['fight','simulate'],['settle','resolve']])
      scheduler.addSystem(phase,()=>{r.active?.[k]()})
    r.bound=true
 }
 r.active={produce,fight,settle}
 return {play,step(){if(!s.ended)r.engine.tick(STEP)},get s(){return s},get f(){return f}}
}
export function carry(s){
 let v={...s.prior}
 for(let k of ['kills','ore','forged','breaches','bosses'])v[k]+=Math.floor(s[k])
 v.integrity=Math.min(v.integrity,Math.max(0,s.hp)/s.max)
 v.relic||=s.relic
 v.marks+=s.breaches>=s.gate?1:0
 return v
}
export async function award(r,p,s){
 let v=carry(s),out=await r.make('Archive',{id:s.id,integrity:v.integrity,perfect:v.fails===0&&v.marks>=3})
 p.unlocked=Math.max(p.unlocked,out.unlocked)
 p.wins[s.id]=Math.max(p.wins[s.id]||0,out.stars)
 if(v.relic&&!p.relics.includes(s.id))p.relics.push(s.id)
 p.checkpoint=null
 return {...out,...v}
}
export function postStats(p,s){
 for(let k of ['kills','ore','forged','bosses'])p.records[k]+=Math.floor(s[k])
 p.records.fronts++
 if(s.trial)p.endless=Math.max(p.endless,s.trial)
}
export function optionsFor(s){
 let base=(s.id+s.index+s.trial)%6
 return [base,(base+2)%6,(base+4)%6]
}

