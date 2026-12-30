/* Raio-x: encaixa um crânio no rosto da câmera e desenha como luz. Usado pelo Scanner e pela Moldura.
   Ossos: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, reduzidos em raiox.bin.
   Unidade = meia largura do rosto (73 mm). x: esquerda da pessoa, y: cima, z: para a frente. Olhos em y=0.3. */

/* ---------- encaixe ----------
   Cada linha: ponto do MediaPipe, posição da pele nesse lugar do modelo, peso e se acompanha a mandíbula */
const PELE=[[33,-.575,.3,.64,1.3],[263,.575,.3,.64,1.3],[133,-.2,.29,.74,1],[362,.2,.29,.74,1],[168,0,.39,.97,1],[9,0,.61,.99,.5],[10,0,1.07,.92,.35],[2,0,-.37,1.1,1],[13,0,-.5,1.1,.7],[152,0,-1.05,.86,1,1],[234,-.95,.05,-.15,1],[454,.95,.05,-.15,1]];
const eixos=(x,y)=>{const u=a=>{const l=Math.hypot(...a)||1e-6;return a.map(n=>n/l)};x=u(x);const d=x[0]*y[0]+x[1]*y[1]+x[2]*y[2];y=u(y.map((n,i)=>n-x[i]*d));return[...x,...y,x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]};
/* ponto do modelo para a tela, com a perspectiva da câmera (p = quanto o rosto cresce ao chegar perto) */
function projeta(q,x,y,z,a=0){if(a){const c=Math.cos(a),s=Math.sin(a),u=y-.1,w=z+.12;y=.1+u*c-w*s;z=-.12+u*s+w*c}
  y=y*q.fit[0]+q.fit[1];const R=q.R,X=x*R[0]+y*R[3]+z*R[6],Y=x*R[1]+y*R[4]+z*R[7],w=1-q.p*(x*R[2]+y*R[5]+z*R[8]);return[q.c[0]+q.s*X/w,q.c[1]+q.s*Y/w]}
function gira3(R,w){const t=Math.hypot(...w);if(t<1e-9)return R;const k=w.map(n=>n/t),c=Math.cos(t),s=Math.sin(t),o=[];for(let i=0;i<9;i+=3){const v=R.slice(i,i+3),d=(k[0]*v[0]+k[1]*v[1]+k[2]*v[2])*(1-c);o.push(v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d,v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d,v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d)}return o}
function resolve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let j=i+1;j<n;j++){const f=A[j][i]/(A[i][i]||1e-9);for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i]}}
  for(let i=n-1;i>=0;i--){for(let k=i+1;k<n;k++)b[i]-=A[i][k]*b[k];b[i]/=A[i][i]||1e-9}return b}
