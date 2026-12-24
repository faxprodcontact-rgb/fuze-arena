// Le petit train animé : décor qui défile, grande roue, vapeur, un wagon par clic et les passagers font coucou.
const Train=(()=>{
 const cv=document.getElementById('train'),c=cv.getContext('2d'),calme=CALME;
 const decor=image('decor'),im=['loco','wagon1','wagon2','wagon3','wagon4'].map(image),coucou=[null,image('wagon1b'),image('wagon2b'),image('wagon3b'),null];
 // prénoms : [prénom, position de la tête (0 à 1 dans la largeur, dans la hauteur du dessin), décalage de la pancarte, hauteur en plus]
 const NOMS=[[],
  [['Pauline',.37,.06,-.11],['Laurent',.7,0,.09]],
  [['Romane',.33,.09,-.08],['Simon',.69,0,.08]],
  [['Marine',.26,.02,-.11],['Raphaël',.53,.24,-.01,.26],['Benji',.74,0,.09]],
  [['Valérie',.55,.06,0]]];
 const ROUES=[[.2,.42,.64],[.22,.78],[.22,.78],[.22,.78],[.24,.8]],CHEMINEE=[.73,0],PHARE=[.93,.36];
 let W,H,D,w,pas,rail,r,actif=false,t=0,avant=0,sol=0,fond=0,cam=0,de=0,vers=0,t0=0,duree=1,cible=-1,fumee=[],etinc=[],pop=0,dernier=0,zoom=1,vit=0,choc=0,arrive=false,neigeSol=null,roueIm=null,filante=null,flocons=[];
 function taille(){D=Math.min(devicePixelRatio||1,QUALITE);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;
  const w0=w;rail=H-Math.max(H<620?104:118,H*.17);w=Math.max(190,Math.min(W*.84,(rail-(H<620?128:150))/1.3,520));pas=w*1.02;r=w*.068;neigeSol=null;roueIm=null;
  flocons=Array.from({length:16},()=>({x:Math.random()*W,y:Math.random()*H,r:6+Math.random()*16,v:.5+Math.random()}));
  if(w0){const k=w/w0;cam*=k;de*=k;vers*=k}}
 addEventListener('resize',taille);taille();
 function vaVers(x,d){de=cam;vers=x;t0=t;duree=calme?.01:d;arrive=false}
 // roue peinte une fois, puis tournée
 function peindreRoue(){const R=r*2*D,o=toile(R*2.2,R*2.2),x=o.getContext('2d');x.translate(R*1.1,R*1.1);let g=x.createRadialGradient(-R*.3,-R*.3,0,0,0,R);g.addColorStop(0,'#59627a');g.addColorStop(1,'#171c2b');x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();
  g=x.createRadialGradient(-R*.2,-R*.25,0,0,0,R*.8);g.addColorStop(0,'#a51e38');g.addColorStop(1,'#560a1b');x.fillStyle=g;x.beginPath();x.arc(0,0,R*.8,0,7);x.fill();x.strokeStyle='#ffd57f';x.lineWidth=R*.07;x.beginPath();x.arc(0,0,R*.8,0,7);x.stroke();
  for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.lineCap='round';x.strokeStyle='#8a5a18';x.lineWidth=R*.15;x.beginPath();x.moveTo(0,0);x.lineTo(0,R*.74);x.stroke();x.strokeStyle='#ffcf6b';x.lineWidth=R*.08;x.beginPath();x.moveTo(-R*.02,0);x.lineTo(-R*.02,R*.74);x.stroke()}
  g=x.createRadialGradient(-R*.07,-R*.07,0,0,0,R*.27);g.addColorStop(0,'#fff1c4');g.addColorStop(1,'#c4862a');x.fillStyle=g;x.beginPath();x.arc(0,0,R*.25,0,7);x.fill();return o}
 function roue(x,y,a){roueIm=roueIm||peindreRoue();c.save();c.translate(x,y);c.rotate(a);c.drawImage(roueIm,-r*1.1,-r*1.1,r*2.2,r*2.2);c.restore()}
 // la neige au premier plan est découpée dans le bas du décor peint
 function peindreSol(){const h=H-rail+26,l=Math.max(W,900),o=toile(l*2*D/1.5,h*D/1.5),x=o.getContext('2d'),k=D/1.5;x.scale(k,k);x.imageSmoothingQuality='high';
  const vague=(y,trait)=>{x.beginPath();if(!trait)x.moveTo(-20,h+9);for(let i=-20;i<=l*2+20;i+=5)x.lineTo(i,y+Math.sin(i/l*Math.PI*6)*5+Math.sin(i/l*Math.PI*14)*2.5);if(!trait){x.lineTo(l*2+20,h+9);x.closePath()}};
  x.save();vague(14);x.clip();const sy=decor.naturalHeight*.78,sh=decor.naturalHeight*.22;for(const m of[0,1]){x.save();if(m){x.translate(l*2,0);x.scale(-1,1)}x.drawImage(decor,0,sy,decor.naturalWidth*.6,sh,0,0,l+1,h);x.restore()}
  let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f4f7ffcc');g.addColorStop(.22,'#dfe6fa55');g.addColorStop(1,'#1c2f6e77');x.fillStyle=g;x.fillRect(0,0,l*2,h);x.restore();
  x.save();vague(14,1);x.strokeStyle='#ffffffdd';x.lineWidth=3;x.stroke();x.restore();return{o,l,h}}
 function pancarte(nom,hx,hy,dx,e,plus){ // hx,hy = sommet de la tête
  const f=Math.max(20,w*.072);c.font=f+'px Titre,Georgia,serif';const l=c.measureText(nom).width+f*1.2,h=f*1.8,saut=Math.sin(t*3+hx*.02)*3;
  c.save();c.translate(hx,hy-6);c.scale(e,e);c.rotate((1-e)*.4*Math.sign(dx||1));const cx=dx,cy=-f*.7-h/2+saut-plus;
  c.shadowColor='#040d1f99';c.shadowBlur=14*D;c.shadowOffsetY=5*D;const g=c.createLinearGradient(0,cy-h/2,0,cy+h/2);g.addColorStop(0,'#fffdf6');g.addColorStop(1,'#f1e6cd');c.fillStyle=g;
  const px=borne(-cx*.8,-l/2+16,l/2-16)+cx;c.beginPath();c.roundRect(cx-l/2,cy-h/2,l,h,h*.34);c.moveTo(px-9,cy+h/2-1);c.lineTo(0,2);c.lineTo(px+9,cy+h/2-1);c.fill();c.shadowColor='#0000';
  c.strokeStyle='#dba445';c.lineWidth=1.6;c.beginPath();c.roundRect(cx-l/2+3.5,cy-h/2+3.5,l-7,h-7,h*.26);c.stroke();
  c.fillStyle='#b01c36';c.textAlign='center';c.textBaseline='middle';c.fillText(nom,cx,cy+f*.05);c.restore()}
 const bouffee=(x,y,vx,vy,s,a=1,v=1)=>fumee.push({x,y,vx,vy,s,a,v,p:Math.random()*6});
 function dessine(ts){if(!actif)return;requestAnimationFrame(dessine);if(peine(ts-avant))taille();
  const dt=Math.min(.05,(ts-avant)/1000||0);avant=ts;t+=dt;
  const p=Math.min(1,(t-t0)/duree),c0=cam;cam=de+(vers-de)*doux(p);const glisse=c0-cam;vit+=((dt?Math.abs(glisse)/dt/w:0)-vit)*Math.min(1,dt*8);
  if(p>=1&&!arrive&&cible>=0){arrive=true;choc=1;if(!calme)for(let i=0;i<14;i++){const s=i%2?1:-1;bouffee(W/2+s*w*.36,rail-r*.6,s*w*(.15+Math.random()*.5),-w*Math.random()*.16,w*.05,.75,1.1)}}choc*=Math.pow(.03,dt);
  const v=calme?0:w*(.5+.55*Math.min(1,vit))*dt;sol+=v+glisse*.35;fond+=v*.13+glisse*.1;
  zoom+=((cible<0?.96:p<.7?.95:1.03)-zoom)*Math.min(1,dt*2.4);
  c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.fillStyle='#0f2c40';c.fillRect(0,0,W,H);
  c.save();c.translate(W/2,rail);c.scale(1+(zoom-1)*.4,1+(zoom-1)*.4);c.translate(-W/2,-rail+Math.sin(t*50)*choc*2);
  // décor (image puis image retournée, pour boucler sans couture), grande roue et ampoules
  if(pret_(decor)){const h=H*1.06,l=h*decor.naturalWidth/decor.naturalHeight,T=l*2,y0=-H*.03;let x=-((fond+l*.12)%T);
   for(let k=0;x<W*1.1;k++,x+=l){if(x+l<-W*.1)continue;c.save();if(k%2){c.translate(x+l,0);c.scale(-1,1)}else c.translate(x,0);c.drawImage(decor,0,y0,l+1,h);grandeRoue(c,l*.262,y0+h*.375,h*.155,t*.22,h*.29,.9);scintille(c,LUM.decor,0,y0,l,h,t,h*.02);c.restore()}}
  // étoile filante
  if(!calme){if(!filante&&Math.random()<dt*.35)filante={x:W*(.3+Math.random()*.8),y:H*(.05+Math.random()*.2),a:1};if(filante){const f=filante;f.x-=W*.9*dt;f.y+=H*.16*dt;f.a-=dt*1.3;const g=c.createLinearGradient(f.x,f.y,f.x+90,f.y-28);g.addColorStop(0,`rgba(255,246,222,${Math.max(0,f.a)})`);g.addColorStop(1,'rgba(255,246,222,0)');c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x+90,f.y-28);c.stroke();if(f.a<=0)filante=null}}
  c.restore();
  const g=c.createLinearGradient(0,0,0,H*.36);g.addColorStop(0,'#0b1f3df0');g.addColorStop(.6,'#0b1f3d99');g.addColorStop(1,'#0b1f3d00');c.fillStyle=g;c.fillRect(0,0,W,H*.36);
  c.save();c.translate(W/2,rail);c.scale(zoom,zoom);c.translate(-W/2,-rail+Math.sin(t*50)*choc*2.5);const X0=-W*.06,X1=W*1.06;
  // guirlande
  const P=w*1.25,haut=rail-w*1.12;for(let x=-(sol%P)-P,i=Math.floor(sol/P);x<X1+P;x+=P,i++){const q=c.createLinearGradient(x-4,0,x+4,0);q.addColorStop(0,'#2b1620');q.addColorStop(.45,'#8a5148');q.addColorStop(1,'#2b1620');c.fillStyle=q;c.fillRect(x-3.5,haut,7,rail-haut+6);
   c.fillStyle='#f6f8ff';c.beginPath();c.ellipse(x,haut,9,5,0,Math.PI,0);c.fill();c.strokeStyle='#122437';c.lineWidth=2;c.beginPath();c.moveTo(x,haut+5);c.quadraticCurveTo(x+P/2,haut+w*.24,x+P,haut+5);c.stroke();
   c.save();c.globalCompositeOperation='lighter';lueur(c,LUEUR,x,haut+w*.1,w*.13,.5+.1*Math.sin(t*3+i));for(let k=1;k<11;k++){const u=k/11,by=haut+5+2*u*(1-u)*(w*.24-5)+5,on=.55+.45*Math.sin(t*4+k*2+i);lueur(c,[LUEUR,ROSE,VERTE][(k+i+999)%3],x+u*P,by,15+5*on,.55+.45*on);lueur(c,BLANC,x+u*P,by,5,.95)}c.restore();c.globalAlpha=1;
   c.fillStyle='#ffe6a3';c.strokeStyle='#3a2028';c.lineWidth=2;c.beginPath();c.roundRect(x-6,haut+w*.07,12,w*.06,3);c.fill();c.stroke()}
  // le talus peint, les traverses et les rails
  if(pret_(decor)){neigeSol=neigeSol||peindreSol();const S=neigeSol,T=S.l*2;c.fillStyle='#5a6cc0';c.fillRect(X0-20,rail+10,W*1.3,H);for(let x=-(((sol%T)+T)%T);x<X1;x+=T)c.drawImage(S.o,x,rail-16,T+1,S.h+20)}
  const tr=w*.13;for(let x=-(sol%tr)-tr*2;x<X1+tr;x+=tr){c.fillStyle='#0f1c4433';c.beginPath();c.roundRect(x+2,rail+9,tr*.5,10,3);c.fill();c.fillStyle='#5b332e';c.beginPath();c.roundRect(x,rail+4,tr*.5,10,3);c.fill();c.fillStyle='#ffffffb0';c.beginPath();c.roundRect(x+2,rail+4,tr*.5-6,3,2);c.fill()}
  c.fillStyle='#39415a';c.fillRect(X0-20,rail+2,W*1.3,5);c.fillStyle='#d7dff2';c.fillRect(X0-20,rail,W*1.3,2.5);c.fillStyle='#ffd57f88';c.fillRect(X0-20,rail,W*1.3,1);
  // fumée
  const lx=W/2-cam+w*.12,lw=w*im[0].naturalWidth/768,lh=w*im[0].naturalHeight/768;
  if(!calme&&lx<W+w&&t-dernier>.085){dernier=t;const cx=lx-lw/2+lw*CHEMINEE[0],cy=rail-r*1.5-lh;bouffee(cx,cy,-w*(.25+.3*Math.random()),-w*(.3+.14*Math.random()),w*(.055+.04*Math.random()),.95,.52);if(Math.random()<.35)etinc.push({x:cx,y:cy,vx:-w*(.2+Math.random()*.5),vy:-w*(.3+Math.random()*.3),a:1,s:LUEUR,r:4})}
  const fumer=()=>{for(const f of fumee){f.x+=f.vx*dt+glisse;f.y+=f.vy*dt;f.vy*=Math.pow(.5,dt);f.s+=w*.11*dt;f.a-=dt*f.v;lueur(c,VAPEUR,f.x+Math.sin(t*2+f.p)*3,f.y,f.s*1.7,f.a*.62)}fumee=fumee.filter(f=>f.a>0);c.globalAlpha=1};fumer();
  // le train
  const ang=(sol+(-cam)*.65)/r;
  for(let i=4;i>=0;i--){const x=W/2-cam-pas*i+(i?0:w*.12);if(x<-w*1.2||x>W+w*1.2)continue;let b=im[i];if(!pret_(b))continue;
   const ici=i===cible&&p>.62,cy=(t+i)%2.6;if(ici&&coucou[i]&&pret_(coucou[i])&&(cy>.4||p<1))b=coucou[i];
   const lb=w*im[i].naturalWidth/768,hh=lb*b.naturalHeight/b.naturalWidth,by=calme?0:Math.sin(t*8+i*1.7)*1.5+(ici?-Math.abs(Math.sin(t*5.2))*w*.007:0),bas=rail-r*1.25+by;
   c.save();c.globalAlpha=.5;c.drawImage(OMBRE,x-lb*.56,rail-r*.5,lb*1.12,r*1.7);c.restore();
   if(i){c.fillStyle='#1d2436';c.fillRect(x+w*.36,rail-r*2,pas-w*.72,r*.3)}
   if(i===4&&!calme){c.save();c.globalCompositeOperation='lighter';lueur(c,LUEUR,x,bas-hh*.62,w*(.62+.05*Math.sin(t*2.5)),(i===cible?.85:.3)*(.8+.2*Math.sin(t*2.5)));c.restore();if(i===cible&&Math.random()<dt*16)etinc.push({x:x+(Math.random()-.5)*w*.6,y:bas-hh*.5,vx:0,vy:-w*(.1+Math.random()*.25),a:1,s:Math.random()<.5?LUEUR:BLANC,r:5})}
   for(const q of ROUES[i])roue(x-lb/2+lb*q,rail-r,ang);
   if(!i){const Y=rail-r+Math.sin(ang)*r*.42,X=Math.cos(ang)*r*.42;c.strokeStyle='#7d8499';c.lineCap='round';c.lineWidth=r*.24;c.beginPath();c.moveTo(x-lb/2+lb*.2+X,Y);c.lineTo(x-lb/2+lb*.64+X,Y);c.stroke();c.strokeStyle='#dfe5f4';c.lineWidth=r*.09;c.stroke()}
   c.save();c.translate(x,bas);c.rotate(calme?0:Math.sin(t*4+i)*.006+(ici?Math.sin(t*5.2)*.013:0)-choc*.012*Math.cos(t*14));const et=ici&&!calme?1+choc*.03*Math.sin(t*18):1;c.scale(2-et,et);c.drawImage(b,-lb/2,-hh,lb,hh);
   scintille(c,LUM[['loco','wagon1','wagon2','wagon3','wagon4'][i]],-lb/2,-hh,lb,hh,t*1.6,w*.036);
   if(!i){c.globalCompositeOperation='lighter';const px=-lb/2+lb*PHARE[0],py=-hh+hh*PHARE[1],L=w*1.7,q=c.createLinearGradient(px,0,px+L,0);q.addColorStop(0,'rgba(255,232,170,.62)');q.addColorStop(.4,'rgba(255,222,150,.2)');q.addColorStop(1,'rgba(255,222,150,0)');c.fillStyle=q;c.beginPath();c.moveTo(px,py-w*.02);c.lineTo(px+L,py-w*.2);c.lineTo(px+L,py+w*.5);c.lineTo(px,py+w*.03);c.fill();lueur(c,BLANC,px,py,w*.14,.9+.1*Math.sin(t*20))}
   c.restore();c.globalAlpha=1;
   if(i===cible){const pp=pop;pop=borne(p>.72?pop+dt*2.2:0);if(calme)pop=1;if(!pp&&pop&&!calme)for(let k=0;k<34;k++){const a=Math.random()*Math.PI*2,s=w*(.3+Math.random()*.9);etinc.push({x:x+Math.cos(a)*w*.3,y:bas-hh*.75,vx:Math.cos(a)*s,vy:Math.sin(a)*s-w*.3,a:1.2,s:[LUEUR,BLANC,ROSE,VERTE][k%4],r:4+Math.random()*5})}
    NOMS[i].forEach(([n,a,y,dx,z=0],k)=>{const q=borne(pop*2-k*.45);if(q)pancarte(n,x-lb/2+lb*a,bas-hh*(1-y),dx*w,rebond(q),z*w)})}}
  // poudreuse soulevée par les roues et étincelles
  if(!calme){if(Math.random()<dt*(12+vit*50))bouffee(Math.random()*W,rail+2,-w*(.4+Math.random()*.5),-w*.07*Math.random(),w*.035,.5,.9);
   c.save();c.globalCompositeOperation='lighter';for(const e of etinc){e.x+=e.vx*dt+glisse;e.y+=e.vy*dt;e.vx*=Math.pow(.2,dt);e.vy=e.vy*Math.pow(.3,dt)+w*.12*dt;e.a-=dt*.75;lueur(c,e.s,e.x,e.y,e.r,e.a*(.6+.4*Math.sin(t*28+e.x)))}c.restore();etinc=etinc.filter(e=>e.a>0)}
  c.restore();c.globalAlpha=1;
  // gros flocons flous au premier plan
  if(!calme){for(const f of flocons){f.x-=(v*1.7+glisse*.6)*f.v;f.y+=H*.055*f.v*dt;if(f.x<-40){f.x=W+40;f.y=Math.random()*H}if(f.x>W+60)f.x=-30;if(f.y>H+30)f.y=-30;lueur(c,VAPEUR,f.x,f.y,f.r,.3)}c.globalAlpha=1}
 }
 return{
  entre(){ // le train attend hors de l'écran, à gauche
   cam=W/2+w;de=vers=cam;fumee=[];etinc=[]},
  wagon(i){const d=i===1?3.8:2.2;if(i===1)this.entre();cible=i;pop=0;if(!actif){actif=true;avant=performance.now();requestAnimationFrame(dessine)}vaVers(-pas*i,d);return calme?300:d*1000+250},
  part(){cible=-1;vaVers(-pas*4-W-w,2.2);if(!calme)for(let i=0;i<26;i++)bouffee(W*Math.random(),rail-Math.random()*w*.2,-w*.2,-w*.3*Math.random(),w*.14,1,.6);return calme?0:1700},
  stop(){actif=false}
 }})();
