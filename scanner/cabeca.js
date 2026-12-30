/* Cabeça em 3D para o Scanner.
   Ossos e cérebro: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. As peças foram reduzidas e juntadas em cabeca.bin
   (camadas: 0 crânio, 1 mandíbula, 2 córtex, 3 cerebelo e tronco, 4 estruturas profundas, 5 olhos, 6 músculos superficiais,
   7 músculos profundos, 8 nervos ópticos). trilhas.bin guarda os trajetos dos insetos, por fora e por dentro das cavidades.
   Cobra e turbina: fórmulas (ray marching de campos de distância).
   Unidade = meia largura do rosto. x: lado, y: cima, z: para a frente. Olhos em y=0.3. */
const TEMAS=['Normal','Centopeias','Insetos','Cobra','Vazio','Máquina'],OLHO_QUEIXO=1.37;
const COMUM=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uC,uFit,uAxis;uniform float uS,uPx,uT,uDepth,uCut,uSide;uniform mat3 uR;
const vec3 BC=vec3(0,.95,-.34),BR=vec3(.9,.82,1.17);
vec3 gira(vec3 p,float a,bool pos){float c=cos(a),s=sin(a);vec2 e=pos?vec2(.1,-.12):vec2(0),q=p.yz-e;return vec3(p.x,vec2(q.x*c-q.y*s,q.x*s+q.y*c)+e);}
/* quanto cada ponto mole acompanha a mandíbula quando a boca abre */
float boca(vec3 p){float f=smoothstep(.35,.8,p.z);return smoothstep(mix(-.1,-.5,f),mix(-.75,-.66,f),p.y)*smoothstep(-.55,.0,p.z)*smoothstep(-1.75,-1.15,p.y);}
vec3 mundo(vec3 p){return uR*vec3(p.x,p.y*uFit.x+uFit.y,p.z);}
`,FORA='bool fora(){return dot((gl_FragCoord.xy/uPx-uC)/uS,normalize(uAxis))>uSide;}\n';
/* ---------- malhas ---------- */
const MV=COMUM+`in vec3 aP;in vec2 aN;in vec2 aM;in float aF;uniform float uJaw,uInfla;uniform int uMole;uniform vec2 uRes;out vec3 vP,vN,vW;out float vA,vF;flat out int vM;
void main(){vec3 p=aP/12000.;vec2 e=aN/127.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);n=normalize(n);
  vF=aF/12000.;vP=p;float a=uJaw*(uMole==1?boca(p):1.);if(a>0.){p=gira(p,a,true);n=gira(n,a,false);}
  p+=n*uInfla;if(uMole==0)vP=p;vN=uR*n;vW=mundo(p);vA=aM.x/255.;vM=int(aM.y+.5);gl_Position=vec4((uC+vW.xy*uS)*uPx/uRes*2.-1.,-vW.z*.25,1);}`;
const LUZ=`float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 luz(vec3 a,vec3 n,float ao,float br,float ex){a*=a;vec3 L=normalize(vec3(-.5,.7,.75)),F=normalize(vec3(.8,.1,.5)),H=normalize(L+vec3(0,0,1));
  vec3 c=a*(vec3(1.,.94,.84)*1.35*max(dot(n,L),0.)*mix(.35,1.,ao)+vec3(.55,.68,.85)*.35*max(dot(n,F),0.)*ao+mix(vec3(.2,.15,.13),vec3(.42,.46,.52),.5+.5*n.y)*ao*.75);return c+br*pow(max(dot(n,H),0.),ex)*ao;}
