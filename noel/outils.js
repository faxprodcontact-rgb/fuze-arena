// Petits outils communs aux animations (images, lueurs, grande roue)
const V='?v=4',CALME=matchMedia('(prefers-reduced-motion:reduce)').matches;
const image=n=>{const i=new Image();i.src='img/'+n+'.webp'+V;return i},pret_=i=>i.complete&&i.naturalWidth>0;
const toile=(w,h)=>{const o=document.createElement('canvas');o.width=Math.max(1,Math.round(w));o.height=Math.max(1,Math.round(h));return o};
const rond=(rgb,milieu=.35)=>{const o=toile(128,128),x=o.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.18,`rgba(${rgb},.72)`);g.addColorStop(.5,`rgba(${rgb},${milieu*.5})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,128,128);return o};
const LUEUR=rond('255,196,96'),BLANC=rond('255,246,222'),VAPEUR=rond('232,236,248',.75),ROSE=rond('255,120,130'),VERTE=rond('130,235,190'),OMBRE=rond('20,30,70',.7);
const lueur=(c,s,x,y,r,a)=>{if(a<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(s,x-r,y-r,r*2,r*2)};
const borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),doux=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,sortie=x=>1-Math.pow(1-x,3),rebond=x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
// fait scintiller les ampoules peintes dans une image placée en (x,y,w,h)
function scintille(c,liste,x,y,w,h,t,taille,force=1){c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<liste.length;i++){const l=liste[i],s=Math.sin(t*(1.3+i%5*.55)+i*2.4),a=(.12+.5*Math.max(0,s))*l[2]*force;if(a>.03)lueur(c,LUEUR,x+l[0]*w,y+l[1]*h,taille*(.75+.45*l[2]+.25*s),a)}c.restore()}
// la grande roue : pied, roue qui tourne, nacelles qui restent droites
const imRoue=image('roue');
function grandeRoue(c,x,y,r,a,pied,force=1){c.save();
 c.lineCap='round';for(const[l,co]of[[r*.075,'#5d2f2a'],[r*.035,'#e0a548']]){c.lineWidth=l;c.strokeStyle=co;c.beginPath();c.moveTo(x-r*.5,y+pied);c.lineTo(x,y);c.lineTo(x+r*.5,y+pied);c.stroke()}
 c.globalCompositeOperation='lighter';lueur(c,LUEUR,x,y,r*1.75,.3*force);c.globalCompositeOperation='source-over';c.globalAlpha=1;
 if(pret_(imRoue)){c.save();c.translate(x,y);c.rotate(a);c.drawImage(imRoue,-r,-r,r*2,r*2);c.restore()}
 const N=14,g=r*.145,co=['#c4213d','#edf3f9','#2f8f78','#ffc657'];for(let i=0;i<N;i++){const b=a+i*Math.PI*2/N,gx=x+Math.cos(b)*r*.97,gy=y+Math.sin(b)*r*.97;c.save();c.translate(gx,gy);c.rotate(Math.sin(a*6+i)*.08);
  c.fillStyle='#3a2430';c.fillRect(-g*.06,0,g*.12,g*.5);c.fillStyle=co[i%4];c.beginPath();c.roundRect(-g*.52,g*.42,g*1.04,g*.95,g*.3);c.fill();c.fillStyle='#ffe9b0';c.fillRect(-g*.36,g*.62,g*.72,g*.3);c.fillStyle='#0003';c.fillRect(-g*.52,g*1.12,g*1.04,g*.2);c.restore()}
 if(force>0){c.globalCompositeOperation='lighter';const n=28;for(let i=0;i<n;i++){const b=a+i*Math.PI*2/n;lueur(c,LUEUR,x+Math.cos(b)*r*.95,y+Math.sin(b)*r*.95,r*.13,force*(.35+.65*Math.max(0,Math.sin(a*22-i*.9))))}}
 c.restore()}
// si le téléphone peine, on baisse la finesse du dessin plutôt que la fluidité
let QUALITE=2,_n=0,_s=0;function peine(ms){if(ms>250)return false;_s+=ms;if(++_n<50)return false;const m=_s/_n;_n=_s=0;if(m>27&&QUALITE>1){QUALITE=QUALITE>1.5?1.5:1;return true}return false}
