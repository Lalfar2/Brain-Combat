function fighterArt(i,p){
 const canvas=document.createElement('canvas')
 canvas.width=p?224:128;canvas.height=p?192:128
 const g=canvas.getContext('2d')
 if(p)g.translate(48,56)
 const {x,y,hx,hy,fx,fy,nx,ny,wind}=p||rest
 let layer='scarf'
 const [a,b,c]=[['#ffcf60','#ff5231','#a22137'],['#aeffff','#1bcafa','#2851a8'],['#d6ff82','#4ed999','#15705e'],['#ffc4fc','#bd76ff','#6726a8']][i]
 const k='#140f28',d='#302849',m='#53476a',w='#fff7db'
 // Fill spans between integer scanline intersections for hard pixel edges.
 function poly(color,...p){
   for(let j=0;j<p.length;j+=2){
     const u=p[j],v=p[j+1]
     const weight=layer==='legs'?Math.max(0,Math.min(1,(104-v)/28)):1
     p[j]+=Math.round(weight*x)
     p[j+1]+=Math.round(weight*y)
     if(layer==='scarf')p[j+1]+=Math.round(wind*(54-u)/53)
     if(layer==='head'){p[j]+=hx;p[j+1]+=hy}
     if(layer==='near'){
       const f=Math.min(1,Math.max(0,(u-35)/16))
       p[j]+=Math.round(f*nx);p[j+1]+=Math.round(f*ny)
     }
   }
   g.fillStyle=color
   for(let y=0;y<128;y++){
     let xs=[]
     for(let j=0;j<p.length;j+=2){
       let l=(j+2)%p.length
       if((p[j+1]>y)!=(p[l+1]>y))
         xs.push(Math.round(p[j]+(y-p[j+1])*(p[l]-p[j])/(p[l+1]-p[j+1])))
     }
     xs.sort((x,y)=>x-y)
     for(let j=0;j<xs.length;j+=2)g.fillRect(xs[j],y,xs[j+1]-xs[j],1)
   }
 }
 // Scarf, boots and bent legs
 poly(k,53,48,34,35,16,37,1,29,11,46,26,49,6,58,27,58,43,51,57,62)
 poly(b,49,48,31,38,15,40,7,36,14,43,36,45,17,55,30,54)
 layer='legs'
 poly(k,45,71,77,69,100,84,101,93,96,106,111,112,114,123,78,123,76,114,79,96,63,92,45,105,38,114,44,122,7,122,8,112,18,107,30,85)
 poly(d,47,75,76,73,96,86,93,100,80,99,83,93,63,87,39,104,25,101,35,85)
 poly(m,45,78,56,81,35,96,39,87,30,95,35,86)
 poly(m,71,77,87,80,96,88,87,86,91,91,82,89)
 poly(c,22,102,39,107,34,115,38,119,11,119,13,114,21,111)
 poly(b,23,102,38,107,34,111,20,106)
 poly(a,14,114,23,111,31,115,13,117)
 poly(c,82,99,95,97,92,107,108,115,110,120,81,120)
 poly(b,82,101,94,98,92,104,81,107)
 poly(a,96,110,107,115,103,117,90,112)
 // Raised guard
 layer='arm'
 const elbowX=Math.round((fx+80)/2)+3
 const elbowY=Math.round((fy+60)/2)+Math.max(0,20-Math.round(Math.abs(fx-110)*.6)-Math.round(Math.abs(fy-44)*.45))
 for(const [radius,color] of [[12,k],[9,c],[5,b]]){
   pixelLimb(g,74+x,60+y,elbowX+x,elbowY+y,radius,color)
   pixelLimb(g,elbowX+x,elbowY+y,fx+x,fy+y,radius,color)
 }
 g.save()
 g.translate(fx-110,fy-44)
 poly(k,97,37,106,29,119,31,125,43,119,54,110,58,97,53,94,45)
 poly(b,100,40,108,33,117,34,121,44,116,51,106,50)
 poly(a,102,40,108,34,116,35,118,39,109,38,104,44)
 poly(d,104,46,112,41,119,45,111,45,109,49)
 g.restore()
 // Jacket
 poly(k,39,48,56,43,77,43,88,57,84,71,79,82,43,81,39,68,31,62)
 poly(c,43,51,59,48,77,49,84,57,79,71,51,74,38,60)
 poly(b,45,51,56,49,70,70,48,66,36,58)
 poly(d,54,52,79,47,73,70)
 poly(a,79,51,83,56,75,69,71,69)
 poly(k,43,70,81,71,81,79,43,78)
 poly(a,62,72,71,72,71,77,62,77)
 // Helmet silhouette and distinct crests
 layer='head'
 const horns=[
 [44,33,33,16,49,20,45,3,65,15,76,2,81,23],
 [47,38,22,23,43,23,29,8,54,16,54,4,78,19],
 [48,35,31,27,33,12,45,9,57,20,75,17,86,7,97,14,96,29,83,37],
 [47,34,35,4,60,18,77,18,92,2,88,35]
 ][i]
 poly(k,...horns)
 poly(b,...horns.map((v,j)=>Math.round(v*.76+(j%2?6:15))))
 poly(k,42,25,54,16,76,16,88,25,90,40,81,52,67,57,48,50,41,39)
 poly(c,45,26,56,19,75,19,85,26,87,39,79,49,68,53,51,47,45,38)
 poly(b,46,27,57,20,74,20,84,27,85,32,53,36,47,40)
 poly(a,47,28,57,20,73,20,77,23,59,23,48,32)
 poly(k,53,32,86,29,87,40,75,46,57,42)
 if(p?.closed){
   poly(w,58,39,70,37,70,39,58,41)
   poly(w,76,37,83,38,83,40,76,39)
 }else{
   poly(w,58,34,71,37,70,40,62,39)
   poly(w,83,32,76,37,76,40,82,38)
 }
 poly(b,59,45,76,42,83,44,76,50,68,51)
 poly(a,47,42,57,48,72,54,61,56,49,50)
 // Foreground glove
 layer='near'
 poly(k,32,50,46,46,57,53,62,50,75,53,78,66,67,78,52,77,47,72,33,76,24,67)
 poly(c,34,53,45,49,54,56,46,68,33,72,28,65)
 poly(a,35,53,45,50,50,53,38,56,30,65)
 poly(b,50,62,61,54,72,56,74,65,65,74,54,73)
 poly(a,51,61,61,54,71,56,71,59,61,58,54,65)
 poly(c,53,68,58,70,71,63,65,73,55,73)
 poly(k,60,64,67,61,70,65,67,64,62,67)
 return p?canvas:canvas.toDataURL()
}
function titleArt(){
 const letters={B:'1e11111e11111e',R:'1e11111e141211',A:'0e11111f111111',I:'1f04040404041f',N:'11191915131311',C:'0f10101010100f',O:'0e11111111110e',M:'111b1515111111',T:'1f040404040404'}
 const el=document.createElement('canvas'),g=el.getContext('2d')
 el.width=76;el.height=38
 ;['BRAIN','COMBAT'].forEach((word,line)=>{
   for(const border of [2,0]) Array.from(word).forEach((ch,j)=>{
     letters[ch].match(/../g).forEach((hex,y)=>{
       for(let x=0;x<5;x++)if(parseInt(hex,16)&(16>>x)){
         g.fillStyle=border?'#210e35':(line?['#fff693','#ffe24a','#ffcb32','#ffac25','#ff8b28','#ff6020','#ef3629'][y]:y<4?'#fffbe2':'#94edf8')
         g.fillRect(3+6*(1-line)+12*j+2*x-border,2+19*line+2*y-border,2+2*border,2+2*border)
       }
     })
   })
 })
 return el.toDataURL()
}
