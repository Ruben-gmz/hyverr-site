/* Animations présentes sur toutes les pages, chargées par SiteFooter. */
const R=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* traits qui montent derrière le grand « hyverr » du pied de page */
const c=document.querySelector('#beams');
if(c){const x=c.getContext('2d');let w=0,h=0,B=[];
 function rs(){const d=Math.min(devicePixelRatio||1,2);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);
  B=Array.from({length:Math.max(8,Math.round(w/50))},()=>({x:Math.random()*w,y:Math.random()*h,l:Math.random()*100+50,s:Math.random()*2.2+1,o:Math.random()*.5+.3}));if(R)fr()}
 let on=false;
 function fr(){x.clearRect(0,0,w,h);x.lineWidth=1.5;
  for(const b of B){if(!R){b.y-=b.s;if(b.y+b.l<0){b.y=h+Math.random()*80;b.x=Math.random()*w}}
   const g=x.createLinearGradient(b.x,b.y,b.x,b.y+b.l);g.addColorStop(0,`rgba(96,165,250,${b.o})`);g.addColorStop(1,'rgba(96,165,250,0)');
   x.strokeStyle=g;x.beginPath();x.moveTo(b.x,b.y);x.lineTo(b.x,b.y+b.l);x.stroke()}}
 new ResizeObserver(rs).observe(c);rs();
 new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(c);
 if(!R)(function lp(){if(on)fr();requestAnimationFrame(lp)})();}

/* tous les logos de la page sur la même horloge */
function syncLogos(){document.querySelectorAll('.logo').forEach(el=>el.getAnimations({subtree:true}).forEach(a=>{a.startTime=0}))}
syncLogos();addEventListener('load',syncLogos);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLogos()});

/* année du pied de page : la page peut avoir été générée l'année précédente */
const annee=document.querySelector('#annee'),cette=new Date().getFullYear();
if(annee&&cette>Number(annee.textContent))annee.textContent=String(cette);