`;
const MF=COMUM+FORA+`in vec3 vP,vN,vW;in float vA,vF;flat in int vM;uniform float uOp;uniform vec2 uGaze;uniform vec3 uOlho[2];uniform int uModo,uTema;uniform vec4 uFlat;uniform vec3 uPar[6];out vec4 o;
`+LUZ+`vec3 metal(vec3 n,vec3 t){vec3 r=reflect(vec3(0,0,-1),n);float s=.5+.5*r.y;float k=smoothstep(.25,.95,s)+.5*smoothstep(.06,.0,abs(s-.42))+.22*smoothstep(.3,.0,s);vec3 c=t*(.08+.85*k)+pow(max(dot(r,normalize(vec3(-.45,.75,.75))),0.),50.);return c*c;}
vec3 cor(vec3 n){float ao=vA;
  if(vM==10){vec3 e=normalize(vP-uOlho[vP.x>0.?1:0]),g=normalize(vec3(sin(uGaze.x),sin(uGaze.y),1.));float a=acos(clamp(dot(e,g),-1.,1.));
    if(uTema==5)return mix(vec3(2.4,.6,.3),vec3(.4,.0,.0),smoothstep(.12,.5,a))*(.85+.15*sin(uT*4.));
    vec3 u=normalize(cross(g,vec3(0,1,0))),w=cross(u,g);float t=atan(dot(e,w),dot(e,u)),fi=ns(vec3(cos(t)*9.,sin(t)*9.,a*5.));
    vec3 iris=mix(vec3(.2,.09,.03),vec3(.52,.3,.12),fi*smoothstep(.52,.3,a))*mix(1.,.3,smoothstep(.43,.5,a));
    float ve=smoothstep(.05,.0,abs(ns(vP*22.)-.5))*smoothstep(.6,1.3,a);vec3 b=mix(vec3(.93,.91,.87),vec3(.75,.22,.18),ve*.55);
    vec3 c=mix(iris,b,smoothstep(.49,.53,a));c=mix(vec3(.01),c,smoothstep(.17,.2,a));return luz(c,n,mix(.45,1.,ao),1.3,160.);}
  if(vM>10&&vM<17){float f=ns(vec3(vF*85.,vP.y*2.5,vP.z*2.5))*.6+ns(vec3(vF*210.,vP.xy*4.))*.4;
    if(uTema==5)return metal(normalize(n+vec3((f-.5)*.5,0,0)),mix(vec3(.45,.2,.1),vec3(.95,.55,.32),f))*(.2+.8*ao);
    if(vM==11){vec3 a=mix(vec3(.4,.06,.05),vec3(.8,.3,.24),smoothstep(.2,.75,f));a=mix(a,vec3(.93,.76,.67),smoothstep(.66,.84,f)*.55);return luz(mix(a*.35,a,smoothstep(.0,.6,ao)),n,ao,.4,26.);}
    if(vM==12)return luz(mix(vec3(.74,.66,.56),vec3(.95,.91,.84),f),n,ao,.45,30.);
    vec3 a=vM==13?vec3(.86,.83,.76):vM==14?vec3(.86,.42,.42):vM==15?vec3(.2,.3,.66):vec3(.78,.1,.09);return luz(a,n,ao,.5,40.);}
  if(vM==17)return luz(vec3(.95,.82,.4),n,mix(.4,1.,ao),.4,30.);
  if(vM<2){
    if(uTema==5){if(vM==1)return metal(n,vec3(1.,.72,.25))*(.25+.75*ao);vec3 c=metal(n,vec3(.55,.6,.68));
      for(int i=0;i<6;i++){vec3 e=vec3(abs(vP.x),vP.yz)-uPar[i];if(length(e)<.14){vec2 q=vec2(dot(e,normalize(vec3(1,0,-e.x>0.?.0:.0))),e.y);float k=length(q);
        c=mix(c,metal(normalize(n+.5*vec3(q/.06,0)*sign(vec3(vP.x,1,1))),vec3(.95)),smoothstep(.066,.058,k));c*=1.-.85*smoothstep(.013,.008,min(abs(q.x),abs(q.y)))*smoothstep(.048,.04,k);c*=1.-.6*smoothstep(.01,.0,abs(k-.066));}}
      return c*(.12+.88*ao);}
    if(vM==1)return luz(mix(vec3(.5,.36,.2),vec3(.93,.89,.78),smoothstep(.1,.6,ao)),n,ao,.55,50.);
    float m=ns(vP*7.)*.55+ns(vP*19.)*.3+ns(vP*47.)*.15;vec3 a=mix(vec3(.84,.73,.55),vec3(.93,.86,.71),smoothstep(.2,.8,m));a=mix(vec3(.3,.18,.1),a,smoothstep(.02,.62,ao));
    n=normalize(n+.16*(vec3(ns(vP*60.),ns(vP*60.+7.),ns(vP*60.+13.))-.5));return luz(a,n,ao,.12,18.);}
  vec3 a=vM==2?mix(vec3(.36,.07,.08),vec3(.88,.55,.5),smoothstep(.05,.6,ao)):vM==3?mix(vec3(.35,.09,.09),vec3(.82,.5,.44),smoothstep(.05,.6,ao)):vM==4?vec3(.88,.76,.6):vM==5?vec3(.16,.42,.86):vM==6?vec3(.93,.88,.76):vM==7?vec3(.95,.55,.16):vM==8?vec3(.72,.3,.62):vec3(.2,.66,.46);
  if(vM==2){float v=abs(ns(vP*9.)-.5);a=mix(vec3(.55,.08,.1),a,smoothstep(.0,.035,v)*.35+.65);}
  return luz(a,n,mix(.35,1.,ao),.5,34.);}
