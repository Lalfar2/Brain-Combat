// All assets are bundled into the portable lesson by build.js.
const gameSound=(()=>{
 const assets=/*SOUND_BANK*/
 let ctx,music,effects,track=null,selected=null,generation=0
 const buffers=new Map(),active=new Set()
 const volume={music:32,effects:65}
 try{
   const saved=JSON.parse(localStorage.getItem('bc-audio'))
   for(const key in volume)if(Number.isInteger(saved?.[key])&&saved[key]>=0&&saved[key]<=100)volume[key]=saved[key]
 }catch{}
 function setLevel(key,value){
   volume[key]=value
   const bus=key==='music'?music:effects
   if(bus)bus.gain.setTargetAtTime(value/100,ctx.currentTime,.015)
   try{localStorage.setItem('bc-audio',JSON.stringify(volume))}catch{}
 }
 function unlock(){
   if(!window.AudioContext)return
   if(!ctx){
     try{ctx=new AudioContext({latencyHint:'interactive'})}catch{return}
     music=ctx.createGain()
     effects=ctx.createGain()
     music.gain.value=volume.music/100
     effects.gain.value=volume.effects/100
     const limiter=ctx.createDynamicsCompressor()
     limiter.threshold.value=-7
     limiter.ratio.value=8
     music.connect(limiter);effects.connect(limiter);limiter.connect(ctx.destination)
     for(const key of Object.keys(assets))if(isNaN(Number(key)))decode(key)
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function decode(key){
   if(!buffers.has(key)){
     const raw=atob(assets[key])
     const bytes=new Uint8Array(raw.length)
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
     buffers.set(key,ctx.decodeAudioData(bytes.buffer).catch(()=>null))
   }
   return buffers.get(key)
 }
 function stopTrack(){
   selected=null
   if(!track)return
   const {source,gain}=track
   gain.gain.setTargetAtTime(0,ctx.currentTime,.025)
   source.stop(ctx.currentTime+.12)
   track=null
 }
 async function playStage(index){
   unlock()
   if(!ctx||index===selected)return
   stopTrack()
   selected=index
   const buffer=await decode(String(index))
   if(!buffer||selected!==index||track)return
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer
   source.loop=true
   source.loopEnd=Math.min(buffer.duration,32)
   gain.gain.value=0
   gain.gain.setTargetAtTime(.82,ctx.currentTime,.12)
   source.connect(gain).connect(music)
   track={source,gain}
   source.start()
 }
 async function cue(name,side,delay=0,rate=1,level=.65){
   if(!ctx||!volume.effects)return
   const token=generation,when=ctx.currentTime+delay
   const buffer=await decode(name)
   if(!buffer||generation!==token)return
   const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
   source.buffer=buffer
   source.playbackRate.value=rate
   if(name==='wrong')source.playbackRate.exponentialRampToValueAtTime(.55,when+.25)
   pan.pan.value=side===0?-.45:side===1?.45:0
   gain.gain.value=level
   source.connect(gain).connect(pan).connect(effects)
   active.add(source)
   source.onended=()=>active.delete(source)
   source.start(when)
 }
 function response(i,damage,combo,final){
   if(damage<0)return cue('wrong',i)
   cue('correct',i,0,damage?1: .85,.52)
   if(!damage)return
   cue('hit',1-i,.18,1-.05*(combo-1),.85)
   if(final){
     stopTrack()
     cue('lose',1-i,.48,1,.45)
     cue('victory',i,1.1,1,.72)
   }else if(combo>=2)cue('combo',i,.29,combo===3?1.32:1.12,.4)
 }
 function reset(){
   generation++
   stopTrack()
   for(const s of active)s.stop()
   active.clear()
 }
 function controls(){
   return `<div class="levels">${Object.keys(volume).map(key=>`<label>${key==='music'?tr('Музыка','Music'):tr('Эффекты','Effects')}
   <input type="range" data-bus="${key}" min="0" max="100" value="${volume[key]}"><output>${volume[key]}%</output></label>`).join('')}</div>`
 }
 function bind(el){
   el.querySelectorAll('[data-bus]').forEach(input=>{
     input.oninput=()=>{
       setLevel(input.dataset.bus,Number(input.value))
       input.nextElementSibling.textContent=input.value+'%'
     }
     input.onchange=()=>{
       if(!paused&&input.dataset.bus==='effects'){unlock();cue('correct')}
     }
   })
 }
 return {playStage,reset,response,controls,bind,unlock,pause:()=>ctx?.suspend(),resume:()=>ctx?.resume()}
})()
