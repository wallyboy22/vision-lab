/* Cabeça em 3D desenhada por fórmula (ray marching de campos de distância), sem nenhum modelo pronto.
   Unidade = meia largura do rosto. x: lado, y: cima, z: para a frente. Olhos em y=0.3, queixo em y=-1.4. */
const TEMAS=['Normal','Centopeias','Insetos','Cobra','Vazio','Máquina'];
const VERT=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FRAG=`#version 300 es
precision highp float;
uniform vec2 uC,uFit;uniform float uS,uPx,uT,uDepth,uCut,uJaw;uniform mat3 uR;uniform vec2 uAxis;
out vec4 o;
#define PI 3.14159265
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float arc(vec3 p,vec2 r,float h){return max((length(p.xz/r)-1.)*min(r.x,r.y),abs(p.y)-h);}
float teeth(vec3 p,float h){float a=atan(p.x/.37,p.z/.43),g=abs(sin(a*7.));return arc(p,vec2(.37,.43),h)+.03*pow(1.-g,6.)-.01;}

/* ---------- osso ---------- */
float jawBone(vec3 p,out float t){
  p-=vec3(0,0,.1);p.yz=rot(-uJaw)*p.yz;p+=vec3(0,0,.1);vec3 q=vec3(abs(p.x),p.yz);
  float d=cap(q,vec3(.8,-.02,.14),vec3(.72,-.76,.34),.12);
  d=smin(d,cap(q,vec3(.72,-.76,.34),vec3(.26,-1.2,1.02),.17),.18);
  d=smin(d,cap(q,vec3(0,-1.22,1.1),vec3(.26,-1.2,1.02),.17),.14);
  d=smin(d,arc(p-vec3(0,-1.1,.76),vec2(.4,.44),.1)-.03,.12);
  t=teeth(p-vec3(0,-.86,.8),.1);return d;}
float cranium(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);
  float d=ell(p-vec3(0,.78,-.08),vec3(.97,1.02,1.28));
  d=smin(d,ell(q-vec3(0,-.02,.7),vec3(.68,.76,.56)),.24);
  d=smin(d,cap(q,vec3(0,.55,1.1),vec3(.52,.5,.98),.12),.14);
  d=smin(d,cap(q,vec3(.42,-.12,1.08),vec3(.72,-.04,.84),.17),.16);
  d=smin(d,cap(q,vec3(.74,-.02,.82),vec3(.87,.06,.1),.075),.1);
  d=smin(d,arc(p-vec3(0,-.42,.8),vec2(.42,.46),.1)-.03,.14);
  d=smax(d,-ell(q-vec3(1.13,.36,.62),vec3(.26,.42,.36)),.12);
  d=smax(d,-ell(q-vec3(.8,-.5,.85),vec3(.24,.28,.4)),.14);
  vec3 e=q-vec3(.41,.27,1.24);e.xy=rot(.18)*e.xy;
  d=smax(d,-ell(e,vec3(.295,.26,.52)),.06);
  vec3 n=q-vec3(.075,-.2,1.3);n.xy=rot(-.28)*n.xy;
  d=smax(d,-ell(n,vec3(.095,.21,.42)),.04);
  return d;}
vec2 gBeast;
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec2 U(vec2 a,vec2 b){return b.x<a.x?b:a;}

/* centopeia: o corpo é desenrolado sobre um anel em volta do cérebro (ou do crânio) */
vec2 centi(vec3 p,vec3 c,vec3 rad,vec3 u,vec3 n,float ph,float sp,float L){
  vec3 v=cross(n,u);p=(p-c)/rad;float an=atan(dot(p,v),dot(p,u));
  float s=mod(an-uT*sp+ph,2.*PI),lat=dot(p,n)-.16*sin(an*4.+ph),h=length(p)-1.05;
  float id=clamp(floor(s/.115+.5),0.,L),x=s-id*.115,tp=mix(.55,1.,smoothstep(0.,4.,id));
  float d=ell(vec3(x,h,lat),vec3(.078,.05,.07)*tp);
  float sd=lat>0.?0.:PI,al=abs(lat),lx=x-.06*sin(uT*13.*sign(sp)-id*.9+sd)*al*5.;
  float g=min(cap(vec3(lx,h,al),vec3(0,.0,.05),vec3(0,.05,.14),.013),cap(vec3(lx,h,al),vec3(0,.05,.14),vec3(0,-.04,.24),.009));
  if(id>L-.5)g=min(g,cap(vec3(x,h,al),vec3(.05,.02,.03),vec3(.3,.1,.16+.03*sin(uT*7.)),.01));
  float k=min(rad.x,min(rad.y,rad.z))*.62;return d<g?vec2(d*k,3):vec2(g*k,4);}

/* ---------- miolo ---------- */
const vec3 BC=vec3(0,.86,-.06),BR=vec3(.83,.82,1.08);
float folds(vec3 p){vec3 q=p*5.2;q+=1.3*sin(q.yzx*.9+vec3(1,2,4));q+=.6*sin(q.zxy*1.7);return abs(sin(q.x)+sin(q.y)+sin(q.z))/1.7;}
float brain(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);float d=ell(p-BC,BR);
  d=smax(d,-(p.y-.2-.16*smoothstep(.2,1.,p.z)),.2);
  d=smin(d,ell(q-vec3(.48,.36,.12),vec3(.3,.24,.58)),.1);
  if(d<.25){d+=.075*(1.-smoothstep(0.,.75,folds(vec3(q.x*sign(p.x)*1.,p.yz))));d=smax(d,-(q.x-.012-.02*max(0.,p.y-.8)-.0)+-.0,.09);}
  float c=ell(p-vec3(0,.08,-.74),vec3(.56,.34,.4))+.018*sin(p.y*55.);
  return min(min(d,c),cap(p,vec3(0,.3,-.3),vec3(0,-.6,-.5),.13));}
#if TEMA==2
vec3 bP[6],bU[6],bN[6];
void bugs(){for(int i=0;i<6;i++){float f=float(i),t=uT*(.22+.05*f)+f*2.1;
  vec3 a=vec3(sin(t*1.3+f),.35+.6*sin(t*.9+f*1.7),.55+cos(t*1.1+f*.6)),b;t+=.02;b=vec3(sin(t*1.3+f),.35+.6*sin(t*.9+f*1.7),.55+cos(t*1.1+f*.6));
  a=normalize(a);b=normalize(b);bN[i]=normalize(a/BR);bP[i]=BC+a*BR*1.05;vec3 u=(b-a)*BR;bU[i]=normalize(u-bN[i]*dot(u,bN[i]));}}
vec2 bug(vec3 p,int i){p-=bP[i];float far=length(p)-.32;if(far>.15)return vec2(far,5);
  vec3 q=vec3(dot(p,bU[i]),dot(p,bN[i]),dot(p,cross(bU[i],bN[i])));float al=abs(q.z);
  float d=ell(q-vec3(-.03,.05,0),vec3(.16,.085,.11))+.012*smoothstep(.02,.0,al);d=min(d,ell(q-vec3(.14,.04,0),vec3(.06,.05,.065)));
  float s=q.z>0.?0.:PI,g=9.;for(int k=-1;k<2;k++){float x=float(k)*.085+.03*sin(uT*16.+float(k)*2.+s);g=min(g,cap(vec3(q.x,q.y,al),vec3(float(k)*.06,.03,.08),vec3(x,.06,.17),.012));g=min(g,cap(vec3(q.x,q.y,al),vec3(x,.06,.17),vec3(x*1.4,-.03,.24),.009));}
  g=min(g,cap(vec3(q.x,q.y,al),vec3(.17,.05,.03),vec3(.29,.1,.1),.008));return d<g?vec2(d*.8,5):vec2(g*.8,4);}
#endif
#if TEMA==3
vec3 hd(){return vec3(.22*sin(uT*.9),.86+.07*sin(uT*1.3),1.0+.12*sin(uT*.7));}
vec2 snake(vec3 p){
  vec3 q=p-vec3(0,.2,-.08);float a=atan(q.x,q.z)+uT*.35,P=.3;float r=length(q.xz/vec2(1.,1.25));
  float y=q.y-P*fract(a/(2.*PI)),id=clamp(floor(y/P+.5),0.,4.),yy=(id+fract(a/(2.*PI)))*P;
  float R=.72*sqrt(max(.03,1.-pow((yy-.5)/1.05,2.)))-.12;
  float th=.165*mix(.75,1.,smoothstep(1.5,.6,yy));vec2 res=vec2(max((length(vec2(r-R,q.y-yy))-th)*.75,p.z-mix(1.9,.15,uCut)),6);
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
float zc(){return mix(1.35,-.02,uCut);}
vec2 inner(vec3 p){
  vec2 r=vec2(9,0);
#if TEMA<3
  r=vec2(max(brain(p)*.7,p.z-zc()),1);
#endif
#if TEMA==1
  r=U(r,centi(p,BC,BR,vec3(1,0,0),normalize(vec3(0,.75,.65)),0.,.5,20.));
  vec2 c=centi(p,BC,BR,vec3(0,1,0),normalize(vec3(.95,.1,.35)),2.,-.42,17.);r=c.x<r.x?c:r;
  c=centi(p,BC,BR,normalize(vec3(.6,-.7,0)),normalize(vec3(-.6,-.5,.62)),4.,.6,15.);r=c.x<r.x?c:r;
  c=centi(p,BC+vec3(0,0,mix(0.,-1.02,uCut)),vec3(.5,.45,1.08),vec3(1,0,0),vec3(0,.0,1),1.,-.8,22.);if(uCut>.4)r=c.x<r.x?c:r;
#endif
#if TEMA==2
  for(int i=0;i<6;i++){vec2 c=bug(p,i);r=c.x<r.x?c:r;}
#endif
#if TEMA==3
  r=snake(p);
#endif
#if TEMA==4
  float t=uT*2.2;vec3 f=p-vec3(.5*sin(t)+.1*sin(t*3.7),.85+.35*sin(t*1.3),.35+.35*cos(t*.9));vec3 w=vec3(abs(f.x),f.yz);
  r=U(r,min(ell(f,vec3(.07,.065,.11)),length(f-vec3(0,.01,.11))-.055),11.);r=U(r,ell(w-vec3(.13,.07+.05*sin(uT*60.),-.04),vec3(.13,.02,.07)),15.);
  if(uCut>.02){vec3 k=(p-vec3(0,.62+.03*sin(uT*2.),.1))/max(uCut,.05);k.xy=rot(.5)*k.xy;float d=smin(length(k-vec3(.1,0,0))-.13,length(k+vec3(.1,0,0))-.12,.08)+.012*sin(k.x*40.)*sin(atan(k.y,k.z)*7.);r=U(r,d*.7*max(uCut,.05),12.);}
#endif
#if TEMA==5
  r=turbine(p);
#endif
  return r;}
vec2 outer(vec3 p){
  float t,j=jawBone(p,t),c=cranium(p),u=teeth(p-vec3(0,-.67,.8),.1);vec2 r=vec2(smin(c,j,.02),20);r=U(r,min(t,u),21.);
#if TEMA==1
  vec2 b=centi(p,vec3(0,.72,0),vec3(1.0,1.05,1.3),vec3(1,0,0),normalize(vec3(.35,.85,.5)),0.,.45,19.);r=b.x<r.x?b:r;
#endif
#if TEMA==5
  vec3 q=vec3(abs(p.x),p.yz);r=U(r,length(q-vec3(.41,.27,1.0))-.17,16.);
  r.x+=.018*smoothstep(.022,.0,min(abs(p.y-.78),max(abs(p.x),.78-p.y)))*step(r.y,20.5)*step(19.5,r.y);
#endif
  return r;}
vec3 nO(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*outer(p+e.xyy).x+e.yyx*outer(p+e.yyx).x+e.yxy*outer(p+e.yxy).x+e.xxx*outer(p+e.xxx).x);}
vec3 nI(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*inner(p+e.xyy).x+e.yyx*inner(p+e.yyx).x+e.yxy*inner(p+e.yxy).x+e.xxx*inner(p+e.xxx).x);}
vec3 L1;
vec3 metal(vec3 n,vec3 rd,vec3 tint){vec3 r=reflect(rd,n);vec3 w=r*transpose(uR);float s=.5+.5*w.y;float k=smoothstep(.2,.95,s)+.55*smoothstep(.05,.0,abs(s-.42))+.25*smoothstep(.3,.0,s);
  return tint*(.12+.8*k)+pow(max(dot(r,L1),0.),40.);}
vec3 shade(vec3 a,vec3 n,vec3 rd,float gl){float d=max(dot(n,L1),0.),w=.5+.5*dot(n,L1);return a*(.22+.34*w+.62*d)+gl*pow(max(dot(reflect(rd,n),L1),0.),28.);}
vec3 colI(vec3 p,vec3 n,vec3 rd,float m){
  if(m<1.5){if(p.z>zc()-.006&&uCut>.01){ /* corte: córtex, substância branca, núcleos e ventrículos */
      float d=-brain(p);vec3 q=vec3(abs(p.x),p.yz);vec3 c=mix(vec3(.66,.36,.36),vec3(.93,.84,.74),smoothstep(.07,.1,d));
      if(p.y<.45&&p.z<-.35)c=mix(vec3(.72,.42,.38),c,.4);
      float th=length((q.xy-vec2(.17,.7))/vec2(.14,.15))-1.;c=mix(vec3(.74,.45,.42),c,smoothstep(-.05,.05,th));
      float pt=length((q.xy-vec2(.38,.72))/vec2(.1,.17))-1.;c=mix(vec3(.7,.4,.38),c,smoothstep(-.05,.05,pt));
      vec2 v=q.xy-vec2(.13,.98);v=rot(-.5)*v;float ve=length(v/vec2(.14,.05))-1.;ve=min(ve,length((q.xy-vec2(0,.68))/vec2(.025,.13))-1.);
      c=mix(vec3(.12,.03,.07),c,smoothstep(-.1,.1,ve));return c*1.0;}
    float f=folds(p);return shade(mix(vec3(.5,.17,.19),vec3(.93,.6,.57),smoothstep(.0,.55,f)),n,rd,.45);}
  if(m<3.5)return shade(vec3(.36,.07,.03),n,rd,.9);
  if(m<4.5)return shade(vec3(.85,.42,.08),n,rd,.3);
  if(m<5.5)return shade(vec3(.05,.16,.13),n,rd,1.3)+vec3(.0,.12,.08)*pow(1.-abs(dot(n,rd)),2.);
#if TEMA==3
  if(m<7.5){float zz=mix(1.9,.15,uCut);if(m<6.5&&abs(p.z-zz)<.006){vec2 s=snake(p);return mix(vec3(.95,.9,.8),mix(vec3(.75,.2,.2),vec3(.3,.42,.12),smoothstep(-.03,-.005,s.x)),smoothstep(-.095,-.075,s.x));}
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
vec3 colO(vec3 p,vec3 n,vec3 rd,float m){
  if(m<4.5)return colI(p,n,rd,m);
  if(m>15.5&&m<16.5){float r=length((abs(p.x)-.41)*vec2(1,0)+vec2(0,p.y-.27));return mix(vec3(1.,.75,.55),vec3(.75,.03,.02),smoothstep(.02,.09,r))*(.85+.15*sin(uT*4.));}
  float ao=clamp(.35+outer(p+n*.12).x/.12*.4+outer(p+n*.3).x/.3*.3,.0,1.);
#if TEMA==5
  if(m>20.5)return metal(n,rd,vec3(.95,.8,.45))*ao;
  vec3 c=metal(n,rd,vec3(.62,.68,.76));vec3 q=vec3(abs(p.x),p.yz);
  vec3 S[6]=vec3[6](vec3(.3,.92,1.16),vec3(.72,.92,.82),vec3(.68,.0,.98),vec3(.3,-1.22,1.16),vec3(.76,-.76,.42),vec3(.14,.62,1.26));
  for(int i=0;i<6;i++){vec3 e=q-S[i];float r=length(e);if(r<.13){vec3 u=normalize(cross(n,vec3(.3,1,.2))),v=cross(n,u);float x=dot(e,u),y=dot(e,v),k=length(vec2(x,y));
    c=mix(c,metal(normalize(n+.6*(u*x+v*y)/.07),rd,vec3(.9,.92,.95)),smoothstep(.075,.068,k));c*=1.-.8*smoothstep(.016,.01,min(abs(x),abs(y)))*smoothstep(.055,.045,k);c*=1.-.6*smoothstep(.012,.0,abs(k-.076));}}
  c*=1.-.6*smoothstep(.02,.0,min(abs(p.y-.78),max(abs(p.x),.78-p.y)));return c*mix(.25,1.,ao);
#endif
  vec3 b=m>20.5?vec3(.97,.94,.85):vec3(.9,.82,.66);
  if(m<20.5){float su=abs(p.z-.45-.05*sin(p.x*26.)-.02*sin(p.x*61.));b*=1.-.35*smoothstep(.02,.0,su)*step(1.,p.y);b*=.94+.06*sin(p.x*17.+3.*sin(p.y*9.))*sin(p.z*13.+p.y*7.);}
  vec2 so=(vec2(abs(p.x),p.y)-vec2(.41,.27))/vec2(.29,.26);float dk=smoothstep(1.12,.8,p.z)*smoothstep(1.05,.7,length(so));vec2 no=(vec2(abs(p.x),p.y)-vec2(.075,-.2))/vec2(.12,.22);dk=max(dk,smoothstep(1.2,1.0,p.z)*smoothstep(1.1,.7,length(no)));b*=1.-.88*dk*step(m,20.5);
  return shade(b,n,rd,.18*(1.-dk))*mix(vec3(.16,.09,.07),vec3(1),ao);}

void main(){
  vec2 P=(gl_FragCoord.xy/uPx-uC)/uS;
  if(dot(P,normalize(uAxis))>uAxisMax){o=vec4(0);return;}
  vec3 ro=vec3(P,3.)*uR,rd=vec3(0,0,-1)*uR;L1=normalize(vec3(-.45,.75,.75))*uR;
  ro.y=(ro.y-uFit.y)/uFit.x;rd.y/=uFit.x;rd=normalize(rd);
  vec3 c0=vec3(0,.2,.05);float B=dot(ro-c0,rd),C=dot(ro-c0,ro-c0)-5.6,D=B*B-C;if(D<0.){o=vec4(0);return;}D=sqrt(D);
  float t0=-B-D,t1=-B+D,t=t0,near=9.;vec2 h=vec2(9);bool hit=false;
#if TEMA==2
  bugs();
#endif
  for(int i=0;i<64;i++){h=outer(ro+rd*t);near=min(near,h.x);if(h.x<.004){hit=true;break;}t+=h.x*.85;if(t>t1)break;}
  float T=uDepth,ks=smoothstep(.03,.24,T),ki=smoothstep(.34,.5,T);
  vec3 col=vec3(0);float al=0.;
  /* carne em volta do osso, como num filme de raio-x */
  if(!hit){float f=smoothstep(.2,.0,near);col=vec3(.03,.1,.14);al=f*.8*ks;}
  else{
    vec3 p=ro+rd*t;float po=p.y;vec3 n=nO(p);
    col=mix(vec3(.05,.03,.045),vec3(.13,.06,.06),smoothstep(-.2,1.6,p.y)*(1.-ki*.4));al=1.;
#if TEMA==4
    {vec3 q=p-vec3(0,.85,0);float a=atan(q.y,q.x),r=length(q.xy);col+=.16*ki*smoothstep(.05,.0,abs(sin(a*5.)))*smoothstep(.95,.6,r)*step(.2,r);col+=.13*ki*smoothstep(.12,.0,abs(fract(r*6.+.12*abs(sin(a*5.)))-.5))*smoothstep(1.,.7,r);}
#endif
    if(ki>.0){float s=t0;vec2 g=vec2(9);bool ih=false;for(int i=0;i<72;i++){g=inner(ro+rd*s);if(g.x<.004){ih=true;break;}s+=g.x*.9;if(s>t1)break;}
      if(ih){vec3 q=ro+rd*s;vec3 m=nI(q);col=mix(col,colI(q,m,rd,g.y),ki);}}
    float up=smoothstep(.36,.62,po);
    float op=mix(1.,mix(1.-.12*smoothstep(.7,1.,T),1.-smoothstep(.36,.54,T),up),1.);
#if TEMA==1
    if(h.y<4.5)op=1.-smoothstep(.4,.55,T);
#endif
    float fr=pow(1.-abs(dot(n,rd)),2.5);op=max(op,fr*.65);
    col=mix(col,colO(p,n,rd,h.y),op);al=ks;}
  o=vec4(col,1.)*al;}
`.replace('uAxisMax','uSide').replace('uniform vec2 uAxis;','uniform vec2 uAxis;uniform float uSide;');

