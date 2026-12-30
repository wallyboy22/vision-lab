/* Setas nos cantos de baixo para passar de uma ferramenta para outra.
   Para incluir uma nova, some a pasta e o nome aqui e ponha <script src="../nav.js"></script> no fim da página. */
{
const T=[['','Início'],['maestro','Maestro'],['scanner','Scanner'],['mapa','Mapa'],['detector','Detector'],['libras','Libras']];
const here=Math.max(0,T.findIndex(t=>t[0]&&location.pathname.split('/').includes(t[0]))),$=i=>document.getElementById(i);
const mem={get(){try{const v=sessionStorage.getItem('cam');sessionStorage.removeItem('cam');return v}catch(e){}},set(){try{sessionStorage.setItem('cam','1')}catch(e){}}};
{
  const css=document.createElement('style');
  css.textContent=`.nav{position:fixed;z-index:1;bottom:calc(var(--nav,23px) + env(safe-area-inset-bottom,0px));width:42px;height:42px;min-height:0;padding:0;border-radius:50%;background:#0b1c7399;display:grid;place-items:center}
.nav:active{background:#ffd83d}.nav svg{margin:0;width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.nav:active svg{stroke:#0b1c73}
#prev{left:7px}#next{right:7px}#take{z-index:2}
#who{position:fixed;z-index:1;left:0;right:0;top:42%;margin:auto;width:fit-content;background:#ffd83d;color:#0b1c73;font-weight:700;font-size:26px;border-radius:16px;padding:8px 22px;pointer-events:none;transition:opacity .4s}`;
  document.head.append(css);
  const go=t=>{const r=$('rec');if(r&&r.classList.contains('on')){r.click();return} /* gravando: o primeiro toque só encerra o take */
    const s=$('v')&&$('v').srcObject;if(s&&s.active){mem.set();s.getTracks().forEach(k=>k.stop())}location.href=(here?'../':'')+(t[0]?t[0]+'/':'')||'./'};
  for(const[id,step,word,d]of[['prev',-1,'Anterior','M15 5l-7 7 7 7'],['next',1,'Próxima','M9 5l7 7-7 7']]){const t=T[(here+step+T.length)%T.length],b=document.createElement('button');
    b.id=id;b.className='nav';b.title=word+': '+t[1];b.setAttribute('aria-label',b.title);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;b.onclick=()=>go(t);document.body.append(b)}
  /* o título da janela de abertura recolhe e abre a janela */
  const h=here&&$('home')&&$('home').querySelector('h1');if(h)h.onclick=()=>$('home').classList.toggle('min');
  if(here&&mem.get()&&$('cam')){const w=document.createElement('div');w.id='who';w.textContent=T[here][1];document.body.append(w);setTimeout(()=>w.style.opacity=0,1300);setTimeout(()=>w.remove(),1800);$('cam').click()}
}
}