void main(){if(fora())discard;vec3 n=normalize(vN);
  if(uModo==4){o=uFlat;return;}
  if(uModo==1){if(vW.z>mundo(BC).z-.12)discard;vec3 c=luz(uTema==5?vec3(.42,.46,.52):vec3(.62,.46,.36),n,vA,0.,1.)*.5;
    if(uTema==4){vec3 q=vP-BC;float a=atan(q.y,q.x),r=length(q.xy);c+=.2*smoothstep(.05,.0,abs(sin(a*5.)))*smoothstep(.95,.5,r)*step(.12,r)+.16*smoothstep(.1,.0,abs(fract(r*6.+.12*abs(sin(a*5.)))-.5))*smoothstep(.95,.6,r);}
    o=vec4(sqrt(c),1);return;}
  if(n.z<0.)n=-n;float fr=pow(1.-abs(n.z),2.2),op=1.;
  if(uModo==0){float up=smoothstep(.56,.8,vP.y);op=mix(1.-.68*smoothstep(.74,1.,uDepth),1.-smoothstep(.36,.54,uDepth),up);op=max(op,fr*.55);}
  if(uModo==5)op=uOp*smoothstep(-1.72,-1.2,vP.y);
  if(uModo==3){op=1.-smoothstep(.7,.9,uDepth);op=max(op,.06+.5*fr);}
  vec3 c=cor(n);c=c/(1.+c*.18);o=vec4(sqrt(max(c,0.)),1)*op;}`;
/* ---------- insetos: uma malha pequena repetida ao longo do trajeto ---------- */
const BV=COMUM+`in vec3 aP,aN;in vec2 aK;in vec3 iP,iT,iN;in vec2 iE;uniform float uJaw;out vec3 vN,vW,vQ;flat out int vK;
void main(){vec3 T=normalize(iT),N=normalize(iN-T*dot(iN,T)),B=cross(T,N),p=aP,n=aN;
  if(aK.y!=0.){float a=.5*sin(iE.x+aK.y*2.3+(p.z>0.?3.14:0.)),k=smoothstep(.0,.12,abs(p.z));p.x+=sin(a)*abs(p.z)*.55*k;p.y+=max(0.,cos(iE.x+aK.y*2.3+(p.z>0.?3.14:0.)))*.03*k;}
  vec3 q=iP+(T*p.x+N*p.y+B*p.z)*iE.y;n=T*n.x+N*n.y+B*n.z;float a=uJaw*boca(iP);q=gira(q,a,true);n=gira(n,a,false);
  vQ=aP;vK=int(aK.x+.5);vN=uR*n;vW=mundo(q);gl_Position=vec4((uC+vW.xy*uS)*uPx/uRes*2.-1.,-vW.z*.25,1);}`.replace('uniform float uJaw;','uniform float uJaw;uniform vec2 uRes;');
const BF=COMUM+FORA+`in vec3 vN,vW,vQ;flat in int vK;out vec4 o;`+LUZ+`void main(){if(fora())discard;vec3 n=normalize(vN);if(n.z<0.)n=-n;
  vec3 a=vK==0?mix(vec3(.62,.2,.07),vec3(.42,.1,.04),smoothstep(-.02,.03,vQ.y)):vK==1?vec3(.93,.52,.12):vK==2?mix(vec3(.02,.16,.1),vec3(.1,.45,.25),pow(1.-n.z,1.5))*(1.-.8*smoothstep(.008,.0,abs(vQ.z))):vK==3?vec3(.3,.12,.07):vec3(.05,.045,.05);
  o=vec4(sqrt(luz(a,n,.95,vK==1?.4:1.1,vK==1?20.:60.)),1);}`;
function malhaBicho(){const v=[],i=[],b=()=>v.length/8;
  const elip=(c,r,k)=>{const o=b(),A=10,B=7;for(let j=0;j<=B;j++)for(let h=0;h<=A;h++){const t=j/B*Math.PI,f=h/A*2*Math.PI,d=[Math.cos(t),Math.sin(t)*Math.cos(f),Math.sin(t)*Math.sin(f)],n=d.map((x,q)=>x/r[q]),l=Math.hypot(...n);v.push(...d.map((x,q)=>c[q]+x*r[q]),...n.map(x=>x/l),k,0)}for(let j=0;j<B;j++)for(let h=0;h<A;h++){const p=o+j*(A+1)+h;i.push(p,p+1,p+A+1,p+1,p+A+2,p+A+1)}};
  const tubo=(pts,r,k,leg)=>{for(let s=0;s<pts.length-1;s++){const P=pts[s],Q=pts[s+1],d=Q.map((x,q)=>x-P[q]),l=Math.hypot(...d)||1,u=d.map(x=>x/l),w=Math.abs(u[1])<.9?[0,1,0]:[1,0,0],x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],m=Math.hypot(...x),X=x.map(q=>q/m),Y=[u[1]*X[2]-u[2]*X[1],u[2]*X[0]-u[0]*X[2],u[0]*X[1]-u[1]*X[0]],o=b(),n=5;
    for(let h=0;h<n;h++){const a=h/n*2*Math.PI,N=X.map((q,z)=>q*Math.cos(a)+Y[z]*Math.sin(a));for(const[C,R]of[[P,r[s]],[Q,r[s+1]]])v.push(...C.map((q,z)=>q+N[z]*R),...N,k,leg)}for(let h=0;h<n;h++){const p=o+2*h,q=o+2*((h+1)%n);i.push(p,p+1,q,q,p+1,q+1)}}};
  const pernas=(xs,k,L,h,r)=>xs.forEach((x,j)=>{for(const z of[-1,1])tubo([[x,.0,z*.03],[x+(j-(xs.length-1)/2)*.03,h,z*L*.5],[x+(j-(xs.length-1)/2)*.07,-.02,z*L]],[r,r*.8,r*.3],k,j+1)});
  const G={},faz=(n,f)=>{const a=i.length;f();G[n]=[a*4,i.length-a]};
  faz('seg',()=>{elip([0,.022,0],[.05,.026,.042],0);pernas([0],1,.15,.05,.007)});
  faz('cab',()=>{elip([.01,.024,0],[.058,.03,.05],3);for(const z of[-1,1]){tubo([[.05,.03,z*.02],[.14,.08,z*.07],[.26,.05,z*.13]],[.007,.005,.002],1,0);tubo([[.045,.01,z*.035],[.085,0,z*.045],[.095,-.005,z*.01]],[.01,.007,.002],3,0)}});
  faz('rabo',()=>{elip([0,.02,0],[.045,.02,.03],0);for(const z of[-1,1])tubo([[0,.02,z*.02],[-.1,.06,z*.08],[-.2,.0,z*.12]],[.009,.006,.002],1,0)});
  faz('besouro',()=>{elip([-.05,.06,0],[.16,.085,.11],2);elip([.1,.05,0],[.06,.055,.075],2);elip([.165,.04,0],[.04,.034,.045],4);pernas([-.09,0,.08],4,.24,.09,.012);for(const z of[-1,1])tubo([[.19,.05,z*.02],[.25,.1,z*.07],[.31,.09,z*.12]],[.007,.005,.004],4,0)});
  faz('formiga',()=>{elip([-.12,.06,0],[.085,.055,.055],3);elip([0,.055,0],[.055,.032,.03],3);elip([.1,.065,0],[.05,.04,.045],3);pernas([-.03,0,.03],3,.2,.09,.008);for(const z of[-1,1])tubo([[.14,.07,z*.02],[.19,.12,z*.05],[.26,.09,z*.08]],[.005,.004,.003],3,0)});
  return{v:new Float32Array(v),i:new Uint32Array(i),G}}
/* ---------- cobra, vazio e turbina ---------- */
const SV=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const SF=COMUM.replace('precision highp int;','precision highp int;\n#define TEMA 0')+FORA+`out vec4 o;
#define PI 3.14159265
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec2 U(vec2 a,vec2 b){return b.x<a.x?b:a;}

