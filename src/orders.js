import {laneNames} from './factories.js'
export const counterTarget=k=>(k+1)%5
export const edge=(a,b)=>counterTarget(a)===b?1.38:1
export const validOrders=o=>Array.isArray(o)&&o.length===3&&o.every(v=>Array.isArray(v)&&v.length===3&&v.every((x,i)=>Number.isInteger(x)&&x>=0&&x<[5,4,3][i]))
export const pattern=(p,k)=>[k,...p.built[k]]
export function initial(p,lead){
 if(validOrders(p.loadout))return p.loadout.map(x=>[...x])
 let cores=[1,0,2]
 cores[lead]=p.core
 return cores.map(k=>pattern(p,k))
}
export function select(s,l){
 if(!Number.isInteger(l)||l<0||l>2)return false
 s.lane=l;s.k=s.orders[l][0];return true
}
export function assign(p,s,k,parts){
 const v=[k,...(parts||p.built[k]||[])]
 if(!validOrders([v,v,v]))return false
 s.orders[s.lane]=v
 s.k=k
 if(!s.trial){p.core=k;p.loadout=s.orders.map(x=>[...x])}
 return true
}
export function price(r,p,[k,b,w]){
 return r.designs[k*12+b*3+w].cost-(k===4&&p.path[4]&&p.talents[4][1]?2:0)
}
export function material(s,f,plant){
 let flow=plant.flow
 for(let l=0;l<3;l++)if(s.nodes[l]>=1)flow+=(l===f.rich?6.5:4.2)*(f.mut===2?2:1)
 return flow
}
export function refine(raw,metal,flow,capacity){
 const ore=flow/10,stock=Math.min(110,raw+ore)
 const ingots=Math.min(stock,capacity/10,Math.max(0,170-metal))
 return {raw:stock-ingots,metal:Math.min(170,metal+ingots),ingots,ore}
}
// At a bell, work through molds in deployment order. A skipped expensive
// order leaves its ingots available to cheaper lanes later in the sequence.
export function quote(r,p,s,plant,metal=s.metal,over=s.over){
 const n=plant.limit+(over>0?1:0),paid=[0,0,0],count=[0,0,0],wanted=[0,0,0]
 let orders=[],total=0,cost=0,slots=80-s.units.length
 for(let i=0;i<n;i++){
   const l=s.form===0?(s.lane+i)%3:s.form===1?s.lane:i<2?s.lane:(s.lane+1+i%2)%3
   const item=s.orders[l],due=price(r,p,item)
   total+=due;wanted[l]++
   if(metal+1e-7<due||slots<=0)continue
   slots--;count[l]++;paid[l]+=due;cost+=due;metal-=due
   orders.push({l,item,due})
 }
 return {orders,paid,count,wanted,total,cost,left:Math.max(0,metal),n}
}
export function estimate(r,p,s,f,plant){
 const flow=material(s,f,plant)
 let {raw,metal,over}=s
 if(s.wave>=18)return {...quote(r,p,s,plant,0,0),n:0,total:0,flow,wanted:[0,0,0],stock:metal}
 const next=s.wave*100
 for(let i=Math.ceil(s.tick/10)*10;i<=next;i+=10){
   const v=refine(raw,metal,flow,plant.capacity)
   raw=v.raw;metal=v.metal;over=Math.max(0,over-1)
 }
 return {...quote(r,p,s,plant,metal,over),flow,stock:metal}
}
export function task(f){
 const x=f.target,road=laneNames[f.lane].toLowerCase()
 return {
 H:['Defend the factory','Keep the blue gate above 0 HP until the timer ends.','Survive 3 minutes'],
 K:['Defeat '+x+' enemies','Kill enemy golems on any road. Blast clustered enemies.','Defeats'],
 C:['Control mines for '+x+'s','Every blue mine adds one second per second. Hold all three to count three times faster.','Mine seconds'],
 M:['Mine '+x+' ore','Upgrade the drill or claim the gold mine. Spending ore never subtracts from this total.','Ore mined'],
 E:['Deliver '+x+(x===1?' carrier':' carriers'),'Break the tower ahead of the gold wagon. A carrier leaves on the selected road every 30 seconds. Escort it through the red gate.','Arrivals'],
 T:['Destroy '+x+(x===1?' tower':' towers'),'Destroy the red towers. Use Blast and a mortar to get through their armor.','Towers'],
 R:['Hold '+road+' mine · '+x+'s','Take the marked '+road+' mine and keep it blue. Each second you own it counts, even if you lose it later.','Hold time'],
 A:['Breach the gate '+x+' times','Each golem that reaches the red gate scores once. Focus a road after its tower falls.','Breaches'],
 B:['Defeat '+f.boss,'At 2:00 the commander enters the center road. Destroy it before time runs out.','Boss']
 }[f.goal]
}
