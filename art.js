function arenaArt(time=0, target) {
  const canvas = target || document.createElement('canvas');
  if(!target){canvas.width = 480;canvas.height = 144;}
  const ctx = canvas.getContext('2d');
  let seed = 908;
  const rnd = n => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n);
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const night = '#211839', ink = '#36204e', plum = '#633267';
  const pink = '#ff628b', gold = '#ffd78e', cyan = '#68e7de';
  const sky = ['#9961a8','#c06ba5','#e27ca0','#f78c93','#ff9b8b','#ffac8a','#ffbb8b','#ffca93','#ffd398'];
  sky.forEach((c, i) => box(0, i*12, 480, 12, c));
  for (let i=0; i<37; i++) {
    const start=rnd(480), y=rnd(59), w=rnd(54)+9;
    const x=(start+64+Math.floor(time*(3+y/10)))%544-64;
    box(x,y,w,1,'#ffcb9c');
    box(x+7,y-2,w>>1,2,'#ffac9c');
    box(x+12,y-3,w>>2,1,'#ffac9c');
  }
  for (let y=-35; y<=35; y++) {
    if (y>0 && y%7 < 1+Math.floor(y/10)) continue;
    const r=Math.round(Math.sqrt(1225-y*y));
    box(240-r,51+y,2*r+1,1,y<0?'#fff4bf':'#ffe59c');
  }
  for (let x=0; x<480; x+=2) {
    const y=68+Math.round(5*Math.sin(x/21)+3*Math.cos(x/8))+rnd(2);
    box(x,y,2,40,'#d27a93');
  }
  for (const [base,wall,edge,light] of [[66,'#ac6090','#cc7598','#ffc596'],[80,'#774883','#995085','#ffa089'],[96,'#4d326a','#633c77','#f18197']]) {
    for (let x=-4; x<480;) {
      const w=8+rnd(17), y=base+rnd(22)-Math.floor(Math.abs(x-240)/12);
      box(x,y,w,115-y,wall);
      box(x,y,3,115-y,edge);
      box(x+3,y-3,w>>1,3,wall);
      if (rnd(3)===0) {
        box(x+5,y-12,1,10,wall);
        box(x+5,y-13,1,1,pink);
      }
      for(let a=x+5;a<x+w-2;a+=4)
        for(let b=y+3;b<113;b+=5)
          if(rnd(4)===0) box(a,b,2,2,light);
      x+=w+1;
    }
  }
  for (const side of [1,-1]) {
    ctx.save();
    if(side<0) { ctx.translate(480,0); ctx.scale(-1,1); }
    for (let i=0;i<142;i++) {
      const y=16+Math.round(i*.23+9*Math.sin(i/45));
      box(i,y,1,1,ink);
      if(i%15===0) box(i,y+1,2,3,gold);
    }
    box(139,28,3,84,ink);
    box(132,35,17,2,ink);
    for(let j=0;j<3;j++) {
      const y=36+j*30, w=33+j*12;
      box(0,y,w,36,ink);
      box(0,y+7,w,10,'#fd886c');
      for(let x=0;x<w;x+=5) box(x,y+6,2,12,night);
      box(0,y+11,w,1,plum);
      for(let x=0;x<w+16;x++) {
        const top=y-26+Math.floor(26*Math.sqrt(x/(w+16)))-Math.max(0,x-w-8);
        box(x,top,1,y+3-top,night);
        box(x,top,1,2,'#a35482');
        if(x%4===0) box(x,top+2,1,Math.max(1,y-top-2),plum);
        box(x,y+1-Math.max(0,x-w-8),1,2,pink);
      }
    }
    box(75,31,4,82,night);
    box(53,44,28,3,night);
    box(53,77,28,3,night);
    box(57,33,18,56,night);
    const beat=Math.floor(time*2+(side===1?0:2))%8;
    const neon=beat===7?plum:side===1?cyan:pink;
    box(59,35,14,52,neon);
    box(60,36,12,50,ink);
    // Three luminous pixel chevrons pointing into the arena.
    for(let y=42;y<83;y+=15){
      const light=beat%4===(y-42)/15?'#fff5c9':neon;
      for(let i=0;i<6;i++) {
        box(62+i,y+i,3,2,light);
        box(62+i,y+10-i,3,2,light);
      }
    }
    for(let x=0;x<100;x+=17) {
      box(x,94,1,12,night);
      box(x-3,98,7,9,pink);
      box(x-2,97,5,11,'#ff9969');
      box(x,99,2,7,gold);
      box(x-2,108,5,2,night);
    }
    ctx.restore();
  }
  box(0,109,480,7,night);
  box(0,109,480,2,'#ff9e8e');
  box(0,111,480,1,plum);
  for(let x=0;x<480;x+=32) box(x,109,2,6,ink);
  box(0,116,480,28,'#463263');
  for(let y=116;y<144;y++) {
    const pitch=26+(y-116)*.85;
    for(let i=-10;i<=10;i++) {
      const x=Math.round(240+pitch*(i+.5));
      box(x,y,2,1,night);
      box(x+2,y,1,1,'#75507e');
    }
    for(let i=0;i<5;i++) box(240+rnd(98)-49,y,rnd(14)+1,1,'#ad60804a');
  }
  for(const y of [116,121,129,141]) {
    box(0,y,480,1,night);
    box(0,y+1,480,1,'#82517f');
  }
  if(!target)return canvas.toDataURL();
}
