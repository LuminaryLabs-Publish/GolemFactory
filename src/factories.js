import {landscape,crossing} from './roads.js'
import {createEngine} from 'nexusengine'
import {chapters} from './chronicle.js'
import Campaign from './rules/Campaign.nexus'
import World from './rules/World.nexus'
import Forge from './rules/Forge.nexus'
import Evolution from './rules/Evolution.nexus'
import Relic from './rules/Relic.nexus'
import Foundry from './rules/Foundry.nexus'
import Offensive from './rules/Offensive.nexus'
import Presentation from './rules/Presentation.nexus'
import Archive from './rules/Archive.nexus'

export const cores=[
 ['Stone','#ebbe79',150,15,.98,8,'Absorbs hits and holds mines','Fortress','Juggernaut'],
 ['Iron','#a5cae2',104,23,1.2,8,'Fast attacks break single targets','Berserker','Siege Engine'],
 ['Crystal','#bb9cff',77,19,1,10,'Slows runners from long range','Arcanist','Spellcaster'],
 ['Lava','#ff794d',96,19,.97,10,'Splash damage clears groups','Destroyer','Volcanic Titan'],
 ['Nature','#8ee796',95,13,1.08,9,'Heals allies fighting together','Restorer','Summoner']
]
export const roles=['Tank','Duelist','Sniper','Blaster','Healer']
export const counter=k=>(k+4)%5
export const bodies=[['Guard','Balanced armor',1,1,1,0],['Runner','Fast flanker',.78,.98,1.55,-1],['Bastion','Heavy armor',1.68,1.04,.73,3],['Atlas','Siege frame',1.18,1.42,.89,4]]
export const tools=[['Hammer','Crush armor',1,.92,1.1,0],['Lance','Reach past guards',.85,1.75,.94,1],['Mortar','Ranged volley',1.08,3.55,1.62,2]]
export const traits=[
 [['+20% health','Shield allies nearby','Reflect 25% damage'],['+30% speed','+35% melee power','Stun every third hit']],
 [['+18% damage','Faster strikes','Drain enemy health'],['+60% tower damage','Longer range','Shrapnel on hit']],
 [['+1 attack range','Longer frost','Splash damage'],['+18% damage','Shorten cooldown','Chain lightning']],
 [['Wider explosions','+25% damage','Burn on impact'],['+25% health','Furnace aura','Erupt on death']],
 [['Double healing','Regenerate self','Heal whole squad'],['Cheaper molds','Extra sapling','Armored sapling']]
]
export const goals={H:['Hold the line','Keep your factory standing until the bell.'],K:['Hunt','Destroy enemy golems.'],C:['Claim the valley','Own any mines. Each held mine earns one point per second.'],M:['Stockpile','Extract ore. Spent ore also counts.'],E:['Escort','Protect the gold carriers until they cross the enemy gate. One leaves every 30s.'],T:['Breakthrough','Destroy the enemy watchtowers.'],R:['Signal fire','Own the marked mine for the required number of seconds.'],A:['Siege','Breach the enemy gate with your golems.'],B:['Decapitate','Destroy the commander before the final bell.']}
export const laneNames=['Left','Center','Right']
export const lines=['Drill','Smelter','Assembly','Turrets']
export const lineDesc=['+7 ore per pulse','+9 smelting capacity','+1 golem per pulse','+40% tower damage']
export const mutators=[
 ['Open pass','Both armies start on even ground.'],['Reinforced','Towers have 40% more health.'],['Rich seam','Controlled mines yield double ore.'],['High winds','Shorter ranged fire for both armies.'],['Hot forge','Both sides move 20% faster.'],['Fault line','Hazards strike twice as often.'],['Rust','Towerless roads drain 3 health per second from invaders.'],['Overtime','All golems attack 15% faster.'],['High tide','The middle causeway slows traffic.'],['Crystal field','Crystal and Nature receive 20% more health.']]