vec3 antigo(vec3 p){return (p-BC)*1.07/BR*vec3(.83,.82,1.08)+vec3(0,.86,-.06);}
#if TEMA==3
vec3 hd(){return vec3(.22*sin(uT*.9),.86+.07*sin(uT*1.3),1.0+.12*sin(uT*.7));}
float gOff=0.;
vec2 snake(vec3 p){
  vec3 q=p-vec3(0,.2,-.08);float a=atan(q.x,q.z)+uT*.35,P=.3;float r=length(q.xz/vec2(1.,1.25));
  float y=q.y-P*fract(a/(2.*PI)),id=clamp(floor(y/P+.5),0.,4.),yy=(id+fract(a/(2.*PI)))*P;
  float R=.72*sqrt(max(.03,1.-pow((yy-.5)/1.05,2.)))-.12;
  float th=.165*mix(.75,1.,smoothstep(1.5,.6,yy));vec2 res=vec2(max((length(vec2(r-R,q.y-yy))-th)*.75,p.z-mix(1.9,.15,uCut)-gOff),6);
  vec3 h=hd();float nk=cap(p,vec3(-.2,.55,.55),h-vec3(0,.02,.16),.13);res=U(res,nk*.9,6.);
  vec3 e=p-h;float d=smin(ell(e,vec3(.2,.115,.25)),ell(e-vec3(0,-.02,.14),vec3(.13,.08,.17)),.08);res=U(res,d,7.);
  vec3 m=vec3(abs(e.x),e.yz);res=U(res,length(m-vec3(.125,.06,.12))-.042,13.);
  float tk=.16*smoothstep(.2,.8,sin(uT*5.));res=U(res,min(cap(e,vec3(0,-.04,.25),vec3(0,-.05,.32+tk),.012),cap(m,vec3(0,-.05,.32+tk),vec3(.05,-.04,.4+tk*1.2),.009)),8.);return res;}
#endif
#if TEMA==5
vec2 turbine(vec3 p){
  vec3 q=p-vec3(0,.82,.1);float r=length(q.xy);vec2 res=vec2(max(abs(r-.74)-.05,abs(q.z)-.42)-.015,9);
  if(uCut<.5){float n=14.,a=atan(q.y,q.x)+uT*5.+q.z*1.6,sx=PI/n;a=mod(a+sx,2.*sx)-sx;
    float b=max(abs(a*r)-.022,max(r-.67,abs(q.z-.12)-.17));res=U(res,b*.55,9.);
    res=U(res,ell(q-vec3(0,0,.22),vec3(.2,.2,.32)),14.);}
  vec3 k=q;k.xy=rot(uT*2.)*k.xy;float c=length(k)-.3-.03*sin(k.x*14.)*sin(k.y*14.);res=U(res,c*.8,10.);
  float a2=mod(atan(k.y,k.x)+PI/6.,PI/3.)-PI/6.;vec2 z=length(k.xy)*vec2(cos(a2),sin(a2));res=U(res,cap(vec3(z,k.z),vec3(.3,0,0),vec3(.7,0,0),.035),14.);
  return res;}
#endif
vec2 cena(vec3 p){vec2 r=vec2(9,0);
#if TEMA==3
  r=snake(antigo(p));
#endif
#if TEMA==4
  p=antigo(p);
  float t=uT*2.2;vec3 f=p-vec3(.42*sin(t)+.08*sin(t*3.7),.95+.28*sin(t*1.3),.12+.32*cos(t*.9));vec3 w=vec3(abs(f.x),f.yz);
  r=U(r,min(ell(f,vec3(.07,.065,.11)),length(f-vec3(0,.01,.11))-.055),11.);r=U(r,ell(w-vec3(.13,.07+.05*sin(uT*60.),-.04),vec3(.13,.02,.07)),15.);
  if(uCut>.02){vec3 k=(p-vec3(0,.62+.03*sin(uT*2.),.1))/max(uCut,.05);k.xy=rot(.5)*k.xy;float d=smin(length(k-vec3(.1,0,0))-.13,length(k+vec3(.1,0,0))-.12,.08)+.012*sin(k.x*40.)*sin(atan(k.y,k.z)*7.);r=U(r,d*.7*max(uCut,.05),12.);}
#endif
#if TEMA==5
  r=turbine(antigo(p));
#endif
  return r;}
