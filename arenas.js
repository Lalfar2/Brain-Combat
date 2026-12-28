// Pixel scenery, 480 × 144. Keep the top 32 rows clear for health bars.
function landscape(theme,time=0,target){
 const canvas=target||document.createElement('canvas')
 if(!target){canvas.width=480;canvas.height=144}
 const ctx=canvas.getContext('2d')
 let seed=19
 const rand=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 function box(x,y,w,h,c){
   ctx.fillStyle=c
   ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function disc(x,y,r,c){
   for(let v=-r;v<=r;v++){
     const d=Math.round(Math.sqrt(r*r-v*v))
     box(x-d,y+v,2*d+1,1,c)
   }
 }
 function sky(colors){
   colors.forEach((c,i)=>box(0,i*15,480,15,c))
 }
 function peaks(y,h,c){
   let offset=0
   for(let x=0;x<480;x++){
     offset=Math.max(-6,Math.min(6,offset+rand(3)-1))
     const top=y+offset+h*Math.sin(x/23)+h*.45*Math.sin(x/7)
     box(x,top,1,120-top,c)
   }
 }
 function pine(x,y,h,snow){
   const dark=snow?'#102449':'#123444'
   box(x-2,y-h,4,h,dark)
   for(let i=0;i<4;i++){
     const top=y-h+i*h*.18
     for(let j=0;j<h*.38;j++){
       const w=Math.floor(j*(.39+i*.09))
       box(x-w,top+j,w*2+1,1,dark)
       box(x-w,top+j,w+1,1,snow?'#205184':'#20605b')
       if(snow&&j<h*.21)box(x-w,top+j,2*w+1,1,'#98dfff')
     }
   }
 }
 function floor(base,shade,light){
   box(0,114,480,30,base)
   for(let y=114;y<144;y++){
     const pitch=30+(y-114)*.75
     for(let i=-9;i<=9;i++)box(240+pitch*(i+.5),y,1,1,shade)
     for(let i=0;i<14;i++)box(rand(480),y,1+rand(12),1,rand(2)?light:shade)
   }
   for(const y of [114,119,128,142]){
     box(0,y,480,1,shade);box(0,y+1,480,1,light)
   }
 }
 if(theme==='winter'){
   sky(['#0b1740','#142659','#193c7a','#235799','#427cc0','#70a6d3','#afd8ea','#d5f6ff'])
   for(let i=0;i<140;i++)box(rand(480),rand(72),1,1,'#c3faff')
   disc(98,43,16,'#97daff');disc(98,42,14,'#fffbe2')
   peaks(79,11,'#37548a')
   for(let x=0;x<480;x+=11)pine(x,106,20+rand(36),true)
   const snow='#eefbff',gold='#ffd150'
   for(const x of [12,73,128,300,361,420]){
     const y=81+rand(12)
     box(x,y-24,5,22,'#502948')
     box(x-1,y-25,7,3,snow)
     box(x-5,y,54,110-y,'#472850')
     for(let j=0;j<24;j++){
       box(x-10+j,y-j,64-2*j,1,'#943760')
       box(x-10+j,y-j-3,4,5,snow);box(x+50-j,y-j-3,4,5,snow)
     }
     for(let j=0;j<3;j++){
       box(x+1+j*16,y+3,10,12,'#e87544')
       box(x+2+j*16,y+4,8,9,'#ffdf82')
       box(x+5+j*16,y+4,1,10,'#833658')
       box(x+1+j*16,y+8,10,1,'#833658')
     }
   }
   for(let x=0;x<480;x++)box(x,105+3*Math.sin(x/20),1,12,snow)
   for(const x of [4,65,411,477])pine(x,113,73+rand(27),true)
   for(let x=0;x<480;x++){
     const y=24+Math.abs(Math.sin(x*Math.PI/120))*21
     box(x,y,1,1,'#091d41')
     if(x%8===0)box(x,y+1,2,3,['#ff5881','#fff077','#43ffda'][x/8%3])
   }
   box(235,94,10,16,'#703b45')
   for(let i=0;i<4;i++){
     const y=33+i*13,h=21+3*i
     for(let j=0;j<h;j++){
       const w=Math.floor(j*(.68+.17*i))
       box(240-w,y+j,w*2+1,1,'#062d48')
       box(240-w,y+j,w+2,1,'#087369')
       for(let k=0;k<w*2;k+=6)box(240-w+k,y+j,3,1,'#148766')
     }
     const radius=Math.floor((h-3)*(.68+.17*i))
     for(let dx=-radius;dx<=radius;dx++){
       const band=y+h-5-4*Math.abs(dx)/radius
       box(240+dx,band,1,1,gold)
       if(dx%7===0)disc(240+dx,band-2,1,['#ff466a','#fff690','#4dfbff'][(dx/7+9)%3])
       box(240+dx,y+h-2+Math.cos(dx/2),1,2,snow)
     }
   }
   for(let i=-7;i<=7;i++){
     const w=Math.max(0,Math.round(6/(Math.abs(i)+1)-.4))
     box(240-w,33+i,2*w+1,1,gold)
   }
   disc(240,33,2,'#fffbd2')
   for(const [x,c] of [[208,'#ee3b59'],[221,'#9a3ed0'],[250,'#d32153'],[263,'#2775d8']]){
     const y=100+rand(6)
     box(x,y,12,113-y,c);box(x-1,y,14,2,gold);box(x+5,y-2,2,115-y,gold)
   }
   floor('#8bbcec','#6196d3','#c2eeff')
 }else if(theme==='temple'){
   sky(['#163464','#1d5475','#2d798c','#4ba39b','#80c8ad','#9ce2b3','#d6f1ba','#fff49c'])
   disc(241,51,24,'#fff5bd')
   peaks(73,12,'#5daf97');peaks(88,13,'#32797a')
   for(let x=0;x<480;x+=12)pine(x,111,19+rand(42),false)
   for(let i=0;i<32;i++)box(rand(480),75+rand(32),12+rand(100),1,'#a6f6c477')
   for(const x of [193,278]){
     box(x,42,10,73,'#62233c');box(x,48,6,58,'#e24932');box(x,48,2,56,'#ff9261')
     box(x-3,104,16,10,'#18314a')
   }
   box(180,57,121,5,'#9c2836');box(180,57,121,2,'#ff6935')
   for(let i=-75;i<=75;i++){
     const y=41-Math.floor((i/29)**2)
     box(240+i,y,1,6,'#162540');box(240+i,y+5,1,4,'#c33430')
     box(240+i,y+5,1,1,'#ff8850')
   }
   box(235,48,11,17,'#ffbe55');box(237,49,7,14,'#243047')
   const lanterns=[]
   for(const x of [0,44,87,390,430,477]){
     box(x-6,0,12,113,'#101e38')
     for(let i=0;i<55;i++){
       const X=x+rand(90)-45,y=rand(40)
       disc(X,y,6+rand(9),['#123949','#18544c','#299561'][rand(3)])
     }
     lanterns.push([x,40+rand(20)])
   }
   for(const [anchor,height] of lanterns){
     const length=height-12
     const angle=.21*Math.sin(time*11/Math.sqrt(length)+anchor*.08)+.04*Math.sin(time*3)
     const x=anchor+Math.round(length*Math.sin(angle)), y=12+Math.round(length*Math.cos(angle))
     for(let j=12;j<y;j++)box(anchor+(j-12)*Math.tan(angle),j,1,1,'#20233a')
     box(x-3,y-3,7,16,'#401c36')
     disc(x,y+4,7,'#ee392b');disc(x,y+4,5,'#ff8625');disc(x,y+4,3,'#ffdf6b')
     box(x-1,y,2,8,'#fffaa8')
     box(x+Math.sin(angle)*5,y+13,2,5,'#ea4425')
   }
   box(0,101,480,3,'#572539');box(0,101,480,1,'#ff603d')
   for(let x=0;x<480;x+=24)box(x,99,5,16,'#572539')
   floor('#607b7b','#304757','#8aa48a')
   for(let i=0;i<32;i++){
     const speed=6+rand(50)/10
     const t=(time/speed+rand(100)/100)%1
     const sway=time*1.8+i*2.5
     const x=rand(480)+25*t+12*Math.sin(sway)
     const y=12+105*t+3*Math.sin(sway*2)
     const color=['#ffac32','#ef5932','#ffdf67','#b4da41'][i%4]
     const tilt=Math.round(Math.sin(sway*1.5))
     box(x-1,y,3,1,color);box(x,y+tilt,2,1,color)
     box(x+2,y+tilt,1,1,'#fff3a1')
   }
 }else{
   sky(['#281334','#52173b','#842048','#bf3244','#ed513c','#ff8137','#ffb946','#ffe870'])
   peaks(72,16,'#9c2e44')
   for(let y=0;y<45;y++)disc(242+Math.round(12*Math.sin(y/14)),y,20-Math.floor(y/3),'#66203d')
   for(let j=0;j<70;j++){
     const w=20+j*1.45+rand(4)
     box(240-w,43+j,2*w,1,'#411934')
     box(240-w,43+j,w*.5,1,'#662039')
   }
   for(let i=-2;i<=2;i++){
     let x=240+i*8
     for(let j=0;j<63;j++){
       x+=rand(3)-1+i*.54
       const wave=Math.sin((j-time*(12+i))*.46+i*2)
       box(x-2,43+j,6,1,'#f63b21')
       box(x-1+wave,43+j,3,1,wave>.55?'#fff27c':'#ffae25')
     }
   }
   box(217,42,46,3,'#ffcb37')
   box(0,94,480,20,'#ff4b1a')
   for(let i=0;i<300;i++){
     const start=rand(480),y=95+rand(18)
     const drift=Math.floor(time*(8+y%7))
     const x=(start+drift)%240
     box(start<240?240-x:240+x,y,2+rand(16),1,rand(2)?'#ffae22':'#fff17a')
   }
   for(let x=0;x<480;x+=11){
     const y=112-Math.max(0,Math.abs(x-240)-131)*(.22+rand(70)/100)
     box(x,y,12,116-y,'#200f2d');box(x,y,3,115-y,'#70203c');box(x,y,12,2,'#ff6531')
   }
   for(let i=0;i<90;i++){
     const t=(rand(100)/100+time/(2+rand(4)))%1
     const vent=i%3===0
     const x=(vent?220+rand(40):rand(480))+t*(rand(68)-34)+3*Math.sin(time*3+i)
     const y=(vent?43:109)-(vent?45:105)*t
     box(x,y,1,1+rand(2),t<.3?'#fff6ad':t<.7?'#ffb327':'#ff542b')
   }
   floor('#48223a','#21172e','#93403e')
   for(let x=0;x<480;x+=64){
     let u=x
     for(let y=114;y<144;y++){
       u+=rand(7)-3
       box(u-1,y,4,1,'#ee4320');box(u,y,1,1,'#ffcf39')
     }
   }
 }
 if(!target)return canvas.toDataURL()
}
