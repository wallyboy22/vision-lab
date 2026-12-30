/* Cabeça em 3D para o Scanner.
   Ossos e cérebro: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. As peças foram reduzidas e juntadas em cabeca.bin
   (camadas: 0 crânio, 1 mandíbula, 2 córtex, 3 cerebelo e tronco, 4 estruturas profundas, 5 olhos).
   Bichos, cobra e turbina: fórmulas (ray marching de campos de distância).
   Unidade = meia largura do rosto. x: lado, y: cima, z: para a frente. Olhos em y=0.3. */
const TEMAS=['Normal','Centopeias','Insetos','Cobra','Vazio','Máquina'],OLHO_QUEIXO=1.37;
const COMUM=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uC,uFit,uAxis;uniform float uS,uPx,uT,uDepth,uCut,uSide;uniform mat3 uR;
const vec3 BC=vec3(0,.95,-.34),BR=vec3(.9,.82,1.17);
vec3 mundo(vec3 p){return uR*vec3(p.x,p.y*uFit.x+uFit.y,p.z);}
`,FORA='bool fora(){return dot((gl_FragCoord.xy/uPx-uC)/uS,normalize(uAxis))>uSide;}\n';
/* ---------- malhas ---------- */
const MV=COMUM+`in vec3 aP;in vec2 aN;in vec2 aM;uniform float uJaw,uInfla;uniform vec2 uRes;out vec3 vP,vN,vW;out float vA;flat out int vM;
void main(){vec3 p=aP/12000.;vec2 e=aN/127.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);n=normalize(n);
  if(uJaw>0.){float c=cos(uJaw),s=sin(uJaw);vec2 q=p.yz-vec2(.1,-.12);p.yz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+vec2(.1,-.12);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
  p+=n*uInfla;vP=p;vN=uR*n;vW=mundo(p);vA=aM.x/255.;vM=int(aM.y+.5);gl_Position=vec4((uC+vW.xy*uS)*uPx/uRes*2.-1.,-vW.z*.25,1);}`;
const MF=COMUM+FORA+`in vec3 vP,vN,vW;in float vA;flat in int vM;uniform int uModo,uTema;uniform vec4 uFlat;uniform vec3 uPar[6];out vec4 o;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 luz(vec3 a,vec3 n,float ao,float br,float ex){a*=a;vec3 L=normalize(vec3(-.5,.7,.75)),F=normalize(vec3(.8,.1,.5)),H=normalize(L+vec3(0,0,1));
  vec3 c=a*(vec3(1.,.94,.84)*1.35*max(dot(n,L),0.)*mix(.35,1.,ao)+vec3(.55,.68,.85)*.35*max(dot(n,F),0.)*ao+mix(vec3(.2,.15,.13),vec3(.42,.46,.52),.5+.5*n.y)*ao*.75);return c+br*pow(max(dot(n,H),0.),ex)*ao;}
vec3 metal(vec3 n,vec3 t){vec3 r=reflect(vec3(0,0,-1),n);float s=.5+.5*r.y;float k=smoothstep(.25,.95,s)+.5*smoothstep(.06,.0,abs(s-.42))+.22*smoothstep(.3,.0,s);vec3 c=t*(.08+.85*k)+pow(max(dot(r,normalize(vec3(-.45,.75,.75))),0.),50.);return c*c;}
vec3 cor(vec3 n){float ao=vA;
  if(vM==10){float r=length(vN.xy-vec2(0));return mix(vec3(2.2,.5,.25),vec3(.42,.0,.0),smoothstep(.15,.5,r))*(.85+.15*sin(uT*4.));}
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
  if(uModo==3){op=1.-smoothstep(.7,.9,uDepth);op=max(op,.06+.5*fr);}
  vec3 c=cor(n);c=c/(1.+c*.18);o=vec4(sqrt(max(c,0.)),1)*op;}`;
/* ---------- bichos, cobra, vazio e turbina ---------- */
const SV=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const SF=COMUM.replace('precision highp int;','precision highp int;\n#define TEMA 0')+FORA+`uniform sampler2D uHull;out vec4 o;
#define PI 3.14159265
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec2 U(vec2 a,vec2 b){return b.x<a.x?b:a;}

