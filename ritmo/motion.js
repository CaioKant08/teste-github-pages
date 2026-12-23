// Ritmo • animação esquelética. Escala em cm. Y para cima, Z à frente.
const is=(id,set)=>set.split(' ').includes(id)
const RitmoMotion=(()=>{
'use strict'
const {PI,cos,sin,hypot,sqrt,abs,max,min,pow}=Math,R=PI/180
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const at=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t]
const mix=(a,b,t)=>at(a,sub(b,a),t)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const len=a=>sqrt(dot(a,a)),unit=a=>mul(a,1/(len(a)||1))
const v=(a,l=1,x=0)=>[x,l*cos(R*a),l*sin(R*a)]
const clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),ramp=(x,a,b)=>smooth((x-a)/(b-a))
function joint(a,b,l,r,pole){
 const d=sub(b,a),L=min(l+r,max(abs(l-r)+.001,len(d))),e=unit(d)
 const x=(L*L+l*l-r*r)/(2*L)
 return at(at(a,e,x),unit(at(pole,e,-dot(e,pole))),sqrt(max(0,l*l-x*x)))
}
function cycle(id){
 if(is(id,'jack'))return 1.65
 if(is(id,'climb run'))return 1.32
 if(is(id,'step march lowjack box'))return 2.12
 if(is(id,'bike esteps'))return 3.25
 if(is(id,'quadTap tap'))return 4.1
 if(is(id,'bug bird lunge'))return 6.4
 if(is(id,'calf dcalf softcalf scap'))return 2.8
 if(is(id,'squat goblet half hinge blift dlift push knees narrow close pike wall'))return 3.65
 return 3.25
}
function pose(id,time){
 const has=s=>is(id,s),q=(time/cycle(id))%1,ph=q*2*PI,sw=sin(ph)
 const slowDown=has('squat half goblet hinge blift dlift push wall knees narrow close pike')
 const top=slowDown?.54:.40,u=ramp(q,.015,top)*(1-ramp(q,top+.085,.985)),wave=1-cos(2*ph)
 const alt=(s)=>((q+(s===1?0:.5))%1)*2
 const pulse=(s)=>{const h=alt(s);return ramp(h,0,.43)*(1-ramp(h,.55,1))}
 const supine=has('crunch bike bug bridge single floor'),prone=has('prone w'),quad=has('bird donkey quadTap'),push=has('push close knees narrow tap climb pike'),hanging=has('pull hang scap')
 const low=supine||prone||push||quad,kneel=has('knees narrow'),lift=has('hinge dlift blift drow brow kick')
 let H=[0,94,0],inc=0,tilt=0,twist=0,roll=0,heel=0,lean=0
 let width=13,baseZ=0
 if(has('squat half goblet softcalf esteps')){
   const f=id==='softcalf'?.38:id==='esteps'?.42+.04*wave:id==='half'?.58*u:u
   width=18;H=[0,94-43*f,-28*f];inc=35*f+3*sin(f*PI);tilt=-inc*.38
 }
 if(has('calf dcalf softcalf')){heel=34*u;H[1]+=8.1*u;H[2]+=5*u}
 if(lift){
   const f=has('drow brow kick')?1:u
   H=[0,94-13*f,-23*f];inc=(id==='kick'?66:61)*f;tilt=-f*7
 }
 let phase=q*2%1,plant=ramp(phase,0,.29)*(1-ramp(phase,.73,1)),depth=ramp(phase,.16,.51)*(1-ramp(phase,.54,.87))
 if(id==='lunge'){H=[-3*sw,94-7*plant-39*depth,-19*plant-5*depth];inc=14*depth;tilt=-9*depth}
 const stride=(s)=>{let t=(q+(s===1?0:.75))%1;return ramp(t,0,.25)*(1-ramp(t,.5,.75))}
 if(has('step esteps')){
   H[0]=-18+36*(stride(1)+stride(-1))/2
   H[1]-=4+1.7*cos(4*ph);inc+=8
 }
 if(has('march run')){
   H=[-3.2*sw,91+(id==='run'?4.1:1.85)*(-cos(2*ph)),0];inc=id==='run'?9:2;twist=-sw*11
 }
 if(id==='box'){H=[sw*4,87+wave,0];inc=6;twist=sw*31;width=20}
 const spread=ramp(q,.045,.45)*(1-ramp(q,.53,.94)),bounce=sin(PI*clamp((phase-.06)/.81))**1.25
 if(id==='jack'){H[1]=89+12*bounce-4*spread}
 if(id==='lowjack'){H=[-6*sw,90-2*wave,0]}
 if(id==='wall'){inc=12+14*u;H=add([0,9,0],v(inc,85));tilt=-6}
 if(hanging){H=[0,105+(id==='pull'?53:id==='scap'?5:0)*u,-3-(id==='pull'?6*u:0)];inc=id==='pull'?-3*u:0}
 if(supine){
   H=[0,12,6];inc=-90
   if(has('bridge single')){inc=-90-34*u;H=[0,12+29*u,-46+52*cos(34*R*u)];tilt=34*u}
   if(has('crunch bike')){inc+=id==='bike'?20:25*u;tilt=id==='bike'?21:4+15*u}
   if(id==='bike')twist=27*cos(ph)
 }
 if(prone){H=[0,12,-13];inc=89-(id==='prone'?12:5)*u;tilt=-2}
 if(quad){H=[0,50,-24];inc=79;tilt=6}
 if(push){
   let anchor=kneel?[0,6,-52]:[0,20,-79],distance=kneel?95:138
   let y=63-(has('tap climb')?0:(id==='narrow'?21:42)*u)
   inc=90-Math.asin((y-anchor[1])/distance)/R
   H=add(anchor,v(inc,distance-52));tilt=5
   if(id==='pike'){H=[0,85-7*u,-6+9*u];inc=118+11*u;tilt=4}
 }
 if(has('tap quadTap'))H[0]=-sw*5
 if(id==='climb')H[0]=-sw*2
 const body=v(inc),fwd=v(inc+90),across=add(mul(X,cos(twist*R)),mul(fwd,sin(twist*R)))
 const chest=unit(cross(across,body)),S=at(H,body,52),head=v(inc+tilt),look=v(inc+tilt+90)
 const limbs=[]
 for(const s of [-1,1]){
   const f=pulse(s),b=pulse(-s),a=alt(s)
   let hip=at(H,X,9*s),sh=at(S,across,19*s),knee,ankle=[s*width,9,baseZ],foot=0,elbow,hand,flat=0
   if(heel){foot=heel;ankle=[width*s,9*cos(R*heel)+18*sin(R*heel),18*(1-cos(R*heel))+9*sin(R*heel)]}
   if(id==='lunge'&&a<1){
     foot=plant*53
     ankle=[s*13,9+11*plant+5*sin(PI*plant),-74*plant]
   }
   if(has('step esteps')){
     let w=stride(s);ankle=[s*(id==='step'?8:15)-18+36*w,9+6*sin(PI*w),0]
   }
   if(has('march run')){
     const run=id==='run',v1=max(0,sw*s),v2=max(0,-sw*s)
     const lift=max(0,s*sin(ph+.54)),drive=run?lift*lift:0
     foot=run?30*drive+18*v1:13*v1
     ankle=[s*11,9+(run?31:26)*v1*v1+drive*19,(run?35:29)*v1*v1-28*drive]
     knee=joint(hip,ankle,43,43,[s*.08,0,1])
   }
   if(has('jack lowjack')){
     const wide=id==='jack'?spread:f
     ankle=[s*(10+30*wide),9+(id==='jack'?10*bounce:6*sin(PI*f)),0]
   }
   if(hanging){
     let d=id==='hang'?u:0
     knee=add(hip,v(178-103*d,43));ankle=add(knee,v(204-21*d,43));foot=36
   }
   if(supine){
     ankle=[s*13,9,66]
     if(id==='single'&&s===1){knee=add(hip,v(63+2*u,43));ankle=add(knee,v(63+2*u,43));foot=-40}
     if(has('bug bike')){
       let ext=id==='bug'?f:(1+s*cos(ph))/2
       knee=add(hip,v((id==='bug'?0:-20)+(id==='bug'?78:97)*ext,43))
       ankle=add(knee,v(90-12*ext,43));foot=-79
     }
     knee=knee||joint(hip,ankle,43,43,Y)
   }
   if(prone){ankle=[s*12,8,-98];knee=mix(hip,ankle,.5);foot=182}
   if(quad){
     let d=id==='donkey'&&s===-1?u:id==='bird'?f:0
     knee=add(hip,v(181+89*d,43));ankle=add(knee,v(272+(id==='donkey'?88*d:0),43));foot=181-(id==='donkey'?144:66)*d
   }
   if(push){
     ankle=[s*13,20,-79];foot=54;knee=mix(hip,ankle,.5)
     if(kneel){knee=[s*12,6,-52];ankle=[s*12,19,-93];foot=157}
     if(id==='climb'){
       let d=max(0,s*sw)**1.75
       ankle=[s*13,20+7*d,-79+72*d]
       knee=joint(hip,ankle,43,43,[s*.46,-1,.85])
       if(knee[1]<9)knee[1]=9
     }
     if(id==='pike'){ankle=[s*13,19,-63];knee=joint(hip,ankle,43,43,Z);foot=50}
   }
   if(!knee)knee=joint(hip,ankle,43,43,[s*.22,0,1])
   function arm(a,b,x=3){elbow=add(sh,v(a,30,s*x));hand=add(elbow,v(b,31,s*1))}
   arm(175,166)
   if(has('squat half softcalf'))arm(116-15*u,90-9*u)
   if(has('lunge hinge')){hand=add(S,add(mul(fwd,21),[s*5,-2,0]));elbow=joint(sh,hand,30,31,[s*.25,-1,0])}
   if(id==='goblet'){hand=add(S,add(mul(fwd,21),[s*6,-3,0]));elbow=joint(sh,hand,30,30,[s*.25,-1,0])}
   if(has('march run'))arm(171+s*42*sw,91+s*43*sin(ph-.16))
   if(has('step esteps'))arm(169+14*s*cos(ph),91+12*s*cos(ph))
   if(has('jack lowjack raise')){
     const w=(id==='raise'?78*u:150*(id==='jack'?spread:f+b))+9
     elbow=add(sh,[s*sin(w*R)*30,-cos(w*R)*30,4]);hand=add(elbow,[s*sin((w+3)*R)*29,-cos((w+3)*R)*29,9])
   }
   if(has('sweep band')){
     const w=(-8+91*u)*R
     elbow=add(sh,[s*sin(w)*30,-3,cos(w)*30]);hand=add(elbow,[s*sin(w)*31,1,cos(w)*31])
   }
   if(id==='box'){let jab=max(0,s*sw)**2;hand=add(sh,[-s*(7+7*jab),10-8*jab,18+41*jab]);elbow=joint(sh,hand,30,31,[s*.5,-1,0])}
   if(id==='selfcurl'){
     let el=add(S,[-14,-28,9]),wrist=add(el,v(131-98*u,30,7))
     if(s===-1){elbow=el;hand=wrist}else{hand=add(wrist,[1,5,0]);elbow=joint(sh,hand,30,31,[1,-1,0])}
   }
   if(has('dcurl bcurl ecurl'))arm(174-4*u,164-140*u)
   if(has('dlift blift'))arm(179+5*u,166+13*u)
   if(has('brow drow'))arm(180+69*u,179-3*u)
   if(id==='kick')arm(248,168+79*u)
   if(id==='press'){hand=add(sh,[s*(10-14*u),17+43*u,6]);elbow=joint(sh,hand,30,31,[s,-1,.1])}
   if(id==='wall'){hand=[s*23,141,87];elbow=joint(sh,hand,30,28,[s*.75,-1,-.5]);flat=1}
   if(hanging){hand=[s*29,216,9];elbow=joint(sh,hand,30,31,[s*.38,-1,-.9])}
   if(quad||push){
     let reach=has('tap quadTap')?f:0
     hand=mix([s*(has('close narrow')?16:23),3,quad?30:kneel?25:id==='pike'?49:45],add(S,[-s*16,-10,4]),reach)
     if(id==='bird'){hand=add(sh,v(180-b*99,57+4*b));hand[1]=max(3,hand[1]);reach=b}
     elbow=joint(sh,hand,30,29,[s*(has('close narrow')?.08:.65+reach),.55-reach*1.5,-1])
     flat=1-reach
   }
   if(supine){
     if(has('single bridge')){elbow=add(sh,[s*6,-6,29]);hand=add(elbow,[s,0,31])}
     if(id==='crunch')arm(77-9*u,73-6*u)
     if(id==='bug')arm(-81*b,-81*b)
     if(id==='bike'){hand=add(S,[s*10,12,-14]);elbow=joint(sh,hand,30,30,[s*.73,1,s*cos(ph)])}
     if(id==='floor'){hand=add(sh,[s*(22-32*u),26+33*u,8]);elbow=joint(sh,hand,30,31,[s,-1,.64])}
   }
   if(prone){
     if(id==='prone')arm(268,265)
     else{elbow=add(sh,[s*(5+23*u),-2,29-40*u]);hand=add(elbow,[s*7,0,30])}
   }
   limbs.push({s,hip,sh,knee,ankle,elbow,hand,foot,flat})
 }
 return {H,S,body,fwd,across,chest,head,look,limbs,low,hanging,quad,prone,supine,push,u,q}
}

