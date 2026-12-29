// Each row is one pixel pose. Hip, head offset, lead fist, rear fist offset,
// scarf deflection and step are in 128 × 128 sprite coordinates.
function pose(x,y,hx,hy,fx,fy,nx,ny,wind,step=0,closed=false){
 return {x,y,hx,hy,fx,fy,nx,ny,wind,step,closed}
}
const rest=pose(0,0,0,0,110,44,0,0,0)
const poses={
 idle:[rest,pose(1,1,0,0,109,42,1,-2,-3),pose(2,3,1,1,107,41,2,-4,-5),
   pose(2,4,1,1,107,42,3,-3,-3),pose(1,3,0,1,109,44,2,-1,0),
   pose(0,1,0,0,110,45,1,1,3),pose(-1,0,0,-1,111,46,-1,2,5),pose(-1,-1,0,0,111,45,-1,1,3)],
 punch:[
   pose(-3,3,-2,0,102,47,3,-6,3,-2),
   pose(-6,6,-2,1,94,54,6,-8,6,-4),
   pose(5,3,2,0,128,49,-3,-1,-4,12),
   pose(10,1,3,0,146,48,-9,4,-9,44),
   pose(10,1,3,0,146,48,-9,4,-6,44),
   pose(8,2,2,0,139,48,-6,3,-2,35),
   pose(4,4,1,1,123,51,1,-2,5,15),
   pose(0,3,0,0,108,48,3,-3,7,5),rest],
 hurt:[
   pose(-7,0,-6,-4,103,59,-7,6,-9,-5,true),
   pose(-11,3,-7,-5,95,68,-9,9,-7,-13,true),
   pose(-10,7,-4,0,95,72,-6,11,-2,-16,true),
   pose(-6,9,-1,3,99,65,0,7,6,-12),
   pose(-3,6,1,2,105,54,3,1,7,-5),pose(-1,2,0,1,108,46,2,-2,4,-2),rest],
 win:[
   rest,pose(0,7,1,3,103,56,4,-3,6),pose(1,1,0,-1,115,25,-4,-2,-2),
   pose(0,-3,-1,-2,104,0,-8,5,-9),pose(-2,-4,-1,-1,95,-14,-9,10,-6),
   pose(-1,-2,0,-2,97,-10,-8,9,-1),pose(0,0,1,-1,99,-6,-7,7,5),
   pose(-1,-1,0,-2,97,-9,-8,8,2)],
 lose:[
   pose(-5,5,-3,0,97,71,-9,8,-6,-10,true),
   pose(-4,10,0,3,94,77,-8,11,0,-12,true),
   pose(-3,16,4,5,94,80,-7,14,6,-12,true),
   pose(-2,20,7,8,96,83,-8,17,11,-12,true),
   pose(-2,18,6,7,95,82,-8,16,9,-12,true),
   pose(-2,20,7,8,96,83,-8,17,8,-12,true)]
}
function pixelLimb(g,x,y,u,v,r,color){
 g.fillStyle=color
 const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v))
 for(let i=0;i<=steps;i+=2){
   const cx=Math.round(x+(u-x)*i/steps),cy=Math.round(y+(v-y)*i/steps)
   for(let j=-r;j<=r;j++){
     const w=Math.round(Math.sqrt(r*r-j*j))
     g.fillRect(cx-w,cy+j,2*w+1,1)
   }
 }
}
const sheets=new Map()
function renderHero(hero,p,action,index){
 if(hero<4)return fighterArt(hero,p)
 if(hero<8)return winterArt(hero-4,p)
 return fantasyArt(hero-8,p,action,index)
}
function spriteFrame(hero,action,index){
 const key=hero+':'+action+':'+index
 if(!sheets.has(key)){
   const p=poses[action][index]
   const canvas=renderHero(hero,p,action,index)
   sheets.set(key,canvas.toDataURL())
 }
 return sheets.get(key)
}
function actor(hero){
 return `<div class="actor"><img alt="" class="cel" src="${typeof hero==='string'?hero:spriteFrame(hero,'idle',0)}"><span class="impact"></span></div>`
}
function showPose(el,hero,action,index,flash=false){
 const p=poses[action][index],custom=typeof hero==='string'
 el.classList.toggle('flash',flash)
 el.classList.toggle('celebrate',action==='win'&&index>=3)
 el.classList.toggle('fallen',action==='lose'&&index>=2)
 el.dataset.action=action
 el.dataset.frame=index
 const img=el.firstChild
 let step=p.step
 if(custom){
   // A drawing has no joint information. Keep all its pixels together.
   const tilt=action==='lose'?index*8:action==='hurt'?-12+index*2:action==='punch'?p.x:0
   const lift=action==='win'&&index>=3?-12:0
   step+=p.x
   img.style.transform=`translateY(${Math.min(3,p.y)+lift}%) rotate(${tilt}deg)`
   el.classList.add('drawn')
 }else{
   const url=spriteFrame(hero,action,index)
   if(img.getAttribute('src')!==url)img.src=url
 }
 el.style.left=(el.closest('.right')?-step:step)/128*100+'%'
}
let actorFrame,performers=[]
function startActors(cast){
 cancelAnimationFrame(actorFrame)
 performers=[...document.querySelectorAll('.scene .actor')].map((el,i)=>({
   el,hero:cast[i],attack:-Infinity,hit:-Infinity,offset:i*3
 }))
 if(!performers.length)return
 let last=performance.now(),clock=0
 function tick(now){
   if(!performers[0]?.el.isConnected)return
   if(!paused)clock+=Math.max(0,now-last)
   last=now
   for(const a of performers){
     const punch=clock-a.attack,hurt=clock-a.hit
     let action='idle',index=reduceMotion.matches?0:(Math.floor(clock/(135+a.offset*4))+a.offset)%8
     if(a.outcome){
       action=a.outcome
       const n=Math.floor((clock-a.end)/105)
       index=action==='lose'?Math.min(5,n):n<8?n:4+n%4
     }else if(punch<300||punch<540&&hurt>=420){
       action='punch';index=Math.floor(punch/60)
     }else if(hurt>=0&&hurt<420){
       action='hurt';index=Math.floor(hurt/60)
     }
     const flash=hurt>=0&&hurt<130
     const state=action+index+flash
     if(a.state!==state){
       showPose(a.el,a.hero,action,index,flash)
       a.state=state
     }
     a.time=clock
   }
   actorFrame=requestAnimationFrame(tick)
 }
 tick(last)
}
function strike(i){
 const a=performers[i],b=performers[1-i]
 a.attack=a.time
 b.hit=b.time+180
}
function verdict(winner){
 $('.arena').classList.add('decided')
 performers.forEach((a,i)=>{
   a.outcome=i===winner?'win':'lose'
   a.end=a.time
 })
}
