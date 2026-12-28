// Original 5×7 bitmaps, one hex byte per row.
const shapes={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',
 Б:'1f10101e11111e',Г:'1f101010101010',Д:'0e0a0a0a0a1f11',Ё:'0a001f101e101f',
 Ж:'1515150e151515',З:'1e01010e01011e',И:'11111315191111',Й:'0a041113151911',
 Л:'0f090909090911',П:'1f111111111111',У:'1111110f01011e',Ф:'040e1515150e04',
 Ц:'12121212121f01',Ч:'1111110f010101',Ш:'1515151515151f',Щ:'15151515151f01',
 Ъ:'1810080e09090e',Ы:'1111111d15151d',Ь:'1010101e11111e',Э:'1e01010f01011e',
 Ю:'1215151d151512',Я:'0f11110f050911',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',
 4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',
 8:'0e11110e11110e',9:'0e11110f01010e',
 '!':'04040404040004','?':'0e110102040004','.':'00000000000004',',':'00000000000408',
 ':':'00000400000400','+':'0004041f040400','-':'0000001f000000','=':'00001f001f0000',
 '×':'00110a040a1100','/':'01010204081010',' ':'00000000000000'
}
Array.from('АВЕКМНОРСТХ').forEach((ch,i)=>shapes[ch]=shapes['ABEKMHOPCTX'[i]])
// Keep case visible in spelling questions. Rows below the seventh are descenders.
Object.assign(shapes,{
 a:'00000e010f110f',b:'10101e1111111e',c:'00000f1010100f',d:'01010f1111110f',
 e:'00000e111f100e',f:'0609081c080808',g:'00000f11110f011e',h:'10101e11111111',
 i:'04000c0404040e',j:'020006020202120c',k:'10101214181412',l:'0c04040404040e',
 m:'00001a15151515',n:'00001e11111111',o:'00000e1111110e',p:'00001e11111e1010',
 q:'00000f11110f0101',r:'00001619101010',s:'00000f100e011e',t:'08081c08080906',
 u:'0000111111110f',v:'00001111110a04',w:'0000111115150a',x:'0000110a040a11',
 y:'00001111110f011e',z:'00001f0204081f',
 б:'031c101e11110e',в:'00001e111e111e',г:'00001f10101010',д:'00000e0a0a0a1f11',
 ё:'0a000e111f100e',ж:'000015150e1515',з:'00001e0106011e',и:'00001113151911',
 й:'0a041113151911',к:'000011121c1211',л:'00000709090911',м:'0000111b151111',
 н:'000011111f1111',п:'00001f11111111',т:'00001f04040404',ф:'04040e15150e0404',
 ц:'0000121212121f01',ч:'000011110f0101',ш:'0000151515151f',щ:'0000151515151f01',
 ъ:'000018080e090e',ы:'000011111d151d',ь:'000010101e111e',э:'00001e0107011e',
 ю:'000012151d1512',я:'00000f110f0911'
})
Array.from('аеорсух').forEach((ch,i)=>shapes[ch]=shapes['aeopcyx'[i]])
// TrueType outlines use clockwise horizontal runs.
const join=Buffer.concat
function words(...values){
 const b=Buffer.alloc(2*values.length)
 values.forEach((v,i)=>b.writeUInt16BE(v&65535,2*i))
 return b
}
const long=n=>words(n>>>16,n)
const pad=b=>join([b,Buffer.alloc((4-b.length%4)%4)])
function sum(b){
 let n=0
 for(let i=0;i<b.length;i+=4)n=(n+b.readUInt32BE(i))>>>0
 return n
}
function glyph(bits,unit){
 const pts=[]
 bits.match(/../g).forEach((hex,row)=>{
   const filled=x=>x<5&&(parseInt(hex,16)&(16>>x))
   for(let x=0;x<5;x++){
     if(!filled(x))continue
     const start=x*unit
     while(filled(x+1))x++
     const end=(x+1)*unit,y=(6-row)*unit
     pts.push([start,y],[start,y+unit],[end,y+unit],[end,y])
   }
 })
 if(!pts.length)return Buffer.alloc(0)
 const count=pts.length/4
 const axis=i=>pts.map(p=>p[i])
 const deltas=i=>words(...pts.map((p,j)=>p[i]-(j?pts[j-1][i]:0)))
 return pad(join([words(count,Math.min(...axis(0)),Math.min(...axis(1)),Math.max(...axis(0)),Math.max(...axis(1))),
   words(...Array.from({length:count},(_,i)=>4*i+3),0),Buffer.alloc(pts.length,1),deltas(0),deltas(1)]))
}
module.exports=function pixelFont(){
 const chars=Object.keys(shapes).sort()
 const codes=chars.map(c=>c.charCodeAt(0))
 const glyphs=[Buffer.alloc(0),...chars.map(c=>glyph(shapes[c],100))]
 const n=glyphs.length,offsets=[0]
 glyphs.forEach(b=>offsets.push(offsets.at(-1)+b.length))
 const v=long(65536),zero=Buffer.alloc
 const power=n=>2**Math.floor(Math.log2(n))
 const seg=power(n)
 const cmap=words(4,16+8*n,0,2*n,2*seg,Math.log2(seg),2*(n-seg),
   ...codes,65535,0,...codes,65535,...codes.map((c,i)=>i+1-c),1,...Array(n).fill(0))
 const names=['BC Pixel','Regular','BCPixel-Regular','BC Pixel','Version 1.0','BCPixel-Regular']
 const strings=names.map(s=>Buffer.from(s,'utf16le').swap16())
 let pos=0
 const records=strings.map((s,i)=>{const r=words(3,1,1033,i+1,s.length,pos);pos+=s.length;return r})
 const tables={
   head:join([v,v,long(0),long(0x5f0f3cf5),words(3,1000),zero(16),words(0,-100,500,700,0,8,2,1,0)]),
   hhea:join([v,words(850,-150,100,600,0,0,500,1,0,0,0,0,0,0,0,n)]),
   maxp:join([v,words(n,140,35,0,0,1,0,0,0,0,0,0,0,0)]),
   hmtx:words(600,0,...chars.flatMap((c,i)=>[c===' '?350:600,glyphs[i+1].length?glyphs[i+1].readUInt16BE(2):0])),
   cmap:join([words(0,1,3,1),long(12),cmap]),
   glyf:join(glyphs),loca:join(offsets.map(long)),
   name:join([words(0,6,78),...records,...strings]),
   post:join([long(0x30000),zero(28)]),
   'OS/2':join([words(0,550,400,5,0,650,600,0,100,650,600,0,350,50,300,0),zero(10),
     long(513),zero(12),Buffer.from('BCPX'),words(64,32,codes.at(-1),850,-150,100,850,150)])
 }
 const keys=Object.keys(tables).sort(),m=keys.length
 let offset=12+16*m,adjust
 const dirs=keys.map(k=>{
   const b=tables[k]
   if(k==='head')adjust=offset+8
   const record=join([Buffer.from(k),long(sum(pad(b))),long(offset),long(b.length)])
   offset+=pad(b).length
   return record
 })
 const out=join([v,words(m,16*power(m),Math.log2(power(m)),16*(m-power(m))),...dirs,...keys.map(k=>pad(tables[k]))])
 out.writeUInt32BE((0xb1b0afba-sum(out))>>>0,adjust)
 return out.toString('base64')
}
