import {foundry,fresh,points} from './factories.js'; import {chapters} from './chronicle.js'
import {tuition,cores,bodies,tools,goals,laneNames,lines,lineDesc,mutators,blessings,bonusNames,clamp} from './factories.js'
import {design,moldCost,plant,newBattle,engineBattle,award,carry,postStats,optionsFor,objective,missionText,bonus,STEP,END,factoryCost} from './battle.js'
import {Field} from './scene.js'
import {icon,helm,relicArt} from './icons.js'
import {settings,wake,theme,focusAudio,sfx} from './audio.js'

const $=s=>document.getElementById(s),screen=$('screen'),modal=$('modal'),game=$('game')
const pad=n=>String(n).padStart(2,'0'),clock=t=>Math.floor(t/60)+':'+pad(t%60),join=arr=>arr.join(''),K='golemFactory_01'
let p=fresh(),r,field,view='',battle,chap=0,chosen=0,modalClose=null,messages,forgeTab=0,forgeExit,kit=0,rot,evTime=0,overUI=false
let paused=false,speed=1,acc=0,last=0,time=0,freshSave=true,reduced=false,blocked=false
const msg=(v,d=2400)=>{let t=$('toast');t.textContent=v;t.classList.add('up');clearTimeout(messages);messages=setTimeout(()=>t.classList.remove('up'),d)}
function save(){
 try{localStorage.setItem(K,JSON.stringify(p))}
 catch{if(!blocked){blocked=true;msg('Storage unavailable • export your save',4000)}}
}
function load(){
 try{let str=localStorage.getItem(K);if(str)p={...p,...JSON.parse(str)};else p.opts.motion=!matchMedia('(prefers-reduced-motion: reduce)').matches}
 catch{blocked=true;setTimeout(()=>msg('Storage unavailable • use Export save',4000),500)}
 settings(p.opts);game.classList.toggle('noMotion',!p.opts.motion);game.classList.toggle('contrast',p.opts.contrast)
}
const stars=n=>`<span class="rating">${Array.from({length:3},(_,i)=>i<n?icon('star'):`<span class="dim">${icon('star')}</span>`).join('')}</span>`
const btn=(a,label,cls='',off=false,desc='')=>`<button data-action="${a}" class="${cls}" ${off?'disabled':''} ${desc?`aria-label="${desc}" title="${desc}"`:''}>${label}</button>`
const sq=(a,ic,title)=>btn(a,icon(ic),'square',false,title)
const top=(name,back='home',extra='')=>`<header class="top">${sq(back,'back','Back')}<h3>${name}</h3>${extra}</header>`
function plate(id){
 let ix=id%6
 return `<div class="plate" style="background-image:url(media/${id>=6?'south':'north'}.png);background-position:${ix%2*100}% ${Math.floor(ix/2)*50}%"></div>`
}
const dock=(selected='')=>`<nav class="dock"><div class="footnav">${join([['campaign','Campaign'],['forge','Forge'],['gem','Relics'],['endless','Trials']].map(([a,t])=>btn(a,icon(a)+t,a===selected?'active':'')))}</div></nav>`
function setView(name,html,style='backdrop'){
 view=name;hide();screen.className=style;screen.innerHTML=html
 if(name!=='battle'&&!(name==='forge'&&battle))theme('music')
}
function dialog(title,body,close=hide){
 if($('toast'))$('toast').classList.remove('up')
 modal.hidden=false;modalClose=close
 modal.innerHTML=`<section role="dialog" aria-modal="true" class="dialog"><div class="spread"><h3>${title}</h3>${close?sq('dismiss','close','Close'):''}</div><div class="scroll">${body}</div></section>`
}
function hide(){modal.hidden=true;modal.innerHTML='';modalClose=null}
function home(){
 battle=null
 setView('home',`<div class="home">
 <div class="embers">${join(Array.from({length:34},(_,i)=>`<i style="left:${(i*37)%100}%;animation-duration:${3+i%7}s;animation-delay:-${(i*17%75)/8}s"></i>`))}</div>
 <div class="homeTop row">${sq('audio',p.opts.music||p.opts.sound?'sound':'mute','Toggle audio')}${sq('settings','settings','Settings')}</div>
 <div class="brand"><h1>GOLEM</h1><div class="word center"><i></i>FACTORY<i></i></div></div>
 <div class="homeFoot">
 ${p.checkpoint?`<small class="amber">Mission ${pad(p.checkpoint.id+1)} &nbsp;·&nbsp; Front ${p.checkpoint.index+1} / 4</small>`:''}
 ${btn(p.checkpoint?'resume':'campaign',`${icon(p.checkpoint?'play':'swords')}${p.checkpoint?'Resume battle':'Play campaign'} ${icon('next')}`,'cta')}
 <nav class="footnav">${btn('forge',icon('forge')+'Forge')}${btn('gem',icon('gem')+'Relics')}${btn('endless',icon('endless')+'Trials')}${btn(p.checkpoint?'campaign':'guide',p.checkpoint?icon('campaign')+'Map':icon('book')+'Guide')}</nav>
 <div class="kicker">Luminary Labs</div></div></div>`)
}
function campaign(c=Math.floor(p.unlocked/6)){
 chap=clamp(c,0,9);battle=null
 let b=chapters[chap],ms=r.missions.slice(chap*6,chap*6+6),got=ms.filter(m=>p.relics.includes(m.id)).length
 setView('campaign',`${top('Campaign','home',`<small class="amber">${icon('star')} ${points(p)} available</small>${sq('settings','settings','Settings')}`)}
 <div class="scroll">
 <div class="land chapter">${plate(chap)}
 ${btn('prev',icon('back'),'square',!chap,'Previous chapter').replace('<button','<button style="left:4cqw"')}
 ${btn('next',icon('next'),'square',chap===9,'Next chapter').replace('<button','<button style="right:4cqw"')}
 <div class="kicker">Chapter ${pad(chap+1)}</div><h2>${b.name}</h2>
 <div class="dots">${join(chapters.map((c,i)=>`<span class="${i===chap?'now':''}"></span>`))}</div></div>
 <div class="spread pad" style="padding-block:2.8cqw 1.4cqw"><h4>${b.faction}</h4><small>${icon('gem')} ${got} / 5 &nbsp; · &nbsp; ${ms.filter(m=>p.wins[m.id]).length} / 6 won</small></div>
 <div class="missions">${join(ms.map(m=>btn('mission:'+m.id,`<span class="num">${pad(m.id+1)}</span><span class="grow">${m.name}</span>${p.relics.includes(m.id)?icon('gem'):''}${p.wins[m.id]?stars(p.wins[m.id]):m.id>p.unlocked?icon('lock'):m.j===5?icon('crown'):icon('next')}`,'mission '+(m.id===p.unlocked?'hot':''),m.id>p.unlocked)))}</div>
 ${chap*6>p.unlocked?`<div class="tc muted tight">Win mission ${pad(chap*6)} to enter ${b.name}.</div>`:''}
 ${p.checkpoint?`<div class="resume">${btn('resume',`Resume ${r.missions[p.checkpoint.id].name} · ${p.checkpoint.index+1}/4`,'cta wide')}</div>`:''}
 </div>${dock('campaign')}`)
}
function notes(m,i){
 let f=m.fronts[i],ch=chapters[m.c],g=goals[f.goal]
 return `<div class="panel"><h4>${f.goal==='B'?f.boss:g[0]} &nbsp; · &nbsp; ${f.goal==='H'?'3 min':f.goal==='R'?laneNames[f.lane]+' · '+f.target+' s':'Target '+f.target}</h4>
 <p>${g[1]} ${f.goal==='B'?ch.power+'.':''}</p><div class="rule"></div><div class="tight muted"><em>${mutators[f.mut][0]}</em> &nbsp; ${mutators[f.mut][1]}</div></div>`
}
function brief(id){
 if(id>p.unlocked)return
 chosen=id
 const m=r.missions[id],c=chapters[m.c],re=m.relic
 setView('brief',`${top('Mission '+pad(id+1),'backmap',sq('guide','help','How to play'))}
 <div class="scroll">
 <section class="land story">${plate(m.c)}<div class="kicker">${c.name} &nbsp; / &nbsp; ${m.j===5?'Commander':'Campaign'}</div>
 <h2>${m.name}</h2><p>${m.story}</p></section>
 <div class="stack pad">
 <div class="spread"><h4>Four fronts</h4><small>3 min each</small></div>
 <div class="timeline">${join(m.fronts.map((f,i)=>`<div class="${i===0?'chosen':''}"><small>0${i+1}</small>${goals[f.goal][0]}</div>`))}</div>
 ${notes(m,0)}
 ${re?`<div class="row">${relicArt(re.number)}<div><h4>${p.relics.includes(id)?'Collected':re.name}</h4><span class="tight muted">Send a golem past the ${laneNames[re.lane].toLowerCase()} mine on front ${re.front+1}.</span></div></div>`:`<div class="row">${icon('king')}<span>${c.boss} · ${c.power}</span></div>`}
 </div></div><div class="last">${btn('start:'+id,icon('swords')+' Begin mission','cta')}</div>`)
}
function intro(id){
 let m=r.missions[id],ch=chapters[m.c]
 setView('intro',`<section class="land story grow">${plate(m.c)}<div class="kicker">Chapter ${pad(m.c+1)} &nbsp; / &nbsp; Mira's journal</div><h2>${ch.name}</h2><p>${ch.line}</p></section><div class="last">${btn('introplay:'+id,'Enter the valley '+icon('next'),'cta')}</div>`.replace('Enter the valley',m.c?'Enter the region':'Enter the valley'))
}
function collection(){
 setView('relics',`${top('Reliquary','home',`<h4>${icon('gem')} ${p.relics.length} / 50</h4>`)}
 <div class="scroll pad stack"><p>Reach each relic with a golem, then win the mission. Every relic strengthens your next army.</p>
 ${join(chapters.map((c,i)=>`<div class="spread"><h4>${pad(i+1)} &nbsp; ${c.name}</h4><small>${p.relics.filter(n=>Math.floor(n/6)===i).length} / 5</small></div>
 <div class="relics">${join(r.missions.slice(i*6,i*6+5).map(m=>btn('relic:'+m.id,relicArt(m.relic.number),p.relics.includes(m.id)?'':'locked',false,m.relic.name)))}</div>`))}</div>${dock('gem')}`)
}
function relicInfo(id){
 let m=r.missions[id],re=m.relic,has=p.relics.includes(id)
 dialog(re.name,`<div class="tc stack"><div>${relicArt(re.number).replace('class="rune"','style="width:26cqw"')}</div><h4>${has?'Recovered':'Hidden'} · ${['+3','+2%','+2%','+3%','+4%'][re.bonus]} ${bonusNames[re.bonus]}</h4>
 <p>${has?re.story:'Cross the '+laneNames[re.lane].toLowerCase()+' mine with a golem on front '+(re.front+1)+'. Complete the mission to keep it.'}</p><small>Mission ${pad(id+1)} · ${m.name}</small>${btn('mission:'+id,'View mission','',id>p.unlocked||!!battle)}</div>`)
}
function trials(){
 let rec=p.records,achievements=[['First fire',rec.forged,1],['Iron tide',rec.forged,1000],['Giant killer',rec.bosses,10],['Archivist',p.relics.length,50],['Last bell',Object.keys(p.wins).length,60],['Unbroken',p.endless,10]]
 setView('trials',`${top('Trials')}<div class="scroll"><section class="land story">${plate(10)}<div class="kicker">Endless defense</div><h2>The Crucible</h2><p>Defend a fresh front every three minutes. Enemies grow stronger with each victory. Your research carries over.</p></section>
 <div class="stack pad"><div class="spread"><h4>Best run</h4><b>${p.endless} fronts</b></div>
 ${btn('trial','Start endless trial','cta')}<p class="tight">Trials leave your campaign checkpoint intact.</p><h4>Achievements</h4>
 ${join(achievements.map(([n,x,y])=>`<div class="panel spread ${x>=y?'bevel':''}"><b>${n}</b><small class="${x>=y?'aqua':''}">${Math.min(x,y)} / ${y} ${x>=y?icon('check'):''}</small></div>`))}
 <div class="spread"><small>Golems defeated</small><b>${rec.kills}</b></div><div class="spread"><small>Ore mined</small><b>${rec.ore}</b></div></div></div>${dock('endless')}`)
}


