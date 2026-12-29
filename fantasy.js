function fantasyArt(i,p,action='idle',index=0){
  const canvas=document.createElement('canvas')
  canvas.width=p?224:128
  canvas.height=p?192:128
  const g=canvas.getContext('2d')
  if(p)g.translate(48,56)
  const {x,y,hx,hy,fx,fy,nx,ny,wind,closed}=p||rest
  const knight=i===0,mage=i===1,archer=i===2,dragon=i===3
  const fallen=action==='lose',strike=action==='punch',cheer=action==='win'&&index>=3
  const power=strike?[0,0,1,3,4,3,1,0,0][index]:0
  const K='#191331',W='#fffbe5',G='#ffba32',Y='#fff584',C='#55fafa',B='#3376de'
  const [dark,mid,light]=[
    ['#384879','#809ccc','#cdf2ff'],['#42227c','#843ae2','#d48bff'],
    ['#10505a','#09976b','#83ed84'],['#8b1946','#ed3541','#ff8860']
  ][i]
  function box(x,y,w,h,c){
    g.fillStyle=c
    g.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function line(c,r,x,y,u,v){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))))
    for(let j=0;j<=n;j++)box(x+(u-x)*j/n-r,y+(v-y)*j/n-r,2*r+1,2*r+1,c)
  }
  // Integer scanlines keep diagonal edges crisp on a transparent canvas.
  function poly(c,...a){
    const ys=a.filter((_,j)=>j%2),end=Math.max(...ys)
    for(let row=Math.ceil(Math.min(...ys));row<end;row++){
      const cuts=[]
      for(let j=0,k=a.length-2;j<a.length;k=j,j+=2){
        if((a[j+1]>row)!==(a[k+1]>row))
          cuts.push(Math.round(a[j]+(row-a[j+1])*(a[k]-a[j])/(a[k+1]-a[j+1])))
      }
      cuts.sort((a,b)=>a-b)
      for(let j=0;j<cuts.length;j+=2)box(cuts[j],row,cuts[j+1]-cuts[j]+1,1,c)
    }
  }
  function shape(c,...a){
    for(let j=0,k=a.length-2;j<a.length;k=j,j+=2)line(K,2,a[k],a[k+1],a[j],a[j+1])
    poly(c,...a)
  }
  function gem(u,v,r,c){
    shape(c,u-r,v,u,v-r,u+r,v,u,v+r)
    box(u-2,v-3,3,3,W)
  }
  function limb(u,v,s,t,r,c){
    line(K,r+2,u,v,s,t)
    line(c,r,u,v,s,t)
    line(light,1,u,v-r+1,s,t-r+1)
  }
  function spark(u,v,c){
    box(u-4,v-1,9,3,c)
    box(u-1,v-5,3,11,c)
    box(u-1,v-1,3,3,W)
  }
  const X=58+x,H=64+x+hx+(fallen?5:0),T=35+y+hy+(fallen?5:0)
  const A=fx-8,F=fy+14,L=39+x+nx,M=69+y+ny
  if(dragon){
    const flap=wind+(fallen?24:cheer?-15:0)
    limb(X,87+y,18,99,8,dark)
    limb(18,99,8,78+wind,5,mid)
    shape(G,8,82+wind,2,66+wind,15,72+wind)
    shape(dark,X,74+y,24+x,17+flap,3+x,25+flap,7+x,68+flap,20+x,56+flap,27+x,78+flap)
    poly('#ff6433',X-6,71+y,25+x,27+flap,10+x,33+flap,11+x,59+flap,21+x,50+flap,30+x,70+flap)
    line(mid,3,X,72+y,24+x,20+flap)
    line(dark,2,24+x,23+flap,21+x,53+flap)
    shape(Y,20+x,22+flap,23+x,9+flap,29+x,22+flap)
  }else{
    const tip=99+wind+(fallen?13:0),cape=knight?'#d82149':mid
    shape(knight?'#851944':dark,X,48+y,30+x,53+y,5+x,tip,26+x,tip-5,19+x,tip+9,X,101)
    poly(cape,X-6,51+y,33+x,55+y,11+x,tip-4,30+x,tip-10,26+x,tip+2)
    line(knight?'#ff6958':light,1,33+x,58+y,17+x,tip-11)
    if(archer)for(let j=0;j<3;j++){
      const u=9+x+j*7,v=32+y-j*5
      line(K,2,u,v,X,82+y)
      line(G,1,u,v,X,82+y)
      shape('#ff653c',u,v,u+7,v+2,u+10,v+12,u+2,v+8)
    }
  }
  for(const side of [-1,1]){
    const foot=57+side*21
    limb(X+side*10,85+y,foot,112,8,dark)
    shape(dragon?mid:knight?mid:'#754033',foot-10,106,foot+9,106,foot+10,113,foot+17,117,foot+17,123,foot-10,123)
    box(foot-9,107,17,4,dragon?light:G)
    if(dragon)for(let j=0;j<3;j++)poly(Y,foot+j*6,122,foot+j*6+2,115,foot+j*6+6,122)
  }
  if(!dragon)limb(X+14,62+y,A,F,6,dark)
  const hem=mage?109:91+y
  shape(dark,X-21,55+y,X+17,51+y,X+24,hem,X-26,hem)
  poly(mid,X-14,56+y,X+15,55+y,X+19,hem-5,X-10,hem-5)
  if(dragon){
    poly(G,X+4,52+y,X+17,54+y,X+21,90+y,X-3,90+y)
    for(let j=0;j<4;j++)box(X+4-j,64+y+j*7,15,2,'#da582a')
    limb(X+17,64+y,X+32+nx,74+y+ny,5,mid)
  }else{
    if(archer)line('#753c2c',4,X-16,56+y,X+15,84+y)
    if(knight)poly(light,X-12,57+y,X+14,57+y,X+17,69+y,X+4,76+y,X-11,69+y)
    box(X-21,78+y,43,9,K)
    box(X-20,80+y,41,4,'#ac572c')
    gem(X+6,82+y,6,G)
    if(mage)box(X-24,103,47,4,G)
  }
  g.save()
  g.translate(H,T)
  if(knight){
    const tuft=wind+(fallen?12:0)
    shape('#de2042',-5,-19,-15,-29,-33,-29+tuft,-48,-10+tuft,-33,-15+tuft,-37,-5+tuft,-16,-17,-8,-10)
    line('#ff7752',2,-14,-26,-31,-25+tuft)
    shape(mid,-26,7,-23,-13,-12,-22,10,-22,23,-12,26,11,9,23,-19,18)
    poly(light,-16,-7,-10,-18,9,-18,20,-9,21,-5)
    shape(K,-13,-4,26,-6,27,5,-12,9)
    if(!closed)box(4,-1,18,4,C)
    shape(light,-10,8,27,4,23,17,9,23,-9,17)
    for(let j=0;j<4;j++)box(2+j*5,10-j,2,7,dark)
    box(-4,-21,6,17,G)
    gem(-17,2,6,G)
  }else if(dragon){
    shape(G,-11,-11,-36,-27,-29,-9,-13,1)
    shape(Y,11,-11,-3,-30,-5,-12)
    shape(mid,-24,-9,-4,-19,19,-13,25,0,42,0,45,13,33,19,-4,21,-29,10,-18,4,-34,-3)
    poly(light,-15,-10,-3,-15,17,-10,19,-6,0,-9)
    const jaw=power*3+(cheer?8:0)
    shape(G,2,14,40,15+jaw,34,22+jaw,8,23+jaw,-5,17)
    poly(K,0,10,43,11,40,17+jaw,9,16+jaw)
    for(let j=0;j<3;j++)poly(W,10+j*10,11,16+j*10,11,13+j*10,17)
    box(34,4,6,4,K)
    shape(K,-5,-8,16,-3,13,6,2,5)
    if(!closed){box(2,-2,11,6,Y);box(9,-2,3,6,K)}
    if(power){
      const r=power*4,t=165-H+power*2
      poly('#ff4016',39,16,56,13-r,53,15-r/2,t-10,9-r,t-14,14,t,17,t-21,20+r,58,22+r/2,62,25+r)
      poly(G,40,17,59,13-r/2,t-22,15-r/2,t-27,17,t-5,17,t-22,20+r/2,55,21+r/2)
      poly(Y,41,17,60,14,t-17,18,57,21)
    }
  }else{
    shape(mid,-29,13,-25,-12,-5,-28,15,-20,28,-4,24,17,3,24)
    shape(archer?'#ffae70':K,-13,2,6,-11,22,-3,23,14,7,21,-11,14)
    for(const u of [0,15]){
      box(u,3,5,closed?2:8,mage&&!closed?C:K)
      if(!closed)box(u,3,2,2,W)
    }
    if(mage){
      shape('#c4c8ff',-13,9,5,16,22,11,19,25,10,23,3,36,-9,24)
      poly(W,-9,14,5,18,15,15,4,29)
      shape(mid,-39,-2,-22,-13,-14,-29,-38,-26+wind,-12,-33,8,-29,21,-10,34,-3,12,0,-9,-5)
      line(G,2,-20,-12,19,-9)
      gem(4,-11,6,C)
    }else{
      poly(light,-23,-4,-7,-23,11,-18,-5,-15)
      shape('#f65c27',-19,-6,-30,-29,-17,-21,-13,-10)
      shape(dark,-15,12,8,16,24,12,18,24,-6,26)
      line(light,1,-11,15,7,19)
    }
  }
  g.restore()
  const draw=archer&&strike&&index<3
  const handX=draw?X-9-index*5:L,handY=draw?F:M
  limb(X-17,62+y,handX,handY,7,mid)
  if(knight){
    shape('#2445ac',L-18,M-14,L,M-20,L+18,M-14,L+15,M+9,L,M+24,L-15,M+9)
    poly(G,L-14,M-11,L,M-16,L+14,M-11,L+11,M+7,L,M+19,L-11,M+7)
    poly('#2245a6',L-11,M-9,L,M-12,L+11,M-9,L+8,M+6,L,M+14,L-8,M+6)
    gem(L,M,8,C)
    const dx=fallen?22:power?28:cheer?2:12,dy=fallen?21:power?[-12,-6,1,5][power-1]:-44
    const u=A+dx,v=F+dy,s=power?1:5,t=power?5:fallen?-4:1
    shape(light,A-s,F-t,u-s,v-t,u+dx/6,v+dy/6,u+s,v+t,A+s,F+t)
    line(W,1,A,F,u,v)
    line(K,4,A-s*2,F-t*2,A+s*2,F+t*2)
    line(G,2,A-s*2,F-t*2,A+s*2,F+t*2)
  }else if(mage){
    const base=Math.min(122,M+29)
    line(K,4,L-6,base,L+1,M-22)
    line(G,2,L-6,base,L+1,M-22)
    gem(L+2,M-25,8,C)
    const u=A+power*4,v=F-13,r=8+power*2
    if(power)line(B,5,A-7,v+6,u,v)
    gem(u,v,r,B)
    gem(u,v,r-4,C)
    if(!fallen){
      spark(u-r-4,v+wind,C)
      spark(u+4,v-r-5,Y)
    }
  }else if(archer){
    const back=A-17,pull=draw?handX:power?A-4:A-26
    for(const side of [-1,1]){
      const v=F+side*30
      line(W,0,back,v,pull,F)
      for(const [c,r] of [[K,4],['#cb612a',2],[G,1]]){
        line(c,r,back,v,A-3,F+side*19)
        line(c,r,A-3,F+side*19,A+3,F)
      }
    }
    if(!strike||index<6||index===8){
      const tip=power?Math.min(172,A+17+power*5):A+16
      const tail=power?tip-38:pull
      line(K,2,tail,F,tip-5,F)
      line(Y,0,tail,F,tip-5,F)
      shape(C,tip-9,F-5,tip,F,tip-9,F+5)
      box(tail,F-3,7,7,'#ff6433')
    }
  }else{
    for(let j=0;j<3;j++)poly(Y,L+j*5-5,M+5,L+j*5,M+4,L+j*5,M+13)
  }
  if(!dragon){
    shape(knight?mid:'#87482c',A-6,F-6,A+5,F-6,A+7,F+3,A+2,F+7,A-6,F+5)
    box(A-4,F-4,9,3,knight?W:G)
  }
  if(cheer){spark(X-30,wind-8,Y);spark(X+12,-18-wind,W)}
  return p?canvas:canvas.toDataURL()
}
