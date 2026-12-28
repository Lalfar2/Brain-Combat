function winterArt(i,p) {
  const canvas=document.createElement('canvas')
  canvas.width=p?224:128;canvas.height=p?192:128
  const g=canvas.getContext('2d')
  if(p)g.translate(48,56)
  const {x:dx,y:dy,hx,hy,fx,fy,nx,ny,wind}=p||rest
  const k='#160f2c',d='#342947',w='#fff9e4',ice='#bddff7',gold='#ffc34d'
  const [hi,mid,lo]=[
    ['#ff9472','#ed3545','#932343'],['#9bffff','#27c1f3','#3250ae'],
    ['#affffd','#13b8b1','#255083'],['#ffa287','#e84440','#922345']
  ][i]
  const snow=i===2,deer=i===3,maiden=i===1
  function rect(x,y,b,h,c){g.fillStyle=c;g.fillRect(x,y,b,h)}
  function oval(x,y,r,s,c){
    for(let j=-s;j<=s;j++){
      const a=Math.round(r*Math.sqrt(1-(j/(s+.35))**2))
      rect(x-a,y+j,2*a+1,1,c)
    }
  }
  function line(x,y,u,v,r,c){
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
    for(let j=0;j<=n;j++)oval(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),r,r,c)
  }
  function ball(x,y,r,s,shade,color){
    oval(x,y,r,s,k)
    oval(x,y,r-3,s-3,shade)
    oval(x+1,y-2,r-5,s-5,color)
  }
  function glove(x,y){
    ball(x,y,16,17,lo,mid)
    oval(x+2,y-7,9,5,hi)
    rect(x+3,y-11,6,3,w)
    oval(x+8,y+6,8,7,k)
    oval(x+8,y+5,6,5,lo)
    oval(x+9,y+4,5,3,mid)
    rect(x-11,y+10,17,3,gold)
  }
  // Wide stance with turned-up boots.
  for(const [x,f] of [[31,52],[89,74]]){
    line(f+dx,84+dy,x,109,12,k)
    line(f+dx,84+dy,x,109,9,d)
    line(f+dx,82+dy,x,102,5,lo)
    ball(x+5,114,19,10,d,'#594565')
    rect(x-9,104,19,6,ice)
    rect(x-5,104,15,4,w)
    rect(x+9,111,8,3,hi)
    rect(x-8,119,27,2,k)
  }
  g.translate(dx,dy)
  const ex=Math.round((74+fx)/2)
  const ey=Math.round((65+fy)/2)+Math.max(0,20-Math.round(Math.abs(fx-110)*.6+Math.abs(fy-44)*.45))
  line(71,65,ex,ey,13,k)
  line(ex,ey,fx,fy,12,k)
  line(71,65,ex,ey,10,lo)
  line(ex,ey,fx,fy,9,mid)
  ball(Math.round((ex+fx)/2),Math.round((ey+fy)/2),12,9,ice,w)
  glove(fx,fy)
  if(maiden){
    for(let j=0;j<6;j++)ball(38-j*5+Math.round(wind*j/6),35+j*7,10,10,'#ce6b3c',gold)
    ball(11+wind,78,9,8,lo,mid)
  }
  if(deer)ball(30,83,13,9,'#b65a39',w)
  ball(60,76,31,28,snow?ice:deer?'#8b4030':lo,snow?w:deer?'#cd6938':mid)
  if(i<2){
    rect(63,63,8,33,w)
    rect(35,82,51,9,d)
    rect(58,81,15,11,gold)
    rect(62,84,7,5,k)
    rect(43,94,35,4,ice)
  }else{
    if(deer)oval(66,81,15,15,'#ffca85')
    for(const y of [76,88])oval(67,y,3,3,k)
  }
  if(snow||deer){
    line(51,59,15,44+wind,8,k)
    line(51,59,15,44+wind,5,mid)
    rect(17,41+wind,4,10,gold)
    ball(62,59,28,12,lo,mid)
    rect(62,60,13,4,hi)
  }
  g.save()
  g.translate(hx,hy)
  if(deer){
    for(const c of [k,gold]){
      const r=c===k?5:2
      for(const s of [-1,1]){
        line(60+s*13,27,60+s*28,13,r,c)
        line(60+s*28,13,60+s*29,6,r,c)
        line(60+s*22,18,60+s*21,9,r,c)
        line(60+s*27,15,60+s*37,11,r,c)
      }
    }
    ball(37,28,16,9,'#a84834','#ffab70')
    ball(85,26,12,8,'#a84834','#ffab70')
  }
  ball(63,39,27,24,snow?ice:deer?'#873932':'#db784e',snow?w:deer?'#df8447':'#ffca8e')
  if(!i) {
    ball(60,54,23,20,ice,w)
    oval(68,50,10,4,d)
    oval(58,46,10,5,w)
    oval(77,46,9,5,w)
    oval(69,44,6,4,'#f58668')
  }
  if(maiden){
    oval(46,34,7,16,gold)
    rect(64,49,12,3,k)
    rect(74,47,4,3,k)
  }
  if(deer){
    ball(79,50,17,11,'#df884d','#ffe1aa')
    ball(90,45,10,9,lo,mid)
    rect(89,40,5,3,w)
  }
  if(snow){
    for(let j=0;j<5;j++)rect(58+j*5,52-Math.abs(j-2)*2,3,3,k)
    for(let j=0;j<20;j++){
      const h=5-Math.floor(j/4)
      rect(72+j,44-h,1,h*2,k)
      if(j<17)rect(73+j,45-h,1,h*2-2,'#ff8b2e')
    }
  }
  for(const x of [58,78]){
    if(p?.closed){rect(x-4,38,9,2,k);continue}
    oval(x,37,4,5,k)
    rect(x+1,34,2,3,w)
    line(x-5,x===58?29:33,x+5,x===58?33:29,2,k)
  }
  if(snow){
    rect(43,3,36,22,k)
    rect(46,6,30,15,d)
    rect(46,15,30,6,mid)
    rect(35,21,53,5,k)
    rect(51,6,4,9,'#65597c')
  } else if(!deer){
    ball(60,15,24,13,lo,mid)
    if(!maiden){
      line(48,12,29,21,9,k)
      line(48,12,29,21,6,mid)
      ball(27,23,10,10,ice,w)
    }
    ball(61,21,28,7,ice,w)
    if(maiden){
      for(const x of [46,58,70]){
        rect(x,9,3,11,w)
        rect(x-4,13,11,3,w)
      }
      oval(66,23,5,5,gold)
      oval(66,23,3,3,lo)
    }
  }
  g.restore()
  line(42,69,50+nx,66+ny,14,k)
  line(42,69,50+nx,66+ny,11,mid)
  ball(42+nx,78+ny,14,11,ice,w)
  glove(50+nx,66+ny)
  return p?canvas:canvas.toDataURL('image/png')
}
