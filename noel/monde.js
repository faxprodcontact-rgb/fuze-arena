// Tous les décors sauf le train : salon et cadeau, parc et feux d'artifice, boule à neige, rayons dorés.
const Monde=(()=>{
 const cv=document.getElementById('monde'),c=cv.getContext('2d');
 const salon=image('salon'),boite=image('boite'),couvercle=image('couvercle'),noeud=image('noeud'),fond=image('fond'),famille=image('famille'),loco=image('loco'),GLOBES=[1,6,2,3,4,5].map(i=>image('globe'+i));
 let W,H,D,mode=null,t=0,tm=0,avant=0,fige=null,fonte=0,cuit={},z=1.04,zt=1.04,secousse=0,parts=[],tourne=0;
 function taille(){D=Math.min(devicePixelRatio||1,QUALITE);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;cuit={};fige=null}
 addEventListener('resize',taille);taille();
 // où se pose une image 2:3 dans l'écran (toujours collée en bas)
 const place=n=>{const large=W>H*.72,iw=large?(n==='salon'?Math.max(H*.9,W*.52):H*.72):n==='salon'?Math.max(W*1.04,Math.min(W*1.12,H*.5)):Math.max(W*1.04,Math.min(W*1.24,H*.6)),ih=iw*1.5;return{x:(W-iw)/2,y:H-ih,w:iw,h:ih}};
 // prépare le fond une fois pour toutes : version floue derrière, image nette devant, bords fondus
 function cuire(n,im){if(cuit[n])return cuit[n];if(!pret_(im))return null;const o=toile(W*D,H*D),x=o.getContext('2d'),p=place(n);x.scale(D,D);
  const a=toile(14,21);a.getContext('2d').drawImage(im,0,0,14,21);const b=toile(90,135),bx=b.getContext('2d');bx.imageSmoothingQuality='high';bx.drawImage(a,0,0,90,135);
  const fh=Math.max(H,W*1.5);x.drawImage(b,0,H<fh?-(fh-H)*.45:0,W,fh);x.fillStyle='#0f2c4055';x.fillRect(0,0,W,H);
  const l=toile(p.w*D,p.h*D),y=l.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(im,0,0,l.width,l.height);y.globalCompositeOperation='destination-in';
  if(p.y>-2){const g=y.createLinearGradient(0,0,0,l.height*.2);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');y.fillStyle=g;y.fillRect(0,0,l.width,l.height)}
  if(p.w<W){const g=y.createLinearGradient(0,0,l.width,0);g.addColorStop(0,'#0000');g.addColorStop(.13,'#000');g.addColorStop(.87,'#000');g.addColorStop(1,'#0000');y.fillStyle=g;y.fillRect(0,0,l.width,l.height)}
  x.drawImage(l,p.x,p.y,p.w,p.h);return cuit[n]=o}
 const etin=(x,y,vx,vy,o={})=>parts.push({x,y,vx,vy,g:260,f:.6,v:1,r:7,s:BLANC,a:1,...o});
 function particules(dt,devant){c.save();c.globalCompositeOperation='lighter';for(const p of parts){if(!!p.dv!==devant)continue;p.a-=dt/p.v;p.vy+=p.g*dt;const k=Math.pow(p.f,dt);p.vx*=k;p.vy*=k;const x0=p.x,y0=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.a<=0)continue;
   const a=p.a*(p.sc?.6+.4*Math.sin(t*30+p.x):1);if(p.tr){c.globalAlpha=a;c.strokeStyle=p.tr;c.lineWidth=p.l||2;c.beginPath();c.moveTo(x0-p.vx*.035,y0-p.vy*.035);c.lineTo(p.x,p.y);c.stroke()}lueur(c,p.s,p.x,p.y,p.r,a)}c.restore();if(devant)parts=parts.filter(p=>p.a>0)}

 /* ---------- le salon et le cadeau ---------- */
 let etat=0,tg=0,parti=false,flocons=Array.from({length:34},()=>[Math.random(),Math.random(),.05+Math.random()*.09,.5+Math.random()]);
 const cadre=()=>{const p=place('salon'),bw=Math.min(W*.6,H*.285,330),u=bw/340;return{p,u,bw,x:p.x+p.w*.485,bas:Math.min(H-96,p.y+p.h*.815)}};
 function dessineSalon(dt){const{p,u,bw,x,bas}=cadre(),bh=320*u,haut=bas-bh,bord=haut+40*u;
  c.drawImage(cuire('salon',salon),0,0,W,H);
  // la neige derrière la fenêtre
  c.save();c.beginPath();c.rect(p.x+p.w*.315,p.y+p.h*.255,p.w*.365,p.h*.225);c.clip();c.fillStyle='#eef3ff';for(const f of flocons){f[1]+=f[2]*dt*(CALME?0:1);if(f[1]>1)f[1]=0;c.globalAlpha=.75;c.beginPath();c.arc(p.x+p.w*(.315+.365*((f[0]+Math.sin(t*.7+f[3]*9)*.03+1)%1)),p.y+p.h*(.255+.225*f[1]),p.w*.0028*f[3],0,7);c.fill()}c.restore();
  scintille(c,LUM.salon,p.x,p.y,p.w,p.h,t,p.w*.03);
  // le feu
  const fx=p.x+p.w*.955,fy=p.y+p.h*.55,fl=.75+.12*Math.sin(t*11)+.1*Math.sin(t*17.3)+.06*Math.sin(t*29);c.save();c.globalCompositeOperation='lighter';lueur(c,LUEUR,fx,fy,p.w*.5,.34*fl);lueur(c,ROSE,fx,fy,p.w*.24,.3*fl);lueur(c,LUEUR,fx-p.w*.1,p.y+p.h*.68,p.w*.4,.16*fl);c.restore();
  if(!CALME&&Math.random()<dt*9)etin(fx+(Math.random()-.5)*p.w*.08,fy,(Math.random()-.6)*24,-50-Math.random()*60,{g:-22,r:3.4,s:LUEUR,v:1.1,sc:1});
  // le cadeau
  let sec=0,saut=0,ec=.5+.5*Math.sin(t*2.2);const cy=t%2.8;
  if(!CALME){if(etat===0&&cy>1.9){const q=(cy-1.9)/.9;sec=Math.sin(q*22)*.045*(1-q);saut=Math.abs(Math.sin(q*Math.PI*2))*9*(1-q)}
   if(etat===1&&cy>2){const q=(cy-2)/.8;sec=Math.sin(q*30)*.028*(1-q);saut=Math.abs(Math.sin(q*Math.PI*3))*5*(1-q)}
   if(etat===2&&tg<.9){sec=Math.sin(tg*62)*.05*tg;saut=Math.abs(Math.sin(tg*30))*10*tg}}
  const ouvert=etat===2&&tg>=.9,to=tg-.9;
  c.save();lueur(c,OMBRE,x,bas-4*u,bw*.1,0);c.globalAlpha=.6;c.drawImage(OMBRE,x-bw*.72,bas-34*u,bw*1.44,70*u);c.restore();
  c.save();c.globalCompositeOperation='lighter';lueur(c,LUEUR,x,haut+bh*.3,bw*(ouvert?1.7:1.05),ouvert?.55+.08*ec:.22+.16*ec);c.restore();
  if(!pret_(boite))return;
  const sq=ouvert&&to<.5?1+.1*Math.sin(to*20)*(1-to*2):1;
  c.save();c.translate(x,bas-saut);c.rotate(sec);c.scale(2-sq,sq);c.drawImage(boite,-bw/2,-bh,bw,bh);
  if(ouvert){c.globalCompositeOperation='lighter';c.save();c.scale(1,.3);lueur(c,BLANC,0,(-bh+22*u)/.3,bw*.52,.95);c.restore();c.globalAlpha=1}
  c.restore();c.globalAlpha=1;
  if(ouvert){ // rayons qui sortent de la boîte
   c.save();c.beginPath();c.rect(-W,-H,W*3,H+bord);c.clip();c.translate(x,bord+6*u);c.globalCompositeOperation='lighter';const L=H*.95,f=borne(to*2.2);
   for(let i=0;i<11;i++){const a=-Math.PI/2+(i-5)*.23+Math.sin(t*.5+i*1.9)*.09,e0=.05+.03*Math.sin(t*1.1+i*2.6),g=c.createLinearGradient(0,0,Math.cos(a)*L*f,Math.sin(a)*L*f);g.addColorStop(0,'rgba(255,226,150,.105)');g.addColorStop(.5,'rgba(255,200,100,.032)');g.addColorStop(1,'rgba(255,200,100,0)');c.fillStyle=g;for(const m of[.2,.4,.6,.8,1,1.2,1.4,1.6]){const e=e0*m;c.beginPath();c.moveTo(-bw*.05*(5-i),0);c.lineTo(Math.cos(a-e)*L,Math.sin(a-e)*L);c.lineTo(Math.cos(a+e)*L,Math.sin(a+e)*L);c.fill()}}c.restore();
   if(!CALME)for(let i=0;i<(to<.4?6:1);i++)if(Math.random()<.6)etin(x+(Math.random()-.5)*bw*.7,bord,(Math.random()-.5)*W*(to<.4?1.3:.5),-H*(to<.4?.95:.45)*(.5+Math.random()*.6),{r:4+Math.random()*7,s:[BLANC,LUEUR,ROSE,VERTE][i%4],v:1.7,sc:1,g:H*.42});
   if(!parti){parti=true;secousse=1}
   // le petit train magique s'envole de la boîte
   const q=(to-.5)/3.1;if(q>0&&q<1&&pret_(loco)&&!CALME){const e=q,P=[[x,bord+H*.09],[x,haut-H*.32],[x-W*.02,haut-H*.27],[Math.max(W*1.45,x+W),haut-H*.2]],B=k=>P[0][k]*(1-e)**3+3*P[1][k]*e*(1-e)**2+3*P[2][k]*e*e*(1-e)+P[3][k]*e**3,dB=k=>3*(1-e)**2*(P[1][k]-P[0][k])+6*(1-e)*e*(P[2][k]-P[1][k])+3*e*e*(P[3][k]-P[2][k]),X=B(0),Y=B(1),a=Math.atan2(dB(1),dB(0)),lw=bw*(.42+.75*e),lh=lw*loco.naturalHeight/loco.naturalWidth;
    c.save();if(q<.42){c.beginPath();c.rect(-W,-H,W*3,H+bord+4*u);c.clip()}c.globalCompositeOperation='lighter';lueur(c,LUEUR,X,Y,lw*.95,.5);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.translate(X,Y);c.rotate(a);c.drawImage(loco,-lw/2,-lh*.6,lw,lh);c.restore();
    if(q>.2)for(let i=0;i<3;i++)etin(X-Math.cos(a)*lw*.45,Y-Math.sin(a)*lw*.45,(Math.random()-.5)*50,(Math.random()-.5)*50+10,{r:3+Math.random()*6,s:i?LUEUR:BLANC,v:1.5,sc:1,g:40,dv:1})}
  }
  // le couvercle
  const lw=371*u,lh=153*u;
  if(!ouvert||to<1.6){c.save();if(ouvert){const e=to;c.translate(x+W*.28*e,haut-61*u+lh/2-H*1.25*e+H*.62*e*e);c.rotate(e*3.4);c.scale(1+e*.35,1+e*.35)}else{c.translate(x,bas-saut);c.rotate(sec*1.25);c.translate(0,-bh-61*u+lh/2-saut*.45)}
   if(!ouvert){c.globalCompositeOperation='lighter';const f=etat===2?borne(tg*1.3):.35+.3*ec;c.save();c.translate(0,lh*.47);c.scale(1,.12);lueur(c,BLANC,0,0,lw*.58,f);c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1}
   c.drawImage(couvercle,-lw/2,-lh/2,lw,lh);
   // le nœud, puis le nœud qui se défait
   if(pret_(noeud)){const nw=272*u,nh=nw*noeud.naturalHeight/noeud.naturalWidth,ny=-lh/2+34*u-nh*.37;
    if(etat===0){c.save();c.translate(0,ny+nh*.37);c.rotate(Math.sin(t*3)*.012);c.scale(1+.015*Math.sin(t*2.2),1);c.drawImage(noeud,-nw/2,-nh*.37,nw,nh);c.restore()}
    else if(tg<1.7&&etat===1){for(const s of[-1,1]){const e=tg,q=sortie(borne(e/1.5));c.save();c.globalAlpha=borne(2.4-e*1.6);c.translate(s*(nw*.06+q*W*.3),ny+nh*.37-Math.sin(borne(e/1.5)*Math.PI)*H*.1+e*e*H*.17);c.rotate(s*q*2.3);c.scale(1-q*.25,1+Math.sin(e*9)*.12);const m=noeud.naturalWidth/2;c.drawImage(noeud,s<0?0:m,0,m,noeud.naturalHeight,s<0?-nw/2:0,-nh*.37,nw/2,nh);c.restore()}}}
   c.restore()}
  // l'étiquette
  if(etat===0||(etat===1&&tg<1.2)){const e=etat?tg:0,f=Math.max(17,28*u);c.save();c.globalAlpha=borne(1.6-e*1.5);c.translate(x+58*u+e*60,bas-saut-bh+92*u+e*e*H*.3);c.rotate(.14+Math.sin(t*2+sec*30)*.06+sec*2+e*2.2);c.font=f+'px Titre,Georgia,serif';const l=c.measureText('Valérie').width+f*1.9,h=f*1.75;
   c.strokeStyle='#ffd57f';c.lineWidth=2.4*u+.6;c.beginPath();c.moveTo(-26*u,-44*u);c.quadraticCurveTo(-10*u,-20*u,f*.55,h*.5);c.stroke();
   c.shadowColor='#1a071288';c.shadowBlur=9*D;c.shadowOffsetY=4*D;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff9ea');g.addColorStop(1,'#eadfc6');c.fillStyle=g;c.beginPath();c.moveTo(f*.6,0);c.lineTo(l-6,0);c.quadraticCurveTo(l,0,l,6);c.lineTo(l,h-6);c.quadraticCurveTo(l,h,l-6,h);c.lineTo(f*.6,h);c.lineTo(0,h*.68);c.lineTo(0,h*.32);c.closePath();c.fill();c.shadowColor='#0000';
   c.strokeStyle='#d9a441';c.lineWidth=1.3;c.stroke();c.fillStyle='#7a3b2e';c.beginPath();c.arc(f*.55,h/2,f*.13,0,7);c.fill();c.fillStyle='#b01c36';c.textBaseline='middle';c.fillText('Valérie',f*1.05,h*.54);c.restore()}
  if(etat===0&&!CALME&&Math.random()<dt*5)etin(x+(Math.random()-.5)*bw*1.5,bas-Math.random()*bh*1.5,0,-14,{g:0,r:5+Math.random()*6,s:Math.random()<.5?BLANC:LUEUR,v:1.2,sc:1});
 }

 /* ---------- le parc ---------- */
 let allume=0,cible=0,fusees=[],prochaine=0,coeurs=false,arrivee=0;
 function eclate(f){const r=Math.min(W,H)*(.5+Math.random()*.28),co=f.co,n=f.coeur?54:62;secousse=Math.max(secousse,.12);const s={'#ffc657':LUEUR,'#ff7d8a':ROSE,'#8fe8c4':VERTE,'#fff3d6':BLANC}[co];parts.push({x:f.x,y:f.y,vx:0,vy:0,g:0,f:1,v:.5,r:r*.62,s,a:.75});if(window.boum)boum();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;let vx,vy;if(f.coeur){vx=16*Math.sin(a)**3/16;vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;vx*=r*1.15;vy*=r*1.15}else{const q=i%3===2?.55:.85+Math.random()*.25;vx=Math.cos(a)*r*q*1.35;vy=Math.sin(a)*r*q*1.35}
   parts.push({x:f.x,y:f.y,vx,vy,g:f.coeur?16:46,f:.16,v:f.coeur?2.1:1.5+Math.random()*.6,r:5,s,a:1,tr:co,l:1.8,sc:i%2})}}
 function dessineParc(dt){const p=place('parc');allume+=(cible-allume)*Math.min(1,dt*1.7);tourne+=dt*(CALME?0:.05+.2*allume);
  c.drawImage(cuire('parc',fond),0,0,W,H);
  const rx=p.x+p.w*.785,ry=p.y+p.h*.235,rr=p.w*.142;grandeRoue(c,rx,ry,rr,tourne,p.h*.155,allume);
  scintille(c,LUM.fond,p.x,p.y,p.w,p.h,t,p.w*.026,allume);
  if(allume<.985){c.fillStyle=`rgba(9,22,48,${(1-allume)*.74})`;c.fillRect(-W*.1,-H*.1,W*1.2,H*1.2)}
  if(allume>.02){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=allume*(.1+.1*Math.sin(t*1.9+i*1.7));c.save();c.translate(p.x+p.w*(.26+i*.095),p.y+p.h*(.625+.02*(i%3)));c.scale(.35,1.5);lueur(c,LUEUR,0,0,p.w*.07,a);c.restore()}c.restore()}
  if(cible&&!CALME){prochaine-=dt;if(prochaine<0){prochaine=tm<7?.45+Math.random()*.4:1+Math.random()*.9;const co=['#ffc657','#ff7d8a','#8fe8c4','#fff3d6'][Math.random()*4|0];const large=W>H*.72;fusees.push({x:W*(large?.5+(Math.random()-.5)*.75:.14+Math.random()*.72),y:p.y+p.h*.5,vy:-H*(.75+Math.random()*.1),but:H*(.1+Math.random()*.24),co:coeurs?'#ff7d8a':co,coeur:coeurs&&Math.random()<.65})}}
  for(const f of fusees){f.y+=f.vy*dt;f.vy*=Math.pow(.62,dt);etin(f.x+(Math.random()-.5)*3,f.y,(Math.random()-.5)*14,30,{r:4,s:LUEUR,v:.5,g:30});if(f.y<f.but){f.fin=1;eclate(f)}}fusees=fusees.filter(f=>!f.fin);
  particules(dt,false);
  // la famille
  if(pret_(famille)){arrivee=Math.min(1,arrivee+dt/1.9);const e=CALME?1:sortie(arrivee),fw=Math.min(W*.955,H*.64,820),fh=fw*famille.naturalHeight/famille.naturalWidth,by=H-(coeurs?Math.max(164,H*.17):Math.max(82,H*.1))+(1-e)*H*.42,marche=(1-e)*Math.abs(Math.sin(t*7))*9,X=W/2+Math.sin(t*.35)*W*.006;
   c.save();c.globalAlpha=.55;c.drawImage(OMBRE,X-fw*.55,by-fh*.075,fw*1.1,fh*.16);c.restore();
   c.save();c.translate(X,by-marche);c.scale(1,1+Math.sin(t*1.7)*.004);c.drawImage(famille,-fw/2,-fh,fw,fh);c.restore();
   // buée quand on a froid
   if(!CALME&&Math.random()<dt*2.2)parts.push({x:X+fw*(Math.random()-.5)*.8,y:by-fh*.86,vx:8,vy:-16,g:-4,f:.7,v:1.8,r:fw*.035,s:VAPEUR,a:.32,dv:1})}
 }

 /* ---------- la boule à neige ---------- */
 let gi=0,gp=-1,ts=9,gn=Array.from({length:95},()=>({x:(Math.random()-.5)*1.6,y:(Math.random()-.5)*1.6,vx:0,vy:0,r:.5+Math.random()*1.1}));
 const bokeh=Array.from({length:26},(_,i)=>({x:Math.random(),y:Math.random(),r:.02+Math.random()*.06,s:[LUEUR,LUEUR,ROSE,VERTE][i%4],v:.2+Math.random()*.6}));
 const boule=()=>{const R=Math.min(W*.385,H*(H<620?.165:H<720?.172:.19),220);return{R,x:W/2,y:Math.max(R+H*.07,H*.285)}};
 function flou(force){const b=cuire('parc',fond);if(b)c.drawImage(b,-W*.15,-H*.1,W*1.3,H*1.3);c.fillStyle=`rgba(10,24,52,${force})`;c.fillRect(-W*.2,-H*.2,W*1.4,H*1.4);
  c.save();c.globalCompositeOperation='lighter';for(const k of bokeh)lueur(c,k.s,k.x*W+Math.sin(t*k.v*.6+k.x*9)*14,((k.y-t*k.v*.018)%1+1)%1*H,k.r*Math.max(W,H*.6),.13+.1*Math.sin(t*k.v*2+k.y*20));c.restore()}
 function dessineGlobe(dt){flou(.66);ts+=dt;const{R,x,y}=boule(),ag=CALME?0:Math.max(0,1-ts/1.15),dx=Math.sin(ts*26)*R*.13*ag,ro=Math.sin(ts*26+.7)*.13*ag;
  c.save();c.globalCompositeOperation='lighter';lueur(c,LUEUR,x,y,R*(1.75+.06*Math.sin(t*1.6)),.42);c.restore();
  c.save();c.globalAlpha=.6;c.drawImage(OMBRE,x-R*1.05,y+R*1.32,R*2.1,R*.34);c.restore();
  c.save();c.translate(x+dx,y+R*1.4);c.rotate(ro);c.translate(0,-R*1.4+Math.min(0,-Math.abs(Math.sin(ts*13))*R*.09*ag));
  // socle
  const g=c.createLinearGradient(-R*.8,0,R*.8,0);g.addColorStop(0,'#4c0d1b');g.addColorStop(.3,'#c4213d');g.addColorStop(.45,'#e2506a');g.addColorStop(.7,'#951630');g.addColorStop(1,'#3d0a16');
  const or=c.createLinearGradient(-R*.8,0,R*.8,0);or.addColorStop(0,'#7a4d14');or.addColorStop(.28,'#ffd57f');or.addColorStop(.42,'#fff3cf');or.addColorStop(.6,'#e0a03a');or.addColorStop(1,'#6b4010');
  c.fillStyle=g;c.beginPath();c.moveTo(-R*.62,R*.76);c.lineTo(R*.62,R*.76);c.bezierCurveTo(R*.62,R*1.08,R*.84,R*1.1,R*.86,R*1.36);c.quadraticCurveTo(0,R*1.56,-R*.86,R*1.36);c.bezierCurveTo(-R*.84,R*1.1,-R*.62,R*1.08,-R*.62,R*.76);c.fill();
  c.strokeStyle=or;c.lineWidth=R*.075;c.lineCap='round';c.beginPath();c.moveTo(-R*.86,R*1.35);c.quadraticCurveTo(0,R*1.55,R*.86,R*1.35);c.stroke();c.lineWidth=R*.06;c.beginPath();c.moveTo(-R*.63,R*.83);c.quadraticCurveTo(0,R*1.0,R*.63,R*.83);c.stroke();
  c.fillStyle=or;c.beginPath();c.roundRect(-R*.4,R*1.05,R*.8,R*.27,R*.07);c.fill();c.fillStyle='#5a1020';c.font=R*.17+'px Titre,Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Valérie',0,R*1.195);
  // l'intérieur
  c.save();c.beginPath();c.arc(0,0,R*.985,0,7);c.clip();const zo=1.05+.07*(1-Math.exp(-ts*.35)),ch=borne((ts-.35)/.25);const im=(i,a)=>{if(i<0||!pret_(GLOBES[i]))return;c.globalAlpha=a;c.drawImage(GLOBES[i],-R*zo,-R*zo,R*2*zo,R*2*zo)};c.fillStyle='#14305a';c.fillRect(-R,-R,R*2,R*2);if(ch<1)im(gp,1);im(gi,ch);
  c.globalAlpha=Math.max(0,Math.sin(borne(ts/1.1)*Math.PI))*.72*(CALME?0:1);c.fillStyle='#e9effb';c.fillRect(-R,-R,R*2,R*2);c.globalAlpha=1;
  // le tas de neige et les flocons
  c.fillStyle='#f4f7ff';c.beginPath();c.moveTo(-R,R);c.lineTo(-R*.9,R*.72);c.bezierCurveTo(-R*.4,R*.86,-R*.1,R*.8,R*.2,R*.87);c.bezierCurveTo(R*.5,R*.93,R*.7,R*.78,R*.95,R*.7);c.lineTo(R,R);c.fill();
  const tb=Math.max(0,1-ts/2.6);c.fillStyle='#fff';for(const f of gn){if(!CALME){f.vx+=(-f.y*7*tb+(Math.random()-.5)*16*tb-dx/R*30*ag)*dt;f.vy+=(f.x*6*tb+(Math.random()-.5)*18*tb+.16-1.7*tb)*dt;const k=Math.pow(.22,dt);f.vx*=k;f.vy*=k;f.x+=f.vx*dt+Math.sin(t+f.r*20)*.0006;f.y+=(f.vy+.035*f.r)*dt;const d=Math.hypot(f.x,f.y);if(d>.96){if(tb<.35){const a=-Math.PI*Math.random();f.x=Math.cos(a)*.93;f.y=Math.sin(a)*.93;f.vx=f.vy=0}else{f.x*=.95/d;f.y*=.95/d;f.vx*=-.4;f.vy*=-.4}}}c.globalAlpha=.92;c.beginPath();c.arc(f.x*R,f.y*R,f.r*R*.0165,0,7);c.fill()}c.restore();
  // le verre
  let v=c.createRadialGradient(0,0,R*.6,0,0,R);v.addColorStop(0,'rgba(12,30,66,0)');v.addColorStop(.72,'rgba(12,30,66,.22)');v.addColorStop(.95,'rgba(10,24,56,.68)');v.addColorStop(1,'rgba(150,185,230,.5)');c.fillStyle=v;c.beginPath();c.arc(0,0,R,0,7);c.fill();
  c.globalCompositeOperation='lighter';v=c.createLinearGradient(-R*.7,-R*.8,-R*.1,0);v.addColorStop(0,'rgba(255,255,255,.3)');v.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=v;c.beginPath();c.arc(0,0,R*.93,Math.PI*1.02,Math.PI*1.56);c.quadraticCurveTo(-R*.42,-R*.56,-R*.93,-R*.06);c.fill();
  c.strokeStyle='rgba(255,226,170,.5)';c.lineWidth=R*.028;c.lineCap='round';c.beginPath();c.arc(0,0,R*.9,.12*Math.PI,.36*Math.PI);c.stroke();lueur(c,BLANC,-R*.5,-R*.62,R*.13,.9);c.restore();
  if(!CALME&&ag>.3&&Math.random()<dt*40)etin(x+(Math.random()-.5)*R*2.2,y+(Math.random()-.5)*R*2,(Math.random()-.5)*160,-60,{r:7,v:.9,sc:1,s:LUEUR,g:60})}

 /* ---------- les rayons dorés derrière le bon ---------- */
 function dessineRayons(dt){flou(.5);c.save();c.translate(W/2,H*.45);c.globalCompositeOperation='lighter';const L=Math.hypot(W,H)*.75,e=sortie(borne(tm/1.2));for(let i=0;i<16;i++){const a=i*Math.PI/8+(CALME?0:t*.09),g=c.createLinearGradient(0,0,Math.cos(a)*L,Math.sin(a)*L);g.addColorStop(0,`rgba(255,214,130,${.07*e})`);g.addColorStop(.6,`rgba(255,196,96,${.022*e})`);g.addColorStop(1,'rgba(255,196,96,0)');c.fillStyle=g;c.beginPath();for(let m=.012;m<.14;m+=.012){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-m)*L,Math.sin(a-m)*L);c.lineTo(Math.cos(a+m)*L,Math.sin(a+m)*L);c.fill()}}lueur(c,LUEUR,0,0,Math.min(W,H)*.9,.5*e);c.restore();
  if(!CALME&&Math.random()<dt*22)etin(Math.random()*W,H*(.2+Math.random()*.9),(Math.random()-.5)*20,-40-Math.random()*50,{g:-8,r:3+Math.random()*6,s:Math.random()<.6?LUEUR:BLANC,v:2.2,sc:1})}

 const DESSIN={salon:dessineSalon,parc:dessineParc,globe:dessineGlobe,rayons:dessineRayons};let tourneBoucle=false;
 function boucle(now){if(!mode){tourneBoucle=false;return}requestAnimationFrame(boucle);if(peine(now-avant))taille();const dt=Math.min(.05,(now-avant)/1000||0);avant=now;t+=dt;tm+=dt;tg+=dt;
  c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;const base=mode==='salon'?salon:fond;if(!pret_(base)){c.fillStyle='#0f2c40';c.fillRect(0,0,W,H);return}
  cuire(mode==='salon'?'salon':'parc',base);
  z+=(zt-z)*Math.min(1,dt*(mode==='parc'?1.1:2.2));secousse*=Math.pow(.02,dt);const fx=W/2,fy=mode==='salon'?H*.68:H*.45,b=CALME?0:1,se=secousse*b*7;
  c.save();c.translate(fx+Math.sin(t*.31)*W*.007*b+Math.sin(t*71)*se,fy+Math.sin(t*.23)*H*.004*b+Math.cos(t*63)*se);c.scale(z,z);c.translate(-fx,-fy);DESSIN[mode](dt);if(mode!=='parc')particules(dt,false);particules(dt,true);c.restore();
  if(fige){fonte-=dt/.7;if(fonte<=0)fige=null;else{c.globalAlpha=fonte;c.drawImage(fige,0,0,W,H);c.globalAlpha=1}}}
 function va(m){if(m!==mode){if(mode){fige=toile(cv.width,cv.height);fige.getContext('2d').drawImage(cv,0,0);fonte=1}parts=[];fusees=[];tm=0}mode=m;if(m&&!tourneBoucle){tourneBoucle=true;avant=performance.now();requestAnimationFrame(boucle)}}
 return{
  salon(e){va('salon');etat=e;tg=0;if(e<2)parti=false;zt=[1.04,1.12,1.04][e];if(e===0)z=1.04},
  parc(on,coe){const neuf=mode!=='parc';va('parc');if(neuf){arrivee=on?1:0;allume=on?1:0;z=on?1.12:1.45}zt=1.04;if(on&&!cible)prochaine=.25;if(on)tm=0;cible=on?1:0;coeurs=!!coe},
  globe(i){va('globe');zt=z=1.02;gp=gi;gi=i;ts=0;const{R,y}=boule();document.documentElement.style.setProperty('--sous-globe',Math.round(y+R*1.52+H*.018)+'px');if(i===0)gp=-1},
  rayons(){va('rayons');zt=z=1.02},
  stop(){mode=null;parts=[];cible=0},
  pretSalon:()=>pret_(salon)&&pret_(boite)&&pret_(couvercle)&&pret_(noeud)
 }})();
