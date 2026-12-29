let context,master,noise,track='',loop,opts,active=true
let recent={},muted=false
export function settings(o){opts=o;if(master)master.gain.value=o.sound&&!muted?.38:0;if(loop)loop.volume=o.music&&!muted?.31:0}
export function wake(){
 if(!context&&window.AudioContext){
   context=new AudioContext();master=context.createGain();master.connect(context.destination)
   noise=context.createBuffer(1,context.sampleRate,context.sampleRate)
   let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   settings(opts)
 }
 context?.resume().catch(()=>{})
 if(active&&loop?.paused&&opts.music)loop.play().catch(()=>{})
}
export function theme(name){
 if(track===name)return
 track=name
 if(loop){loop.pause();loop.src=''}
 loop=new Audio('media/'+name+'.mp3');loop.loop=true;settings(opts)
 if(context&&active&&opts.music)loop.play().catch(()=>{})
}
export function focusAudio(flag){active=flag;if(!flag){loop?.pause();context?.suspend().catch(()=>{})}else if(context)wake()}
export function sfx(name){
 if(!opts?.sound||!context||!active||muted)return
 let t=context.currentTime
 if(t-(recent[name]??-1)<({attack:.14,death:.13,birth:.32,mine:.25}[name]||.055))return
 recent[name]=t
 function hit(hz,fall,len,gain,wave='sine',wait=0){
   let o=context.createOscillator(),g=context.createGain(),at=t+wait
   o.type=wave;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(fall,at+len)
   g.gain.setValueAtTime(gain,at);g.gain.exponentialRampToValueAtTime(.0001,at+len)
   o.connect(g).connect(master);o.start(at);o.stop(at+len+.02)
 }
 function grit(freq,len,gain){
   let o=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
   f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(80,t+len)
   g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
   o.buffer=noise;o.connect(f).connect(g).connect(master);o.start(t);o.stop(t+len)
 }
 if(name==='attack'){hit(130+Math.random()*30,37,.14,.24);grit(3400,.09,.18)}
 if(name==='death'||name==='hit'){grit(1000,.45,.7);hit(92,26,.32,.4)}
 if(name==='blast'||name==='storm'||name==='breach'){grit(4200,.82,.9);hit(170,29,.86,.75)}
 if(name==='click'){grit(5800,.041,.18);hit(720,360,.085,.13,'triangle')}
 if(name==='upgrade'||name==='relic'||name==='mine'||name==='win'){hit(870,862,.64,.2);hit(2001,1990,.44,.09);grit(6900,.14,.2)}
 if(name==='warn'||name==='lost'||name==='boss')hit(154,82,.64,.25,'triangle')
 if(name==='barrier')hit(135,564,.53,.28)
 if(name==='pulse'){hit(205,174,.87,.29);hit(580,571,.57,.13);hit(1032,1029,.42,.06);grit(4000,.16,.3)}
}
