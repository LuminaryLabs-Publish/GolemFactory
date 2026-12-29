import fs from 'node:fs'
import assert from 'node:assert/strict'
import {foundry,points,fresh,goals,cores} from './src/factories.js'
import {newBattle,engineBattle,award,carry,postStats,optionsFor,objective,END,moldCost} from './src/battle.js'
import {chapters} from './src/chronicle.js'
let r=await foundry(),p=fresh(), log=[],failures=[], record=[], N=process.argv[2]||'std',stress=N==='idle',easy=N==='story'
if(easy)p.difficulty=0
if(N==='hard')p.difficulty=2
assert.equal(r.missions.length,60)
assert.equal(new Set(r.missions.map(m=>m.name)).size,60)
assert.equal(r.designs.length,60)
assert.equal(new Set(r.designs.map(a=>[a.k,a.w,a.b].join('-'))).size,60)
assert.equal(r.trees.length,10)
assert.equal(new Set(r.trees.map(a=>a.name)).size,10)
for(let tr of r.trees){assert.equal(tr.steps.length,3);assert.equal(typeof tr.name,'string');assert(tr.name.length<18)}
assert.equal(r.missions.filter(m=>m.relic).length,50)
assert.equal(new Set(r.missions.filter(m=>m.relic).map(m=>m.relic.name)).size,50)
const write=(n,s)=>fs.writeFileSync('artifacts/'+N+'-'+n+'.json',JSON.stringify(s))
let maxUnits=0,totalTicks=0,winCount=0,steps=0
for(let m of r.missions){
 let buffs=[],prior=null,line=[0,0,0,0]
 if(!stress){
   for(let [k,b] of [[0,0],[1,0],[2,1],[3,0],[4,0],[0,1],[1,1],[2,0],[3,1],[4,1]])while(points(p)>=(1+2*p.talents[k][b])&&p.talents[k][b]<3)p.talents[k][b]++
   p.path[2]=1
 }
 for(let i=0;i<4;i++){
  let s=newBattle(r,p,m.id,i,buffs,line,prior),f=m.fronts[i]
  assert(f.goal in goals);assert.equal(f.orders.length,18)
  let b=engineBattle(r,p,s)
  while(!s.ended){
   let t=s.tick
   if(!stress){
    let relic=m.relic&&m.relic.front===i&&!s.relic
    let lane=relic?m.relic.lane:(f.goal==='R'?f.lane:f.goal==='E'?1:s.next.lane)
    if(t%100===0){
      b.play('lane',lane)
      if(f.goal==="M"&&s.line[0]===1&&s.metal>=49)b.play("upgrade",0)
      else if(!s.line[0]&&s.metal>=37)b.play('upgrade',0)
      else if(s.line[1]===0&&s.metal>48)b.play('upgrade',1)
      else if(!s.line[2]&&s.metal>53)b.play('upgrade',2)
      else if(s.line[0]<2&&s.metal>70)b.play('upgrade',0)
      else if(s.line[1]<2&&s.metal>86)b.play('upgrade',1)
      else if(s.line[2]===1&&s.metal>93)b.play('upgrade',2)
      let kind=s.wave%4===0?0:s.wave%4===1?2:s.wave%4===2?1:3
      if(['E','R','A','B'].includes(f.goal)&&s.wave%3)kind=0
      if(s.wave%3===1&&s.metal>35)kind=2
      if(f.goal==='M'&&lane===s.next.lane)kind=(s.next.core+4)%5
      b.play('core',kind)
      let formation=(f.goal==='E'||f.goal==='R'||relic||f.goal==='A')?2:0
      while(s.form!==formation)b.play('form')
    }
    if(t%100===87)b.play('temper')
    if(t%25===0){
      if(s.hp<=800&&s.heat>=45)b.play('repair')
      else if(s.heat>=55&&s.units.some(u=>u.side)){
        let pressure=[0,0,0]
        for(let u of s.units)if(u.side)pressure[u.l]+=u.type==='boss'?200:u.z+9
        b.play('lane',pressure.indexOf(Math.max(...pressure)));b.play('blast');b.play('lane',lane)
      }
    }
   }
   b.step();steps++;maxUnits=Math.max(maxUnits,s.units.length)
   if(s.tick===612&&[0,5,21,37,49,59].includes(m.id)&&i===3||s.tick===1740&&m.id===0&&i===0){
     write('shot'+m.id+'-'+i,{...p,checkpoint:s,seen:true})
   }
   if(s.tick===1795&&(m.id===59||m.id===0||m.id===5)&&!stress)write('final'+m.id+'-'+i,{...p,checkpoint:s,seen:true})
   if(s.tick%90===0)assert(Number.isFinite(s.hp+s.progress+s.raw+s.metal+s.heat))
  }
  let res=[m.id,i,f.goal,s.ended,Math.floor(s.progress),f.target,Math.round(s.hp),s.breaches,s.kills,s.forged,s.relic,s.tick]
  if(s.ended!=='won')failures.push(res)
  else{winCount++;totalTicks+=s.tick;postStats(p,s)}
  log.push(res)
  if(i!==3){
    let opts=optionsFor(s)
    buffs.push([2,1,0,4,3,5].find(n=>opts.includes(n)))
    line=s.line;prior=carry(s)
  }else if(s.ended==='won'&&log.slice(-4).every(row=>row[3]==='won'))await award(r,p,s)
 }
}
write('play',log);write('profile',p)
console.log(JSON.stringify({mode:N,steps,seconds:steps/10,won:winCount,missions:Object.keys(p.wins).length,relics:p.relics.length,missed:r.missions.filter(m=>m.relic&&!p.relics.includes(m.id)).map(m=>m.id),unlocked:p.unlocked,bossKills:p.records.bosses,stars:Object.values(p.wins).reduce((a,b)=>a+b),maxUnits,failures:failures.length,examples:failures.slice(0,10)}))