function coreRow(k,inFight=false){
 return `<div class="cores">${join(cores.map(([n,c],i)=>btn('pick:'+i,helm(i)+n+(inFight?`<small>${icon('ingot')}${moldCost(r,p,i)}</small>`:''),'corebtn '+(i===k?'active':''),false,n+' • '+cores[i][6]).replace('<button',`<button style="--tint:${c}" id="k${i}"`)))}</div>`
}
function forge(reopen=false){
 if(!reopen){
   let from=view
   forgeExit=from==='battle'?()=>{battle.play('core',kit);battleView(false)}:from==='home'?home:from==='brief'?()=>brief(chosen):()=>campaign(chap)
   forgeTab=0;kit=battle?battle.s.k:p.core
 }
 const k=kit,def=design(r,p,k),arr=p.built[k],x=p.path[k],selected=p.talents[k][x],pts=points(p)
 const part=(name,options,slot)=>`<h4>${name}</h4><div class="grid" style="grid-template-columns:repeat(${options.length},1fr);gap:1.15cqw">${join(options.map((a,i)=>btn('part:'+slot+':'+i,`${a[0]}<small>${a[1]}</small>`,'opt '+(i===arr[slot]?'active':''))))}</div>`
 let trees=join([0,1].map(i=>{
   const branch=r.trees[k*2+i],t=p.talents[k][i]
   return `<div class="tree stack ${x===i?'sel':''}"><h4>${branch.name}</h4><div>${join(branch.steps.map((text,j)=>`<p class="${j<t?'on':''}"><i></i>${text}</p>`))}</div>
   ${btn('evolve:'+i,t===3?'Mastered':`Tier ${t+1} · ${icon('star')} ${tuition[t]}`,'',t===3||pts<tuition[t])}
   ${btn('equip:'+i,x===i?'Equipped':'Equip path','',x===i||!t)}</div>`
 }))
 setView('forge',`${top('Golem forge','leaveForge',`<small class="amber">${icon('star')} ${pts} research</small>`)}
 <div class="scroll"><div id="studio" class="viewport"><small class="caption">Drag to rotate</small></div>
 <div class="stack forgeMain">
 ${coreRow(k)}
 <div class="spread"><div><h3 style="color:${cores[k][1]}">${selected?(selected===3?'★ ':'')+cores[k][x+7]:def.name+' golem'}</h3><span class="muted tight">${def.role} · counters ${cores[(k+1)%5][0]}</span></div><div class="stat">${icon('ingot')} ${moldCost(r,p,k)}</div></div>
 <div class="infoBar spread"><span>${def.hp} HP</span><span>${def.power} ATK</span><span>${def.range.toFixed(1)} RNG</span><span>${def.speed.toFixed(1)} SPD</span></div>
 <div class="tabs">${btn('tab:0','Assembly',forgeTab?'':'active')}${btn('tab:1','Evolution',forgeTab?'active':'')}</div>
 ${forgeTab?`<div class="grid two">${trees}</div><small>Earn stars by winning missions. One path active per core.</small>`:part('Body',bodies,0)+part('Weapon',tools,1)}
 </div></div>
 <div class="last">${btn('leaveForge','Use '+def.name+' pattern '+icon('check'),'cta')}</div>`)
 if(!field)field=new Field(r)
 field.attach($('studio'),null,true)
 let target=$('studio')
 target.onpointerdown=e=>{rot=e.clientX;target.setPointerCapture(e.pointerId)}
 target.onpointermove=e=>{if(rot!=null){field.yaw+=(e.clientX-rot)*.024;rot=e.clientX}}
 target.onlostpointercapture=()=>rot=null
}
function options(){
 let b=battle?.s
 dialog('Settings',`<div class="stack">
 ${join([['music','Music'],['sound','Sound effects'],['motion','Ambient motion'],['contrast','High contrast']].map(([k,t])=>`<div class="spread"><b>${t}</b>${btn('toggle:'+k,p.opts[k]?'On':'Off','short '+(p.opts[k]?'bevel':''))}</div>`))}
 <h4>Battle rendering</h4><div class="tabs">${join(['Auto','Live 3D','Lite'].map((n,i)=>btn('render:'+i,n,(p.opts.render||0)===i?'active':'')))}</div>
 <p class="tight">Auto uses the same models in pre-rendered poses on slower devices.</p>
 <div class="rule"></div><h4>Difficulty · next battle</h4><div class="tabs">${join(['Story','Standard','Veteran'].map((n,i)=>btn('difficulty:'+i,n,p.difficulty===i?'active':'')))}</div>
 <p class="tight">${['Gentler enemies for a relaxed campaign.','Balanced production and enemy pressure.','More troops and harder hits.'][p.difficulty]} Changing difficulty takes effect on the next fresh front.</p>
 <h4>Campaign save</h4><p class="tight">Progress autosaves on this browser. Export a copy to move devices or keep a backup.</p>
 <div class="grid two">${btn('export','Export save')}${btn('import','Import save','',!!battle)}</div>
 <input type="file" accept=".json,application/json" id="file" hidden>
 <div class="row">${btn('guide',icon('book')+' Guide','grow')}${btn('credits','Credits','grow')}</div></div>`,b?pause:()=>{hide();if(view==='home')home()})
 $('file').onchange=async e=>{
   let file=e.target.files[0];if(!file)return
   try{
     if(file.size>1200000)throw Error()
     let obj=JSON.parse(await file.text())
     if(obj.version!==1||!validSave(obj.profile))throw Error()
     dialog('Replace local progress?',`<div class="stack"><p>The imported campaign has ${Object.keys(obj.profile.wins).length} missions won and ${obj.profile.relics.length} relics.</p>${btn('confirmImport','Replace save','cta')}${btn('settings','Cancel')}</div>`,options)
     pending=obj.profile
   }catch{msg('This save could not be opened')}
 }
}
let pending=null
function validSave(d){
 const num=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 if(!num(d?.unlocked,0,59)||!num(d.core,0,4)||!num(d.difficulty,0,2)||!num(d.endless,0,999999)||!d.opts||typeof d.wins!=='object')return false
 if(!['music','motion','contrast','sound'].every(k=>typeof d.opts[k]==='boolean')||!Object.entries(d.wins).every(([k,v])=>num(+k,0,59)&&num(v,1,3)))return false
 if(!Array.isArray(d.relics)||!d.relics.every(i=>num(i,0,59))||!Object.keys(fresh().records).every(k=>num(d.records[k],0,1e10)))return false
 if(![d.built,d.path,d.talents].every(a=>Array.isArray(a)&&a.length===5)||!d.path.every(x=>num(x,0,1))||!d.built.every(x=>num(x[0],0,3)&&num(x[1],0,2))||!d.talents.every(x=>num(x[0],0,3)&&num(x[1],0,3)))return false
 let s=d.checkpoint
 if(!s)return true
 if(!num(s.id,0,59)||!num(s.index,0,3)||!num(s.tick,0,1800)||!num(s.k,0,4)||!num(s.lane,0,2)||!num(s.form,0,2)||!num(s.wave,0,18)||!s.next||!num(s.next.core,0,4))return false
 if(!Array.isArray(s.units)||s.units.length>128||!Array.isArray(s.towers)||s.towers.length!==6||!s.prior||!Array.isArray(s.buffs)||!Array.isArray(s.line)||s.line.length!==4)return false
 if(!s.units.every(a=>num(a.k,0,4)&&num(a.b,0,3)&&num(a.w,0,2)))return false
 const safe=o=>typeof o==='string'?/^[a-zA-Z0-9 ._-]*$/.test(o):o&&typeof o==='object'?Object.values(o).every(safe):true
 return safe(s)
}
function exportSave(){
 checkpoint()
 let href=URL.createObjectURL(new Blob([JSON.stringify({version:1,profile:p})],{type:'application/json'}))
 let a=document.createElement('a');a.href=href;a.download='Golem-Factory-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),5000)
}
function guide(){
 dialog('Field manual',`<div class="stack">
 <h4>1 · Forge a wave</h4><p>Both gates open every ten seconds. Choose a core before the bell. Your order repeats automatically. Tap the gold Strike button in the final two seconds for four ingots and a champion with increased health and damage. A timed Strike or Mend deflects the siege shell. Owning the marked mine reduces the impact.</p>
 <h4>2 · Direct your squads</h4><p>Your factory is at the bottom. Tap a road to lead there or drag a friendly squad across roads. Split covers all three, Focus sends everything down one, Pair sends two first. Pinch to zoom.</p>
 <h4>3 · Own the mines</h4><p>Walk through the glowing rings to capture them. Gold yields more. Claim the indicated mine for ten seconds when supply and repair convoys arrive. The drill mines ore, the smelter makes ingots and the line spends them on golems. Buy upgrades in Works. A free guard deploys if your chosen pattern costs too much.</p>
 <h4>4 · Counter their army</h4><p>Stone beats Iron, Iron beats Crystal, Crystal beats Lava, Lava beats Nature and Nature beats Stone. Counters do 38% extra damage. Ranged golems can fire from behind guards. Nature heals allies.</p>
 <h4>5 · Spend heat</h4><p>Blast damages and stuns the chosen road. Mend repairs 210 factory health, heals units and shields them for ten seconds. Rush accelerates attacks and unlocks an extra mold for two deployments.</p>
 <h4>6 · Win the campaign</h4><p>Keep the factory alive for the full front and meet the goal above the field. Each golem through the enemy gate scores a breach. Four fronts win a mission. Win a star, a second for keeping at least 55% integrity and a third for breaking the enemy gate in three fronts without retries. Spend them in Forge.</p>
 <h4>Shortcuts</h4><p>1–5 cores · A/S/D roads · Q blast · W mend · E rush · R temper · F works · Space pause · Escape back.</p>
 ${btn('dismiss','Understood','cta wide')}</div>`,battle?pause:hide)
}
function credits(){
 dialog('Golem Factory',`<div class="stack"><h4>Luminary Labs</h4><p>Built with Nexus Engine (Monarch) and Three.js. Original campaign, procedural golem models and environments. Art and music created with AI tools.</p><p>Type by the Eczar, Barlow Condensed and Space Grotesk designers. See NOTICE.txt for licenses.</p><p class="tight">Engine branch 0.0.9 · c4820cd · package 0.0.8</p></div>`,options)
}


