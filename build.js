const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const data=require('./game').validate(JSON.parse(read('demo.json')))
const assets={}
for(const key of [0,1,2,3,4,'hit','correct','wrong','combo','lose','victory']){
  const suffix=typeof key==='number'?'mp3':'wav'
  assets[key]=fs.readFileSync(`audio/${key}.${suffix}`).toString('base64')
}
const sound=read('sound.js').replace('/*SOUND_BANK*/',()=>JSON.stringify(assets))
const page=read('index.html').replace('/*CSS*/',()=>read('style.css').replace('PIXEL_FONT',require('./pixel')()))
  .replace('LESSON',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
  .replace('/*ENGINE*/',()=>read('game.js')).replace('/*UI*/',()=>[sound,...['art.js','arenas.js','fighters.js','winter.js','fantasy.js','motion.js','ui.js'].map(read)].join('\n'))
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/BrainCombat.html',page)