vec3 nI(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*cena(p+e.xyy).x+e.yyx*cena(p+e.yyx).x+e.yxy*cena(p+e.yxy).x+e.xxx*cena(p+e.xxx).x);}
vec3 L1;
vec3 metal(vec3 n,vec3 rd,vec3 tint){vec3 r=reflect(rd,n);vec3 w=uR*r;float s=.5+.5*w.y;float k=smoothstep(.2,.95,s)+.55*smoothstep(.05,.0,abs(s-.42))+.25*smoothstep(.3,.0,s);
  return tint*(.12+.8*k)+pow(max(dot(r,L1),0.),40.);}
vec3 shade(vec3 a,vec3 n,vec3 rd,float gl){float d=max(dot(n,L1),0.),w=.5+.5*dot(n,L1);return a*(.22+.34*w+.62*d)+gl*pow(max(dot(reflect(rd,n),L1),0.),28.);}
vec3 colI(vec3 p,vec3 n,vec3 rd,float m){
  if(m<3.5)return shade(vec3(.36,.07,.03),n,rd,.9);
  if(m<4.5)return shade(vec3(.85,.42,.08),n,rd,.3);
  if(m<5.5)return shade(vec3(.05,.16,.13),n,rd,1.3)+vec3(.0,.12,.08)*pow(1.-abs(dot(n,rd)),2.);
#if TEMA==3
  if(m<7.5){float zz=mix(1.9,.15,uCut);if(m<6.5&&abs(p.z-zz)<.006){gOff=9.;vec2 s=snake(p);gOff=0.;return mix(vec3(.95,.9,.8),mix(vec3(.75,.2,.2),vec3(.3,.42,.12),smoothstep(-.03,-.005,s.x)),smoothstep(-.095,-.075,s.x));}
    vec3 q=p-vec3(0,.2,-.08);float a=atan(q.x,q.z)+uT*.35;if(m>6.5)a=p.z*3.;float s1=a*5.,b=(p.y-.2)*22.;if(m>6.5)b=p.x*22.;
    float di=smoothstep(.35,.5,abs(fract(s1*.6)-.5)+.25*abs(sin(b*.35)));float sc=.82+.18*sin(a*46.+b)*sin(a*46.-b);
    return shade(mix(vec3(.12,.2,.05),vec3(.62,.62,.16),di)*sc,n,rd,.7);}
#endif
  if(m<8.5)return shade(vec3(.85,.05,.12),n,rd,.5);
  if(m<9.5)return metal(n,rd,vec3(.72,.77,.84))+vec3(1.,.35,.08)*.5*smoothstep(.9,.1,length(p-vec3(0,.82,-.1)));
  if(m<10.5)return vec3(1.,.42,.08)*(.8+.5*pow(max(-dot(n,rd),0.),2.))+vec3(.3,.45,.3)*pow(max(-dot(n,rd),0.),4.);
  if(m<11.5)return shade(vec3(.2,.42,.3),n,rd,1.2);
  if(m<12.5)return shade(vec3(.78,.55,.3),n,rd,.2);
  if(m<13.5)return shade(vec3(.95,.75,.05),n,rd,1.);
  if(m<14.5)return metal(n,rd,vec3(.85,.62,.3));
  return vec3(.7,.8,.85);}