function criarCabeca(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!gl)return null;
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const progs={};
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
  function prog(k){if(progs[k])return progs[k];const p=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,FRAG.replace('precision highp float;','precision highp float;\n#define TEMA '+k));
    gl.attachShader(p,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(p,f);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader '+k+': '+(gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p)));
    const u={};for(const n of['uC','uFit','uS','uPx','uT','uDepth','uCut','uJaw','uR','uAxis','uSide'])u[n]=gl.getUniformLocation(p,n);return progs[k]={p,u}}
  return{prog,canvas,
    limpar(w,h,px){const W=Math.round(w*px),H=Math.round(h*px);if(canvas.width!=W||canvas.height!=H){canvas.width=W;canvas.height=H}gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)},
    /* c: centro em px (y para cima), s: meia largura do rosto, R: eixos da cabeça em colunas */
    desenhar({c,s,R,fit,jaw},{tema,fundo,lado,espelho,px,t}){const{p,u}=prog(tema);gl.useProgram(p);gl.enableVertexAttribArray(0);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      gl.enable(gl.SCISSOR_TEST);const r=2.5*s*px*Math.max(1,fit[0]);gl.scissor(Math.floor(c[0]*px-r),Math.floor(c[1]*px-r),Math.ceil(2*r),Math.ceil(2*r));
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(u.uC,c[0],c[1]);gl.uniform1f(u.uS,s);gl.uniform1f(u.uPx,px);gl.uniform2f(u.uFit,fit[0],fit[1]);gl.uniform1f(u.uT,t);gl.uniform1f(u.uJaw,jaw);
      gl.uniform1f(u.uDepth,fundo);const k=Math.min(1,Math.max(0,(fundo-.7)/.3));gl.uniform1f(u.uCut,k*k*(3-2*k));gl.uniformMatrix3fv(u.uR,false,R);
      const m=espelho?-1:1;gl.uniform2f(u.uAxis,m*(R[0]||1e-3),m*R[1]);gl.uniform1f(u.uSide,lado);gl.drawArrays(gl.TRIANGLES,0,3)}}}
