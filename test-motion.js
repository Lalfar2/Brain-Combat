const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function verify(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH})
 try{
 const page=await browser.newPage({viewport:{width:1344,height:2304}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('dist/BrainCombat.html').href)
 const counts=await page.evaluate(()=>{
   const counts=[]
   for(let i=0;i<names.length;i++)for(const [action,frames] of Object.entries(poses)){
     const distinct=new Set(frames.map((_,j)=>spriteFrame(i,action,j)))
     counts.push(distinct.size)
   }
   screen('<div style="display:grid;grid-template-columns:repeat(6,224px);background:#343858"></div>')
   for(let i=0;i<names.length;i++)for(const [a,n] of [['idle',2],['punch',1],['punch',3],['hurt',1],['win',4],['lose',5]]){
     const img=new Image()
     img.src=spriteFrame(i,a,n)
     app.firstChild.append(img)
   }
   return counts
 })
 assert.equal(counts.length,60)
 assert.ok(counts.every(n=>n>=5))
 await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
 await page.screenshot({path:'poses.png'})
 await page.screenshot({path:'fantasy-poses.png',clip:{x:0,y:1536,width:1344,height:768}})
 assert.deepEqual(errors,[])
 console.log('All 60 sequences rendered')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