// Ombra de contato amostrada a partir dos apoios, em coordenadas do piso.
function ground(p,id){
 if(p.hanging)return
 const low=p.low,sources=[]
 function contact(pt,r,weight){
   if(pt[1]>62)return
   sources.push([pt[0],pt[2],1/((r+pt[1]*.53)**2),weight/(1+(pt[1]/22)**2)])
 }
 contact(p.H,21,.92);contact(p.S,23,.86)
 contact(at(p.S,p.head,17),12,1)
 for(let l of p.limbs){
   contact(l.knee,10,.72);contact(l.ankle,11,1.1)
   contact(at(l.ankle,v(l.foot+90),12),9,.91)
   contact(l.hand,8,1.25);contact(l.elbow,8,.69)
 }
 let sx=low?39:68,sz=low?109:58,W=low?22:28,L=low?54:24
 for(let i=0;i<=W;i++)for(let j=0;j<=L;j++){
   const x=(i/W*2-1)*sx,z=(j/L*2-1)*(sz-(low?max(0,abs(x)-sx+4):0))
   let value=0
   for(let p of sources){
     const D=((p[0]-x)**2+(p[1]-z)**2)*p[2]
     if(D<6)value+=p[3]/(1+D+D*D)
   }
   const fade=low?1:clamp((sx-abs(x))/12)*clamp((sz-abs(z))/12)
   let factor=1-.76*value/(value+.72)*fade,depth=z*cam.c-x*cam.s,k=nv*6
   vertices[k]=x*cam.c+z*cam.s;vertices[k+1]=-depth*cam.h-.6;vertices[k+2]=depth*cam.b-.6
   let lit=low?.305-.036*(z/sz):40/255
   vertices[k+3]=lit*factor;vertices[k+4]=(lit+(low?.025:2/255))*factor;vertices[k+5]=(lit+(low?.065:6/255))*factor
   if(i&&j){
     const a=nv,b=a-1,c=a-L-1,d=c-1
     indices[ni++]=a;indices[ni++]=b;indices[ni++]=c
     indices[ni++]=b;indices[ni++]=c;indices[ni++]=d
   }
   nv++
 }
 if(low)for(let s of [-1,1]){
   rod([-34,-.33,99*s],[34,-.33,99*s],.34,panel,6)
   for(let i=0;i<3;i++)rod([-31+2.9*i,-.32,95*s],[-29+2.9*i,-.32,90*s],.64,orange,6)
 }
}