void main(){if(fora())discard;
  vec2 P=(gl_FragCoord.xy/uPx-uC)/uS;vec3 ro=vec3(P,3.)*uR,rd=vec3(0,0,-1)*uR;L1=normalize(vec3(-.45,.75,.75))*uR;
  ro.y=(ro.y-uFit.y)/uFit.x;rd.y/=uFit.x;rd=normalize(rd);
  vec3 c0=BC;float B=dot(ro-c0,rd),C=dot(ro-c0,ro-c0)-2.6,D=B*B-C;if(D<0.)discard;D=sqrt(D);float t=-B-D,t1=-B+D;vec2 h=vec2(9);bool ok=false;
  for(int i=0;i<84;i++){h=cena(ro+rd*t);if(h.x<.004){ok=true;break;}t+=h.x*.9;if(t>t1)break;}
  if(!ok)discard;vec3 p=ro+rd*t,n=nI(p),q=p;
#if TEMA>2
  q=antigo(p);
#endif
  gl_FragDepth=clamp(.5-mundo(p).z*.125,0.,1.);o=vec4(colI(q,n,rd,h.y),1);}`;

function lerCabeca(b){const dv=new DataView(b),out=[];let p=0;while(p<b.byteLength){const nv=dv.getUint32(p,true),ni=dv.getUint32(p+4,true);p+=8;const vb=new Uint8Array(b,p,nv*12);p+=nv*12;const dl=dv.getUint32(p,true);p+=4;
  const u=new Uint8Array(b,p,dl),ix=new Uint32Array(ni);let k=0,pv=0;for(let i=0;i<ni;i++){let s=0,x=0,c;do{c=u[k++];x|=(c&127)<<s;s+=7}while(c&128);pv+=(x>>>1)^-(x&1);ix[i]=pv}p+=dl;while(p%4)p++;out.push({nv,ni,vb,ix})}return out}

const suave=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/* nomes: rótulo, ponto na superfície e direção para fora (0 = estrutura interna) */
const NOMES={"sup":[["Frontal",-0.472,0.975,0.865,-0.353,0.217,0.91],["Temporoparietal",1.02,0.886,-0.161,0.955,0.238,0.177],["Orbicular do olho",-0.583,0.34,0.739,-0.472,0.029,0.881],["Zigomático maior",0.539,-0.209,0.617,0.481,-0.164,0.862],["Zigomático menor",-0.407,-0.055,0.762,-0.342,-0.102,0.934],["Levantador do lábio superior",0.27,-0.048,0.82,0.224,-0.099,0.97],["Orbicular da boca",0.175,-0.696,0.896,0.133,-0.288,0.948],["Abaixador do ângulo da boca",-0.401,-0.72,0.659,-0.347,-0.336,0.875],["Prócero",-0.005,0.423,0.95,-0.004,0.053,0.999],["Esternocleidomastóideo",0.541,-1.061,0.002,0.65,-0.63,0.424]],"prof":[["Temporal",-0.868,0.679,0.174,-0.844,0.167,0.509],["Masseter",0.591,-0.459,0.232,0.674,-0.324,0.664],["Bucinador",-0.457,-0.489,0.592,-0.42,-0.272,0.866],["Gengiva",-0.145,-0.364,0.959,-0.108,-0.183,0.977],["Temporal",0.853,0.684,0.173,0.84,0.171,0.515]],"osso":[["Osso frontal",-0.004,1.148,0.862,-0.003,0.284,0.959],["Parietal",-0.782,1.42,-0.332,-0.858,0.513,0.02],["Temporal",0.802,0.259,-0.161,0.973,0.005,0.229],["Zigomático",-0.681,0.111,0.56,-0.598,-0.049,0.8],["Maxila",0.244,-0.251,0.836,0.199,-0.163,0.966],["Mandíbula",-0.147,-0.927,0.771,-0.12,-0.384,0.915],["Osso nasal",0.026,0.239,1.046,0.018,-0.003,1.0],["Esfenoide",-0.012,0.276,0.249,-0.02,0.017,1.0]],"cerebro":[["Giro frontal superior",-0.141,1.28,0.594,-0.136,0.396,0.908],["Giro frontal médio",0.494,1.145,0.5,0.472,0.342,0.813],["Giro pré-central",-0.613,1.458,-0.283,-0.783,0.617,0.086],["Giro pós-central",0.668,1.389,-0.475,0.816,0.557,-0.153],["Giro supramarginal",-0.889,1.085,-0.619,-0.901,0.338,-0.273],["Giro temporal superior",0.62,0.692,0.05,0.817,0.233,0.528]],"miolo":[["Corpo caloso",-0.009,0.933,-0.28,0.0,0.0,0.0],["Tálamo",0.147,0.757,-0.345,0.0,0.0,0.0],["Hipocampo",-0.372,0.544,-0.316,0.0,0.0,0.0],["Corpo amigdaloide",0.324,0.564,-0.061,0.0,0.0,0.0],["Quiasma óptico",-0.009,0.578,-0.005,0.0,0.0,0.0],["Putâmen",-0.371,0.812,-0.107,0.0,0.0,0.0],["Ventrículo lateral",0.208,0.811,-0.324,0.0,0.0,0.0],["Ponte",-0.009,0.29,-0.351,0.0,0.0,0.0],["Cerebelo",-0.009,0.213,-0.819,0.0,0.0,0.0],["Bulbo",-0.009,-0.091,-0.502,0.0,0.0,0.0]]};
/* o controle vai de 0 a 1: rosto, músculos, mastigação, crânio, cérebro, miolo */
const CAMADAS=[[0,'Rosto'],[.17,'Músculos'],[.35,'Mastigação'],[.48,'Crânio'],[.71,'Cérebro'],[1,'Miolo']];
const fases=D=>({tudo:suave(.02,.12,D),sup:1-suave(.22,.31,D),prof:1-suave(.39,.47,D),osso:D<.46?.3:.3+(D-.46)/.54*.7});
function criarCabeca(canvas,url='cabeca.bin',url2='trilhas.bin'){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
  function programa(v,f,at,us){const p=gl.createProgram(),F=sh(gl.FRAGMENT_SHADER,f),V=sh(gl.VERTEX_SHADER,v);gl.attachShader(p,V);gl.attachShader(p,F);at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader: '+(gl.getShaderInfoLog(V)||gl.getShaderInfoLog(F)||gl.getProgramInfoLog(p)));const u={};for(const n of us)u[n]=gl.getUniformLocation(p,n);return{p,u}}
  const BASE=['uC','uFit','uAxis','uS','uPx','uT','uDepth','uCut','uSide','uR'];let malha=null,tela=null,camadas=null,par=null,olho=null,bichos=null,trilhas=null,apaga=null;const sdf={};
  const prog=k=>{if(!malha)malha=programa(MV,MF,['aP','aN','aM','aF'],[...BASE,'uMole','uOp','uGaze','uOlho','uJaw','uInfla','uRes','uModo','uTema','uFlat','uPar']);if(!apaga)apaga=programa(SV,'#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(0);}',['a'],[]);
    if(k>2&&!sdf[k])sdf[k]=programa(SV,SF.replace('#define TEMA 0','#define TEMA '+k),['a'],BASE);if((k==1||k==2)&&!bichos)bichos=montarBichos()};
  function montarBichos(){const m=malhaBicho(),q=programa(BV,BF,['aP','aN','aK','iP','iT','iN','iE'],[...BASE,'uJaw','uRes']),a=gl.createVertexArray(),ib=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);
    for(let i=3;i<7;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{...q,a,ib,G:m.G}}
  /* posição, direção e normal num ponto do trajeto; mix 0 = sobre o osso, 1 = sobre os músculos */
  function ponto(r,x,mix,lado){const A=trilhas[0][r],B=trilhas[1][r],n=256,at=(T,f)=>{f=((f%1)+1)%1*n;const i=f|0,j=(i+1)%n,u=f-i,o=[];for(let k=0;k<6;k++)o.push(T.d[i*6+k]*(1-u)+T.d[j*6+k]*u);return o};
    const em=f=>{if(mix<=0)return at(A,f);if(mix>=1)return at(B,f);const a=at(A,f),b=at(B,f);return a.map((q,k)=>q*(1-mix)+b[k]*mix)};const p=em(x),q=em(x+.004),t=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],N=p.slice(3),b=[t[1]*N[2]-t[2]*N[1],t[2]*N[0]-t[0]*N[2],t[0]*N[1]-t[1]*N[0]],l=Math.hypot(...b)||1;
    return{p:[0,1,2].map(k=>p[k]+b[k]/l*lado-N[k]*(.022-.04*mix)),t,n:N}}
  function lista(tema,t,mix){const L={};const poe=(k,q,s,f,e)=>{(L[k]=L[k]||[]).push(...q.p,...(s<0?q.t.map(x=>-x):q.t),...q.n,f,e)};const comp=r=>trilhas[0][r].c;
    if(tema==1)[[0,.05,.34],[0,.55,.3],[1,.2,-.36],[1,.7,.4],[2,.1,.33],[2,.62,-.3],[3,.35,.38],[3,.85,.34]].forEach(([r,x0,v],c)=>{const s=Math.sign(v),n=20,C=comp(r);for(let k=0;k<n;k++){const x=x0+t*v/C-s*k*.078/C,w=.035*Math.sin(x*C*5+c);poe(k==0?'cab':k==n-1?'rabo':'seg',ponto(r,x,mix,w),s,t*13*1-k*.75,1.05*(k>n-5?.7+.06*(n-k):1))}});
    else{for(let k=0;k<11;k++){const r=k%4,v=(.16+.05*(k%3))*(k%5==2?-1:1);poe('besouro',ponto(r,k*.29+t*v/comp(r),mix,.05*Math.sin(t*.7+k*2)),Math.sign(v),t*15+k*2,.62+.12*(k%3))}
      for(let k=0;k<44;k++){const r=(k/11|0)%4,v=.3;poe('formiga',ponto(r,.13*r+(k%11)*.021+(k%2)*.4+t*v/comp(r),mix,.03*Math.sin(k*9.1+t*1.3)),1,t*20+k*1.7,.36+.05*(k%3))}}
    return L}
  function montar(L,tr){
    const dt=new DataView(tr);trilhas=[[],[]];for(let i=0,p=0;i<8;i++){const c=dt.getFloat32(p,true);p+=4;const d=new Float32Array(256*6);for(let k=0;k<d.length;k++,p+=2)d[k]=dt.getInt16(p,true)/12000;trilhas[i>>2].push({c,d})}
    camadas=L.map(m=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.vb,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.BYTE,false,12,6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_BYTE,false,12,8);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.SHORT,false,12,10);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ix,gl.STATIC_DRAW);return{a,n:m.ni}});
    tela=gl.createVertexArray();gl.bindVertexArray(tela);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
    const pos=m=>{const d=new DataView(m.vb.buffer,m.vb.byteOffset,m.vb.byteLength),r=[];for(let i=0;i<m.nv;i++)r.push([d.getInt16(i*12,true)/12000,d.getInt16(i*12+2,true)/12000,d.getInt16(i*12+4,true)/12000]);return r};
    olho=[-1,1].flatMap(s=>{const P=pos(L[5]).filter(q=>q[0]*s>0);return[0,1,2].map(k=>(Math.min(...P.map(q=>q[k]))+Math.max(...P.map(q=>q[k])))/2)});olho=new Float32Array(olho);
    /* parafusos: o ponto mais à frente do osso em cada posição */
    const A=pos(L[0]),B=pos(L[1]),frente=(P,x,y)=>{let b=[x,y,-9];for(const q of P)if(Math.abs(q[0]-x)<.05&&Math.abs(q[1]-y)<.05&&q[2]>b[2])b=[x,y,q[2]];return b};
    par=new Float32Array([...frente(A,.26,.98),...frente(A,.62,.92),...frente(A,.13,.66),...frente(A,.6,-.12),...frente(B,.2,-.86),...frente(B,.6,-.5)])}
  const pronta=(async()=>{const[a,b]=await Promise.all([url,url2].map(async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()}));montar(lerCabeca(a),b)})();pronta.catch(()=>{});
  return{prog,canvas,pronta,get ok(){return!!camadas},
    limpar(w,h,px){const W=Math.round(w*px),H=Math.round(h*px);if(canvas.width!=W||canvas.height!=H){canvas.width=W;canvas.height=H}gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
    /* c: centro em px (y para cima), s: meia largura do rosto, R: eixos da cabeça em colunas */
    desenhar({c,s,R,fit,jaw,olhar=[0,0]},{tema,fundo:D,lado,espelho,px,t}){if(!camadas)return;prog(tema);
      const F=fases(D),fundo=F.osso,inseto=tema==1||tema==2,m=espelho?-1:1,corte=suave(.7,1,fundo);if(!F.tudo&&!inseto)return;
      const comum=u=>{gl.uniform2f(u.uC,c[0],c[1]);gl.uniform1f(u.uS,s);gl.uniform1f(u.uPx,px);gl.uniform2f(u.uFit,fit[0],fit[1]);gl.uniform1f(u.uT,t);gl.uniform1f(u.uDepth,fundo);gl.uniform1f(u.uCut,corte);gl.uniformMatrix3fv(u.uR,false,R);gl.uniform2f(u.uAxis,m*(R[0]||1e-3),m*R[1]);gl.uniform1f(u.uSide,lado)};
      gl.enable(gl.SCISSOR_TEST);const r=2.6*s*px*Math.max(1,fit[0]);gl.scissor(Math.floor(c[0]*px-r),Math.floor(c[1]*px-r),Math.ceil(2*r),Math.ceil(2*r));
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clear(gl.DEPTH_BUFFER_BIT);
      const {p,u}=malha,usar=()=>{gl.useProgram(p);comum(u);gl.uniform2f(u.uRes,canvas.width,canvas.height);gl.uniform1i(u.uTema,tema);gl.uniform3fv(u.uPar,par);gl.uniform3fv(u.uOlho,olho);gl.uniform2f(u.uGaze,olhar[0],olhar[1]);gl.uniform1f(u.uInfla,0);gl.uniform1f(u.uOp,1)};
      const pinta=(i,modo)=>{gl.uniform1i(u.uModo,modo);gl.uniform1i(u.uMole,i==6||i==7?1:0);gl.uniform1f(u.uJaw,i==1||i==6||i==7?jaw:0);gl.bindVertexArray(camadas[i].a);gl.drawElements(gl.TRIANGLES,camadas[i].n,gl.UNSIGNED_INT,0)};
      const formula=()=>{const q=sdf[tema];gl.useProgram(q.p);comum(q.u);gl.bindVertexArray(tela);gl.drawArrays(gl.TRIANGLES,0,3);usar()};
      let L=null;const andar=()=>{const q=bichos;L=L||lista(tema,t,1-suave(.36,.47,D));gl.useProgram(q.p);comum(q.u);gl.uniform1f(q.u.uJaw,jaw);gl.uniform2f(q.u.uRes,canvas.width,canvas.height);gl.bindVertexArray(q.a);gl.bindBuffer(gl.ARRAY_BUFFER,q.ib);
        for(const k in L){const d=new Float32Array(L[k]),[o,n]=q.G[k];gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);[[3,3,0],[4,3,12],[5,3,24],[6,2,36]].forEach(([i,z,b])=>gl.vertexAttribPointer(i,z,gl.FLOAT,false,44,b));gl.drawElementsInstanced(gl.TRIANGLES,n,gl.UNSIGNED_INT,o,d.length/11)}usar()};
      const duas=(f,mistura)=>{gl.colorMask(false,false,false,false);f();gl.colorMask(true,true,true,true);if(mistura)gl.enable(gl.BLEND);f();gl.disable(gl.BLEND)};
      usar();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND); /* carne em volta do osso */
      if(F.sup<1)for(const[i,a]of[[.11,.14],[.08,.28],[.05,.42],[.025,.6]]){const k=a*(1-F.sup);gl.uniform1f(u.uInfla,i);gl.uniform4f(u.uFlat,.05*k,.12*k,.17*k,k);pinta(0,4);pinta(1,4)}gl.uniform1f(u.uInfla,0);gl.enable(gl.DEPTH_TEST);
      if(fundo>.34){pinta(0,1);
        if(tema<3){pinta(3,2);if(fundo>.7){pinta(4,2);pinta(8,2);pinta(5,2);if(inseto)andar();duas(()=>pinta(2,3),true)}else{pinta(2,2);if(inseto)andar()}}else formula();
        gl.clear(gl.DEPTH_BUFFER_BIT)}
      if(!inseto||F.prof>0||fundo>.7)pinta(5,2);
      duas(()=>{pinta(0,0);pinta(1,0)},true);
      if(F.prof>0){gl.uniform1f(u.uOp,F.prof);duas(()=>pinta(7,5),true)}
      if(F.sup>0){gl.uniform1f(u.uOp,F.sup);duas(()=>pinta(6,5),true)}
      if(F.tudo<1){gl.useProgram(apaga.p);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendColor(0,0,0,F.tudo);gl.blendFunc(gl.ZERO,gl.CONSTANT_ALPHA);gl.bindVertexArray(tela);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
      if(inseto)andar();gl.bindVertexArray(null)}}}
