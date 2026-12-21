/* Glow de la barre, étapes après demande, champ du hero. */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const D=6400;
/* positions et couleurs des segments mises en cache : aucune lecture de mise en page pendant l'animation */
const L=[...document.querySelectorAll('.dist')].map(d=>{const g=document.createElement('i');g.className='glw';d.appendChild(g);return{d,g,W:0,S:[],c:'',vis:false}});if(!L.length)return;
const measure=()=>L.forEach(o=>{o.W=o.d.clientWidth;o.S=[...o.d.querySelectorAll(':scope>div')].map(s=>[s.offsetLeft-2,s.offsetLeft+s.offsetWidth+2,getComputedStyle(s).color])});
const io=new IntersectionObserver(es=>es.forEach(e=>{const o=L.find(o=>o.d===e.target);o.vis=e.isIntersecting;if(o.vis)measure()}));L.forEach(o=>io.observe(o.d));
new ResizeObserver(measure).observe(document.body);
function loop(t){for(const o of L){if(!o.vis||!o.W)continue;const p=(t%D)/D,u=p<.5?p*2:2-p*2,e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,x=e*o.W;o.g.style.transform=`translate3d(${x-60}px,0,0)`;
for(const s of o.S){if(x>=s[0]&&x<=s[1]){if(o.c!==s[2]){o.c=s[2];o.g.style.color=s[2]}break}}}requestAnimationFrame(loop)}
requestAnimationFrame(loop)})();
(()=>{const ol=document.querySelector('.next ol');if(!ol)return;const li=[...ol.children];const f=document.createElement('i');f.className='fill';ol.appendChild(f);
if(matchMedia('(prefers-reduced-motion: reduce)').matches){li.forEach(l=>l.classList.add('on'));f.style.height='calc(100% - 28px)';return}
let OT=[],OH=0;const om=()=>{OT=li.map(l=>l.offsetTop);OH=ol.clientHeight};
const D=6500;let vis=false,t0=null;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)om();if(vis&&t0===null)t0=performance.now()},{threshold:.3}).observe(ol);
function loop(t){if(vis&&t0!==null){const top=6,H=OH-top-22,p=((t-t0)%D)/D,g=Math.min(1,p/.62),e=g<.5?2*g*g:1-Math.pow(-2*g+2,2)/2,h=e*H;
  const fade=p>.88?1-(p-.88)/.12:1;f.style.height=h+'px';f.style.opacity=fade;f.style.setProperty('--hd',g<1?1:0);
  li.forEach((l,i)=>l.classList.toggle('on',p<.9&&(i===0?p>.02:OT[i]+3-top<=h+1)))}requestAnimationFrame(loop)}requestAnimationFrame(loop)})();
(()=>{const f=document.getElementById('ask');if(!f)return;const inp=f.querySelector('input');
document.querySelectorAll('.askx button').forEach(b=>b.addEventListener('click',()=>{inp.value=b.textContent;inp.focus()}));
f.addEventListener('submit',e=>{e.preventDefault();const v=inp.value.trim();if(!v){f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');inp.focus();return}
const ta=document.querySelector('#contact textarea[name=message]'),c=document.getElementById('contact');if(ta)ta.value=v;
c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});setTimeout(()=>{const n=c.querySelector('input[name=nom]');n&&n.focus({preventScroll:true})},700)})})();

// Carte « Intervention en cours » : rotation des scénarios
(()=>{const T=[
['0412','Conformité des postes Intune',[['Demande reçue','e-mail · direction · 09:12'],['Diagnostic Intune','12 postes non conformes · 09:20'],['Conformité corrigée','stratégie BitLocker · Windows 11'],['Rapport transmis','parc conforme · estimé 10:05']]],
['0413','Départ d’un collaborateur · Microsoft 365',[['Demande reçue','RH · 10:40'],['Compte désactivé','sessions révoquées · Entra ID · 10:46'],['Boîte partagée créée','délégation au responsable'],['OneDrive transféré','licence réaffectée · estimé 11:30']]],
['0414','Migration du nom de domaine',[['Demande reçue','direction · 14:02'],['Zone DNS reprise','MX · SPF · DKIM · DMARC'],['Redirections 301','48 URL · Search Console'],['Délivrabilité vérifiée','documentation à jour · estimé 16:00']]],
['0415','Compte compromis · hameçonnage',[['Alerte reçue','connexion suspecte · 08:51'],['Compte sécurisé','sessions révoquées · 08:55'],['MFA renforcée','règles de transfert supprimées'],['Analyse transmise','équipe sensibilisée · estimé 10:00']]],
['0416','Liaison VPN entre deux sites',[['Demande reçue','agence de Lyon · 09:30'],['Tunnel IPsec configuré','pare-feu · site à site'],['Tests des partages','fichiers · imprimantes'],['Liaison supervisée','schéma réseau livré · estimé 12:00']]]];
const c=document.getElementById('tkt');if(!c)return;const pn=c.querySelector('.pn'),id=c.querySelector('#tkId'),ti=c.querySelector('#tkT'),ul=c.querySelector('#tkS');
const R=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,vis=true,tm=[];
function draw(k,stage){const t=T[k];id.textContent='TICKET-'+t[0];ti.textContent=t[1];
ul.innerHTML=t[2].map((s,j)=>{const done=j<stage,run=j===stage;return '<li'+(run?' class="run"':done?'':' class="wait"')+'>'+s[0]+(done?' <span class="st">ok</span>':run?' <span class="st r">en cours</span>':'')+'<small>'+s[1]+'</small></li>'}).join('')}
function cycle(){tm.forEach(clearTimeout);tm=[];if(!vis||R)return;draw(i,0);
for(let k=1;k<=4;k++)tm.push(setTimeout(()=>draw(i,k),k*1400));
tm.push(setTimeout(()=>{pn.classList.add('out');tm.push(setTimeout(()=>{i=(i+1)%T.length;pn.classList.remove('out');cycle()},380))},7800))}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)cycle();else{tm.forEach(clearTimeout);tm=[]}}).observe(c);draw(0,R?4:0)})();
