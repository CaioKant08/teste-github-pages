// Coordenadas em centímetros. X lateral, Y vertical e Z anterior.
const add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0)
const len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1)),mix=(a,b,t)=>add(a,mul(sub(b,a),t))
const {sin,cos,PI,sqrt}=Math,rad=PI/180,up=[0,1,0],side=[1,0,0],front=[0,0,1]
const vec=(deg,r,x=0)=>[x,r*cos(deg*rad),r*sin(deg*rad)]
function joint(a,b,l1,l2,pole){
 const d=sub(b,a),L=Math.min(l1+l2,Math.max(.01,len(d))),axis=unit(d)
 const bend=unit(sub(pole,mul(axis,dot(axis,pole))))
 const f=(L*L+l1*l1-l2*l2)/(2*L)
 return add(add(a,mul(axis,f)),mul(bend,sqrt(Math.max(0,l1*l1-f*f))))
}
const is=(id,ids)=>ids.split(' ').includes(id)
function pose(id,time){
 const has=ids=>is(id,ids)
 const speed=has('run jack climb')?1.14:has('march step lowjack box')?1.85:has('bird bug bike lunge tap quadTap')?5.6:3.25
 const ph=2*PI*time/speed,u=(1-cos(ph))/2
 const supine=has('crunch bike bug bridge single floor'),prone=has('prone w'),quad=has('bird donkey quadTap'),push=has('push close knees narrow tap climb pike'),hanging=has('pull hang scap')
 const low=supine||prone||push||quad
 let H=[0,91,0],incline=0,tilt=0,yaw=has('raise band sweep press jack lowjack step esteps box pull scap')?18:has('selfcurl ecurl bcurl dcurl march run')?42:low?71:65
 let height=low?132:hanging||has('press jack lowjack')?244:205,center=low?44:hanging?107:height===244?108:86
 let dep=0,heel=0,offset=0,at=0
 if(has('squat half goblet softcalf esteps')){
   dep=has('softcalf')?.36:has('esteps')?.48:id==='half'?.62*u:u
   H=[0,91-37*dep,-26*dep];incline=dep*34
 }
 if(has('calf dcalf softcalf')){heel=10*u;H[1]+=heel;H[2]+=heel*.35}
 if(has('hinge dlift blift drow brow kick')){
   const f=has('drow brow kick')?1:u
   H=[0,91-14*f,-22*f];incline=58*f
 }
 if(id==='lunge'){dep=sin(ph)**2;H=[0,91-39*dep,-18*dep];incline=12*dep}
 if(has('step esteps')){offset=sin(ph);H[0]=offset*18;H[1]-=4;incline+=6}
 if(has('march run box')){H[1]-=id==='box'?5:3;incline=has('run')?8:0}
 if(id==='jack'){H[1]+=9*Math.abs(sin(ph))-6*u}
 if(id==='lowjack')H[1]-=5*sin(ph)**2
 if(id==='wall'){incline=12+15*u;H=[0,7+84*cos(incline*rad),84*sin(incline*rad)];yaw=74}
 if(hanging){H=[0,90+(id==='pull'?48:id==='scap'?6:0)*u,0];incline=id==='pull'?-8*u:0}
 if(supine){
   H=[0,12,10];incline=-90
   if(has('bridge single')){H[1]+=28*u;incline-=33*u;H[2]-=10*u}
   if(has('crunch bike')){incline+=id==='bike'?19:24*u;tilt=10}
 }
 if(prone){H=[0,11,-9];incline=90-(id==='prone'?13:6)*u;tilt=2}
 if(quad){H=[0,49,-21];incline=86;height=144}
 if(push){
   const kneel=has('knees narrow'),anchor=kneel?[0,6,-45]:[0,10,-72],dist=kneel?94:135
   let angle=Math.asin(((55-(has('climb tap')?0:id==='narrow'?20:33*u))-anchor[1])/dist)
   incline=90-angle/rad;H=add(anchor,vec(incline,dist-52))
   if(id==='pike'){H=[0,76-10*u,-10];incline=115+14*u;height=145}
 }
 const S=add(H,vec(incline,52)), head=vec(incline+tilt,1),forward=vec(incline+tilt+90,1)
 let limbs=[]
 for(let s of [-1,1]){
   let hip=add(H,[s*9,0,0]),sh=add(S,[s*18,0,0])
   let ankle=[s*14,7+heel,heel*.35],knee,elbow,hand,footAngle=0
   let v=Math.max(0,s*sin(ph))**2,back=Math.max(0,-s*sin(ph))**2
   if(id==='lunge'&&s*sin(ph)>0){ankle=[s*13,7+13*dep,-65*dep];footAngle=62*dep}
   if(has('step esteps'))ankle=[s*(id==='step'?10:18)+offset*18+s*12*Math.abs(cos(ph)),7+4*v,0]
   if(has('march run')){
     knee=add(hip,vec(180-(id==='march'?68:85)*v+back*12,42))
     ankle=add(knee,vec(180+(id==='run'?55:15)*v+back*(id==='run'?52:14),41))
     ankle[1]=Math.max(7,ankle[1]);footAngle=30*v
   }
   if(has('jack lowjack')){
     let f=id==='jack'?u:v
     ankle=[s*(10+29*f),7+(id==='jack'?9*Math.abs(sin(ph)):0),0]
   }
   if(hanging){
     let a=id==='hang'?95*u:0
     knee=add(hip,vec(180-a,42));ankle=add(knee,vec(206-23*u,40));footAngle=50
   }
   if(supine){
     ankle=[s*14,7,69]
     if(id==='single'&&s===1){knee=add(hip,vec(60,42));ankle=add(knee,vec(60,41));footAngle=-30}
     if(has('bug bike')){
       let t=id==='bug'?v:(1+s*cos(ph))/2
       knee=add(hip,vec((id==='bug'?0:-12)+t*78,42))
       ankle=add(knee,vec(90-12*t,41));footAngle=-85
     }
     knee=knee||joint(hip,ankle,43,42,up)
   }
   if(prone){ankle=[s*10,7,-91];knee=mix(hip,ankle,.51);footAngle=84}
   if(quad){
     let f=id==='donkey'&&s===1?u:id==='bird'?v:0
     knee=add(hip,vec(180+90*f,43));ankle=add(knee,vec(270+(id==='donkey'?90*f:0),41));footAngle=77-f*48
   }
   if(push){
     ankle=[s*14,10,-72];footAngle=69
     knee=mix(hip,ankle,.51)
     if(has('knees narrow')){knee=[s*11,6,-45];ankle=[s*11,23,-82]}
     if(id==='climb'){knee=add(hip,vec(260-114*v,42));ankle=add(knee,vec(247-8*v,41));ankle[1]=Math.max(9,ankle[1])}
     if(id==='pike'){ankle=[s*13,16,-66];knee=joint(hip,ankle,43,42,front)}
   }
   knee=knee||joint(hip,ankle,43,42,front)
   if(has('calf softcalf dcalf'))footAngle=u*36
   function arm(a,b){elbow=add(sh,vec(a,27,s*3));hand=add(elbow,vec(b,25,s*1))}
   arm(176,165)
   if(has('squat half lunge hinge softcalf'))arm(102,85)
   if(id==='goblet'){hand=add(S,vec(incline+110,17,s*5));elbow=joint(sh,hand,26,24,[s*.3,-1,0])}
   if(has('march run step esteps'))arm(178+38*s*sin(ph),91+52*s*sin(ph))
   if(has('jack lowjack raise')){
     const a=(id==='raise'?84*u:146*(id==='jack'?u:v+back))+6
     elbow=add(sh,[s*sin(a*rad)*27,-cos(a*rad)*27,2]);hand=add(elbow,[s*sin((a+5)*rad)*24,-cos((a+5)*rad)*24,5])
   }
   if(has('sweep band')){
     const a=7+76*u
     elbow=add(sh,[s*sin(a*rad)*27,-2,cos(a*rad)*27]);hand=add(elbow,[s*sin(a*rad)*25,0,cos(a*rad)*25])
   }
   if(id==='box'){hand=add(sh,[s*-6,11-10*v,17+34*v]);elbow=joint(sh,hand,27,25,[s*.6,-1,0])}
   if(id==='selfcurl'){
     const el=add(add(S,[-14,0,0]),vec(167,27)),wrist=add(el,vec(132-95*u,25,6))
     if(s===-1){elbow=el;hand=wrist}
     else{hand=add(wrist,[1,5,0]);elbow=joint(sh,hand,27,25,[1,-1,0])}
   }
   if(has('dcurl bcurl ecurl'))arm(174,161-138*u)
   if(has('dlift blift'))arm(180,174)
   if(has('brow drow'))arm(177+75*u,174+10*u)
   if(id==='kick')arm(243,168+77*u)
   if(id==='press'){hand=add(sh,[s*(15-10*u),15+36*u,5]);elbow=joint(sh,hand,27,25,[s,-1,0])}
   if(id==='wall'){hand=[s*22,137,78];elbow=joint(sh,hand,27,26,[s*.7,-1,-.3])}
   if(hanging){hand=[s*29,193,6];elbow=joint(sh,hand,28,26,[s*.55,-1,-.55])}
   if(quad||push){
     let t=has('tap quadTap')?v:0
     hand=mix([s*(has('close narrow')?17:23),4,quad?33:id==='pike'?49:55],add(S,[-s*17,-6,-4]),t)
     if(has('knees narrow'))hand[2]=38
     if(id==='bird')hand=add(sh,vec(180-back*92,51))
     elbow=joint(sh,hand,27,26,[s*(has('close narrow')?.12:.6),.75,-1])
   }
   if(supine){
     if(has('single bridge'))arm(93,97)
     if(id==='crunch')arm(77,75)
     if(id==='bug')arm(-80*back,-80*back)
     if(id==='bike'){hand=add(S,[s*10,10,-13]);elbow=add(sh,[s*14,13,2+16*s*cos(ph)])}
     if(id==='floor'){hand=add(sh,[s*13*(1-u),23+29*u,6]);elbow=joint(sh,hand,27,25,[s,-1,.55])}
   }
   if(prone){
     if(id==='prone')arm(263,268)
     else {elbow=add(sh,[s*(6+16*u),-2,26-40*u]);hand=add(elbow,[s*6,0,24])}
   }
   limbs.push({s,hip,sh,knee,ankle,elbow,hand,footAngle})
 }
 return {H,S,head,forward,limbs,height,center,yaw,low,hanging}
}
function frame(id,t,mini=false,turn=false){
 const {H,S,head,forward,limbs,height,center,yaw,low,hanging}=pose(id,t)
 const a=(turn?Math.max(0,yaw-51):yaw)*rad
 const elev=low?.20:.105
 const project=([x,y,z])=>[x*cos(a)+z*sin(a)-(id==='wall'?30:id==='hinge'?12:0),center-y+(z*cos(a)-x*sin(a))*elev]
 const num=n=>+n.toFixed(2)
 let out=''
 const path=(p,c)=>{out+='<path fill="'+c+'" d="M'+p.map(v=>v.map(num).join(' ')).join('L')+'Z"/>'}
 const dot2=(p,r,c,ry=r)=>{out+='<ellipse cx="'+num(p[0])+'" cy="'+num(p[1])+'" rx="'+num(r)+'" ry="'+num(ry)+'" fill="'+c+'"/>'}
 const ball=(p,r,c)=>dot2(project(p),r,c)
 function bone(p,q,r,R,c){
   let A=project(p),B=project(q),d=unit(sub(B,A)),n=[d[1],-d[0]]
   path([add(A,mul(n,r)),add(B,mul(n,R)),sub(B,mul(n,R)),sub(A,mul(n,r))],c)
   dot2(A,r,c);dot2(B,R,c)
 }
 const line=(p,q,w,c)=>bone(p,q,w,w,c)
 const coal='#171b22',dark='#303741',grey='#505966',white='#f3f5f4',orange='#ff6529',red='#bf3f19',tan='#e0a078',shade='#ac694d'
 const [near,far]=limbs
 if(!mini){
   dot2([0,center+2],low?98:62,'#131518',low?9:6)
   if(low)path([[-111,center-4],[92,center-4],[113,center+5],[-92,center+5]],'#444950')
 }
 if(id==='wall')line([0,0,83],[0,182,83],2,'#83888e')
 if(hanging)line([-80,193,6],[80,193,6],2.6,'#b8bec6')
 function weights(p,big=false){
   const size=big?55:9
   line(add(p,[-size,0,0]),add(p,[size,0,0]),1.7,'#b6bec9')
   for(let d of [1,-1]){
     let q=add(p,[d*size,0,0]),r=big?16:7
     ball(q,r+1,'#9ca5ae');ball(q,r,coal);ball(q,r*.62,grey);ball(q,r*.29,white)
   }
 }
 function leg({hip,knee,ankle,footAngle,s},back){
   let skin=back?shade:tan
   let sock=mix(ankle,knee,.24)
   bone(hip,knee,10,5.3,skin);bone(knee,mix(knee,ankle,.32),5.4,6.5,skin);bone(mix(knee,ankle,.32),ankle,6.5,3.1,skin)
   bone(ankle,sock,4.3,4.6,back?'#aeb5b9':white)
   line(mix(ankle,sock,.74),mix(ankle,sock,.89),4.65,coal)
   const f=vec(90+footAngle,1,s*.12),d=vec(180+footAngle,1)
   const toe=add(add(ankle,mul(f,16)),mul(d,3)),heel=add(ankle,mul(f,-3))
   bone(heel,toe,5.7,3.8,back?'#9299a3':white)
   line(add(heel,mul(d,5)),add(toe,mul(d,3)),1.65,back?red:orange)
   bone(hip,mix(hip,knee,.53),11,9.1,back?coal:dark)
   if(!back){
     line(add(hip,[-8,0,0]),add(mix(hip,knee,.48),[-8,0,0]),1.35,'#838b97')
     line(add(mix(hip,knee,.37),[-8,0,1]),add(mix(hip,knee,.5),[-8,0,1]),1.35,orange)
   }
 }
 function arm({sh,elbow,hand,s},back){
   let skin=back?shade:tan
   const b=mix(sh,elbow,.44),m=mix(elbow,hand,.29)
   bone(sh,b,7.5,6.3,skin);bone(b,elbow,6.3,4.3,skin)
   bone(elbow,m,4.5,5.1,skin);bone(m,hand,5.1,2.9,skin)
   line(mix(elbow,hand,.78),mix(elbow,hand,.91),3.8,coal)
   ball(hand,4.45,skin)
   if(db[id].e===1&&id!=='goblet')weights(hand)
   if(id==='ecurl')line(hand,add(limbs[s===-1?0:1].ankle,[0,-5,3]),1.2,'#f5c63d')
 }
 if(id!=='selfcurl')arm(far,true);leg(far,true)
 const axis=unit(sub(S,H)),neck=add(S,mul(axis,6)),face=add(neck,mul(head,11))
 bone(S,neck,8,6,shade);bone(neck,face,5.9,6.8,shade)
 bone(H,mix(H,S,.26),13,11,red)
 bone(mix(H,S,.22),mix(H,S,.83),11.6,15,orange)
 bone(mix(H,S,.73),S,14,10,orange)
 bone(add(near.sh,[5,-1,0]),add(far.sh,[-5,-1,0]),8,8,orange)
 bone(add(near.sh,[6,-1,0]),mix(H,S,.42),7,9,orange)
 bone(mix(H,S,.04),H,13.5,14,dark)
 leg(near,false)
 const F=(y,z,x=0)=>add(face,add(add(mul(head,y),mul(forward,z)),[x,0,0]))
 bone(F(3,0),F(-5,3),9.2,7.4,tan)
 bone(F(-1,7),F(-3,10),2.4,1.4,tan)
 bone(F(5,-1),F(7,2),8.6,7.6,coal)
 bone(F(4,-5),F(-3,-6),5.8,3.8,coal)
 bone(F(9,0),F(10,7),4,3.7,coal)
 ball(F(-1,-1,-8),2.3,tan)
 for(let s of [1,-1])if(s===-1||a<.45){ball(F(0,8,s*4),.95,coal);line(F(2,8,s*3),F(2.5,7,s*6),.62,coal)}
 line(F(-7,9,-3),F(-7.5,9,0),.6,shade)
 if(db[id].e===3)weights(mix(near.hand,far.hand,.5),true)
 if(id==='goblet')weights(mix(near.hand,far.hand,.5))
 if(id==='selfcurl')arm(far,true);arm(near,false)
 if(id==='band')line(near.hand,far.hand,1.9,'#f5c63d')
 if(id==='esteps')line(mix(near.hip,near.knee,.68),mix(far.hip,far.knee,.68),4,'#f5c63d')
 let h=height,w=Math.max(h*1.55,low?230:200)
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="'+[-w/2,-h/2,w,h].join(' ')+'">'+out+'</svg>'
}