// Superfícies de seção variável e malhas indexadas. Uma única chamada de desenho por quadro.
const porcelain=[.819,.85,.878],bodyShade=[.74,.78,.815],light=[.966,.979,1],ink=[.115,.14,.185],carbon=[.19,.225,.273],panel=[.255,.29,.346],alloy=[.63,.69,.74],orange=[1,.315,.086],stripe=[1,.47,.18],mat=[.245,.266,.296],sole=[.086,.106,.135],black=[.065,.075,.097]
const vertices=new Float32Array(65535*6),indices=new Uint16Array(65535*6)
let nv,ni,cam,detail=1
const circles={}
function ring(n){
 if(!circles[n])circles[n]=Array.from({length:n},(_,i)=>[sin(2*PI*i/n),cos(2*PI*i/n)])
 return circles[n]
}
function surface(p,U,A,F,profile,color,N=16){
 const n=N<=8?N:Math.round(N*detail),tab=ring(n)
 for(let i=0;i<profile.length;i++){
   const [h,w,d=w,z=0,x=0]=profile[i]
   const b=profile[max(0,i-1)],c=profile[min(i+1,profile.length-1)]
   const scale=1/max(.001,c[0]-b[0]),ox=((c[4]||0)-(b[4]||0))*scale,oz=((c[3]||0)-(b[3]||0))*scale
   let dw=(c[1]-b[1])*scale,dd=((c[2]??c[1])-(b[2]??b[1]))*scale
   const center=at(at(at(p,A,h),U,x),F,z)
   for(let j=0;j<n;j++){
     const [sn,cs]=tab[j],a=w*sn,f=d*cs
     const px=center[0]+U[0]*a+F[0]*f,py=center[1]+U[1]*a+F[1]*f,pz=center[2]+U[2]*a+F[2]*f
     const nx=d*sn,nz=w*cs,ny=-(nx*(dw*sn+ox)+nz*(dd*cs+oz))
     const unitL=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
     const l=(nx*U[0]+nz*F[0]+ny*A[0])*unitL,m=(nx*U[1]+nz*F[1]+ny*A[1])*unitL,k=(nx*U[2]+nz*F[2]+ny*A[2])*unitL
     const rx=l*cam.c+k*cam.s,rz=k*cam.c-l*cam.s,ry=m*cam.b-rz*cam.h,eye=max(0,rz*cam.b+m*cam.h)
     const key=max(0,-rx*.52+ry*.74+eye*.43),rim=max(0,rx*.68+ry*.59-eye*.47)
     let spec=max(0,-rx*.31+ry*.44+eye*.842)
     spec*=spec;spec*=spec;spec*=spec;spec*=spec
     const sky=.40+.105*ry+.54*key+.17*rim
     const edge=(1-eye)*(1-eye)*(.13+.45*rim+.07*ry),hot=spec*.18
     const depth=pz*cam.c-px*cam.s,ao=(.89+.11*clamp((depth+30)/48))*(.78+.22*clamp(py/14))
     let idx=nv*6
     vertices[idx]=px*cam.c+pz*cam.s
     vertices[idx+1]=py*cam.b-depth*cam.h
     vertices[idx+2]=depth*cam.b+py*cam.h
     vertices[idx+3]=(color[0]*sky+edge*.8+hot)*ao
     vertices[idx+4]=(color[1]*(sky+.018)+edge*.91+hot*.96)*ao
     vertices[idx+5]=(color[2]*(sky+.042)+edge+hot*.93)*ao
     if(i){
       const v=nv,e=j===n-1?v-n+1:v+1
       indices[ni++]=v-n;indices[ni++]=e-n;indices[ni++]=v
       indices[ni++]=v;indices[ni++]=e-n;indices[ni++]=e
     }
     nv++
   }
 }
}
function basis(a,ref){
 let u=cross(a,ref)
 if(dot(u,u)<.0001)u=cross(a,abs(a[0])>.9?Y:X)
 u=unit(u);return [u,a,cross(u,a)]
}
function loft(p,q,ref,profile,color,n){
 let d=sub(q,p),l=len(d)
 surface(p,...basis(unit(d),ref),profile.map(r=>[r[0]*l,...r.slice(1)]),color,n)
}
const sphereProfiles={}
function oval(p,u,a,f,x,y,z,c,n=14){
 const rows=n>=16?10:n>=10?8:5
 const table=sphereProfiles[rows]??=Array.from({length:rows+1},(_,i)=>[-cos(PI*i/rows),max(.001,sin(PI*i/rows))])
 surface(p,u,a,f,table.map(([t,w])=>[y*t,x*w,z*w]),c,n)
}
function pod(p,q,ref,w,d,c,n=14){oval(mix(p,q,.5),...basis(unit(sub(q,p)),ref),w,len(sub(q,p))*.5,d,c,n)}
function ball(p,x,y,z,c,n=12){oval(p,X,Y,Z,x,y,z,c,n)}
function rod(p,q,w,c,n=10){
 const a=unit(sub(q,p)),l=len(sub(q,p)),m=min(l*.22,.21*w)
 surface(p,...basis(a,abs(a[0])>.94?Z:X),[[0,.01],[m*.1,w*.91],[m,w],[l-m,w],[l-m*.1,w*.91],[l,.01]],c,n)
}
function weight(p,dir,bar=false){
 const n=bar?24:10,w=bar?16:7.7,t=bar?57:9.8
 rod(at(p,dir,-t-3),at(p,dir,t+3),1.45,alloy)
 for(let s of [-1,1]){
   const go=d=>at(p,dir,s*d)
   rod(go(t-3.6),go(t+2.9),w,ink,n)
   rod(go(t-1.7),go(t+1.5),w+.2,carbon,n)
   rod(go(t+2.9),go(t+3.35),w*.78,black,n)
   rod(go(t+3.4),go(t+3.6),w*.54,orange,n)
   rod(go(t+3.62),go(t+3.84),w*.415,ink,n)
   rod(go(t+3.86),go(t+4.22),w*.19,alloy,n)
 }
}
function soleUnit(L,id){
 const {s,ankle:P,foot,knee}=L
 const a=v(foot),f=v(foot+90)
 const pt=(x,h,z)=>at(at(at(P,X,s*x),a,h),f,z)
 const layers=[[-7.6,.2,.3,3],[-7.45,5.1,13.7,5.8],[-5,5.35,13.6,5.8],[-3.7,5.2,13.2,5.5],[-1.8,4.85,11.2,4.15],[.8,4.55,7.8,1.1],[3.1,4.22,5.4,-1],[3.7,3.6,4.7,-1],[3.8,.1,.1,-1]]
 surface(P,X,a,f,layers,ink,16)
 surface(P,X,a,f,[[-9,.1,.1,6],[-8.95,5.1,13.9,6],[-8.35,5.45,14.1,6],[-7.25,5.53,14,6],[-6.25,5.4,13.76,6],[-6.1,.1,.1,6]],light,16)
 pod(pt(0,-6.6,-7.4),pt(0,-6.3,2.4),a,5.3,1.5,orange,10)
 for(let j=0;j<3;j++){
   rod(pt(4.95,-5.1,j*2),pt(4.84,-1.63,j*2+2.5),.49,j===0?orange:light,6)
   rod(pt(-2.6,.6-j*1.12,4+j*2),pt(2.6,.6-j*1.12,4+j*2),.57,alloy,6)
 }
}
function model(id,P,mini=false){
 const {H,S,body:A,fwd:F,across:U,chest:C,head,look,limbs,low,hanging,quad,push,prone,supine,u}=P
 const has=s=>is(id,s)
 const target=(ids)=>has(ids)?orange:porcelain
 const absTone=target('crunch bug bike tap climb hang quadTap')
 const pec=target('wall push knees floor sweep')
 const shoulder=target('pike press raise tap quadTap band box')
 const lat=target('w pull scap drow brow band prone bird')
 const bi=target('dcurl ecurl bcurl selfcurl pull')
 const tri=target('kick close narrow')
 const thigh=target('half squat lunge goblet jack run march lowjack')
 const calf=target('calf softcalf dcalf')
 const glute=has('donkey bridge single esteps step hinge blift dlift')
 const ham=target('blift dlift hinge bridge single')
 const core=(x,y,z)=>at(at(at(H,A,y),U,x),C,z)
 const neck=core(0,59,0),center=at(neck,head,11)
 if(!mini)ground(P,id)
 if(id==='wall'){
   for(let x of [-31,31])rod([x,0,89],[x,178,89],.85,panel)
   for(let y of [20,60,100,140,177])rod([-31,y,89],[31,y,89],.44,mat)
 }
 if(hanging){
   rod([-70,216,10],[70,216,10],1.85,alloy,14)
   for(let s of [-1,1]){rod([s*20,216,10],[s*40,216,10],2.15,ink);rod([s*40,216,10],[s*42,216,10],2.2,orange)}
 }
 // Tronco e cintura escapular
 surface(H,U,A,C,[[-3,9,8],[5,14,10],[13,13.7,9.6],[20,13,9.35],[28,14.9,10.3],[34,17,11.5],[41,18.8,12.05],[47,19.7,11],[51,18,9],[54,14,7],[56,9,6],[57,4,4]],porcelain,24)
 pod(core(0,48,-.8),at(neck,head,9),F,6.5,6.9,bodyShade,16)
 for(let s of [-1,1]){
   pod(core(s*2,57,-2.1),core(s*21,49,-1),C,4.2,6.9,porcelain)
   const U1=unit(at(U,A,.09*s)),A1=unit(cross(C,U1))
   oval(core(s*8.5,43,8.05),U1,A1,C,8.64,7.15,5.22,pec,20)
   pod(core(s*12,24,-3),core(s*16,49,-6),C,4.25,6,lat,16)
   pod(core(s*3,53,-5),core(s*11,31,-8),C,6,5.22,lat,16)
   pod(core(s*11.1,12,2),core(s*14,35,3.6),F,2.75,5,absTone,12)
   for(let i=0;i<4;i++){
     let y=[15.5,21.6,27.3,33][i],h=[4.76,3.97,3.81,3.83][i],d=[7.96,8.15,8.85,9.64][i]
     oval(core(s*(4+i*.29),y,d),U,A,C,4.88,h,2.47,absTone,14)
   }
 }
 // Cabeça e perfil
 const face=(x,y,z)=>at(at(at(center,X,x),head,y),look,z)
 surface(center,X,head,look,[[-11,.25,.3,5.4],[-10.3,3.25,4.1,4],[-8.7,5.17,6,2.55],[-6.4,6.38,7.28,1.38],[-3.1,7.2,8.75,.37],[-.3,7.74,9.23,-.4],[2.7,7.9,9.82,-.54],[5.7,7.64,9.54,-.76],[8.55,6.7,8.41,-.85],[10.6,5.16,6.53,-.92],[11.9,3.4,4.25,-1],[12.65,.2,.24,-1]],porcelain,24)
 surface(face(0,0,8.15),X,head,look,[[-4.1,.45,.5],[-3.5,1.43,1.57],[-2.9,1.34,2.25],[-2.5,1.23,2.1],[.74,.81,.96],[1.8,.3,.8]],porcelain,12)
 for(let s of [-1,1]){
   oval(face(7.5*s,-1,-.87),X,head,look,1.23,2.8,1.74,porcelain,12)
   pod(face(1*s,1.1,8.82),face(6*s,1.42,5.72),head,.78,.78,porcelain,10)
 }
 // Shorts e membros inferiores
 surface(H,U,A,C,[[-9,5,5],[-6,14.2,10],[-1,17,12.1,-1],[6,15.35,11],[12,14.85,10.15],[12.3,.1,.1]],ink,20)
 surface(H,U,A,C,[[9,15.5,10.63],[12.64,15.32,10.46],[13.04,13.4,9.15]],carbon,22)
 for(let L of limbs){
   const {s,hip,knee,ankle,elbow,hand,sh,flat}=L
   let out=[s,0,0],t=unit(sub(knee,hip)),k=unit(sub(ankle,knee))
   let sideT=unit(at(out,t,-dot(t,out))),ant=mul(cross(t,sideT),s)
   let leg=(r,o,z)=>at(at(mix(hip,knee,r),sideT,o),ant,z)
   loft(hip,knee,ant,[[0,8,.8],[.24,10.5,10.8],[.48,9.55,10.45],[.66,8.1,9.08],[.82,6.63,7.15],[.94,5.5,5.74],[1,5.05,5.31],[1.05,4.3,4.6]],porcelain,18)
   pod(leg(.19,.5,4.96),leg(.968,.5,4.6),ant,7.15,6.32,thigh,16)
   pod(leg(.24,5.6,1.97),leg(.91,4.63,2),ant,4.76,5.79,thigh)
   pod(leg(.21,.6,-5.34),leg(.92,1,-3.4),ant,6.66,6.32,ham)
   oval(core(8*s,.6,-5.47),U,A,C,9.4,10.9,8.15,glute?orange:ink,18)
   loft(hip,knee,ant,[[-.14,7,8],[-.03,10,11.2],[.15,11,12],[.34,11,12.1],[.435,10.55,11.96],[.446,8,9.1]],ink,18)
   loft(hip,knee,ant,[[.379,11.15,12.22],[.415,11.1,12.14]],carbon,18)
   pod(leg(-.04,8.86,-2.7),leg(.45,10.2,-1),ant,1.55,4.1,glute?orange:panel)
   for(let j=0;j<3;j++)rod(leg(.235,11.45,j*1.85-4),leg(.34,11.2,j*1.85-2.36),.44,j===0?stripe:light,6)
   ball(knee,5.47,5.75,5.64,porcelain,16)
   const shin=mul(unit(cross(k,out)),s)
   loft(knee,ankle,shin,[[-.05,4.3,4.52],[.055,5.41,5.65],[.16,5.34,6.18,-.54],[.33,5.83,7.32,-1.4],[.51,5.07,6.32,-1.2],[.7,3.83,4.91,-.75],[.9,3.3,3.71],[1,3.2,3.9]],porcelain,16)
   for(let j of [-1,1])pod(at(at(mix(knee,ankle,.083),shin,-2.6),out,j*2.46),at(at(mix(knee,ankle,.68),shin,-3.72),out,j*1.2),shin,3.73,5.61,calf,12)
   loft(knee,ankle,shin,[[.706,4.2,5.28,-.78],[.86,3.96,4.42],[1,4,4.45]],light,14)
   loft(knee,ankle,shin,[[.74,4.31,5.39,-.61],[.771,4.3,5.27,-.49]],ink,14)
   soleUnit(L,id)
   // Deltoide, bíceps, tríceps e antebraço
   const upper=unit(sub(elbow,sh)),fore=unit(sub(hand,elbow))
   let n=at(C,upper,-dot(upper,C))
   if(len(n)<.3)n=at(A,upper,-dot(upper,A))
   n=unit(n)
   if(has('dcurl ecurl bcurl selfcurl drow brow kick'))n=unit(at(fore,upper,-dot(fore,upper)))
   const arm=(t,d)=>at(mix(sh,elbow,t),n,d)
   loft(sh,elbow,n,[[-.06,5.95,5.94],[.16,7.1,7.3],[.38,5.85,6.05],[.6,5.31,6.3],[.82,4.26,4.95],[1,3.95,4.22]],porcelain,16)
   pod(arm(.19,2.84),arm(.93,2.7),n,4.98,4.92+1.2*max(0,-dot(upper,fore)),bi,16)
   pod(arm(.13,-2.91),arm(.965,-3.1),n,5.06,4.63,tri,16)
   pod(at(arm(-.23,0),out,.68),at(arm(.41,.1),out,1.34),n,7.63,8.16,shoulder,18)
   ball(elbow,4.33,4.27,4.27,porcelain)
   loft(elbow,hand,X,[[-.02,3.85,4],[.126,4.93,5.41],[.25,4.78,5.46],[.42,4.13,4.6],[.66,2.93,3.41],[.84,2.75,3.09],[.95,2.65,2.75]],porcelain,14)
   if(s===-1){
     rod(mix(elbow,hand,.69),mix(elbow,hand,.795),3.88,ink,14)
     rod(mix(elbow,hand,.775),mix(elbow,hand,.796),3.95,orange,14)
     ball(at(mix(elbow,hand,.737),out,3.3),1.16,2.39,2.44,black)
   }
   if(flat>.005||((id==='bridge'||id==='single')&&flat===0)){
     let wall=id==='wall',d=wall?Y:Z,normal=wall?mul(Z,-1):Y
     let dir=unit(mix(fore,d,flat||1)),lateral=unit(cross(normal,dir))
     if(len(lateral)<.5)lateral=X
     let base=at(at(hand,normal,-.8),dir,2),end=at(base,dir,4)
     pod(at(hand,fore,-6.8),end,normal,4.37,2.85,porcelain)
     for(let j=-1.5;j<=1.5;j++)rod(at(at(end,lateral,j*1.78),dir,-2),at(at(at(end,lateral,j*1.95),dir,5.4-abs(j)*.85),normal,-1.6),.97,porcelain,7)
     pod(at(base,lateral,-s*2),at(at(base,lateral,-s*6),dir,4),normal,1.3,1.19,porcelain,8)
   }else{
     pod(at(hand,fore,-6.65),at(hand,fore,5.47),X,4.41,4.12,porcelain)
     for(let j=-1.5;j<=1.5;j++)ball(at(at(hand,X,j*1.73),fore,1.9),1.56,2.85,2.76,porcelain,8)
     ball(at(at(hand,out,-3.06),fore,-.8),2.17,2.37,2.3,bodyShade,8)
   }
   if(db[id].e===1&&id!=='goblet')weight(hand,has('drow kick dcalf dlift')?Z:X)
   if(id==='ecurl')rod(hand,at(at(ankle,out,5),Y,-7),.85,stripe)
 }
 if(db[id].e===3)weight(mix(limbs[0].hand,limbs[1].hand,.5),X,true)
 if(id==='goblet')weight(at(mix(limbs[0].hand,limbs[1].hand,.5),A,-5),A)
 if(id==='band')rod(limbs[0].hand,limbs[1].hand,1,stripe)
 if(id==='esteps'){
   const points=limbs.map(l=>mix(l.hip,l.knee,.7))
   for(let z of [-1,1])rod(at(points[0],Z,9*z),at(points[1],Z,9*z),1.9,stripe)
   for(let p of points)rod(at(p,Y,-2),at(p,Y,2),9.41,stripe,18)
 }
}

