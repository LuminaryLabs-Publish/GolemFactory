import {foundry,fresh,points,goals,cores,tuition} from './src/factories.js'
import {newBattle,engineBattle,carry,award,postStats,optionsFor,objective,END,design} from './src/battle.js'
import {chapters} from './src/chronicle.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let r=await foundry()
const test=(p= fresh(), id=0, i=0)=>engineBattle(r,p,newBattle(r,p,id,i))
const run=(b,n)=>{for(let j=0;j<n;j++)b.step()}
let count=0
for(let m of r.missions){
 assert(m.fronts.length===4)
 for(let f of m.fronts){
  assert.equal(f.orders.length,18)
  assert(f.goal in goals)
  assert.equal(f.c,Math.floor(m.id/6))
 }
}
for(let k=0;k<5;k++)for(let b=0;b<4;b++)for(let w=0;w<3;w++)for(let j=0;j<2;j++)for(let tier=0;tier<=3;tier++){
 let p=fresh()
 p.path[k]=j;p.talents[k][j]=tier;p.core=k;p.built[k]=[b,w]
 let sim=test(p,2+k);sim.play('form');run(sim,65)
 let u=sim.s.units.find(u=>!u.side&&u.type!=='cart')
 assert(u&&u.k===k&&u.b===b&&u.w===w&&u.branch===j&&u.t===tier)
 assert(Number.isFinite(u.hp+u.speed+u.range+u.power+u.delay))
 run(sim,126)
 count++
}
console.log('Build, branch and tier states',count)
let p=fresh(),b=test(p)
run(b,1);assert.equal(b.s.wave,1);assert.equal(b.s.units.filter(u=>!u.side).length,3)
assert.equal(b.play('temper'),false);run(b,79)
assert.equal(b.play('temper'),true);assert.equal(b.play('temper'),false);run(b,21)
assert.equal(b.s.wave,2);assert(b.s.units.some(u=>u.type==='champion'))
let a=b.s.units.find(u=>!u.side&&u.type==='champion'),l=(a.l+1)%3
assert(b.play('shift',a.id,l));assert.equal(a.l,l)
assert(b.play('rush'));assert(!b.play('rush'));assert.equal(b.s.over,21)
let gates=test(fresh(),9,2);run(gates,380);assert(gates.s.shell);assert(gates.play('temper'));run(gates,20);assert(!gates.s.shell)
let order=test();assert(order.play('upgrade',0));assert(!order.play('upgrade',0));assert(order.play('blast'));assert(!order.play('repair'))
console.log('Pulse timing, protections, lane transfer, upgrades and costs passed')
for(let i=0;i<10;i++){
 let p=fresh();p.difficulty=0
 let sim=test(p,6*i+5,3)
 for(let z=0;z<6;z++){sim.play('core',z%2?2:0);if(sim.s.heat>=45)sim.play('repair');run(sim,100)}
 run(sim,6)
 assert(sim.s.units.find(u=>u.type==='boss'),JSON.stringify([i,sim.s.tick,sim.s.hp,sim.s.ended]))
 let resume=JSON.parse(JSON.stringify(sim.s));run(sim,870)
 let after=engineBattle(r,p,resume);run(after,870)
 assert.deepEqual(after.s,sim.s)
}
console.log('10 boss encounters and deterministic mid-battle restores passed')
for(let n of ['std','story','hard']){
 let log=JSON.parse(fs.readFileSync('artifacts/'+n+'-play.json')),p=JSON.parse(fs.readFileSync('artifacts/'+n+'-profile.json'))
 assert.equal(log.length,240);assert(log.every(row=>row[3]==='won'&&row[11]===1800))
 assert.equal(log.reduce((a,b)=>a+b[11],0)/10,43200)
 assert.equal(new Set(p.relics).size,50);assert.equal(Object.keys(p.wins).length,60)
 assert.equal(p.records.bosses,10);assert.equal(p.records.fronts,240);assert(points(p)>=0)
}
let failure=test(fresh(),59,3);run(failure,1800);assert.equal(failure.s.ended,'lost')
console.log('Campaign totals, difficulty runs and defeat path passed')
