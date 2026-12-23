const groups=['Corpo inteiro','Abdômen','Ombros','Braços','Pernas','Glúteos','Peito','Costas','Panturrilhas','Cardio']
const levels=['Iniciante','Intermediário','Avançado'], goals=['Hipertrofia','Queimar calorias'], gear=['Peso corporal','Halteres','Barra fixa','Barra com carga','Elástico']
const db={}
const data=`
march|Marcha no lugar|94|0|0|Eleve um joelho por vez.|Balance os braços e pouse o pé suavemente.
step|Passo lateral|945|0|0|Dê um passo e aproxime o outro pé.|Mantenha os joelhos soltos e alterne os lados.
sweep|Abertura de braços|26|0|0|Estenda os braços à frente.|Abra até alinhar com os ombros, sem forçar.
half|Meio agachamento|45|0|0|Afaste os pés na largura dos ombros.|Leve o quadril para trás e flexione pouco os joelhos.
squat|Agachamento|45|0|0|Mantenha os calcanhares no chão.|Desça o quadril entre as pernas e suba sem impulso.
lunge|Afundo reverso|45|1|0|Dê um passo para trás e flexione os joelhos.|Empurre o chão com o pé da frente e alterne.
hinge|Bom dia|457|0|0|Solte os joelhos e leve o quadril para trás.|Incline o tronco com as costas neutras e volte.
bridge|Ponte de glúteos|54|0|0|Deite com os joelhos dobrados e pés apoiados.|Eleve o quadril sem arquear a lombar.
single|Ponte unilateral|54|1|0|Estenda uma perna e apoie o outro pé.|Suba o quadril nivelado. Troque na metade.
donkey|Coice em quatro apoios|54|0|0|Apoie mãos e joelhos. Mantenha a barriga firme.|Eleve a coxa sem girar o quadril. Troque na metade.
calf|Elevação de panturrilha|8|0|0|Mantenha a ponta dos pés no chão.|Suba os calcanhares, segure e desça devagar.
softcalf|Panturrilha com joelhos flexionados|8|0|0|Flexione um pouco os joelhos e mantenha a posição.|Suba e desça os calcanhares com controle.
wall|Flexão na parede|632|0|0|Apoie as mãos na parede na altura do peito.|Aproxime o peito e empurre, mantendo o corpo alinhado.
knees|Flexão de joelhos|632|0|0|Apoie os joelhos e alinhe o quadril ao tronco.|Flexione os cotovelos em diagonal e empurre o chão.
push|Flexão de braços|632|1|0|Alinhe ombros, quadril e tornozelos.|Desça o peito controlando os cotovelos. Empurre o chão.
close|Flexão fechada|36|2|0|Posicione as mãos logo abaixo dos ombros.|Desça com os cotovelos junto ao corpo e suba.
narrow|Flexão curta de tríceps|36|0|0|Apoie os joelhos. Mãos na largura dos ombros.|Dobre pouco os cotovelos junto ao corpo e empurre.
tap|Toque nos ombros|213|1|0|Comece em prancha alta com os pés afastados.|Toque o ombro oposto sem girar o quadril. Alterne.
quadTap|Toque em quatro apoios|213|0|0|Apoie as mãos sob os ombros e os joelhos sob o quadril.|Toque o ombro oposto e alterne sem balançar.
pike|Flexão em V|236|2|0|Eleve o quadril e mantenha os joelhos soltos.|Aproxime a cabeça do chão sem encostar e empurre.
bird|Perdigueiro|715|0|0|Comece em quatro apoios, com a coluna neutra.|Estenda braço e perna opostos. Volte devagar e alterne.
prone|Extensão de tronco|75|0|0|Deite de bruços. Deixe os braços ao lado do corpo.|Eleve o peito só um pouco, olhando para baixo.
w|Puxada em W|72|0|0|De bruços, estenda os braços à frente.|Puxe os cotovelos para as costelas, formando um W.
crunch|Abdominal curto|1|0|0|Dobre os joelhos e estenda os braços à frente.|Solte o ar e eleve os ombros sem puxar a cabeça.
bug|Inseto morto|1|0|0|Deite com quadris e joelhos a 90 graus.|Estenda braço e perna opostos sem arquear as costas. Alterne.
bike|Bicicleta no solo|1|1|0|Eleve os ombros sem puxar o pescoço.|Gire o tronco rumo ao joelho oposto. Alterne.
climb|Escalador|912|1|0|Fique em prancha alta com o abdômen firme.|Traga um joelho por vez ao peito sem saltar.
jack|Polichinelo|984|1|0|Abra as pernas enquanto eleva os braços.|Volte ao centro e aterrisse com os joelhos soltos.
lowjack|Polichinelo sem salto|924|0|0|Abra um pé para o lado enquanto sobe os braços.|Volte ao centro e alterne o pé.
run|Corrida estacionária|948|1|0|Corra com passadas curtas e leves.|Movimente os braços e mantenha o tronco alto.
box|Soco alternado|923|0|0|Com os joelhos soltos, mantenha a guarda alta.|Estenda um braço de cada vez sem travar o cotovelo.
goblet|Agachamento com halter|45|0|1|Segure um halter junto ao peito.|Agache com os pés firmes e suba com controle.
selfcurl|Rosca com resistência manual|3|0|0|Com a palma para cima, apoie a outra mão sobre o punho.|Dobre o braço contra uma pressão leve. Troque na metade.
dcurl|Rosca com halteres|3|0|1|Mantenha os cotovelos ao lado do tronco.|Flexione os braços sem balançar o corpo.
raise|Elevação lateral|2|0|1|Use carga leve e deixe os cotovelos soltos.|Eleve os braços até a linha dos ombros e volte.
press|Desenvolvimento com halteres|23|1|1|Comece com os pesos ao lado dos ombros.|Empurre para cima sem arquear a lombar.
floor|Supino no chão|63|0|1|Deite e apoie os pés. Mantenha os punhos retos.|Empurre os pesos para cima. Desça até os braços tocarem o chão.
drow|Remada com halteres|732|0|1|Incline o tronco a partir do quadril, costas neutras.|Traga os pesos para as costelas e desça sem impulso.
dcalf|Panturrilha com halteres|8|0|1|Segure os pesos junto às coxas.|Eleve os calcanhares e desça devagar.
dlift|Terra romeno com halteres|547|1|1|Leve o quadril para trás com joelhos soltos.|Deslize os pesos junto às pernas. Volte sem arquear.
kick|Tríceps coice|3|1|1|Incline o tronco e fixe os cotovelos junto às costelas.|Estenda os braços para trás. Volte devagar.
pull|Barra fixa|73|2|2|Confira a fixação. Segure com palmas para a frente.|Suba o queixo até a barra sem embalo e desça devagar.
scap|Depressão escapular na barra|72|1|2|Use uma barra firme e mantenha os braços estendidos.|Afaste os ombros das orelhas e volte sem balançar.
hang|Joelhos na barra|13|2|2|Segure na barra fixa com os ombros ativos.|Eleve os joelhos sem embalo e desça devagar.
brow|Remada com barra|73|1|3|Incline o tronco com a coluna neutra.|Puxe a barra até o abdômen e desça com controle.
bcurl|Rosca com barra|3|1|3|Segure a barra com as palmas para cima.|Dobre os cotovelos sem mover o tronco e desça.
blift|Terra romeno com barra|457|1|3|Segure a barra junto às coxas, joelhos soltos.|Leve o quadril para trás e volte mantendo a barra perto.
band|Abertura com elástico|72|0|4|Confira o elástico e segure à frente do peito.|Afaste as mãos até abrir os braços. Volte devagar.
ecurl|Rosca com elástico|3|0|4|Firme o centro do elástico sob os dois pés.|Dobre os cotovelos junto ao corpo e retorne sem soltar.
esteps|Passo com miniband|54|0|4|Coloque um elástico em laço acima dos joelhos.|Flexione um pouco e dê passos laterais sem perder a tensão.
`
for(let line of data.trim().split('\n')){
 let [id,name,g,l,e,a,b]=line.split('|')
 db[id]={id,name,g:[...g].map(Number),l:+l,e:+e,a,b}
}
const defaults={goal:0,level:0,time:20,focus:[],gear:[],seed:0,sound:true}
const title=p=>p.focus.length?p.focus.map(i=>groups[i]).join(' + '):groups[0]
const available=(x,p)=>x.l<=p.level&&(!x.e||p.gear.includes(x.e))
const warmIds=['march','sweep','half','step']
function build(p){
 const total=p.time*60, burn=p.goal===1, warm=Math.min(300,total*.2), cool=Math.min(120,total*.1)
 let seconds=total-warm-cool,work=(burn?[30,38,45]:[32,38,44])[p.level], rest=(burn?[25,20,15]:[48,47,46])[p.level]
 let slots=Math.max(3,Math.round((seconds+rest)/(work+rest)))
 let count=Math.min(slots,slots>=12?Math.ceil(slots/Math.ceil(slots/9)):slots,10)
 if(p.focus.length&&!burn)count=Math.min(count,Math.max(5,Math.ceil(slots/4)))
 let seq=[],pool=Object.values(db).filter(x=>available(x,p)&&!(burn?['sweep','half']:warmIds).includes(x.id))
 let base=[4,6,7,1,5,2,8,3,4,7], focus=p.focus
 let rnd=p.seed+27
 const random=()=>{rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return rnd/4294967296}
 let j=0,k=0
 for(let i=0;i<count;i++){
   let cardio=burn&&i%2===1&&count-i>Math.max(0,focus.length-k)
   let target=cardio?9:focus.length&&(k<focus.length||j%3!==2)?focus[k++%focus.length]:base[j%base.length]
   if(!cardio)j++
   let options=pool.filter(x=>!seq.includes(x.id))
   if(!options.some(x=>x.g.includes(target)))target=base[(i+2)%base.length]
   let score=x=>(x.g[0]===target?27:x.g.includes(target)?16:0)+(x.e?4:0)-(warmIds.includes(x.id)?8:0)+(i===0&&!p.seed&&!p.gear.length&&x.id==='squat'&&target===4?5:0)+x.l*1.4+(x.g[0]===9&&target!==9?-8:0)+random()*(p.seed?6:1)
   let best=options.map(x=>[x,score(x)]).sort((a,b)=>b[1]-a[1])[0][0]
   seq.push(best.id)
 }
 const step=(id,sec,phase,extra={})=>({id,sec,phase,...extra})
 const pre=warmIds.map(id=>step(id,warm/4,0))
 const post=['step','march'].map(id=>step(id,cool/2,2))
 let gap=Math.min(10,Math.floor((seconds-work*slots-10*(slots-1))/2))
 let main=[],left=seconds-work*slots-2*gap
 if(gap>0)main.push(step('rest',gap,1,{prep:true}))
 for(let i=0;i<slots;i++){
   let index=i%count,round=1+Math.floor(i/count)
   main.push(step(seq[index],work,1,{index,round}))
   if(i<slots-1){let sec=Math.round(left/(slots-1-i));left-=sec;main.push(step('rest',sec,1,{index,round}))}
 }
 if(gap>0)main.push(step('rest',gap,1,{prep:true}))
 return {seq,pre,post,main,steps:[...pre,...main,...post]}
}
function swap(plan,index,id){
 plan.seq[index]=id
 plan.main.filter(x=>x.index===index&&x.id!=='rest').forEach(x=>x.id=id)
}
