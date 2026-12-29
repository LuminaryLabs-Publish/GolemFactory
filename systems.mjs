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
// Independent orders, mixed-cost accounting, dispatch and checkpoint migration.
import {price,quote,estimate,validOrders,refine,edge,task} from './src/orders.js'
import {laneX,roadAt,travel} from './src/roads.js'
import {plant} from './src/battle.js'
{
 const p=fresh(),s=newBattle(r,p,0),game=engineBattle(r,p,s)
 const patterns=[[3,2,1],[4,0,2],[3,3,2]]
 for(let i=0;i<3;i++){game.play('lane',i);game.play('core',patterns[i][0],patterns[i].slice(1))}
 assert.deepEqual(s.orders,patterns)
 assert.equal(game.play('core',5),false)
 assert.equal(game.play('lane',-1),false)
 assert(validOrders(s.orders))
 s.metal=100
 const q=plant(r,s),next=estimate(r,p,s,game.f,q)
 assert.equal(next.cost,patterns.reduce((sum,item)=>sum+price(r,p,item),0))
 game.step()
 assert.deepEqual(s.bill.paid,next.paid)
 assert(Math.abs(s.metal-next.left)<.00001)
 for(let i=0;i<3;i++){
  const u=s.units.find(a=>!a.side&&a.l===i)
  assert.deepEqual([u.k,u.b,u.w],patterns[i])
 }
 game.play('lane',0)
 assert.equal(s.k,3)
 game.play('shift',s.units.find(a=>!a.side&&a.l===0).id,1)
 assert.equal(s.k,4);assert.deepEqual(s.orders,patterns)
 let restored=JSON.parse(JSON.stringify(s))
 let sim=engineBattle(r,p,restored)
 assert.deepEqual(sim.s.orders,patterns)
 assert.deepEqual(newBattle(r,p,0,1).orders,patterns)
 delete restored.orders;delete p.loadout
 sim=engineBattle(r,p,restored)
 assert.deepEqual(sim.s.orders,[[4,0,0],[4,0,0],[4,0,0]])
 assert.deepEqual(refine(20,170,20,27),{raw:22,metal:170,ingots:0,ore:2})
 for(let k=0;k<5;k++){assert.equal(edge(k,(k+1)%5),1.38);assert.equal(edge(k,k),1)}
}
let combinations=0
for(let l=0;l<3;l++)for(let form=0;form<3;form++)for(let a=0;a<=2;a++)for(let cash of [0,6,8,10,17,25,26,34,49,100]){
 const p=fresh(),s=newBattle(r,p,0)
 s.orders=[[2,3,1],[1,0,0],[0,1,0]];s.line[2]=a;s.form=form;s.metal=cash
 const game=engineBattle(r,p,s);game.play('lane',l)
 const q=plant(r,s),plan=estimate(r,p,s,game.f,q)
 let spent=plan.paid.reduce((a,b)=>a+b,0)
 assert.equal(plan.cost,spent)
 assert.equal(plan.cost+plan.left,plan.stock)
 game.step();assert.deepEqual(s.bill.count,plan.count)
 assert(Math.abs(s.metal-plan.left)<.00001)
 assert(s.metal>=0)
 let units=s.units.filter(a=>!a.side)
 if(!spent)assert.equal(units[0].type,'reserve')
 else for(let i=0;i<3;i++)assert.equal(units.filter(u=>u.l===i).length,plan.count[i])
 combinations++
}
let minimum=99
for(let m of r.missions)for(let f of m.fronts){
 assert.ok(task(f)?.length===3)
 for(let z=-8.5;z<=8.5;z+=.25){
   const points=[0,1,2].map(l=>laneX(l,z,f))
   for(let l=0;l<3;l++){
     assert.equal(roadAt(points[l],z,f),l)
     assert(Math.abs(points[l])<6.1)
     assert(travel(f,z,l)>0)
     if(l)minimum=Math.min(minimum,points[l]-points[l-1])
   }
 }
}
assert(minimum>2.1)
console.log('Verified separate frames, lane orders, transfer, counter damage and legacy save upgrade')
console.log(combinations,'mixed-cost deployment checks, min lane spacing',minimum.toFixed(3))