/* acha posição, giro, tamanho e altura do rosto que melhor explicam os pontos vistos (Gauss-Newton) */
function encaixa(l,vw,vh,W,H,antes){
  const z=Math.max(W/vw,H/vh),a=vw*z,b=vh*z,f=.82*Math.max(vw,vh)*z,P=i=>[(W-a)/2+l[i].x*a,H-((H-b)/2+l[i].y*b),-l[i].z*a],d=(i,j)=>P(i).map((n,k)=>n-P(j)[k]),V=PELE.map(m=>P(m[0]));
  const novo=()=>{const s=Math.max(8,Math.hypot(...d(454,234))/1.9),m=P(168),n=P(2);return{c:[(m[0]+n[0])/2,(m[1]+n[1])/2],s,R:eixos(d(454,234),d(10,152)),k:1.08}};
  let q=antes?{c:antes.c,s:antes.s,R:antes.R,k:antes.fit[0]}:novo();const k0=q.k,peso=antes?.9:.25;
  const labio=l[61]?Math.hypot(...d(61,291).slice(0,2)):0,vazio=Math.hypot(...d(13,14).slice(0,2)); /* sorrir abre os lábios sem abrir a mandíbula */
  const pose=q=>({c:q.c,s:q.s,R:q.R,fit:[q.k,.3-.3*q.k],p:Math.min(.4,q.s/f),jaw:Math.min(.5,Math.max(0,vazio/q.s/q.k/1.12-.02-.35*Math.max(0,labio/q.s-.72)))});
  const erro=q=>{const o=pose(q),r=[];PELE.forEach((m,i)=>{const t=projeta(o,m[1],m[2],m[3],m[5]?o.jaw:0);r.push((t[0]-V[i][0])/q.s*m[4],(t[1]-V[i][1])/q.s*m[4])});r.push((q.k-k0)*peso);return r};
  const anda=(q,w)=>({R:gira3(q.R,w.slice(0,3)),c:[q.c[0]+w[3]*q.s,q.c[1]+w[4]*q.s],s:q.s*Math.exp(Math.max(-.3,Math.min(.3,w[5]))),k:Math.min(1.3,Math.max(.85,q.k+w[6]))});
  const roda=(q,n)=>{for(let t=0;t<n;t++){const r=erro(q),J=[];for(let i=0;i<7;i++){const w=[0,0,0,0,0,0,0];w[i]=1e-3;J.push(erro(anda(q,w)).map((e,k)=>(e-r[k])/1e-3))}
    const A=J.map((x,i)=>J.map((y,j)=>x.reduce((s,n,k)=>s+n*y[k],0)+(i==j?.002:0))),g=J.map(x=>-x.reduce((s,n,k)=>s+n*r[k],0));q=anda(q,resolve(A,g).map(n=>Math.max(-.5,Math.min(.5,n))))}return q};
  const nota=q=>Math.hypot(...erro(q))/Math.sqrt(PELE.length);q=roda(q,antes?3:8);let e=nota(q);if(!(e<.14)&&antes){const m=roda(novo(),8);if(nota(m)<e||!(e>0)){q=m;e=nota(m)}}
  return{...pose(q),erro:e,olhar:[0,0]}}
/* suaviza entre um quadro e outro: parado treme pouco, em movimento acompanha */
function mistura(o,n){const v=Math.hypot(n.c[0]-o.c[0],n.c[1]-o.c[1])/o.s,k=Math.min(.95,.4+v*4),m=(a,b,q)=>a+(b-a)*q,g=Math.min(.95,.4+Math.hypot(...n.R.map((x,i)=>x-o.R[i]))*2.5),R=o.R.map((x,i)=>m(x,n.R[i],g));
  return{c:o.c.map((x,i)=>m(x,n.c[i],k)),s:m(o.s,n.s,k),R:eixos(R.slice(0,3),R.slice(3,6)),fit:o.fit.map((x,i)=>m(x,n.fit[i],.5)),p:m(o.p,n.p,k),jaw:m(o.jaw,n.jaw,.7),olhar:n.olhar.map((q,i)=>m(o.olhar[i],q,.45)),erro:n.erro}}
/* lista de rostos do quadro anterior e pontos novos: devolve a lista atualizada */
function acompanha(antes,rostos,vw,vh,W,H){const resto=[...antes];return rostos.map(l=>{const z=Math.max(W/vw,H/vh),x=(W-vw*z)/2+l[168].x*vw*z,y=H-((H-vh*z)/2+l[168].y*vh*z);let i=-1,d=1e9;resto.forEach((o,k)=>{if(!o)return;const e=Math.hypot(o.c[0]-x,o.c[1]-y);if(e<d&&e<o.s*2){d=e;i=k}});
  if(i<0)return encaixa(l,vw,vh,W,H,null);const o=resto[i];resto[i]=null;return mistura(o,encaixa(l,vw,vh,W,H,o))})}

/* ---------- arquivo de malha ---------- */
function lerCabeca(b){const dv=new DataView(b),out=[];let p=0;while(p<b.byteLength){const nv=dv.getUint32(p,true),ni=dv.getUint32(p+4,true);p+=8;const vb=new Uint8Array(b,p,nv*12);p+=nv*12;const dl=dv.getUint32(p,true);p+=4;
  const u=new Uint8Array(b,p,dl),ix=new Uint32Array(ni);let k=0,pv=0;for(let i=0;i<ni;i++){let s=0,x=0,c;do{c=u[k++];x|=(c&127)<<s;s+=7}while(c&128);pv+=(x>>>1)^-(x&1);ix[i]=pv}p+=dl;while(p%4)p++;out.push({nv,ni,vb,ix})}return out}