function checkpoint(){
 if(battle&&!battle.s.trial)p.checkpoint=battle.s
 save()
}
function startMission(id,force=false){
 if(id>p.unlocked)return
 if(!force&&p.checkpoint){
   if(p.checkpoint.id===id){resume();return}
   dialog('Switch missions?',`<div class="stack"><p>The checkpoint in ${r.missions[p.checkpoint.id].name} will be replaced. Your finished missions, relics and permanent upgrades are safe.</p>${btn('switch:'+id,'Start this mission','cta')}${btn('resume','Resume checkpoint')}</div>`)
   return
 }
 if(id%6===0&&!p.wins[id])intro(id)
 else enter(newBattle(r,p,id))
}
function resume(){if(p.checkpoint)enter(p.checkpoint);else campaign()}
function event(kind,a,b,c){
 if(p.opts.motion||!['attack','death','mine','birth'].includes(kind))field?.event(kind,a,b,c)
 if(kind==='toast'||kind==='boss')msg(a)
 if(kind==='relic')msg('Relic located • '+a)
 if(kind==='warn')msg(a+'  /  '+laneNames[b],1900)
 if(kind==='breach')msg('Gate breached')
 if(kind==='hit'&&p.opts.motion)$('base')?.animate([{background:'#e25139'},{background:'#101b27'}],{duration:500})
 sfx(kind)
}
function enter(s){
 battle=engineBattle(r,p,s,event);speed=1;checkpoint();battleView(true)
}
function battleView(start){
 let s=battle.s,f=battle.f,m=r.missions[s.id]
 paused=true;overUI=false;acc=0
 setView('battle',`<header class="btop">
 <div class="row">${sq('pause','pause','Pause')}<div class="grow"><small>${s.trial?'Trial '+s.trial:'Mission '+pad(s.id+1)+' · Front '+(s.index+1)+'/4'}</small><h4>${m.name}</h4></div>
 ${btn('speed',speed+'×','speed',false,'Game speed').replace('<button','<button id="speed"')}<span id="time" class="time">3:00</span></div>
 ${btn('goal',`${icon('flag')}<span class="grow" id="gname"></span><span id="progress"></span>${icon('help')}`,'target')}
 <div class="track"><i id="achieved"></i></div></header>
 <div id="arena"><div class="interface"><div class="status" id="enemy">${icon('tower')}<span id="foes"></span></div><div class="status" id="base">${icon('shield')}<span id="hp"></span><div class="track"><i id="life"></i></div></div><div id="buff" class="status"></div><div id="raid" class="status"></div></div></div>
 <section class="deck">
 <div class="resources"><span title="Ore">${icon('ore')} <span id="ore" class="counter"></span></span><span class="amber" title="Ingots">${icon('ingot')} <span id="metal" class="counter"></span></span>
 <span class="heat" title="Heat">${icon('heat')} <span id="heat" class="counter"></span></span>
 <button type="button" class="deploy" id="temper" data-action="temper" aria-label="Temper at two seconds"><div class="spread wide"><small id="queue" class="aqua"></small><small class="amber" id="count"></small></div><div class="track wide"><i id="pulse"></i></div></button></div>
 ${coreRow(s.k,true)}
 <div class="tabs">${join(laneNames.map((n,i)=>btn('lane:'+i,n).replace('<button',`<button id="l${i}"`)))}${btn('form','Split','form').replace('<button','<button id="form"')}</div>
 <div class="actions">${join([['blast','Blast',36],['repair','Mend',45],['rush','Rush',50]].map(([a,n,c])=>btn(a,icon(a==='repair'?'shield':a)+`<span>${n}<small>${c} heat</small></span>`).replace('<button',`<button id="${a}"`)))}
 ${btn('works',icon('forge')+'Works','forge')}${btn('forge',icon('ore')+'Build','forge')}</div>
 </section>`,'battle')
 if(!field)field=new Field(r)
 field.attach($('arena'),f)
 theme(f.goal==='B'?'end':'war')
 gestures();hud();field.draw(s,p,time,0)
 if(s.ended==='lost')return lost();if(s.ended==='won')return finish().catch(fail)
 if(start&&!p.seen&&!s.trial){
   dialog('Your first deployment',`<div class="stack"><div class="center">${helm(0)}${helm(1)}${helm(2)}${helm(3)}${helm(4)}</div>
    <h4>One order every ten seconds</h4><p>Choose a golem below the field. The forge repeats that pattern until you change it. Your army marches <em>up</em> from the blue factory.</p>
    <h4>Control the roads</h4><p>Tap a lane to lead there. Drag a blue squad to redirect it. Send guards across the glowing mines to generate more ore.</p>
    <h4>Protect the forge</h4><p>Use <em>Blast</em> on the selected lane. Upgrade production in <em>Works</em>. Tap <em>Strike!</em> in the last 2 seconds of each countdown for a champion. Survive 18 waves.</p>
    ${btn('ready','Light the forge','cta')}</div>`,null)
 }else if(start)ready()
 else go()
}
function ready(){
 let s=battle.s,m=r.missions[s.id],f=battle.f
 dialog(s.trial?'Trial '+s.trial:s.tick?'Resume front '+(s.index+1):'Front '+(s.index+1)+' / 4',`<div class="stack"><section class="land story" style="min-height:37cqw">${plate(f.c)}<h3>${m.name}</h3></section>
 ${notes(m,s.index)}<p class="tight">Survive every wave. ${s.id===0?'':chapters[f.c].hazard+' strikes marked roads. Time a Strike to block siege shells.'} ${m.relic?.front===s.index&&!s.trial&&!p.relics.includes(s.id)?'Relic on the '+laneNames[m.relic.lane].toLowerCase()+' road.':''}</p>
 ${btn('ready',icon('play')+(s.tick?'Resume':'Begin front'),'cta')}${btn('pause','Battle options')}</div>`,null)
}
function go(){p.seen=true;paused=false;acc=0;hide();checkpoint()}
function pause(){
 if(view!=='battle'||overUI)return
 paused=true;checkpoint()
 let s=battle.s,f=battle.f
 dialog('Battle paused',`<div class="stack">${notes(r.missions[s.id],s.index)}
 <div class="spread"><small>Gate breaches</small><b>${s.breaches} / ${s.gate}</b></div>
 <div class="spread"><small>Next enemy</small><b>${cores[s.next.core][0]} · ${laneNames[s.next.lane]}</b></div>
 ${btn('ready',icon('play')+' Resume','cta')}${btn('works','Factory works')}${btn('forge','Build a golem')}
 <div class="grid two">${btn('settings','Settings')}${btn('guide','Manual')}</div>
 ${btn('retry','Restart front')}${btn('exit',s.trial?'Leave trial':'Save and exit')}</div>`,go)
}
function works(){
 paused=true
 let s=battle.s,q=plant(r,s)
 dialog('Factory works',`<div class="stack"><div class="flow">${join([[q.flow,'Ore / pulse'],[q.capacity,'Smelt limit'],[q.limit,'Molds']].map(([v,n])=>`<div class="panel"><div class="stat">${v}</div><small>${n}</small></div>`))}</div>
 <div class="factoryline amber">${icon("ore")}<span class="belt"></span>${icon("ingot")}<span class="belt"></span>${icon("forge")}<span class="belt"></span>${helm(s.k)}</div><div class="spread"><h4>Conveyor line</h4><b class="amber">${icon('ingot')} ${Math.floor(s.metal)} ingots</b></div><p class="tight">Ore becomes ingots, then golems. Upgrades last all four fronts.</p>
 ${join(lines.map((name,i)=>{
 let lv=s.line[i],max=i===2?2:3,cost=factoryCost(lv)
 return `<div class="spread panel"><div><b>${name} &nbsp; ${lv}/${max}</b><div class="tight muted">${lineDesc[i]}</div></div>${btn('buy:'+i,lv===max?'Max':icon('ingot')+cost,'short',lv===max||cost>s.metal)}</div>`
 }))}
 ${btn('forge','Configure golems')}${btn('ready','Back to battle','cta')}</div>`,go)
}
function hud(){
 let s=battle.s,f=battle.f,q=plant(r,s),amount=Math.floor(s.metal/moldCost(r,p,s.k))
 let progress=Math.min(f.target,Math.floor(s.progress)),remaining=Math.ceil((END-s.tick)/10)
 let temperable=s.tick%100>=80&&!s.temper&&s.wave<18; $('temper').classList.toggle('active',temperable);let o={time:clock(remaining),gname:missionText(s,f),progress:f.goal==='H'?s.wave+' / 18 waves':progress+' / '+f.target,foes:s.breaches>=s.gate?'Gate broken':(s.gate-s.breaches)+' to breach',hp:Math.ceil(Math.max(0,s.hp)),heat:Math.floor(s.heat),ore:Math.floor(s.raw),metal:Math.floor(s.metal),count:s.wave>=18?'Final':Math.ceil((100-s.tick%100)/10)+'s',queue:s.temper?'Tempered':temperable?'Strike!':s.wave>=18?'Last wave':!amount?'Reserve':'Forge × '+Math.min(amount,q.limit+(s.over?1:0)),form:['⇶ Split','↑ Focus','⇈ Pair'][s.form],buff:[s.shield?'Ward '+s.shield+'s':'',s.over?'Rush '+s.over+'s':''].filter(Boolean).join(' · ')}
 for(let id in o)if($(id).textContent!==String(o[id]))$(id).textContent=o[id]
 $('raid').classList.toggle('live',!!s.raid)
 if(s.raid)$('raid').textContent=laneNames[s.raid.lane]+' mine · '+s.raid.kind+' '+Math.floor(s.raid.progress/10)+'/10s'
 if(s.shell){$('raid').classList.add('live');$('raid').textContent='Siege • '+laneNames[s.shell.lane]+' '+Math.ceil((s.shell.end-s.tick)/10)+'s'}
 $('pulse').style.width=(100-s.tick%100)+'%';$('achieved').style.width=clamp(progress/f.target,0,1)*100+'%';$('life').style.width=clamp(s.hp/s.max,0,1)*100+'%'
 for(let i=0;i<5;i++)$('k'+i).classList.toggle('active',s.k===i)
 for(let i=0;i<3;i++)$('l'+i).classList.toggle('active',i===s.lane)
 for(let [key,cost] of [['blast',36],['rush',50],['repair',45]])$(key).disabled=s.heat<cost
}
function gestures(){
 const el=$('arena'),touch=new Map()
 let initial=null
 function span(){let [p,q]=[...touch.values()];return Math.hypot(p[0]-q[0],p[1]-q[1])}
 el.onpointerdown=e=>{
   if(paused)return
   el.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY])
   if(touch.size===2){initial={z:field.zoom,d:span()};field.drag=null;return}
   let p=field.locate(e.clientX,e.clientY,battle.s)
   field.drag={...p,pointer:p}
 }
 el.onpointermove=e=>{
   if(!touch.has(e.pointerId))return
   touch.set(e.pointerId,[e.clientX,e.clientY])
   if(touch.size===2&&initial){field.zoom=clamp(initial.z*span()/initial.d,1,1.48);return}
   if(field.drag)field.drag.pointer=field.locate(e.clientX,e.clientY,battle.s)
 }
 el.onpointerup=e=>{
   let d=field.drag
   if(!paused&&d){
     let t=field.locate(e.clientX,e.clientY,battle.s)
     if(d.nearest&&d.lane!==t.lane){battle.play('shift',d.nearest.id,t.lane);msg('Squad → '+laneNames[t.lane],950)}
     else battle.play('lane',t.lane)
     sfx('click');hud()
   }
   touch.delete(e.pointerId);field.drag=null
 }
 el.onpointercancel=e=>{touch.delete(e.pointerId);field.drag=null}
 el.ondblclick=()=>field.zoom=1
}