/* raio da superfície real do cérebro (0) ou do crânio (1) em cada direção */
float hull(vec3 d,float w){d=normalize(d);vec2 u=vec2(atan(d.x,d.z)/(2.*PI)+.5,acos(clamp(d.y,-1.,1.))/PI);return texture(uHull,u)[int(w)]*2.;}
vec3 antigo(vec3 p){return (p-BC)*1.07/BR*vec3(.83,.82,1.08)+vec3(0,.86,-.06);}
/* centopeia: o corpo é desenrolado sobre um anel que acompanha a superfície */
vec2 centi(vec3 p,float w,vec3 u,vec3 n,float ph,float sp,float L){
  vec3 v=cross(n,u);p-=BC;float an=atan(dot(p,v),dot(p,u)),H=hull(p,w);
  float s=mod(an-uT*sp+ph,2.*PI),lat=dot(p,n)/H-.16*sin(an*4.+ph),h=(length(p)-H)/.95-.03;
  float id=clamp(floor(s/.115+.5),0.,L),x=s-id*.115,tp=mix(.55,1.,smoothstep(0.,4.,id));
  float d=ell(vec3(x,h,lat),vec3(.078,.05,.07)*tp);
  float sd=lat>0.?0.:PI,al=abs(lat),lx=x-.06*sin(uT*13.*sign(sp)-id*.9+sd)*al*5.;
  float g=min(cap(vec3(lx,h,al),vec3(0,.0,.05),vec3(0,.05,.14),.013),cap(vec3(lx,h,al),vec3(0,.05,.14),vec3(0,-.02,.24),.009));
  if(id>L-.5)g=min(g,cap(vec3(x,h,al),vec3(.05,.02,.03),vec3(.3,.1,.16+.03*sin(uT*7.)),.01));
  return d<g?vec2(d*.5,3):vec2(g*.5,4);}
#if TEMA==2
vec3 bP[6],bU[6],bN[6];
void bugs(){for(int i=0;i<6;i++){float f=float(i),t=uT*(.22+.05*f)+f*2.1;
  vec3 a=vec3(sin(t*1.3+f),.35+.6*sin(t*.9+f*1.7),.55+cos(t*1.1+f*.6)),b;t+=.02;b=vec3(sin(t*1.3+f),.35+.6*sin(t*.9+f*1.7),.55+cos(t*1.1+f*.6));
  a=normalize(a);b=normalize(b);bN[i]=normalize(a/BR);bP[i]=BC+a*(hull(a,0.)+.03);vec3 u=(b-a)*BR;bU[i]=normalize(u-bN[i]*dot(u,bN[i]));}}
vec2 bug(vec3 p,int i){p-=bP[i];float far=length(p)-.32;if(far>.15)return vec2(far,5);
  vec3 q=vec3(dot(p,bU[i]),dot(p,bN[i]),dot(p,cross(bU[i],bN[i])));float al=abs(q.z);
  float d=ell(q-vec3(-.03,.05,0),vec3(.16,.085,.11))+.012*smoothstep(.02,.0,al);d=min(d,ell(q-vec3(.14,.04,0),vec3(.06,.05,.065)));
  float s=q.z>0.?0.:PI,g=9.;for(int k=-1;k<2;k++){float x=float(k)*.085+.03*sin(uT*16.+float(k)*2.+s);g=min(g,cap(vec3(q.x,q.y,al),vec3(float(k)*.06,.03,.08),vec3(x,.06,.17),.012));g=min(g,cap(vec3(q.x,q.y,al),vec3(x,.06,.17),vec3(x*1.4,-.03,.24),.009));}
  g=min(g,cap(vec3(q.x,q.y,al),vec3(.17,.05,.03),vec3(.29,.1,.1),.008));return d<g?vec2(d*.8,5):vec2(g*.8,4);}