export const blessings=[['Gilded drill','+6 ore per pulse'],['Tempered plate','+16% unit health'],['Hot steel','+14% damage'],['Deep hearth','+35% heat generation'],['Slipstream','+20% movement'],['Fortify','+25% factory health']]
export const bonusNames=['Starting ingots','Unit health','Damage','Heat gain','Tower damage']
export const mix=(n)=>{n=(n^61)^(n>>>16);n=Math.imul(n^(n>>>4),0x27d4eb2d);return ((n^(n>>>15))>>>0)/4294967296}
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function fresh(){return {loadout:null,unlocked:0,wins:{},relics:[],talents:cores.map(()=>[0,0]),path:[0,0,0,0,0],built:cores.map(()=>[0,0]),core:0,records:{kills:0,forged:0,bosses:0,ore:0,fronts:0},endless:0,seen:false,difficulty:1,opts:{music:true,sound:true,motion:true,contrast:false},checkpoint:null}}
export const tuition=[1,3,5]
export const points=p=>Object.values(p.wins).reduce((x,y)=>x+y,0)-p.talents.flat().reduce((x,y)=>x+y*y,0)
export const goalTarget=(g,c)=>({H:180,K:16+2*c,C:84+10*c,M:374+c*19,E:c<4?1:c<8?2:3,T:c<3?1:2,R:31+4*c,A:6+c,B:1})[g]
const ops={
 chapter:p=>{let c=Math.floor(p.id/6),j=p.id%6,[name,route,story]=chapters[c].jobs[j];return {...p,c,j,name,route,story,seed:8723+p.id*933}},
 goals:p=>({...p,fronts:Array.from(p.route,(goal,i)=>({i,goal,target:goalTarget(goal,p.c),lane:(p.j+p.c+2*i)%3,mut:p.id===0?0:(p.id*7+i*3+p.c)%10,seed:p.seed+17*i}))}),
 march:p=>({...p,seconds:180,pulse:10,parts:4}),
 layout:p=>({...p,road:landscape(p.c,(p.j+p.i)%2),bridge:(p.c+p.i)%3,ruin:mix(p.seed+9)>.5}),
 routes:p=>({...p,fast:(p.c+p.j+2*p.i)%3,cut:[-3.55,3.55]}),
 veins:p=>({...p,rich:(p.fast+1+Math.floor(mix(p.seed+1)*2))%3,nodes:[0,1,2].map(l=>crossing(l,p)+(mix(p.seed+l+3)-.5)*.42)}),
 weather:p=>({...p,storm:Math.floor(mix(p.seed+8)*3),hazardEvery:p.mut===5?200:400}),
 core:p=>{let [name,color,hp,power,speed,cost,role]=cores[p.k];return {...p,name,color,hp,power,speed,cost,role}},
 hull:p=>{let b=bodies[p.b];return {...p,hp:Math.round(p.hp*b[2]),power:p.power*b[3],speed:p.speed*b[4],cost:p.cost+b[5]}},
 tool:p=>{let t=tools[p.w];return {...p,power:Math.round(p.power*t[2]),range:Math.max(p.k===2?3.65:p.k===4?2.45:0,t[3]),delay:t[4]*(p.k===1?.82:1),cost:p.cost+t[5]}},
 paths:p=>({...p,name:cores[p.k][7+p.branch]}),
 talents:p=>({...p,steps:traits[p.k][p.branch]}),
 lore:p=>{let [name,story]=chapters[p.c].relics[p.j].split('|');return {...p,name,story,number:p.c*5+p.j}},
 hide:p=>({...p,lane:(p.c*2+p.j)%3,front:(p.j+p.c)%4,bonus:p.j}),
 enemy:p=>({...p,element:chapters[p.c].element,style:(p.c+p.j+p.i)%4}),
 waves:p=>({...p,orders:Array.from({length:18},(_,i)=>[Math.floor(mix(p.seed+i*29)*3),i%3===0?p.element:Math.floor(mix(p.seed+129*i+2)*5),Math.floor(mix(p.seed+5*i)*4),Math.floor(mix(p.seed+61*i)*3)])}),
 titan:p=>({...p,boss:p.goal==='B'?chapters[p.c].boss:''}),
 drill:p=>({...p,flow:20+7*p.d+6*p.bless}),
 smelt:p=>({...p,capacity:27+9*p.s}),
 assemble:p=>({...p,limit:3+p.a}),
 palette:p=>({...p,team:p.side?'#ff5240':'#2ef4e9',accent:cores[p.k][1]}),
 silhouette:p=>({...p,scale:[1,.89,1.13,1.07][p.b]}),
 award:p=>({...p,stars:1+Number(p.integrity>=.55)+Number(p.perfect)}),
 next:p=>({...p,unlocked:Math.min(59,p.id+1)})
}
export async function foundry(){
 const registry={}
 for(const [name,operation] of Object.entries(ops))registry['forge.'+name]={id:'forge.'+name,version:'1',pure:true,fingerprint:'GolemFactory/'+name+'/2',inputs:{p:'object'},outputs:{result:'object'},execute:({p})=>({result:operation(p)})}
 const engine=createEngine({sequence:{resolve:id=>registry[id]},tick:{maxDelta:.1}})
 const docs={Campaign,World,Forge,Evolution,Relic,Offensive,Foundry,Presentation,Archive}
 const prepared=Object.fromEntries(Object.entries(docs).map(([k,v])=>[k,engine.n.sequence.prepare(v)]))
 const make=async(id,data)=>(await prepared[id].run({data})).result
 let missions=[],designs=[],trees=[],plants=[],skins=[]
 for(let k=0;k<5;k++){
   for(let branch=0;branch<2;branch++)trees.push(await make('Evolution',{k,branch}))
   for(let b=0;b<4;b++){
     for(let w=0;w<3;w++)designs.push(await make('Forge',{k,b,w}))
     for(let side=0;side<2;side++)skins.push(await make('Presentation',{k,b,side}))
   }
 }
 for(let d=0;d<4;d++)for(let s=0;s<4;s++)for(let a=0;a<3;a++)for(let bless=0;bless<4;bless++)plants.push(await make('Foundry',{d,s,a,bless}))
 for(let id=0;id<60;id++){
   const p=await make('Campaign',{id})
   const {c,j}=p
   if(j!==5)p.relic=await make('Relic',{c,j})
   for(let i=0;i<4;i++)p.fronts[i]=await make('Offensive',await make('World',{...p.fronts[i],c,j}))
   missions.push(p)
 }
 return {engine,make,missions,trees,designs,skins,plants}
}
