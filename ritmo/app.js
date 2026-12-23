const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal')
const icons={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 library:'M3 6h3v12H3zM18 6h3v12h-3zM6 12h12M1 10v4M23 10v4',
 chart:'M4 20v-6M12 20V4M20 20V9',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 play:'M6 4.8Q6 3 8 4L20 11Q22 12 20 13L8 20Q6 21 6 19Z',
 pause:'M6 4h4v16H6zM14 4h4v16h-4z',next:'M4 5v14l11-7ZM19 5v14',prev:'M20 5v14L9 12ZM5 5v14',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 level:'M4 19v-3M10 19v-7M16 19V8M22 19V4',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 swap:'M3 7h17l-4-4M21 17H4l4 4',rotate:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 close:'M6 6l12 12M18 6 6 18',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 check:'M4 13l5 5L20 6',target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 fire:'M13 2c2 8-4 8 0 12 2-1 4-3 4-6 8 9 0 14-5 14S0 17 7 8c0 3 1 4 2 4C7 7 13 6 13 2Z',
 pencil:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5M12 7v.4',
 view:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 heart:'M12 21 4 13C-3 5 7-1 12 6 17-1 27 5 20 13Z',
 list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1'
}
function icon(n,size=21){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','pause'].includes(n)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`}
const act=(a,b,c='',label='')=>`<button type="button" data-act="${a}" class="${c}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${b}</button>`
const ib=(a,n,l,c='circle')=>act(a,icon(n),c,l)
const mark='<svg width="42" height="32" viewBox="0 0 46 32" fill="currentColor"><path d="M0 30 13 2h8L8 30Zm12 0L25 2h8L20 30Zm12 0L37 2h8L32 30Z"/></svg>'
const logo=mark+'<strong>RITMO</strong>'
const fmt=s=>[Math.floor(s/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':')
const sum=steps=>steps.reduce((n,x)=>n+x.sec,0)
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('ritmo-'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('ritmo-'+k,JSON.stringify(v))}catch{notify('Sem espaço para salvar neste navegador.')}}
let toast
function notify(msg){$('#toast').textContent=msg;$('#toast').classList.add('pop');clearTimeout(toast);toast=setTimeout(()=>$('#toast').classList.remove('pop'),2400)}
let p={...defaults,...read('config',{})},plan=build(p),logs=read('history',[]),favorites=read('fav',[])
let page=0,section=1,filter=0,onlyMine=false,onlyFav=false,query='',draft,detail,anim=null,session=null,audioCtx,lock
const cached=read('swaps',null)
if(cached&&cached.key===JSON.stringify(p)&&cached.seq.length===plan.seq.length&&cached.seq.every(id=>db[id]&&available(db[id],p)))cached.seq.forEach((id,i)=>swap(plan,i,id))
function remember(){save('swaps',{key:JSON.stringify(p),seq:plan.seq})}
const stages=['Aquecimento','Treino','Volta à calma']
const labels=['Início','Exercícios','Histórico'],navs=['home','library','chart']
function render(){
 const nav=labels.map((n,i)=>act('page:'+i,icon(navs[i])+n,page===i?'active':'')).join('')
 app.innerHTML=`<header><div class="wrap"><div class="logo" aria-label="Ritmo">${logo}</div><nav>${nav}</nav>${ib('profile','user','Perfil e preferências')}</div></header><main class="wrap">${[home,catalog,historyPage][page]()}</main>`
 if(page===1){$('#query').value=query;refreshCatalog()}
}
const meta=q=>[q.time+' min',levels[q.level],goals[q.goal]].map((x,i)=>'<span>'+icon(['clock','level',q.goal?'fire':'library'][i],17)+x+'</span>').join('')
function home(){
 let name=title(p),lines=p.focus.length?name:'Corpo<br>inteiro'
 return `<div class="home"><div class="hero">
 <div class="overline"><i></i> Treino de hoje</div>
 <h1 class="${name.length>16?'long':name.length>8&&p.focus.length?'mid':''}">${lines}</h1>
 <div class="meta">${meta(p)}</div>
 <div class="actions">${act('start',icon('play',19)+'Iniciar treino','primary')}${act('adjust',icon('sliders')+'<span>Ajustar</span>','adjust','Ajustar treino')}</div>
 </div>
 <aside><h2>${icon('sliders')} Personalizar</h2>${options(p)}<div class="note">${icon('info',17)} <span>O tempo inclui aquecimento, pausas e volta à calma.</span></div></aside>
 <section class="routine"><div class="between"><h2>Seu treino</h2>${act('shuffle',icon('rotate',17)+'Variar treino','link')}</div>
 <div class="phase">${stages.map((x,i)=>act('phase:'+i,x,section===i?'active':'')).join('')}</div>
 ${routine()}</section></div>`
}
function routine(){
 const steps=[plan.pre,plan.main,plan.post][section],main=section===1
 const items=main?plan.seq:steps.map(x=>x.id)
 return `<div class="sub">${items.length} exercícios · ${fmt(sum(steps))} ${main?' · '+steps.filter(x=>x.id!=='rest').length+' séries':''}</div>`+
 items.map((id,i)=>{
  let sets=steps.filter(x=>x.id===id),n=sets.length
  return row(id,(main?n+' × ':'')+sets[0].sec+' s',main?i:-1)
 }).join('')+(main?`<p class="sub">Pausas de ${steps.find(s=>s.id==='rest'&&!s.prep).sec} s entre as séries. ${p.goal?'Mantenha um ritmo confortável.':'Faça repetições controladas. Descanse antes se precisar.'}</p>`:'')
}
function row(id,tag,index=-1,mode='normal'){
 const x=db[id]
 let action=mode==='swap'?'choose:'+id:'demo:'+id+':'+index
 const thumb='<span class="thumb">'+frame(id,is(id,'bird lunge tap quadTap')?1.4:1.15,true)+'</span>'
 const body=thumb+'<span class="desc"><b>'+x.name+'</b><small>'+groups[x.g[0]]+' · '+(mode==='normal'?gear[x.e]:levels[x.l])+'</small></span>'+(tag?'<span class="tag">'+tag+'</span>':'')
 return '<div class="row">'+act(action,body,'open')+(index>=0?ib('swap:'+index,'swap','Trocar '+x.name,'plain'):mode==='lib'?favButton(id):mode==='swap'?ib(action,'plus','Usar '+x.name,'plain'):ib(action,'play','Ver '+x.name,'plain'))+'</div>'
}
function favButton(id){let yes=favorites.includes(id);return ib('fav:'+id,'heart',yes?'Remover dos favoritos':'Favoritar','plain '+(yes?'liked':''))}
function choices(key,values,current,valuesMap,extra=''){
 return '<div class="choices '+extra+'">'+values.map((v,i)=>{
 let val=valuesMap?valuesMap[i]:i,on=Array.isArray(current)?current.includes(val)||!current.length&&!val:val===current
 return act('set:'+key+':'+val,(key==='goal'?icon(i?'fire':'library',19):'')+v,on?'selected':'')
 }).join('')+'</div>'
}
function options(q){
 return `<div class="field"><b>Objetivo</b>${choices('goal',goals,q.goal)}</div>
 <div class="field"><b>Nível</b>${choices('level',levels,q.level)}</div>
 <div class="field"><b>Duração</b><div class="duration">${ib('delta:-5','minus','Reduzir 5 minutos','square')}<strong>${q.time} <small>min</small></strong>${ib('delta:5','plus','Adicionar 5 minutos','square')}</div><input type="range" min="5" max="60" step="5" aria-label="Minutos de treino" value="${q.time}" id="duration"></div>
 <div class="field"><b>Foco</b><small>Até 3</small>${choices('focus',groups.slice(0,9),q.focus,null,'chips')}</div>
 <div class="field"><b>Equipamentos</b>${choices('gear',['Sem equipamento',...gear.slice(1)],q.gear,null,'chips')}</div>`
}
function sheet(heading,body,foot=''){
 anim=null;modal.innerHTML=`<div class="sheetHead"><h2>${heading}</h2>${ib('dismiss','close','Fechar')}</div><div class="inside">${body}</div>${foot?'<div class="foot">'+foot+'</div>':''}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function adjust(reset=true){
 let pos=modal.scrollTop
 if(reset)draft=structuredClone(p)
 sheet('Ajustar treino',options(draft),act('apply','Aplicar · '+draft.time+' min','primary'))
 if(!reset)modal.scrollTop=pos
}
function change(key,val){
 let q=modal.open?draft:p
 if(key==='delta'){key='time';val=Math.min(60,Math.max(5,q.time+val))}
 if(['gear','focus'].includes(key)){
   let set=q[key]
   if(!val)q[key]=[]
   else if(set.includes(val))q[key]=set.filter(i=>i!==val)
   else if(key==='focus'&&set.length>=3){const hint=(modal.open?modal:app).querySelector('.field>small');hint.textContent='Remova um foco';hint.style.color='var(--orange)';return}
   else set.push(val)
 }else q[key]=val
 q.seed=0
 if(modal.open)adjust(false);else commit()
}
function commit(){
 save('config',p);plan=build(p);remember();section=1;render()
}
let swapIndex
function swapMenu(i){
 swapIndex=i
 const original=db[plan.seq[i]],possible=Object.values(db).filter(x=>available(x,p)&&!plan.seq.includes(x.id)&&!warmIds.includes(x.id))
 const rank=x=>(x.g[0]===original.g[0]?4:x.g.includes(original.g[0])?2:0)+(x.e?1:0)
 sheet('Trocar exercício','<p class="sub">No lugar de '+original.name+'</p>'+possible.sort((a,b)=>rank(b)-rank(a)).map(x=>row(x.id,gear[x.e],-1,'swap')).join(''))
}
function catalog(){
 return `<section class="panel"><h2>Exercícios</h2><label class="search">${icon('search')}<input id="query" placeholder="Buscar exercício ou equipamento" type="search"></label>
 <div class="choices chips">${groups.map((g,i)=>act('filter:'+i,i?g:'Todos',filter===i?'selected':'')).join('')}</div>
 <div class="quick">${act('mine',icon('sliders',17)+'Meu nível e equipamento',onlyMine?'marked':'')}${act('favorites',icon('heart',17)+'Favoritos',onlyFav?'marked':'')}</div>
 <div id="results"></div></section>`
}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function refreshCatalog(){
 let items=Object.values(db).filter(x=>(!filter||x.g.includes(filter))&&(!onlyMine||available(x,p))&&(!onlyFav||favorites.includes(x.id))&&norm([x.name,gear[x.e],...x.g.map(i=>groups[i])].join(' ')).includes(norm(query.trim())))
 $('#results').innerHTML=items.length?'<div class="sub">'+items.length+' de '+Object.keys(db).length+' exercícios</div>'+items.map(x=>row(x.id,gear[x.e],-1,'lib')).join(''):'<p class="empty">Nenhum exercício com esses filtros.</p>'+act('clear','Limpar filtros','link')
}
function historyPage(){
 return `<section class="panel"><h2>Histórico</h2><div class="stats"><div><strong>${logs.length}</strong> sessões</div><div><strong>${Math.round(logs.reduce((s,l)=>s+l.sec,0)/60)}</strong> min de treino</div></div>
 ${logs.length?logs.map((l,i)=>act('log:'+i,'<span class="desc"><b>'+title(l.p)+'</b><small>'+new Date(l.date).toLocaleDateString('pt-BR')+' · '+goals[l.p.goal]+' · '+(l.complete?'Concluído':'Parcial')+'</small></span><b>'+fmt(l.sec)+'</b>','log')).join(''):'<p class="empty">Seu primeiro treino vai aparecer aqui.</p>'+act('page:0','Montar treino','primary')}</section>`
}
function profile(){
 sheet('Meu perfil',`<div class="profile"><b>${title(p)}</b><p>${levels[p.level]} · ${goals[p.goal]} · ${p.time} min</p>
 <p>${p.gear.map(i=>gear[i]).join(' · ')||gear[0]}</p>${act('adjust',icon('sliders')+'Editar preferências','secondary')}
 ${act('sound',icon(p.sound?'sound':'mute')+'Sinais sonoros · '+(p.sound?'Ativos':'Desligados'),'secondary')}
 <details><summary>Como treinar</summary><p>Comece leve. Aqueça por mais tempo se precisar. Escolha uma carga que permita controlar o movimento e respire sem prender o ar. Interrompa se sentir dor ou tontura.</p><p>Para hipertrofia, encerre cada série antes de perder a técnica. Se ficar fácil em várias sessões, aumente a carga aos poucos. Na opção de queima calórica, alterne força e cardio no seu ritmo.</p><p>A seleção de equipamento libera exercícios compatíveis com seu nível. A barra fixa entra a partir do intermediário. Confira a estabilidade da barra e o estado dos elásticos.</p></details>
 <details><summary>Usar no iPhone</summary><p>No Safari, toque em Compartilhar, depois em Adicionar à Tela de Início. Ative Abrir como App da Web e toque em Adicionar.</p></details>
 <details><summary>Dados e referências</summary><p>Preferências, favoritos e histórico ficam neste navegador. O Ritmo é um guia geral de exercícios.</p><p><a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener">ACSM · Treino de resistência</a><br><a href="https://www.nhs.uk/live-well/exercise/strength-exercises/" target="_blank" rel="noopener">NHS · Exercícios em casa</a></p></details></div>`)
}
function viewer(id){
 return '<div class="viewer"><div id="model">'+frame(id,0)+'</div><div class="viewTools">'+ib('motion','pause','Pausar animação','tool')+act('speed','1×','tool','Velocidade')+act('angle',icon('view',17)+'Ângulo','tool')+'</div></div>'
}
function animate(id){anim={id,t:0,last:performance.now(),speed:1,turn:false,paused:false}}
function draw(now){
 if(anim&&!anim.paused&&now-anim.last>=33){
   anim.t+=Math.min(.12,(now-anim.last)/1000)*anim.speed;anim.last=now
   $('#model').innerHTML=frame(anim.id,anim.t,false,anim.turn)
 }
 requestAnimationFrame(draw)
}
function demo(id,index){
 detail={id,index};const x=db[id]
 sheet(x.name,viewer(id)+'<div class="meta">'+[groups[x.g[0]],levels[x.l],gear[x.e]].map(t=>'<span>'+t+'</span>').join('')+'</div><ol><li>'+x.a+'</li><li>'+x.b+'</li></ol>',
 '<div class="actions">'+(index>=0?act('swap:'+index,icon('swap')+'Trocar','secondary'):act('dismiss','Entendi','secondary'))+favButton(id)+'</div>')
 animate(id)
}
async function awake(){
 try{if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}catch{}
}
function beep(freq=760){
 if(!p.sound)return
 try{
   audioCtx??=new (window.AudioContext||window.webkitAudioContext)()
   audioCtx.resume()
   const o=audioCtx.createOscillator(),g=audioCtx.createGain(),time=audioCtx.currentTime
   o.frequency.value=freq;g.gain.setValueAtTime(.09,time);g.gain.exponentialRampToValueAtTime(.0001,time+.23)
   o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(time+.24)
 }catch{}
}
function start(){
 session={i:0,elapsed:0,spent:0,skipped:false,paused:false,last:performance.now(),half:false}
 window.scrollTo(0,0);beep();awake();player()
}
function player(){
 const {i,paused}=session,step=plan.steps[i],rest=step.id==='rest',next=plan.steps.slice(i+1).find(x=>x.id!=='rest')
 let x=db[rest?next.id:step.id],after=plan.steps[i+1]
 app.innerHTML=`<main class="live">
 <div class="between">${ib('stop','close','Encerrar treino')}<b>${stages[step.phase]} · ${i+1}/${plan.steps.length}</b>${ib('sound',p.sound?'sound':'mute','Alternar som')}</div>
 <div class="track"><i></i></div>
 <div class="liveTitle"><div class="overline">${rest?(step.prep?'Transição':'Descanso'):step.phase===0?'Ritmo leve':step.phase===2?'Desacelere':'Série '+step.round+' · '+gear[x.e]}</div>
 <h2>${rest?'A seguir · ':''}${x.name}</h2></div>
 ${viewer(x.id)}
 <div class="hint" aria-live="polite">${rest?'Respire e prepare a próxima posição.':x.a+' '+x.b}</div>
 <div class="clock"></div><div id="next" class="sub">${paused?'Em pausa':rest?'Prepare-se':after?after.id==='rest'?'Depois · '+after.sec+' s '+(after.prep?'de transição':'de descanso'):'Depois · '+db[next.id].name:'Último movimento'}</div>
 <div class="controls">${ib('back','prev','Voltar exercício')}${act('pause',icon(paused?'play':'pause',30),'circle primary',paused?'Retomar':'Pausar')}${ib('next','next','Avançar')}</div>
 </main>`
 animate(x.id);if(session.half)$('#model').style.transform='scaleX(-1)';updateClock()
}
function updateClock(){
 const s=session,step=plan.steps[s.i],remaining=Math.max(0,Math.ceil(step.sec-s.elapsed))
 $('.clock').textContent=fmt(remaining)
 $('.track i').style.width=(100*(sum(plan.steps.slice(0,s.i))+s.elapsed)/(p.time*60))+'%'
 if(!s.half&&['single','donkey','selfcurl'].includes(step.id)&&s.elapsed>=step.sec/2){
   s.half=true;$('#model').style.transform='scaleX(-1)';beep(1100);$('.hint').textContent='Troque de lado. '+db[step.id].a
 }
}
function advance(delta,manual=true){
 let s=session
 if(manual){s.elapsed=0;if(delta>0)s.skipped=true}
 s.i=Math.max(0,s.i+delta);s.half=false;s.last=performance.now()
 if(s.i>=plan.steps.length){finish(!s.skipped);return}
 beep(plan.steps[s.i].id==='rest'?440:850);player()
}
function pause(){
 session.paused=!session.paused;session.last=performance.now()
 if(!session.paused)awake()
 player()
}
setInterval(()=>{
 if(!session||session.paused)return
 let s=session,now=performance.now(),diff=(now-s.last)/1000;s.last=now
 if(diff>4){pause();return}
 s.elapsed+=diff;s.spent+=diff
 if(s.elapsed>=plan.steps[s.i].sec){s.elapsed-=plan.steps[s.i].sec;advance(1,false)}
 else updateClock()
},120)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&session&&!session.paused)pause()
})
function finish(complete){
 let sec=Math.floor(session.spent)
 session=null;anim=null;lock?.release();lock=null
 if(sec>=1){logs.unshift({sec,complete,date:Date.now(),p:structuredClone(p),seq:[...plan.seq]});save('history',logs)}
 app.innerHTML='<main class="done"><div class="logo">'+logo+'</div><h2>'+(complete?'Treino concluído!':'Sessão encerrada')+'</h2><strong>'+fmt(sec)+'</strong><p>'+title(p)+' · '+goals[p.goal]+'</p>'+act('page:0','Voltar ao início','primary')+act('page:2','Ver histórico','link')+'</main>'
}
function dismiss(){
 if(session){modal.close();player();return}
 anim=null;modal.close()
}
modal.oncancel=e=>{e.preventDefault();dismiss()}
modal.addEventListener('click',e=>{if(e.target===modal&&e.target.getBoundingClientRect().top>e.clientY)dismiss()})
document.addEventListener('input',e=>{
 if(e.target.id==='query'){query=e.target.value;refreshCatalog()}
 if(e.target.id==='duration'){
  const q=modal.open?draft:p;q.time=+e.target.value
  const root=modal.open?modal:app
  root.querySelector('.duration strong').innerHTML=q.time+' <small>min</small>'
  if(modal.open)modal.querySelector('.primary').textContent='Aplicar · '+q.time+' min'
  else{
    plan=build(p);remember();save('config',p);$('.hero .meta').innerHTML=meta(p)
    const r=$('.routine');r.querySelectorAll('.row,.sub').forEach(n=>n.remove());r.insertAdjacentHTML('beforeend',routine())
  }
 }
})
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-act]');if(!button)return
 const [action,v,w]=button.dataset.act.split(':'),n=Number(v)
 switch(action){
 case 'page':page=n;render();window.scrollTo(0,0);break
 case 'profile':profile();break
 case 'adjust':adjust();break
 case 'apply':p=draft;dismiss();page=0;commit();window.scrollTo(0,0);break
 case 'dismiss':dismiss();break
 case 'set':change(v,+w);break
 case 'delta':change('delta',n);break
 case 'phase':section=n;render();break
 case 'shuffle':{
  let old=plan.seq.join()
  for(let i=0;i<8&&plan.seq.join()===old;i++){p.seed+=197;plan=build(p)}
  save('config',p);remember();section=1;render();notify('Nova sequência pronta.');break
 }
 case 'demo':demo(v,+w);break
 case 'swap':swapMenu(n);break
 case 'choose':swap(plan,swapIndex,v);remember();dismiss();render();notify('Exercício trocado.');break
 case 'fav':
  favorites=favorites.includes(v)?favorites.filter(x=>x!==v):[...favorites,v];save('fav',favorites)
  if(modal.open)button.outerHTML=favButton(v)
  if(page===1)refreshCatalog()
  break
 case 'filter':filter=n;render();break
 case 'mine':onlyMine=!onlyMine;render();break
 case 'favorites':onlyFav=!onlyFav;render();break
 case 'clear':filter=0;query='';onlyMine=onlyFav=false;render();break
 case 'motion':anim.paused=!anim.paused;button.outerHTML=ib('motion',anim.paused?'play':'pause',anim.paused?'Animar':'Pausar animação','tool');break
 case 'speed':anim.speed=anim.speed===1?.5:1;button.textContent=anim.speed===1?'1×':'0,5×';break
 case 'angle':anim.turn=!anim.turn;button.classList.toggle('marked');$('#model').innerHTML=frame(anim.id,anim.t,false,anim.turn);break
 case 'start':start();break
 case 'pause':pause();break
 case 'next':advance(1);break
 case 'back':advance(-1);break
 case 'sound':p.sound=!p.sound;save('config',p);remember();beep();if(session)button.outerHTML=ib('sound',p.sound?'sound':'mute','Alternar som');else profile();break
 case 'stop':
  session.paused=true;sheet('Encerrar treino?','<p>O tempo já treinado ficará no histórico.</p>',act('resume','Continuar treino','primary')+act('finish','Encerrar agora','secondary'));break
 case 'resume':modal.close();pause();break
 case 'finish':modal.close();finish(false);break
 case 'log':{
  const l=logs[n];sheet(title(l.p),'<p>'+fmt(l.sec)+' · '+levels[l.p.level]+'</p>'+l.seq.map(id=>'<p>'+db[id].name+' · '+gear[db[id].e]+'</p>').join(''),act('repeat:'+n,'Repetir plano · '+l.p.time+' min','primary'));break
 }
 case 'repeat':{
  const l=logs[n];p={...structuredClone(l.p),sound:p.sound};page=0;dismiss();commit();l.seq.forEach((id,i)=>swap(plan,i,id));remember();render();window.scrollTo(0,0);break
 }
 }
})
render();requestAnimationFrame(draw)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})

