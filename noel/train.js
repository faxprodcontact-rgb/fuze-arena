// Le petit train animé : décor qui défile, roues qui tournent, un wagon par clic.
const Train=(()=>{
 const cv=document.getElementById('train'),c=cv.getContext('2d'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const img=s=>{const i=new Image();i.src=s;return i};
 const decor=img('decor.jpg'),im=['loco','wagon1','wagon2','wagon3','wagon4'].map(n=>img(n+'.webp?v=3'));
 // prénoms : [prénom, position de la tête (0 à 1 dans la largeur, dans la hauteur du dessin), décalage de la pancarte, hauteur en plus]
 const NOMS=[[],
  [['Pauline',.37,.06,-.11],['Laurent',.7,0,.09]],
  [['Romane',.33,.09,-.08],['Simon',.69,0,.08]],
  [['Marine',.26,.02,-.11],['Raphaël',.53,.24,-.01,.26],['Benji',.74,0,.09]],
  [['Valérie',.55,.06,0]]];
 const ROUES=[[.2,.42,.64],[.22,.78],[.22,.78],[.22,.78],[.24,.8]],CHEMINEE=[.73,0];
 let W,H,w,pas,rail,r,actif=false,t=0,avant=0,sol=0,fond=0,cam=0,de=0,vers=0,t0=0,duree=1,cible=-1,fumee=[],pop=0,dernier=0;
 function taille(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
  const w0=w;w=Math.min(W*.84,H*.52,520);pas=w*1.02;rail=H-Math.max(118,H*.17);r=w*.068;
  if(w0){const k=w/w0;cam*=k;de*=k;vers*=k}}
 addEventListener('resize',taille);taille();
 const doux=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
 function vaVers(x,d){de=cam;vers=x;t0=t;duree=calme?.01:d}
 function roue(x,y,a){c.save();c.translate(x,y);c.rotate(a);c.lineWidth=r*.24;c.strokeStyle='#ffc657';c.fillStyle='#951630';c.beginPath();c.arc(0,0,r*.86,0,7);c.fill();c.stroke();
  c.lineWidth=r*.13;for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,r*.8);c.stroke()}c.fillStyle='#ffd57f';c.beginPath();c.arc(0,0,r*.24,0,7);c.fill();c.restore()}
 function pancarte(nom,hx,hy,dx,e,plus){ // hx,hy = sommet de la tête
  const f=Math.max(20,w*.072);c.font=f+'px Titre,Georgia,serif';const l=c.measureText(nom).width+f*1.1,h=f*1.75,saut=Math.sin(t*3+hx*.02)*3;
  c.save();c.translate(hx,hy-6);c.scale(e,e);const cx=dx,cy=-f*.7-h/2+saut-plus;
  c.fillStyle='#06182466';c.beginPath();c.roundRect(cx-l/2,cy-h/2+5,l,h,h*.32);c.fill();
  c.fillStyle='#fff';c.beginPath();c.roundRect(cx-l/2,cy-h/2,l,h,h*.32);c.fill();
  const px=Math.max(-l/2+16,Math.min(l/2-16,-cx*.8))+cx;c.beginPath();c.moveTo(px-9,cy+h/2-1);c.lineTo(0,2);c.lineTo(px+9,cy+h/2-1);c.fill();
  c.fillStyle='#c4213d';c.textAlign='center';c.textBaseline='middle';c.fillText(nom,cx,cy+f*.04);c.restore()}
 function image(ts){if(!actif)return;requestAnimationFrame(image);
  const dt=Math.min(.05,(ts-avant)/1000||0);avant=ts;t+=dt;
  const p=Math.min(1,(t-t0)/duree),c0=cam;cam=de+(vers-de)*doux(p);const glisse=c0-cam;
  const v=calme?0:w*.75*dt;sol+=v+glisse*.35;fond+=v*.16+glisse*.1;
  // décor (image puis image retournée, pour boucler sans couture)
  c.fillStyle='#0f2c40';c.fillRect(0,0,W,H);
  if(decor.complete&&decor.naturalWidth){const h=H*1.02,l=h*decor.naturalWidth/decor.naturalHeight,T=l*2;let x=-((fond+l*.12)%T);
   for(let k=0;x<W;k++,x+=l){if(x+l<0)continue;c.save();if(k%2){c.translate(x+l,0);c.scale(-1,1)}else c.translate(x,0);c.drawImage(decor,0,0,l+1,h);c.restore()}}
  const g=c.createLinearGradient(0,0,0,H*.34);g.addColorStop(0,'#0f2c40f0');g.addColorStop(.6,'#0f2c40a0');g.addColorStop(1,'#0f2c4000');c.fillStyle=g;c.fillRect(0,0,W,H*.34);
  // talus, traverses et rails
  c.fillStyle='#dfe6f5';c.beginPath();c.moveTo(0,H);c.lineTo(0,rail);for(let x=0;x<=W+20;x+=20)c.lineTo(x,rail-3+Math.sin((x+sol)*.02)*3);c.lineTo(W,H);c.fill();
  c.fillStyle='#b9c5e2';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,rail+H*.075+Math.sin((x+sol*1.2)*.012)*9);c.lineTo(W,H);c.fill();
  const tr=w*.13;c.fillStyle='#6b3b33';for(let x=-(sol%tr)-tr;x<W+tr;x+=tr){c.beginPath();c.roundRect(x,rail+5,tr*.5,9,3);c.fill()}
  c.fillStyle='#ffd57f';c.fillRect(0,rail,W,3);c.fillStyle='#4b5670';c.fillRect(0,rail+3,W,4);
  // guirlande
  const P=w*1.25,haut=rail-w*1.12;for(let x=-(sol%P)-P,i=Math.floor(sol/P);x<W+P;x+=P,i++){c.fillStyle='#4a2c33';c.fillRect(x-3,haut,6,rail-haut);c.fillStyle='#fff';c.beginPath();c.arc(x,haut,6,0,7);c.fill();
   c.strokeStyle='#17303f';c.lineWidth=2;c.beginPath();c.moveTo(x,haut+4);c.quadraticCurveTo(x+P/2,haut+w*.24,x+P,haut+4);c.stroke();
   for(let k=1;k<9;k++){const u=k/9,by=haut+4+2*u*(1-u)*(w*.24-4)+4,on=.55+.45*Math.sin(t*4+k*2+i);c.globalAlpha=.25*on;c.fillStyle='#ffc657';c.beginPath();c.arc(x+u*P,by,12,0,7);c.fill();c.globalAlpha=1;c.fillStyle=['#ffd57f','#ff6f7f','#8fe0c0'][(k+i+999)%3];c.beginPath();c.arc(x+u*P,by,4.5,0,7);c.fill()}}
  // fumée
  const lx=W/2-cam+w*.12,lw=w*im[0].naturalWidth/768;if(!calme&&lx<W+w&&t-dernier>.13){const b=im[0],hh=w*b.naturalHeight/768;dernier=t;fumee.push({x:lx-lw/2+lw*CHEMINEE[0],y:rail-r*1.5-hh*(1-CHEMINEE[1]),a:1,s:w*.08})}
  fumee=fumee.filter(f=>f.a>0);for(const f of fumee){f.x-=w*.5*dt-glisse;f.y-=w*.22*dt;f.s+=w*.08*dt;f.a-=dt*.55;const o=Math.max(0,f.a),q=c.createRadialGradient(f.x,f.y,0,f.x,f.y,f.s);q.addColorStop(0,`rgba(237,243,249,${o*.8})`);q.addColorStop(.6,`rgba(237,243,249,${o*.45})`);q.addColorStop(1,'rgba(237,243,249,0)');c.fillStyle=q;c.beginPath();c.arc(f.x,f.y,f.s,0,7);c.fill()}
  // le train
  const ang=(sol+(-cam)*.65)/r;
  for(let i=0;i<5;i++){const x=W/2-cam-pas*i+(i?0:w*.12);if(x<-w*1.2||x>W+w*1.2)continue;const b=im[i];if(!b.naturalWidth)continue;
   const lb=w*b.naturalWidth/768,hh=w*b.naturalHeight/768,by=calme?0:Math.sin(t*8+i*1.7)*1.6,bas=rail-r*1.25+by;
   if(i){c.fillStyle='#2a3348';c.fillRect(x+w*.36,rail-r*2,pas-w*.72,r*.3)}
   for(const q of ROUES[i])roue(x-lb/2+lb*q,rail-r,ang);
   c.save();c.translate(x,bas);c.rotate(calme?0:Math.sin(t*4+i)*.006);c.drawImage(b,-lb/2,-hh,lb,hh);c.restore();
   if(i===cible){pop=Math.min(1,p>.72?pop+dt*2.6:0);if(calme)pop=1;
    NOMS[i].forEach(([n,a,y,dx,z=0],k)=>{const q=Math.max(0,Math.min(1,pop*2-k*.5));if(q)pancarte(n,x-lb/2+lb*a,bas-hh*(1-y),dx*w,1+2.7*Math.pow(q-1,3)+1.7*Math.pow(q-1,2),z*w)})}}
 }
 return{
  entre(){ // le train attend hors de l'écran, à gauche
   cam=W/2+w;de=vers=cam;fumee=[]},
  wagon(i){const d=i===1?3.6:2;if(i===1)this.entre();cible=i;pop=0;if(!actif){actif=true;avant=performance.now();requestAnimationFrame(image)}vaVers(-pas*i,d);return calme?300:d*1000},
  part(){cible=-1;vaVers(-pas*4-W-w,1.8);return calme?0:1300},
  stop(){actif=false}
 }})();
