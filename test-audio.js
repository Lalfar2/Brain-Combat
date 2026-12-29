const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function verify(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH})
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(4000)
 await page.addInitScript(()=>{
   window.clips=[]
   window.tracks=new Set()
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.loop)tracks.add(this.buffer.getChannelData(0).slice(2205,2305).join(','))
     clips.push({loop:this.loop,duration:this.buffer.duration,rate:this.playbackRate.value,delay:(args[0]||0)-this.context.currentTime})
     window.audioCtx=this.context
     return start.apply(this,args)
   }
 })
 await page.goto(pathToFileURL('dist/BrainCombat.html').href)
 const click=s=>page.locator(s).click()
 await click('#sound')
 await page.locator('[data-bus=music]').fill('20')
 await click('#closeSound')
 await page.reload()
 await click('#sound')
 assert.equal(await page.inputValue('[data-bus=music]'),'20')
 await click('#closeSound')
 await click('#play');await click('#hero0');await click('#hero2')
 for(let i=0;i<5;i++){
   await click('#stage'+i)
   await page.waitForFunction(n=>clips.filter(x=>x.loop).length>=n,i+1)
 }
 assert.ok(await page.evaluate(()=>clips.filter(c=>c.loop).every(c=>Math.abs(c.duration-32)<.1)))
 assert.equal(await page.evaluate(()=>tracks.size),5)
 await click('#start')
 await page.waitForSelector('.answers button',{timeout:5000})
 await click('#pause')
 await page.waitForFunction(()=>audioCtx.state==='suspended')
 await page.screenshot({path:'test-output/sound.png'})
 await click('#resume')
 await page.waitForFunction(()=>audioCtx.state==='running')
 await page.evaluate(async()=>{
   clips.length=0
   gameSound.response(0,-1,0,false)
   gameSound.response(1,0,0,false)
   gameSound.response(1,19,3,false)
   gameSound.response(0,3,3,true)
 })
 await page.waitForFunction(()=>clips.length===9)
 const cues=await page.evaluate(()=>clips)
 assert.equal(cues.filter(c=>Math.abs(c.delay-.18)<.02).length,2)
 assert.equal(new Set(cues.map(c=>c.duration)).size,6)
 assert.deepEqual(errors,[])
 console.log('Five distinct music loops and six cues decoded. Volume, pause, resume and strike timing passed.')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
