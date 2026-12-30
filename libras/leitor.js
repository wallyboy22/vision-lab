/* Lê a letra feita com a mão. Entra a lista de 21 pontos do MediaPipe, sai a chance de cada letra.
   Rede pequena (128 e 64 neurônios), treinada com fotos do conjunto "Alfabeto em Libras", de ElaineSilva, no Roboflow (CC BY 4.0).
   As letras com movimento (H, J, X, Z e Ç) saem de regras sobre o trajeto, em Trajeto. */
class Leitor{
  constructor(d){this.d=d;this.letras=[...d.letras];this.W=d.W.map(w=>{const s=atob(w.b),a=new Float32Array(s.length);for(let i=0;i<a.length;i++)a[i]=(s.charCodeAt(i)<<24>>24)*w.s;return{a,n:w.f[0],m:w.f[1]}});this.meus=[]}
  /* tira posição e tamanho: punho na origem, palma com tamanho 1 */
  static norma(l,w,h){const o=l[0],P=l.map(p=>[(p.x-o.x)*w,(p.y-o.y)*h,((p.z||0)-(o.z||0))*w]),s=Math.max(...[5,9,13,17].map(i=>Math.hypot(...P[i])))||1;return P.map(p=>p.map(n=>n/s))}
  tracos(P){const f=[],D=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1],P[a][2]-P[b][2]);for(let i=1;i<21;i++)f.push(...P[i]);for(const[a,b]of this.d.pares)f.push(D(a,b));
    for(const[a,b,c]of this.d.ang){const u=[0,1,2].map(k=>P[a][k]-P[b][k]),v=[0,1,2].map(k=>P[c][k]-P[b][k]);f.push((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/((Math.hypot(...u)+1e-6)*(Math.hypot(...v)+1e-6)))}
    return f.map((n,i)=>(n-this.d.mu[i])/this.d.sd[i])}
  /* impressão da mão, para comparar com o que a pessoa ensinou; o polegar vai sempre para o mesmo lado */
  marca(P){const s=P[5][0]<P[17][0]?-1:1,f=this.tracos(P.map(p=>[p[0]*s,p[1],p[2]])),n=Math.hypot(...f)||1;return f.map(x=>x/n)}
  ler(P){let x=this.tracos(P);this.W.forEach((w,k)=>{const o=new Array(w.n);for(let i=0;i<w.n;i++){let s=this.d.B[k][i];for(let j=0;j<w.m;j++)s+=w.a[i*w.m+j]*x[j];o[i]=k<this.W.length-1&&s<0?0:s}x=o});
    const t=Math.max(...x),e=x.map(n=>Math.exp(n-t)),S=e.reduce((a,b)=>a+b),r={};this.letras.forEach((L,i)=>r[L]=e[i]/S);
    if(gancho(P)){for(const L in r)r[L]*=.2;r.X=.8}
    if(this.meus.length){const m=this.marca(P);let b=null,d=9;for(const q of this.meus){let c=0;for(let i=0;i<m.length;i++)c+=m[i]*q.f[i];if(1-c<d){d=1-c;b=q.L}}
      const k=Math.max(0,Math.min(1,(.1-d)/.05))*.95;if(k){for(const L in r)r[L]*=1-k;r[b]=(r[b]||0)+k}}
    return r}}