/* ---------- desenho ---------- */
const RV=`#version 300 es
precision highp float;precision highp int;
in vec3 aP;in vec2 aN;in vec2 aM;uniform vec2 uC,uFit,uRes;uniform float uS,uPx,uP,uJaw;uniform mat3 uR;out vec3 vN,vW,vP;out float vA;flat out int vM;
vec3 gira(vec3 p,float a,bool pos){float c=cos(a),s=sin(a);vec2 e=pos?vec2(.1,-.12):vec2(0),q=p.yz-e;return vec3(p.x,vec2(q.x*c-q.y*s,q.x*s+q.y*c)+e);}
void main(){vec3 p=aP/12000.;vec2 e=aN/127.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);n=normalize(n);vP=p;
  if(uJaw>0.){p=gira(p,uJaw,true);n=gira(n,uJaw,false);}vN=uR*n;vW=uR*vec3(p.x,p.y*uFit.x+uFit.y,p.z);vA=aM.x/255.;vM=int(aM.y+.5);
  float w=1.-uP*vW.z;gl_Position=vec4(((uC+vW.xy*uS/w)*uPx/uRes*2.-1.)*w,-vW.z*.25*w,w);}`;
const RF=`#version 300 es
precision highp float;precision highp int;
in vec3 vN,vW,vP;in float vA;flat in int vM;uniform int uModo;uniform float uP;out vec4 o;
void main(){if(uModo==0){o=vec4(.075,.05,.14,.8);return;}
  vec3 V=normalize(vec3(0,0,1./uP)-vW),n=normalize(vN);float c=abs(dot(n,V)),borda=pow(1.-c,2.6),dobra=smoothstep(.25,.95,1.-vA),frente=smoothstep(-.7,.75,vW.z),dente=vM==1?1.:0.;
  float densa=smoothstep(.95,.1,vP.y)*smoothstep(-.1,.7,vP.z); /* o rosto tem mais osso no caminho do raio do que a testa */
  float i;if(uModo==1)i=(.012+.17*borda)*(.35+.65*frente)+dente*.03; /* tudo que o raio atravessa */
  else i=.03+.6*borda+.1*densa+.14*dobra*(.35+borda*2.)+dente*(.16+.5*borda)+.1*pow(max(dot(n,normalize(vec3(-.45,.55,.7))),0.),3.)+.035*fract(sin(dot(floor(vP*90.),vec3(12.9,78.2,37.7)))*43758.5); /* a face da frente, nítida */
  vec3 k=mix(vec3(.74,.66,.98),vec3(.98,.96,1.),clamp(i*1.8+dente*.3,0.,1.))*i;o=vec4(k,max(k.r,max(k.g,k.b)));}`;
