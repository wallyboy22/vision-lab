/* Globo do Mapa. Um retângulo só: para cada pixel, o shader acha o ponto da esfera e busca a cor na imagem em Mercator.
   mundo: imagem do planeta inteiro. brasil: pedaço com mais detalhe, com o MapBiomas por cima do satélite. */
function criarGlobo(){
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,0,1);}'));
  const F=sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 q;uniform sampler2D uM,uB;uniform vec3 uV;uniform vec4 uQ;uniform float uE;out vec4 o;const float PI=3.14159265;
void main(){vec2 p=q*1.16;float r=length(p),halo=exp(-max(r-1.,0.)*26.)*.75*smoothstep(1.16,1.04,r);
  if(r>1.02){o=vec4(vec3(.35,.65,1.)*halo,halo*.6);return;}
  float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(p,z);float c=cos(uV.y),s=sin(uV.y);vec3 g=vec3(n.x,n.y*c+n.z*s,-n.y*s+n.z*c); /* desfaz a inclinação */
  float la=asin(clamp(g.y,-1.,1.)),lo=uV.x+atan(g.x,g.z);vec2 u=vec2(fract(lo/(2.*PI)+.5),.5-log(tan(PI/4.+clamp(la,-1.484,1.484)/2.))/(2.*PI));
  vec3 k=textureLod(uM,u,0.).rgb;if(la>1.48)k=vec3(.8,.87,.93);if(la<-1.48)k=vec3(.93,.95,.97);
  vec2 b=(u-uQ.xy)/uQ.zw;if(all(greaterThan(b,vec2(0)))&&all(lessThan(b,vec2(1)))){vec4 m=texture(uB,b);k=mix(k,m.rgb,m.a);}
  float luz=.42+.75*max(0.,dot(n,normalize(vec3(-.45,.5,.8))));k*=luz;k+=vec3(.25,.5,.9)*pow(1.-z,3.)*.75;
  float a=smoothstep(1.02,.995,r);o=mix(vec4(vec3(.35,.65,1.)*halo,halo*.6),vec4(k,1.),a);}`);
  gl.attachShader(P,F);gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.error(gl.getShaderInfoLog(F));return null}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const u=n=>gl.getUniformLocation(P,n),U={M:u('uM'),B:u('uB'),V:u('uV'),Q:u('uQ')},tex=[0,1].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,i?gl.CLAMP_TO_EDGE:gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t});
  const Z=3,mundo=document.createElement('canvas');mundo.width=mundo.height=256<<Z;const m=mundo.getContext('2d');m.fillStyle='#0b2a45';m.fillRect(0,0,mundo.width,mundo.height);const feito={};
  /* Brasil no zoom 5: colunas 9 a 13, linhas 15 a 19 */
  const BZ=5,X0=9,Y0=15,N=5,br=document.createElement('canvas');br.width=br.height=N*256;const b=br.getContext('2d');let assina='',suja=[1,1];
  return{canvas,
    /* tile(tipo,z,x,y,ano) devolve o bloco se já chegou, e pede se ainda não */
    blocos(tile,lon,ano,camada){let mais=2;for(const z of[2,3]){const n=1<<z,S=mundo.width/n;if(z==3&&Object.keys(feito).length<16)break;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const id=z+'/'+x+'/'+y;if(feito[id])continue;let d=Math.abs((x+.5)/n*360-180-lon);d=Math.min(d,360-d);if(z==3&&d>95)continue;
        const t=tile('sat',z,x,y,0,true);if(t.img&&mais-->0){m.drawImage(t.img,x*S,y*S,S,S);feito[id]=1;suja[0]=1}else if(t.bad)feito[id]=1}}
      const A=[],nova=ano+'/'+camada+'/';let ch=nova;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=camada==2?null:tile('sat',BZ,X0+x,Y0+y,0,true),q=camada==1?null:tile('bio',BZ,X0+x,Y0+y,ano,true);A.push([x,y,s,q]);ch+=(s&&s.img?1:0)+(q&&q.img?2:0)}
      if(ch!=assina&&/[1-3]/.test(ch.slice(nova.length))){assina=ch;b.globalAlpha=1;b.clearRect(0,0,br.width,br.height);for(const[x,y,s,q]of A){if(s&&s.img){b.globalAlpha=1;b.drawImage(s.img,x*256,y*256)}if(q&&q.img){b.imageSmoothingEnabled=false;b.globalAlpha=camada==2?1:.72;b.drawImage(q.img,x*256,y*256)}}suja[1]=1}},
    pintar(g,x,y,R,lon,lat,px){const S=Math.min(1400,Math.round(R*2.32*px));if(canvas.width!=S)canvas.width=canvas.height=S;gl.viewport(0,0,S,S);[mundo,br].forEach((c,i)=>{if(suja[i]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);suja[i]=0}});
      gl.useProgram(P);gl.uniform1i(U.M,0);gl.uniform1i(U.B,1);gl.uniform3f(U.V,lon*Math.PI/180,lat*Math.PI/180,0);const n=1<<BZ;gl.uniform4f(U.Q,X0/n,Y0/n,N/n,N/n);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);g.drawImage(canvas,x-R*1.16,y-R*1.16,R*2.32,R*2.32)}}}