const dista=(P,a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1],P[a][2]-P[b][2]);
const esticado=(P,b)=>dista(P,b+3,b)>.955*(dista(P,b,b+1)+dista(P,b+1,b+2)+dista(P,b+2,b+3))&&dista(P,b+3,0)>dista(P,b,0)*1.55;
/* X: indicador em gancho, os outros fechados */
const gancho=P=>{const u=[0,1,2].map(k=>P[5][k]-P[6][k]),v=[0,1,2].map(k=>P[7][k]-P[6][k]),c=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(Math.hypot(...u)*Math.hypot(...v)+1e-6);return c>-.55&&c<.5&&dista(P,6,0)>dista(P,5,0)*1.25&&dista(P,8,0)>dista(P,5,0)*1.05&&[9,13,17].every(b=>dista(P,b+3,0)<dista(P,b,0)*1.02)};
const aberta=P=>[5,9,13,17].every(b=>esticado(P,b))&&dista(P,4,17)>dista(P,5,17)*1.35&&dista(P,4,8)>.8&&dista(P,8,20)>.9;
/* conta idas e voltas maiores que "min" */
const voltas=(a,min)=>{let n=0,dir=0,e=a[0];for(const x of a){if(dir>=0&&x>e||dir<=0&&x<e){if(!dir&&Math.abs(x-a[0])>min)dir=Math.sign(x-a[0]);if(dir||Math.abs(x-e)<1e-9)e=dir?x:e}else if(dir&&Math.abs(x-e)>min){n++;dir=-dir;e=x}}return n};
/* guarda o último segundo e meio da mão e reconhece as letras com movimento */
class Trajeto{
  constructor(){this.q=[]}
  poe(t,L,l,w,h,P){const m=Math.hypot((l[9].x-l[0].x)*w,(l[9].y-l[0].y)*h)||1;this.q.push({t,L,m,x:l[9].x*w,y:l[9].y*h,ix:l[8].x*w,iy:l[8].y*h,px:l[20].x*w,py:l[20].y*h,larg:(l[5].x-l[17].x)*w/m,ang:Math.atan2((l[9].x-l[0].x)*w,(l[0].y-l[9].y)*h),ab:aberta(P)});while(this.q[0].t<t-2000)this.q.shift()}
  limpa(){this.q=[]}
  rapidez(){const q=this.q,b=q[q.length-1];let a=b;for(const p of q)if(p.t>=b.t-160){a=p;break}const d=(b.t-a.t)/1000;return d<.03?9:Math.max(Math.hypot(b.x-a.x,b.y-a.y),Math.hypot(b.ix-a.ix,b.iy-a.iy)*.7)/b.m/d}
  /* passar a mão aberta de um lado para o outro */
  apaga(){const q=this.q.filter(p=>p.ab);if(q.length<8||q.length<this.q.length*.6)return false;return voltas(q.map(p=>p.x/p.m),.55)>=2}
  letra(){const T=this.q.length&&this.q[this.q.length-1].t,q=this.q.filter(p=>p.t>T-1500);if(q.length<8)return null;const parte=s=>q.filter(p=>s.includes(p.L)).length/q.length,faixa=f=>{const a=q.map(f);return Math.max(...a)-Math.min(...a)},m=q[0].m;
    if(parte('I')>.6&&faixa(p=>p.px/m)>.45&&faixa(p=>p.py/m)>.45)return'J';
    if(parte('DGLX')>.6&&faixa(p=>p.ix/m)>.6&&faixa(p=>p.iy/m)>.35&&voltas(q.map(p=>p.ix/m),.35)>=2)return'Z';
    if(parte('KVPUH')>.6&&(faixa(p=>p.larg)>.65||faixa(p=>p.ang)>.9))return'H';
    if(parte('CO')>.7&&voltas(q.map(p=>p.x/m),.12)>=2&&faixa(p=>p.x/m)<1.3)return'Ç';
    return null}}

/* ---------- palavras ---------- */
const semAcento=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
class Palavras{
  constructor(t){this.l=t.trim().split(/\s+/).map((w,i)=>({w,s:semAcento(w),i}));this.exata=new Map();for(const p of this.l)if(!this.exata.has(p.s))this.exata.set(p.s,p.w)}
  completar(c,n=3){const s=semAcento(c);return s?this.l.filter(p=>p.s.startsWith(s)&&p.s!=s).slice(0,n).map(p=>p.w):[]}
  /* letras mais prováveis depois do que já foi escrito, pesando as palavras mais usadas */
  proximas(c,n=3){const s=semAcento(c),k={};if(!s)return[];for(const p of this.l)if(p.s.length>s.length&&p.s.startsWith(s)){const x=p.w.normalize('NFC')[s.length].toUpperCase(),L=x=='Ç'?x:p.s[s.length].toUpperCase();k[L]=(k[L]||0)+1/(p.i+15)}return Object.entries(k).sort((a,b)=>b[1]-a[1]).slice(0,n).map(e=>e[0])}
  /* VOCE vira você, se só existir com acento */
  arruma(c){const e=this.exata.get(semAcento(c));return e||c.toLowerCase()}}
