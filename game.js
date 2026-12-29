const baseDamage=[10,15,20]
function validate(d,english=false){
  if(d?.version!==1 || !valid(d.title,60) || !Number.isInteger(d.hp) || d.hp<1 || d.hp>9999 ||
    !Array.isArray(d.questions)||!d.questions.length||d.questions.length>500)
    throw Error(english?'Enter a title, 1–9999 HP and 1–500 questions.':'Укажите название, от 1 до 9999 жизней и от 1 до 500 вопросов.')
  d.questions.forEach((q,i)=>{
    if(q && q.difficulty!==undefined && ![0,1,2].includes(q.difficulty))
      throw Error(english?`Question ${i+1}: invalid difficulty.`:`Вопрос №${i+1}. Неизвестная сложность.`)
    if(!valid(q?.text,160)||!Array.isArray(q.answers)||q.answers.length!==4||
      !q.answers.every(a=>valid(a,70))||new Set(q.answers.map(a=>a.trim().toLowerCase())).size!==4||
      ![0,1,2,3].includes(q.correct))
      throw Error(english?`Question ${i+1} needs text, four different answers and one correct choice.`:'Вопрос №'+(i+1)+'. Нужны вопрос, четыре разных ответа и отметка верного.')
  })
  return d
}
function valid(s,n){return typeof s==='string'&&s.trim()&&s.length<=n}
function shuffle(items){
  let a=items.slice()
  for(let i=a.length-1;i>0;i--){
    let j=Math.floor(Math.random()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function player(hp){return {hp,deck:[],orders:new Map(),combo:0,hits:0,errors:0,damage:0}}
function answerOrder(previous){
  const order=shuffle([0,1,2,3])
  if(!previous)return order
  // Rotate any answers that landed on their previous buttons.
  const fixed=order.map((_,i)=>i).filter(i=>order[i]===previous[i])
  if(fixed.length===1)fixed.push((fixed[0]+1+Math.floor(Math.random()*3))%4)
  for(let i=1;i<fixed.length;i++){
    const a=fixed[i-1],b=fixed[i]
    ;[order[a],order[b]]=[order[b],order[a]]
  }
  return order
}
function deal(p,questions,now){
  if(!p.deck.length){
    p.deck=shuffle(questions)
    // Prefer a new opener and avoid immediately repeating the last question.
    const last=p.deck.length-1
    const allowed=q=>q!==p.q&&(last<2||q!==p.opener)
    if(!allowed(p.deck[last])){
      const next=p.deck.findIndex(allowed)
      if(next>=0)[p.deck[last],p.deck[next]]=[p.deck[next],p.deck[last]]
    }
    p.opener=p.deck[last]
  }
  p.q=p.deck.pop()
  p.order=answerOrder(p.orders.get(p.q))
  p.orders.set(p.q,p.order)
  p.start=now
  p.missed=new Set()
  p.locked=false
}
function answer(p,enemy,index,now){
  if(!p.hp||!enemy.hp||p.locked||p.missed.has(index))return null
  if(index!==p.q.correct){
    p.missed.add(index)
    p.errors++
    p.combo=0
    return -1
  }
  p.locked=true
  if(p.missed.size)return 0
  p.hits++
  p.combo=Math.min(3,p.combo+1)
  let bonus=Math.max(0,5-Math.floor((now-p.start)/1000))
  let power=Math.min(enemy.hp,baseDamage[p.q.difficulty??0]+bonus+2*(p.combo-1))
  enemy.hp-=power
  p.damage+=power
  return power
}
if(typeof module!=='undefined')module.exports={validate,player,deal,answer}