function criarRaioX(url='raiox.bin'){
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},P=gl.createProgram(),A=sh(gl.VERTEX_SHADER,RV),B=sh(gl.FRAGMENT_SHADER,RF);gl.attachShader(P,A);gl.attachShader(P,B);['aP','aN','aM'].forEach((n,i)=>gl.bindAttribLocation(P,i,n));gl.linkProgram(P);
  if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error('shader: '+(gl.getShaderInfoLog(A)||gl.getShaderInfoLog(B)||gl.getProgramInfoLog(P)));
  const u={};for(const n of['uC','uFit','uRes','uS','uPx','uP','uJaw','uR','uModo'])u[n]=gl.getUniformLocation(P,n);let osso=null;
  const pronta=(async()=>{const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);osso=lerCabeca(await r.arrayBuffer()).slice(0,2).map(m=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.vb,gl.STATIC_DRAW);
    [[0,3,gl.SHORT,0],[1,2,gl.BYTE,6],[2,2,gl.UNSIGNED_BYTE,8]].forEach(([i,n,t,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,false,12,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ix,gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:m.ni}})})();pronta.catch(()=>{});
  const m1=document.createElement('canvas'),m2=document.createElement('canvas'),m3=document.createElement('canvas'),b3=m3.getContext('2d'),b1=m1.getContext('2d'),b2=m2.getContext('2d');
  return{pronta,get ok(){return!!osso},
    /* pinta os crânios da lista sobre o contexto g, que está em pixels da tela */
    pintar(g,lista,W,H,flip,px){if(!osso||!lista.length)return;const w=Math.round(W*px),h=Math.round(H*px);if(canvas.width!=w||canvas.height!=h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(P);gl.uniform2f(u.uRes,w,h);gl.uniform1f(u.uPx,px);
      for(const q of lista){gl.uniform2f(u.uC,...q.c);gl.uniform1f(u.uS,q.s);gl.uniform1f(u.uP,Math.max(.001,q.p));gl.uniform2f(u.uFit,...q.fit);gl.uniformMatrix3fv(u.uR,false,q.R);
        const tudo=k=>{gl.uniform1i(u.uModo,k);osso.forEach((m,i)=>{gl.uniform1f(u.uJaw,i?q.jaw:0);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)})};
        gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);tudo(0);
        gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);tudo(2);gl.disable(gl.DEPTH_TEST);tudo(1)}
      gl.disable(gl.BLEND);gl.bindVertexArray(null);
      /* brilho em volta: a mesma imagem bem reduzida e esticada de volta */
      m1.width=Math.ceil(W/6);m1.height=Math.ceil(H/6);b1.drawImage(canvas,0,0,m1.width,m1.height);m2.width=Math.ceil(W/22);m2.height=Math.ceil(H/22);b2.drawImage(m1,0,0,m2.width,m2.height);
      m3.width=Math.ceil(W/6);m3.height=Math.ceil(H/6);b3.imageSmoothingQuality='high';b3.globalAlpha=.9;b3.drawImage(m2,0,0,m3.width,m3.height);b3.globalCompositeOperation='lighter';b3.globalAlpha=.4;b3.drawImage(m1,0,0,m3.width,m3.height); /* sobe em duas etapas, para o halo ficar macio */
      g.save();if(flip){g.translate(W,0);g.scale(-1,1)}
      for(const q of lista)if(q.jaw>.04){g.beginPath();for(const[x,y,z,j]of[[-.5,-.2,.35],[-.42,-.42,.7],[0,-.45,.92],[.42,-.42,.7],[.5,-.2,.35],[.5,-.5,.25,1],[.4,-.7,.62,1],[0,-.7,.85,1],[-.4,-.7,.62,1],[-.5,-.5,.25,1]]){const t=projeta(q,x,y,z,j?q.jaw:0);g.lineTo(t[0],H-t[1])}g.fillStyle='rgba(19,13,36,.8)';g.fill()} /* boca aberta: escuro por dentro */
      g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalCompositeOperation='lighter';g.drawImage(m3,0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(canvas,0,0,W,H);g.globalCompositeOperation='lighter';g.globalAlpha=.38;g.drawImage(m1,0,0,W,H);g.restore()},
    /* cantos e mira fina em volta do rosto */
    mira(g,q,W,H,flip,T){const t=(x,y,z,a)=>{const[m,n]=projeta(q,x,y,z,a);return[flip?W-m:m,H-n]},pts=[[-1.02,.2,0],[1.02,.2,0],[0,1.75,-.1],[0,-1.12,.8,q.jaw],[-.6,1.4,.5],[.6,1.4,.5]].map(p=>t(...p)),x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),e=q.s*.12,x0=Math.min(...x)-e,x1=Math.max(...x)+e,y0=Math.min(...y)-e,y1=Math.max(...y)+e,L=q.s*.2;
      g.save();g.strokeStyle='#fff';g.lineWidth=1.6;g.globalAlpha=.85;g.beginPath();for(const[X,Y,a,b]of[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){g.moveTo(X+a*L,Y);g.lineTo(X,Y);g.lineTo(X,Y+b*L)}g.stroke();
      g.lineWidth=1;g.globalAlpha=.5;g.beginPath();for(let i=1;i<24;i++){const Y=y0+(y1-y0)*i/24;g.moveTo(x1,Y);g.lineTo(x1-(i%4?3:7),Y)}g.stroke();
      const Y=y0+(y1-y0)*(.5+.5*Math.sin(T/1400));g.globalAlpha=.4;g.beginPath();g.moveTo(x0,Y);g.lineTo(x1,Y);g.stroke();g.restore()}}}
