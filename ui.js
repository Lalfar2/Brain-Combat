const $=s=>document.querySelector(s), app=$('#app')
const original='<!doctype html>'+document.documentElement.outerHTML
let english=document.documentElement.lang==='en'
try{english=(localStorage.getItem('bc-language')||document.documentElement.lang)==='en'}catch{}
const tr=(ru,en)=>english?en:ru
const check=d=>validate(d,english)
const embedded=JSON.parse($('#lesson').textContent)
let data=check(embedded), heroes=[], roster, paused=false, phase='home', timer
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const button=(id,name,cls='')=>`<button id="${id}" class="${cls}">${name}</button>`
function on(id,fn){$('#'+id).onclick=fn}
function header(content=''){
 return `<header><div class="logo"><i></i>BRAIN <b>COMBAT</b></div><div class="row">${content}${button('sound',tr('♪ Звук','♪ Sound'))}${button('full',document.fullscreenElement?tr('Выйти из полного экрана','Exit fullscreen'):tr('⛶  На весь экран','⛶  Fullscreen'))}</div></header>`
}
function screen(html){
 cancelAnimationFrame(actorFrame)
 app.innerHTML=html
 animateStage()
 window.scrollTo(0,0)
 if($('#sound'))on('sound',()=>{
   gameSound.unlock()
   const el=modal(`<div class="result mixer"><h2>${tr('Звук','Sound')}</h2>${gameSound.controls()}${button('closeSound',tr('Готово','Done'),'primary')}</div>`)
   gameSound.bind(el)
   on('closeSound',()=>el.remove())
 })
 if($('#full'))on('full',async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()}catch{alert(tr('Используйте F11 для полного экрана','Press F11 for fullscreen'))}
 })
}
document.onfullscreenchange=()=>{if($('#full'))$('#full').textContent=document.fullscreenElement?tr('Выйти из полного экрана','Exit fullscreen'):tr('⛶  На весь экран','⛶  Fullscreen')}
const stages=[
 {name:['Закат над городом','Sunset City'],art:arenaArt(),draw:arenaArt},
 {name:['Новый год','New Year'],art:landscape('winter'),snow:true},
 {name:['Лесной храм','Forest Temple'],art:landscape('temple'),draw:landscape.bind(null,'temple')},
 {name:['Вулкан','Volcano'],art:landscape('volcano'),draw:landscape.bind(null,'volcano')},
 {name:['Логово дракона',"Dragon's Lair"],art:landscape('dragon'),draw:landscape.bind(null,'dragon')}
]
let stage=0
function backdrop(index){
 const location=stages[index]
 const flakes=location.snow?Array.from({length:96},(_,i)=>
   `<i style="left:${i*37%103}%;animation-duration:${4+i%6}s;animation-delay:-${i*1.37}s"></i>`).join(''):''
 const motion=location.draw?`<canvas class="scenery" data-stage="${index}" width="480" height="144" aria-hidden="true"></canvas>`:''
 return `<img class="land" alt="" src="${location.art}">${motion}${flakes}`
}
let sceneryFrame
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
reduceMotion.addEventListener('change',animateStage)
function animateStage(){
 cancelAnimationFrame(sceneryFrame)
 const canvas=$('.scenery')
 if(!canvas||reduceMotion.matches)return
 const draw=stages[canvas.dataset.stage].draw
 let elapsed=0,last=performance.now()
 function frame(now){
   if(!canvas.isConnected)return
   if(canvas.parentElement.classList.contains('frozen'))last=now
   if(now-last>=1000/15){
     elapsed+=Math.min(now-last,150)/1000
     last=now
     draw(elapsed,canvas)
   }
   sceneryFrame=requestAnimationFrame(frame)
 }
 sceneryFrame=requestAnimationFrame(frame)
}
const names=[
 ['Искра','Spark'],['Шторм','Storm'],['Бамбук','Bamboo'],['Оникс','Onyx'],
 ['Дед Мороз','Father Frost'],['Снегурочка','Snow Maiden'],['Снеговик','Snowman'],['Олень','Reindeer'],
 ['Рыцарь','Knight'],['Маг','Mage'],['Лучник','Archer'],['Дракон','Dragon']
]
const sprites=names.map((_,i)=>renderHero(i))
function avatar(n){
 return `<img class="avatar" src="${typeof n==='string'?n:sprites[n]}">`
}
function save(){
 try{localStorage.setItem('brain-combat-v1',JSON.stringify(data));return true}catch{return false}
}
function download(portable){
 const json=JSON.stringify(data,null,2).replaceAll('<','\\u003c')
 const body=portable?original.replace(/<html lang="(ru|en)"/,'<html lang="'+tr('ru','en')+'"').replace(/(<script id="lesson"[^>]*>)[^<]*/,(_,start)=>start+json):json
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([body],{type:portable?'text/html':'application/json'}))
 a.download=data.title.replace(/[^а-яёa-z0-9_-]+/gi,'_')+(portable?'.html':'.json')
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function home(){
 gameSound.reset()
 paused=false;phase='home'
 document.documentElement.lang=tr('ru','en')
 screen(`<div class="home">${header(button('lang',tr('EN','RU'))+button('edit',tr('Редактор учителя','Teacher editor')))}
 <div class="hero scene">${backdrop(0)}<div class="fighter">${actor(1)}</div><div class="right fighter">${actor(0)}</div>
 <h1><img alt="Brain Combat" src="${titleArt()}"></h1></div>
 <div class="panel"><div class="bar"><div><small>${tr('Набор вопросов','Questions')} · ${data.questions.length}</small><h2>${esc(data.title)}</h2></div>
 <label>${tr('Жизни','HP')} <input type="number" class="hp" id="hp" min="1" max="9999" value="${data.hp}"></label>
 ${button('play',tr('Выбрать бойцов  →','Choose fighters  →'),'primary')}</div>
 <div class="row">${button('import',tr('Импорт вопросов','Import questions'))}<input type="file" hidden id="file" accept=".json">
 ${button('export',tr('Экспорт вопросов','Export questions')) }${button('pack',tr('Скачать игру с уроком','Download playable lesson'))}${button('restore',tr('Последний сохранённый','Last saved set'))}</div>
 <small id="note">${tr('Для переноса на панель скачайте игру с уроком или экспортируйте вопросы в JSON.','Download a playable lesson or export questions as JSON to use on the panel.')}</small></div></div>`)
 startActors([1,0])
 function withHP(fn){
   return ()=>{let hp=Number($('#hp').value)
    if(!Number.isInteger(hp)||hp<1||hp>9999)return alert(tr('Введите от 1 до 9999 жизней','Enter 1 to 9999 HP'))
    data.hp=hp
    fn()}
 }
 on('lang',()=>{
   const hp=Number($('#hp').value)
   if(Number.isInteger(hp)&&hp>=1&&hp<=9999)data.hp=hp
   english=!english
   try{localStorage.setItem('bc-language',tr('ru','en'))}catch{}
   home()
 })
 on('play',withHP(()=>{heroes=[];pick()}))
 on('edit',withHP(()=>editor(structuredClone(data))))
 on('export',withHP(()=>download(false)))
 on('pack',withHP(()=>download(true)))
 on('restore',()=>{
   try{data=check(JSON.parse(localStorage.getItem('brain-combat-v1')));home()}
   catch{alert(tr('В этом браузере пока нет сохранённого набора.','No set saved in this browser yet.')) }
 })
 on('import',()=>$('#file').click())
 $('#file').onchange=async e=>{
   const f=e.target.files[0]
   if(!f)return
   e.target.value=''
   try{
     if(f.size>3000000)throw Error(tr('Максимальный размер файла — 3 МБ.','Maximum file size is 3 MB.'))
     data=check(JSON.parse(await f.text()))
     home()
     $('#note').textContent=tr('Вопросы загружены. Для сохранения в браузере откройте редактор и нажмите «Сохранить».','Questions imported. Open the editor and press Save to keep them in this browser.')
   }catch(err){alert(err instanceof SyntaxError?tr('Нужен файл JSON из Brain Combat.','Select a Brain Combat JSON file.'):err.message)}
 }
}
function levelName(index){
 return tr(['Простой','Средний','Сложный'],['Easy','Medium','Hard'])[index]
}
function editor(d){
 screen(header(button('cancel',tr('Отмена','Cancel')))+`<div class="edit"><div class="bar"><h2>${tr('Редактор учителя','Teacher editor')}</h2>${button('new',tr('Новый набор','New set'))}</div>
 <div class="bar"><label class="title">${tr('Название','Title')} <input maxlength="60" id="title" value="${esc(d.title)}"></label>
 <label>${tr('Жизни','HP')}<input type="number" class="hp" id="life" value="${d.hp}"></label></div>
 <small>${tr('Отметьте кружком один правильный ответ в каждом вопросе.','Select one correct answer for each question.')}</small>
 <div id="items"></div><div class="bar sticky">${button('add',tr('＋ Добавить вопрос','+ Add question'))}${button('save',tr('Сохранить','Save'),'primary')}</div></div>`)
 const blank=()=>({text:'',answers:['','','',''],correct:null,difficulty:0})
 function append(q){
   const el=document.createElement('section')
   const id=d.questions.indexOf(q)
   el.innerHTML=`<div class="bar"><b>${tr('Вопрос №','Question #')}${id+1}</b><button>${tr('Удалить','Delete')}</button></div>
   <label>${tr('Сложность','Difficulty')}
     <select class="level">${baseDamage.map((value,i)=>`<option value="${i}" ${(q.difficulty??0)===i?'selected':''}>${levelName(i)} · ${value} ${tr('урона','damage')}</option>`).join('')}</select>
   </label>
   <textarea rows="2" maxlength="160" placeholder="${tr('Введите вопрос','Enter a question')}">${esc(q.text)}</textarea>
   ${q.answers.map((a,i)=>`<label><input type="radio" name="correct${id}" ${q.correct===i?'checked':''}><input type="text" maxlength="70" placeholder="${tr('Ответ ','Answer ')}${i+1}" value="${esc(a)}"></label>`).join('')}`
   el.querySelector('textarea').oninput=e=>q.text=e.target.value
   el.querySelector('select').onchange=e=>q.difficulty=Number(e.target.value)
   el.querySelectorAll('input[type=radio]').forEach((radio,i)=>{
     radio.onchange=()=>q.correct=i
     radio.nextElementSibling.oninput=e=>q.answers[i]=e.target.value
   })
   el.querySelector('button').onclick=()=>{
     if(!confirm(tr('Удалить вопрос №','Delete question #')+(id+1)+'?'))return
     d.questions.splice(id,1)
     if(!d.questions.length)d.questions.push(blank())
     const y=scrollY
     editor(d);window.scrollTo(0,y)
   }
   $('#items').append(el)
 }
 d.questions.forEach(append)
 $('#title').oninput=e=>d.title=e.target.value
 $('#life').oninput=e=>d.hp=Number(e.target.value)
 on('add',()=>{
   if(d.questions.length>=500)return alert(tr('В наборе уже 500 вопросов','This set already has 500 questions'))
   const q=blank();d.questions.push(q);append(q)
   $('#items section:last-child textarea').focus()
   window.scrollTo(0,document.body.scrollHeight)
 })
 on('cancel',()=>{if(confirm(tr('Выйти без сохранения изменений?','Discard changes?')))home()})
 on('new',()=>{if(confirm(tr('Очистить редактор и начать новый набор?','Clear the editor and start a new set?')))editor({version:1,title:'',hp:100,questions:[blank()]})})
 on('save',()=>{
   try{data=check(d)}catch(e){return alert(e.message)}
   const ok=save()
   home()
   $('#note').textContent=ok?tr('Набор сохранён. После перезапуска нажмите «Последний сохранённый». Для резервной копии экспортируйте вопросы.','Set saved. Use Last saved set after restarting. Export questions for a backup.'):tr('Данные доступны до закрытия окна. Экспортируйте набор в файл.','Export your set before closing this window.')
 })
}
function pick(){
 const i=heroes.length
 screen(header(button('back',tr('← Назад','← Back')))+`<div class="pick"><h2 style="color:var(--${i?'red':'blue'})">${tr('Игрок','Player')} ${i+1} • ${i?tr('справа','right'):tr('слева','left')}</h2>
 ${tr('Выберите бойца или нарисуйте своего','Choose a fighter or draw your own')}
 <div class="cards">${names.map((n,j)=>button('hero'+j,avatar(j)+tr(...n))).join('')}</div>
 ${button('draw',tr('✎ Нарисовать бойца','✎ Draw a fighter'),'primary')}</div>`)
 on('back',()=>{if(i){heroes.pop();pick()}else home()})
 names.forEach((_,j)=>on('hero'+j,()=>choose(j)))
 on('draw',paint)
}
function choose(n){
 heroes.push(n)
 if(heroes.length<2)return pick()
 screen(header(button('back',tr('← Изменить выбор','← Change selection')))+`<div class="result setup">
 <div class="bar"><h2>${tr('Выбор арены','Choose arena')}</h2><small>${esc(data.title)}</small></div>
 <div class="scene preview"></div>
 <div class="stages">${stages.map((s,i)=>button('stage'+i,`<img alt="" src="${s.art}">${tr(...s.name)}`)).join('')}</div>
 <p>${tr('Отвечайте на своей половине. Бонус за серию растёт до третьего верного ответа.','Play on your side. The combo bonus peaks at the third correct answer.')}</p>
 <small>${tr('После ошибки найдите верный ответ. Удара за этот вопрос не будет.','After a mistake, find the right answer to continue without dealing damage.')}</small>
 <div class="row center"><label>${tr('Жизни','HP')}<input class="hp" id="hp" type="number" value="${data.hp}"></label>${button('start',tr('Начать бой','Start fight'),'primary')}</div></div>`)
 function preview(index){
   stage=index
   gameSound.playStage(stage)
   $('.preview').innerHTML=backdrop(stage)+heroes.map((h,i)=>`<div class="fighter ${i?'right':''}">${actor(h)}</div>`).join('')
   animateStage()
   startActors(heroes)
   stages.forEach((_,i)=>$('#stage'+i).setAttribute('aria-pressed',String(i===stage)))
 }
 stages.forEach((_,i)=>on('stage'+i,()=>preview(i)))
 preview(stage)
 on('back',()=>{gameSound.reset();heroes.pop();pick()})
 on('start',()=>{
   const hp=Number($('#hp').value)
   if(!Number.isInteger(hp)||hp<1||hp>9999)return alert(tr('Введите от 1 до 9999 жизней','Enter 1 to 9999 HP'))
   data.hp=hp;fight()
 })
}
function paint(){
 const palette=['#fff6dc','#ffc897','#9a5936','#16112a','#747798','#ff4658','#ff9136','#ffe658','#7deb46','#00cba3','#59eeff','#2661fe','#9555ff','#ff65cc']
 screen(header(button('back',tr('← К бойцам','← Fighters')))+`<div class="studio"><canvas width="128" height="128"></canvas>
 <div><h2>${tr('Игрок','Player')} ${heroes.length+1} · 128 × 128</h2><small>${tr('Рисуйте лицом вправо. Второго бойца игра отразит сама.','Draw facing right. The second fighter will be mirrored.')}</small>
 <div class="row">${palette.map((c,i)=>`<button aria-label="${c}" class="swatch" style="background:${c}"></button>`).join('')}</div>
 <div class="row">${[1,3,6,10].map(v=>button('b'+v,v+' px')).join('')}</div>
 <div class="row">${button('erase',tr('Ластик','Eraser'))}${button('undo',tr('Отменить штрих','Undo stroke'))}${button('clear',tr('Очистить','Clear'))}</div>
 ${button('done',tr('Боец готов','Ready'),'primary')}</div></div>`)
 const canvas=$('canvas'),ctx=canvas.getContext('2d'), history=[]
 let brush=6,color=palette[0],pointer=null,last
 function remember(){
   history.push(ctx.getImageData(0,0,128,128))
   if(history.length>40)history.shift()
 }
 function stroke(e){
   if(e.pointerId!==pointer)return
   const r=canvas.getBoundingClientRect()
   const x=Math.floor((e.clientX-r.left)*128/r.width),y=Math.floor((e.clientY-r.top)*128/r.height)
   const [u,v]=last||[x,y], len=Math.max(1,Math.abs(x-u),Math.abs(y-v))
   ctx.fillStyle=color||'#000'
   for(let j=1;j<=len;j++){
     const left=Math.round(u+(x-u)*j/len)-Math.floor(brush/2),top=Math.round(v+(y-v)*j/len)-Math.floor(brush/2)
     if(color)ctx.fillRect(left,top,brush,brush)
     else ctx.clearRect(left,top,brush,brush)
   }
   last=[x,y]
 }
 canvas.onpointerdown=e=>{
   if(pointer!==null)return
   remember();pointer=e.pointerId;last=null;canvas.setPointerCapture(pointer);stroke(e)
 }
 canvas.onpointermove=stroke
 canvas.onlostpointercapture=()=>pointer=null
 const swatches=[...document.querySelectorAll('.swatch'),$('#erase')]
 swatches.forEach((b,i)=>b.onclick=()=>{
   color=palette[i];swatches.forEach(el=>el.classList.toggle('active',el===b))
 })
 swatches[0].click()
 const sizes=[1,3,6,10]
 sizes.forEach(v=>on('b'+v,()=>{
   brush=v;sizes.forEach(s=>$('#b'+s).classList.toggle('active',s===v))
 }))
 $('#b6').click()
 on('clear',()=>{remember();ctx.clearRect(0,0,128,128)})
 on('undo',()=>{if(history.length)ctx.putImageData(history.pop(),0,0)})
 on('back',pick)
 on('done',()=>{
   if(!ctx.getImageData(0,0,128,128).data.some(v=>v))return alert(tr('Сначала нарисуйте бойца','Draw a fighter first'))
   choose(canvas.toDataURL())
 })
}
function modal(html){
 const el=document.createElement('div')
 el.className='overlay';el.innerHTML=html;app.append(el)
 return el
}
function fight(){
 if(phase==='end')gameSound.reset()
 gameSound.playStage(stage)
 phase='count';paused=false
 roster=heroes.map(()=>player(data.hp))
 screen(`<div class="battle"><div class="scene arena">${backdrop(stage)}
 ${heroes.map((h,i)=>`<div class="side ${i?'right':''}" id="side${i}">
 <div class="bar"><span>${tr('ИГРОК','PLAYER')} ${i+1}</span><span class="health">♥ ${data.hp}</span></div>
 <div class="meter"><div></div></div><strong>${tr('КОМБО ×','COMBO ×')}0</strong>
 <div class="fighter">${actor(h)}</div></div>`).join('')}
 ${button('pause','Ⅱ','pause')}</div>
 <div class="boards">${heroes.map((_,i)=>`<div id="board${i}" class="board"><div class="status"></div><div class="question"></div><div class="answers"></div></div>`).join('')}</div></div>`)
 startActors(heroes)
 on('pause',pause)
 let t=3
 const el=modal('<div class="count">3</div>')
 timer=setInterval(()=>{
   if(--t){el.firstChild.textContent=t;return}
   clearInterval(timer);el.remove()
   phase='fight'
   const now=performance.now()
   roster.forEach((_,i)=>next(i,now))
   timer=setInterval(()=>{
     if(!paused)roster.forEach((p,i)=>{if(p.locked&&performance.now()>=p.ready)next(i,performance.now())})
   },40)
 },1000)
}
function fit(el){
 el.style.fontSize=''
 let size=parseFloat(getComputedStyle(el).fontSize)
 while(size>10&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1))
   el.style.fontSize=--size+'px'
}
window.onresize=()=>document.querySelectorAll('.question,.answers button').forEach(fit)
function next(i,now){
 const p=roster[i],board=$('#board'+i)
 deal(p,data.questions,now)
 const level=p.q.difficulty??0
 board.querySelector('.status').textContent=levelName(level)+' · '+baseDamage[level]+tr(' урона + бонусы',' damage + bonuses')
 const q=board.querySelector('.question')
 q.textContent=p.q.text;fit(q)
 const grid=board.querySelector('.answers')
 grid.replaceChildren()
 p.order.forEach(index=>{
   const b=document.createElement('button')
   b.textContent=p.q.answers[index]
   grid.append(b)
   b.onpointerdown=e=>{if(e.button===0){e.preventDefault();respond(i,index,b)}}
   b.onclick=e=>{if(e.detail===0)respond(i,index,b)}
   fit(b)
 })
}
function respond(i,index,b){
 if(paused||phase!=='fight'||!b.isConnected)return
 const p=roster[i],enemy=roster[1-i],now=performance.now()
 const damage=answer(p,enemy,index,now)
 if(damage===null)return
 gameSound.response(i,damage,p.combo,!enemy.hp)
 const attacker=$('#side'+i),defender=$('#side'+(1-i)),status=$('#board'+i+' .status')
 attacker.querySelector('strong').textContent=tr('КОМБО ×','COMBO ×')+p.combo
 b.disabled=true
 if(damage<0){
   b.classList.add('bad')
   status.textContent=tr('Ошибка! Найдите верный ответ • без удара','Try again • no damage')
   return
 }
 b.classList.add('good')
 p.ready=now+650
 status.textContent=damage?tr('Верно! Урон ','Correct! Damage ')+damage:tr('Исправлено • без удара','Corrected • no damage')
 if(!damage)return
 defender.querySelector('.health').textContent='♥ '+enemy.hp
 defender.querySelector('.meter div').style.width=enemy.hp/data.hp*100+'%'
 const hit=document.createElement('div')
 hit.className='hit';hit.textContent='−'+damage;defender.append(hit)
 hit.onanimationend=()=>hit.remove()
 strike(i)

 if(!enemy.hp){
   phase='end';clearInterval(timer)
   setTimeout(()=>verdict(i),540)
   setTimeout(()=>finish(i),1750)
 }
}
function pause(){
 if(phase!=='fight'||paused)return
 paused=true
 gameSound.pause()
 $('.arena').classList.add('frozen')
 const start=performance.now()
 const el=modal(`<div class="result mixer"><h2>${tr('Пауза','Paused')}</h2>${gameSound.controls()}<div class="row center">${button('exit',tr('Завершить бой','End fight'))}${button('resume',tr('Продолжить','Resume'),'primary')}</div></div>`)
 gameSound.bind(el)
 on('resume',()=>{
   gameSound.resume()
   const diff=performance.now()-start
   roster.forEach(p=>{p.start+=diff;if(p.locked)p.ready+=diff})
   $('.arena').classList.remove('frozen')
   el.remove();paused=false
 })
 on('exit',()=>{clearInterval(timer);home()})
}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
function finish(i){
 modal(`<div class="result"><h2>${tr('Победа игрока','Player')} ${i+1}${tr("!"," wins!")}</h2><div class="stats">
 ${roster.map((p,j)=>`<div class="${j?'right':''}"><div class="podium">${actor(heroes[j])}</div>${tr('Игрок','Player')} ${j+1}<br>${tr('С первой попытки','First try')} · ${p.hits}<br>${tr('Ошибок','Mistakes')} · ${p.errors}<br>${tr('Урон','Damage')} · ${p.damage}</div>`).join('')}</div>
 <div class="row center">${button('exit',tr('В меню','Menu'))}${button('again',tr('Реванш','Rematch'),'primary')}</div></div>`)
 document.querySelectorAll('.podium .actor').forEach((el,j)=>showPose(el,heroes[j],j===i?'win':'lose',j===i?4:5))
 on('exit',home);on('again',fight)
}
home()