#endif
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
uniform float uForaCranio;
vec2 cena(vec3 p){vec2 r=vec2(9,0);
#if TEMA==1
  if(uForaCranio>.5)return centi(p,1.,vec3(1,0,0),normalize(vec3(.35,.85,.5)),0.,.45,19.);
  r=centi(p,0.,vec3(1,0,0),normalize(vec3(0,.75,.65)),0.,.5,20.);
  r=U(r,centi(p,0.,vec3(0,1,0),normalize(vec3(.95,.1,.35)),2.,-.42,17.));
  r=U(r,centi(p,0.,normalize(vec3(.6,-.7,0)),normalize(vec3(-.6,-.5,.62)),4.,.6,15.));
#endif
#if TEMA==2
  for(int i=0;i<6;i++)r=U(r,bug(p,i));
#endif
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
#if TEMA==2
  bugs();
#endif
  for(int i=0;i<84;i++){h=cena(ro+rd*t);if(h.x<.004){ok=true;break;}t+=h.x*.9;if(t>t1)break;}
  if(!ok)discard;vec3 p=ro+rd*t,n=nI(p),q=p;
#if TEMA>2
  q=antigo(p);
#endif
  gl_FragDepth=clamp(.5-mundo(p).z*.125,0.,1.);o=vec4(colI(q,n,rd,h.y),1);}`;

function lerCabeca(b){const dv=new DataView(b),out=[];let p=0;while(p<b.byteLength){const nv=dv.getUint32(p,true),ni=dv.getUint32(p+4,true);p+=8;const vb=new Uint8Array(b,p,nv*10);p+=nv*10;const dl=dv.getUint32(p,true);p+=4;
  const u=new Uint8Array(b,p,dl),ix=new Uint32Array(ni);let k=0,pv=0;for(let i=0;i<ni;i++){let s=0,x=0,c;do{c=u[k++];x|=(c&127)<<s;s+=7}while(c&128);pv+=(x>>>1)^-(x&1);ix[i]=pv}p+=dl;while(p%4)p++;out.push({nv,ni,vb,ix})}return out}

function criarCabeca(canvas,url='cabeca.bin'){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
  function programa(v,f,at,us){const p=gl.createProgram(),F=sh(gl.FRAGMENT_SHADER,f),V=sh(gl.VERTEX_SHADER,v);gl.attachShader(p,V);gl.attachShader(p,F);at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader: '+(gl.getShaderInfoLog(V)||gl.getShaderInfoLog(F)||gl.getProgramInfoLog(p)));const u={};for(const n of us)u[n]=gl.getUniformLocation(p,n);return{p,u}}
  const BASE=['uC','uFit','uAxis','uS','uPx','uT','uDepth','uCut','uSide','uR'];let malha=null,tela=null,camadas=null,mapa=null,par=null;const sdf={};
  const prog=k=>{if(!malha)malha=programa(MV,MF,['aP','aN','aM'],[...BASE,'uJaw','uInfla','uRes','uModo','uTema','uFlat','uPar']);if(k&&!sdf[k])sdf[k]=programa(SV,SF.replace('#define TEMA 0','#define TEMA '+k),['a'],[...BASE,'uHull','uForaCranio'])};
  function montar(L){
    camadas=L.map(m=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.vb,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.BYTE,false,10,6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_BYTE,false,10,8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ix,gl.STATIC_DRAW);return{a,n:m.ni}});
    tela=gl.createVertexArray();gl.bindVertexArray(tela);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
    const pos=m=>{const d=new DataView(m.vb.buffer,m.vb.byteOffset,m.vb.byteLength),r=[];for(let i=0;i<m.nv;i++)r.push([d.getInt16(i*10,true)/12000,d.getInt16(i*10+2,true)/12000,d.getInt16(i*10+4,true)/12000]);return r};
    /* raio por direção, a partir do centro do cérebro, para os bichos andarem na superfície */
    const w=64,h=32,px=new Uint8Array(w*h*4);[pos(L[2]).concat(pos(L[3])),pos(L[0])].forEach((P,k)=>{let M=new Float32Array(w*h);for(const q of P){const x=q[0],y=q[1]-.95,z=q[2]+.34,r=Math.hypot(x,y,z)||1,i=Math.min(w-1,(Math.atan2(x,z)/2/Math.PI+.5)*w|0),j=Math.min(h-1,Math.acos(y/r)/Math.PI*h|0);M[j*w+i]=Math.max(M[j*w+i],r)}
      for(let t=0;t<6;t++){const N=M.slice();for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0,c=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const v=M[Math.min(h-1,Math.max(0,j+b))*w+(i+a+w)%w];if(v){s+=v;c++}}if(!M[j*w+i]||t>3)N[j*w+i]=c?s/c:0}M=N}
      for(let i=0;i<w*h;i++)px[i*4+k]=Math.min(255,M[i]/2*255)});
    mapa=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,mapa);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,px);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    /* parafusos: o ponto mais à frente do osso em cada posição */
    const A=pos(L[0]),B=pos(L[1]),frente=(P,x,y)=>{let b=[x,y,-9];for(const q of P)if(Math.abs(q[0]-x)<.05&&Math.abs(q[1]-y)<.05&&q[2]>b[2])b=[x,y,q[2]];return b};
    par=new Float32Array([...frente(A,.26,.98),...frente(A,.62,.92),...frente(A,.13,.66),...frente(A,.6,-.12),...frente(B,.2,-.86),...frente(B,.6,-.5)])}
  const pronta=(async()=>{const r=await fetch(url);if(!r.ok)throw new Error('cabeca.bin '+r.status);montar(lerCabeca(await r.arrayBuffer()))})();pronta.catch(()=>{});
  return{prog,canvas,pronta,get ok(){return!!camadas},
    limpar(w,h,px){const W=Math.round(w*px),H=Math.round(h*px);if(canvas.width!=W||canvas.height!=H){canvas.width=W;canvas.height=H}gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
    /* c: centro em px (y para cima), s: meia largura do rosto, R: eixos da cabeça em colunas */
    desenhar({c,s,R,fit,jaw},{tema,fundo,lado,espelho,px,t}){if(!camadas)return;prog(tema);
      const k=Math.min(1,Math.max(0,(fundo-.7)/.3)),corte=k*k*(3-2*k),m=espelho?-1:1;
      const comum=u=>{gl.uniform2f(u.uC,c[0],c[1]);gl.uniform1f(u.uS,s);gl.uniform1f(u.uPx,px);gl.uniform2f(u.uFit,fit[0],fit[1]);gl.uniform1f(u.uT,t);gl.uniform1f(u.uDepth,fundo);gl.uniform1f(u.uCut,corte);gl.uniformMatrix3fv(u.uR,false,R);gl.uniform2f(u.uAxis,m*(R[0]||1e-3),m*R[1]);gl.uniform1f(u.uSide,lado)};
      gl.enable(gl.SCISSOR_TEST);const r=2.6*s*px*Math.max(1,fit[0]);gl.scissor(Math.floor(c[0]*px-r),Math.floor(c[1]*px-r),Math.ceil(2*r),Math.ceil(2*r));
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clear(gl.DEPTH_BUFFER_BIT);
      const {p,u}=malha,usar=()=>{gl.useProgram(p);comum(u);gl.uniform2f(u.uRes,canvas.width,canvas.height);gl.uniform1i(u.uTema,tema);gl.uniform3fv(u.uPar,par);gl.uniform1f(u.uInfla,0)};
      const pinta=(i,modo)=>{gl.uniform1i(u.uModo,modo);gl.uniform1f(u.uJaw,i==1?jaw:0);gl.bindVertexArray(camadas[i].a);gl.drawElements(gl.TRIANGLES,camadas[i].n,gl.UNSIGNED_INT,0)};
      const bicho=fora=>{const q=sdf[tema];gl.useProgram(q.p);comum(q.u);gl.uniform1f(q.u.uForaCranio,fora);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mapa);gl.uniform1i(q.u.uHull,0);gl.bindVertexArray(tela);gl.drawArrays(gl.TRIANGLES,0,3);usar()};
      usar();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND); /* carne em volta do osso */
      for(const[i,a]of[[.11,.14],[.08,.28],[.05,.42],[.025,.6]]){gl.uniform1f(u.uInfla,i);gl.uniform4f(u.uFlat,.05*a,.12*a,.17*a,a);pinta(0,4);pinta(1,4)}gl.uniform1f(u.uInfla,0);gl.enable(gl.DEPTH_TEST);
      if(fundo>.34){pinta(0,1);
        if(tema<3){pinta(3,2);if(fundo>.7){pinta(4,2);if(tema)bicho(0);gl.colorMask(false,false,false,false);pinta(2,3);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);pinta(2,3);gl.disable(gl.BLEND)}else{pinta(2,2);if(tema)bicho(0)}}else bicho(0);
        gl.clear(gl.DEPTH_BUFFER_BIT)}
      if(tema==5)pinta(5,2);
      gl.colorMask(false,false,false,false);pinta(0,0);pinta(1,0);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);pinta(0,0);pinta(1,0);gl.disable(gl.BLEND);
      if(tema==1&&fundo<.5)bicho(1);gl.bindVertexArray(null)}}}