// Enquadramento constante durante todo o ciclo.
function camera(id,turn=0){
 const has=s=>is(id,s)
 let yaw=64,alt=23,elev=8,rise=14
 if(has('step esteps raise press box sweep lowjack jack band')){yaw=12;alt=63}
 if(has('dcurl ecurl bcurl selfcurl march run goblet')){yaw=38;alt=75}
 if(has('pull scap')){yaw=23;alt=145}
 if(has('drow brow kick w prone')){yaw=121;alt=56;elev=16;rise=32}
 if(has('tap quadTap bird climb')){yaw=52;alt=135;elev=22;rise=34}
 if(has('push close narrow knees pike bridge single crunch bike bug floor donkey')){yaw=70;alt=34;elev=13;rise=32}
 if(has('calf softcalf dcalf')){yaw=133;alt=74}
 if(has('wall hang lunge dlift blift hinge')){yaw=72;alt=39}
 if(has('squat half')){yaw=62;alt=22}
 if(has('bug bike')){yaw=60;alt=128;elev=19;rise=35}
 if(has('floor')){yaw=59;alt=103;rise=35}
 const a=R*(yaw+(alt-yaw)*turn),e=R*(elev+(rise-elev)*turn)
 return {c:cos(a),s:sin(a),b:cos(e),h:sin(e)}
}
function bounds(){
 let x=1e4,X=-1e4,y=1e4,Y=-1e4
 for(let i=0;i<nv*6;i+=6){let a=vertices[i],b=vertices[i+1];x=min(x,a);X=max(X,a);y=min(y,b);Y=max(Y,b)}
 return [x,X,y,Y]
}
const boxes={"march":[[-30,58,-4,174],[-27,63,-5,172],[-30,63,-5,173]],"step":[[-44,56,-4,172],[-25,69,-9,171],[-33,69,-6,171]],"sweep":[[-83,86,-4,176],[-34,76,-6,172],[-64,82,-5,174]],"half":[[-32,73,-4,176],[-26,51,-7,172],[-29,66,-6,174]],"squat":[[-42,73,-4,176],[-29,51,-7,172],[-37,66,-6,174]],"lunge":[[-86,30,-3,176],[-66,34,-6,172],[-79,33,-5,174]],"hinge":[[-37,48,-3,176],[-32,42,-6,172],[-36,42,-5,174]],"bridge":[[-73,86,-10,54],[-49,60,-42,49],[-62,76,-25,52]],"single":[[-73,101,-10,80],[-49,67,-42,50],[-62,88,-25,62]],"donkey":[[-100,55,-9,101],[-67,45,-26,113],[-87,49,-18,106]],"calf":[[-22,31,-3,184],[-16,26,-6,180],[-16,25,-4,182]],"softcalf":[[-26,72,-3,166],[-26,78,-7,161],[-26,78,-5,164]],"wall":[[-12,96,-9,177],[-17,85,-22,164],[-15,92,-15,171]],"knees":[[-112,69,-9,81],[-76,48,-24,72],[-98,59,-17,70]],"push":[[-90,85,-10,72],[-64,57,-33,63],[-81,73,-22,60]],"close":[[-90,85,-9,72],[-64,57,-30,63],[-81,73,-19,60]],"narrow":[[-112,62,-7,81],[-76,44,-22,72],[-98,53,-15,70]],"tap":[[-81,70,-21,62],[-75,64,-36,98],[-92,82,-11,76]],"quadTap":[[-78,50,-18,69],[-73,48,-31,84],[-89,58,-12,73]],"pike":[[-75,66,-11,98],[-55,56,-34,90],[-68,64,-22,96]],"bird":[[-107,92,-20,87],[-98,86,-38,105],[-128,100,-10,77]],"prone":[[-108,61,-14,47],[-105,59,-17,56],[-119,70,-6,38]],"w":[[-108,106,-14,41],[-105,104,-38,56],[-119,105,-13,40]],"crunch":[[-73,86,-10,64],[-49,60,-42,75],[-62,76,-25,66]],"bug":[[-109,95,-5,90],[-104,89,-35,92],[-113,104,-8,80]],"bike":[[-79,95,-7,82],[-78,88,-17,93],[-71,103,-8,74]],"climb":[[-81,68,-21,61],[-75,62,-36,97],[-92,82,-11,75]],"jack":[[-80,85,-4,197],[-28,52,-12,202],[-60,76,-8,199]],"lowjack":[[-83,89,-4,197],[-30,54,-12,202],[-62,79,-8,199]],"run":[[-26,62,-4,175],[-26,69,-5,173],[-27,69,-5,174]],"box":[[-27,37,-4,169],[-18,74,-7,167],[-23,55,-6,168]],"goblet":[[-36,33,-4,176],[-43,33,-6,172],[-41,33,-6,174]],"selfcurl":[[-23,33,-4,176],[-16,42,-5,172],[-19,35,-5,174]],"dcurl":[[-26,55,-4,176],[-16,51,-5,172],[-19,55,-5,174]],"raise":[[-88,93,-4,176],[-36,59,-6,172],[-69,84,-5,174]],"press":[[-50,53,-4,212],[-21,33,-6,212],[-38,48,-5,212]],"floor":[[-67,81,-13,85],[-75,87,-28,71],[-76,88,-14,82]],"drow":[[-36,46,-5,130],[-36,47,-13,101],[-36,50,-8,118]],"dcalf":[[-23,41,-3,184],[-16,36,-6,180],[-16,35,-4,182]],"dlift":[[-37,48,-3,176],[-32,45,-6,172],[-36,45,-5,174]],"kick":[[-54,46,-5,125],[-54,45,-13,98],[-47,53,-8,113]],"pull":[[-62,69,4,240],[-53,65,0,231],[-37,20,2,237]],"scap":[[-62,69,4,220],[-53,65,0,224],[-31,20,2,227]],"hang":[[-32,50,2,225],[-50,62,2,221],[-33,50,2,224]],"brow":[[-47,64,-5,130],[-49,66,-13,101],[-36,50,-8,118]],"bcurl":[[-49,78,-4,176],[-19,65,-5,172],[-36,75,-5,174]],"blift":[[-37,54,-3,176],[-51,69,-6,172],[-40,64,-5,174]],"band":[[-83,86,-4,176],[-34,76,-6,172],[-64,82,-5,174]],"ecurl":[[-24,46,-4,176],[-16,46,-5,172],[-19,48,-5,174]],"esteps":[[-43,56,-4,145],[-36,72,-10,146],[-40,71,-7,145]]}
function scene(id,time,turn=0,mini=false,d=1){
 nv=0;ni=0;detail=d;cam=camera(id,turn)
 const p=pose(id,time)
 model(id,p,mini)
 return {nv,ni,vertices,indices}
}
function fit(id,turn,width,height,mini){
 let arr=boxes[id],a=arr[0],b=arr[1],m=arr[2],bounds=a.map((x,i)=>x*(1-turn)+turn*b[i]+4*turn*(1-turn)*(m[i]-(x+b[i])/2))
 let [left,right,bottom,top]=bounds
 const margin=mini?1.06:1.114
 let scale=min(width/(right-left),height/(top-bottom))/margin
 return [scale,(left+right)*.5,(top+bottom)*.5]
}
let zbuf
function raster(w,h,transform,pixels){
 const [scale,cx,cy]=transform
 const V=vertices,I=indices
 if(!zbuf||zbuf.length!==w*h)zbuf=new Float32Array(w*h)
 zbuf.fill(-1e4);pixels.fill(0)
 for(let i=0;i<nv*6;i+=6){V[i]=w/2+(V[i]-cx)*scale;V[i+1]=h/2-(V[i+1]-cy)*scale}
 for(let i=0;i<ni;i+=3){
   let a=I[i]*6,b=I[i+1]*6,c=I[i+2]*6
   const x=V[a],y=V[a+1],x1=V[b],y1=V[b+1],x2=V[c],y2=V[c+1]
   const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,area=dx*ey-dy*ex
   if(abs(area)<.00001)continue
   const l=max(0,Math.ceil(min(x,x1,x2))),r=min(w-1,Math.floor(max(x,x1,x2))),t=max(0,Math.ceil(min(y,y1,y2))),bot=min(h-1,Math.floor(max(y,y1,y2)))
   for(let py=t;py<=bot;py++)for(let px=l;px<=r;px++){
     let u=((px-x)*ey-(py-y)*ex)/area,v=(dx*(py-y)-dy*(px-x))/area,g=1-u-v
     if(u<0||v<0||g<0)continue
     let z=g*V[a+2]+u*V[b+2]+v*V[c+2],index=py*w+px
     if(z<=zbuf[index])continue
     zbuf[index]=z
     for(let j=0;j<3;j++)pixels[index*4+j]=(g*V[a+3+j]+u*V[b+3+j]+v*V[c+3+j])*255
     pixels[index*4+3]=255
   }
 }
 return pixels
}