function retry(){
 let s=battle.s
 let next=newBattle(r,p,s.id,s.index,s.buffs,s.line,{...s.prior,fails:s.prior.fails+1},s.trial)
 enter(next)
}
function lost(){
 overUI=true;paused=true;sfx('lost');checkpoint()
 let s=battle.s,f=battle.f
 let advice={H:'Cover each road with Split and use Mend before the gate falls.',K:'Blast large groups and let the towers finish the survivors.',E:'Use Focus with durable golems on a single road. Destroy the tower ahead of the carrier.',R:'Select '+laneNames[f.lane]+' and Focus, then keep the mine blue.',C:'Cover every mine using Split.',M:'Invest in your drill and capture the gold mine.',B:'Focus the commander with Crystal bolts and Blast its road.',T:'Change one frame to Atlas with a Mortar in Build.',A:'Use Focus to push runners through a broken tower.'}
 dialog(s.trial?'Trial ended':'Front lost',`<div class="stack"><h4>${s.hp<=0?'Factory destroyed':'Objective missed'}</h4><p>${s.hp<=0?advice.H:advice[f.goal]}</p><div class="panel">${missionText(s,f)} · ${Math.floor(s.progress)} / ${f.target}</div>
 ${s.trial?`<p>Survived ${s.trial-1} fronts.</p>${btn('trial','New trial','cta')}`:btn('retry','Retry front','cta')}${btn('exit',s.trial?'Leave trial':'Campaign map')}</div>`,null)
}
function stats(s){return `<div class="grid three">${join([['Forged',s.forged],['Defeated',s.kills],['Breaches',s.breaches]].map(([k,v])=>`<div class="tc panel"><div class="stat">${v}</div><small>${k}</small></div>`))}</div>`}
function advance(b){
 let s=battle.s,id=s.trial?(s.trial%4===3?Math.floor(s.trial/4)%10*6+5:(s.id+7)%60):s.id,i=s.trial?s.trial%4:s.index+1
 let next=newBattle(r,p,id,i,[...s.buffs,b].slice(-3),s.line,carry(s),s.trial?s.trial+1:0)
 enter(next)
}
async function finish(){
 paused=true;overUI=true
 let s=battle.s
 if(s.ended==='lost')return lost()
 sfx('win')
 if(!s.posted){postStats(p,s);s.posted=true}
 let m=r.missions[s.id]
 if(s.trial||s.index<3){
   checkpoint()
   dialog('Front secured',`<div class="stack">${stats(s)}
    ${s.relic?`<div class="row">${relicArt(m.relic.number)}<div><h4>${m.relic.name}</h4><small>Finish this mission to keep it.</small></div></div>`:''}
    <p>${s.trial?'Trial '+s.trial+' complete.':'Next front · '+goals[m.fronts[s.index+1].goal][0]+'.'} Your line upgrades carry forward.</p>
    <h4>Choose a reinforcement</h4>
    ${join(optionsFor(s).map(i=>btn('bless:'+i,`<span>${blessings[i][0]}<br><small>${blessings[i][1]}</small></span>`,'opt')))}
    ${btn('exit',s.trial?'Leave trial':'Save and exit')}</div>`,null)
   return
 }
 if(p.opts.motion){
   actionLock=true
   try{checkpoint();sfx('breach');await collapse()}finally{actionLock=false}
 }
 let old=p.wins[s.id]||0,rec=await award(r,p,s)
 save()
 let ch=chapters[m.c],last=s.id===59
 battle=null
 setView('win',`<div class="scroll"><section class="land story" style="min-height:76cqw">${plate(last?11:m.c)}
 <div class="kicker">${last?'Campaign complete':m.j===5?'Chapter complete':'Mission complete'}</div>
 <h2>${last?'The bell falls silent':m.name}</h2>
 <div style="font-size:7cqw">${stars(rec.stars)}</div></section>
 <div class="stack pad"><p>${m.j===5?ch.end:`${ch.faction} retreat. Our factory stands at ${Math.floor(rec.integrity*100)}% minimum integrity.`}</p>
 ${stats(rec)}
 <div class="panel spread"><h4>New research</h4><b class="amber">+${Math.max(0,rec.stars-old)} ${icon('star')}</b></div>
 ${rec.relic&&m.relic?`<div class="row panel bevel">${relicArt(m.relic.number)}<div><h4>${m.relic.name}</h4><p>${m.relic.story}</p></div></div>`:''}
 ${last?`<h3>${p.relics.length} / 50 relics recovered</h3><p>The valley is free. Return to find missing relics, try Veteran difficulty or enter the Crucible.</p>`:''}
 ${btn('forge',icon('forge')+' Evolve golems')}</div></div>
 <div class="last">${btn(last?'campaign':'mission:'+(s.id+1),last?'Campaign map':'Next mission '+icon('next'),'cta')}</div>`)
}
async function collapse(){
 const el=$('arena')
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=720;canvas.height=830;el.append(canvas)
 const start=performance.now()
 return new Promise(resolve=>{
  const draw=now=>{
   const t=(now-start)/1450
   if(t>1||document.hidden){canvas.remove();resolve();return}
   g.clearRect(0,0,720,830)
   let alpha=Math.sin(Math.min(1,t*1.5)*Math.PI)
   g.fillStyle='rgba(255,209,125,'+(.26*alpha)+')';g.fillRect(0,0,720,830)
   for(let i=0;i<6;i++){
     let q=Math.max(0,t-i*.062)
     let x=360+(i%2?1:-1)*i*55,y=39+Math.sin(i*12)*23
     if(q===0)continue
     let grad=g.createRadialGradient(x,y,0,x,y,16+q*186)
     grad.addColorStop(0,'#fff3b0');grad.addColorStop(.32,'#ffb34a');grad.addColorStop(.64,'#ff621f9a');grad.addColorStop(1,'#cf310000')
     g.globalAlpha=Math.min(1,2-2*q);g.fillStyle=grad;g.fillRect(x-220,0,440,240)
     for(let j=0;j<18;j++){
       const angle=j*1.4+i,dist=(76+((j*7)%13)*12)*q*2.2
       g.fillStyle=j%2?'#ffdf72':'#37241d';g.fillRect(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist+230*q*q,3+j%6,6+j%5)
     }
   }
   g.globalAlpha=1
   requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
 })
}
let actionLock=false
function act(code){
 if(!r||actionLock)return
 let [name,u,v]=code.split(':'),i=Number(u),j=Number(v)
 if(name==='dismiss'){modalClose?.();return}
 if(name==='audio'){p.opts.music=p.opts.sound=!(p.opts.sound||p.opts.music);settings(p.opts);save();home();if(p.opts.music)wake();return}
 if(name==='home')return home()
 if(name==='campaign')return campaign()
 if(name==='backmap')return campaign(Math.floor(chosen/6))
 if(name==='prev'||name==='next')return campaign(chap+(name==='next'?1:-1))
 if(name==='settings')return options()
 if(name==='toggle'){p.opts[u]=!p.opts[u];save();settings(p.opts);game.classList.toggle('noMotion',!p.opts.motion);game.classList.toggle('contrast',p.opts.contrast);if(p.opts.music)wake();options();return}
 if(name==='render'){p.opts.render=i;save();options();return}
 if(name==='difficulty'){p.difficulty=i;save();options();return}
 if(name==='export')return exportSave()
 if(name==='import')return $('file').click()
 if(name==='confirmImport'&&pending){p=pending;pending=null;save();load();home();return}
 if(name==='credits')return credits()
 if(name==='guide')return guide()
 if(name==='mission')return brief(i)
 if(name==='start'||name==='switch')return startMission(i,name==='switch')
 if(name==='introplay')return enter(newBattle(r,p,i))
 if(name==='gem')return collection()
 if(name==='relic')return relicInfo(i)
 if(name==='endless')return trials()
 if(name==='trial')return enter(newBattle(r,p,0,0,[],undefined,null,1))
 if(name==='resume')return resume()
 if(name==='forge'){if(battle){paused=true;checkpoint()}return forge()}
 if(view==='forge'){
  if(name==='leaveForge'){p.core=kit;save();forgeExit();return}
  if(name==='tab')forgeTab=i
  if(name==='pick')kit=i
  if(name==='part')p.built[kit][i]=j
  if(name==='equip'&&p.talents[kit][i])p.path[kit]=i
  if(name==='evolve'&&points(p)>=tuition[p.talents[kit][i]]&&p.talents[kit][i]<3){p.talents[kit][i]++;p.path[kit]=i;sfx('upgrade')}
  let before=screen.querySelector('.scroll')?.scrollTop||0
  save();forge(true)
  screen.querySelector('.scroll').scrollTop=before
  return
 }
 if(view!=='battle')return
 if(name==='ready')return go()
 if(name==='pause'||name==='goal')return pause()
 if(name==='works')return works()
 if(name==='exit'){let s=battle.s;checkpoint();battle=null;s.trial?trials():campaign(Math.floor(s.id/6));return}
 if(name==='bless')return advance(i)
 if(name==='retry')return retry()
 if(name==='buy'){battle.play('upgrade',i);checkpoint();works();hud();return}
 if(paused)return
 if(name==='speed'){speed=speed===1?2:1;$('speed').textContent=speed+'×';return}
 if(name==='temper'){let ok=battle.play('temper');msg(ok?'Tempered • +4 ingots and a champion':battle.s.temper?'Already tempered':battle.s.wave>=18?'Final wave':'Tap Strike in the last 2 seconds',1250);return hud()}
 if(name==='pick'){battle.play('core',i);msg(cores[i][0]+'  ·  '+cores[i][6],1300)}
 else if(!battle.play(name,i))msg('Build more heat')
 hud()
}
function key(e){
 let k=e.key.toLowerCase()
 if(actionLock||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(k==='escape'){
  if(!modal.hidden)modalClose?.()
  else if(view==='battle')pause()
  else if(view==='forge')act('leaveForge')
  else if(view==='brief')act('backmap')
  else home()
  return
 }
 if(view!=='battle'||overUI)return
 if(k===' '){e.preventDefault();if(modal.hidden)pause();else if(modal.querySelector('[data-action="ready"]'))go();return}
 if(!modal.hidden)return
 let c={a:'lane:0',s:'lane:1',d:'lane:2',q:'blast',w:'repair',e:'rush',r:'temper',f:'works','1':'pick:0','2':'pick:1','3':'pick:2','4':'pick:3','5':'pick:4'}[k]
 if(c)act(c)
}
let allowPaint=true,frameN=0,wall=0
function loop(now){
 let dt=last?Math.max(0,Math.min((now-last)/1000,.42)):0;last=now;time+=dt
 if(view==='forge'&&modal.hidden){
   if(time-evTime>.031){evTime=time;field.draw({k:kit,b:p.built[kit][0],w:p.built[kit][1],t:p.talents[kit][p.path[kit]],branch:p.path[kit]},p,time,dt)}
 }
 if(view==='battle'&&battle&&!paused){
   acc+=dt*speed
   let n=0
   while(acc>=STEP&&!battle.s.ended&&n<10){
     battle.step();n++;acc-=STEP
     if(battle.s.tick%100===0&&!battle.s.ended)checkpoint()
   }
   if(n)hud()
   field.draw(battle.s,p,time,dt*speed)
   frameN++;wall+=dt
   if(frameN>=30){
     if(wall>1.14&&!p.opts.render&&!field.fpsLow){field.fpsLow=true;field.w=-1}else if(wall>1.12&&p.opts.render===1&&field.detail>.72){field.detail*=.82;field.w=-1}
     frameN=wall=0
   }
   if(battle.s.ended)finish().catch(fail)
 }
 requestAnimationFrame(loop)
}
function fail(e){
 console.error(e)
 dialog('Forge interrupted',`<div class="stack"><p>Reload to recover the last checkpoint.</p>${btn('reload','Reload','cta')}</div>`,null)
}
async function boot(){
 load()
 game.addEventListener('click',e=>{
   let target=e.target.closest('button[data-action]');if(!target||target.disabled)return
   if(target.dataset.action==='reload'){location.reload();return}
   wake();sfx('click');act(target.dataset.action)
 })
 r=await foundry()
 document.addEventListener('keydown',key)
 document.addEventListener('visibilitychange',()=>{
   focusAudio(!document.hidden)
   if(document.hidden){if(battle&&view==='battle'&&!paused)pause();checkpoint()}
   last=0
 })
 window.addEventListener('pagehide',checkpoint)
 window.addEventListener('resize',()=>{if(field&&view==='battle'&&paused)field.draw(battle.s,p,time,0)})
 home()
 requestAnimationFrame(loop)
}
boot().catch(fail)