// O mesmo modelo é usado no WebGL e na renderização de reserva em Canvas 2D.
let canvas,gpu,ctx,bitmap,viewAngle=0,current='',lastPaint=0
function configure(gl){
 const program=gl.createProgram()
 function shader(type,source){
   const sh=gl.createShader(type)
   gl.shaderSource(sh,source);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec3 position;attribute vec3 tint; uniform vec4 camera;varying lowp vec3 paint;void main(){paint=tint;gl_Position=vec4((position.xy-camera.xy)*camera.zw,-position.z/320.,1.);}')
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying lowp vec3 paint;void main(){gl_FragColor=vec4(paint,1.);}')
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL')
 gl.useProgram(program)
 const uniform=gl.getUniformLocation(program,'camera')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(let [index,name] of ['position','tint'].entries()){
   let a=gl.getAttribLocation(program,name)
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,index*12)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 return (w,h,[scale,cx,cy])=>{
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform4f(uniform,cx,cy,2*scale/w,2*scale/h)
   gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,nv*6),gl.STREAM_DRAW)
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices.subarray(0,ni),gl.STREAM_DRAW)
   gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0)
 }
}
function setup(useGPU=true){
 canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none'
 gpu=null;ctx=null;bitmap=null
 if(useGPU)try{
   const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,powerPreference:'low-power'})
   if(gl){
     gpu=configure(gl)
     canvas.addEventListener('webglcontextlost',()=>{setup(false);lastPaint=0})
     return
   }
 }catch(e){return setup(false)}
 ctx=canvas.getContext('2d')
}
function paint(root,animation,now){
 if(!root||!root.replaceChildren)return
 if(!canvas)setup()
 const {id,turn,t,paused}=animation,goal=turn?1:0
 const mount=canvas.parentElement!==root
 if(mount||current!==id){viewAngle=goal;current=id}
 if(!mount&&viewAngle===goal&&paused&&canvas.width===Math.round(root.clientWidth*min(devicePixelRatio||1,gpu?2.7:1.5))&&canvas.height===Math.round(root.clientHeight*min(devicePixelRatio||1,gpu?2.7:1.5)))return
 if(!mount&&now-lastPaint<(gpu?15:31))return
 const dt=clamp((now-lastPaint)/1000)
 if(viewAngle<goal)viewAngle=min(goal,viewAngle+dt*2.25)
 if(viewAngle>goal)viewAngle=max(goal,viewAngle-dt*2.25)
 lastPaint=now
 if(mount)root.replaceChildren(canvas)
 const factor=min(devicePixelRatio||1,gpu?2.7:1.5)
 const w=Math.round(root.clientWidth*factor),h=Math.round(root.clientHeight*factor)
 if(!w||!h)return
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;bitmap=null}
 const turnT=smooth(viewAngle)
 scene(id,t,turnT,false,gpu?1:.72)
 const camera=fit(id,turnT,w,h,false)
 if(gpu)gpu(w,h,camera)
 else{
   bitmap??=ctx.createImageData(w,h)
   raster(w,h,camera,bitmap.data)
   ctx.putImageData(bitmap,0,0)
 }
}
const atlas=["march","step","sweep","half","squat","lunge","hinge","bridge","single","donkey","calf","softcalf","wall","knees","push","close","narrow","tap","quadTap","pike","bird","prone","w","crunch","bug","bike","climb","jack","lowjack","run","box","goblet","selfcurl","dcurl","raise","press","floor","drow","dcalf","dlift","kick","pull","scap","hang","brow","bcurl","blift","band","ecurl","esteps"]
function thumb(id){
 const i=atlas.indexOf(id),left=(i%5)*244,top=Math.floor(i/5)*174
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 244 174" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><svg width="244" height="174" overflow="hidden"><image x="-'+left+'" y="-'+top+'" width="1220" height="1740" href="./poses.webp" /></svg></svg>'
}
return {paint,thumb}
})()
function frame(id,t,mini=false){return mini?RitmoMotion.thumb(id):''}
