import {THREE,clamp,lerp,ss,back,key,rng,card,blob,poly,mir,ell,rr,text,fill,stroke,grp,at,pop,brad,cv,tex,CREAM} from './lib.js';
import {makeChar,bustHead,bustBody} from './chars.js';
const TL=await(await fetch('timeline.json')).json(),F=TL.flips,L=TL.lines,Wd=TL.words;
await Promise.all(['400 40px "Lilita One"','600 40px Fredoka','700 40px Fredoka','400 40px "IM Fell English"'].map(f=>document.fonts.load(f)));
const W=1080,H=1920,ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H,false);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,W/H,.5,80);sc.background=new THREE.Color('#1b1210');
const key1=new THREE.DirectionalLight('#fff1d8',2.5);key1.castShadow=true;key1.shadow.mapSize.set(3072,3072);const sC=key1.shadow.camera;sC.left=-7.5;sC.right=7.5;sC.top=9;sC.bottom=-6;sC.near=1;sC.far=40;key1.shadow.bias=-.0015;key1.shadow.radius=5;sc.add(key1,key1.target);
const hemi=new THREE.HemisphereLight('#fff','#c4a89c',1.7);sc.add(hemi);
const PW=15,PL=12.5,GZ=-2.4;
/* page textures */
function page(col,deco,ppu=100){const c=cv(PW*ppu,PL*ppu),x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.save();x.translate(c.width/2,c.height);x.scale(ppu,-ppu);deco&&deco(x);x.restore();const r=rng(3);for(let i=0;i<9000;i++){x.fillStyle=r()>.5?'rgba(255,255,255,.05)':'rgba(40,10,0,.05)';x.fillRect(r()*c.width,r()*c.height,1+r()*3,1+r()*3)}
 const g=x.createLinearGradient(0,c.height,0,c.height-1.4*ppu);g.addColorStop(0,'rgba(20,5,20,.5)');g.addColorStop(1,'rgba(20,5,20,0)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);return tex(c)}
const pm=(t,s)=>new THREE.MeshLambertMaterial({map:t,side:s});
const geoP=new THREE.PlaneGeometry(PW,PL);geoP.translate(0,PL/2,0);
const wall=new THREE.Mesh(geoP,pm(null,THREE.FrontSide));wall.position.z=GZ-.03;wall.receiveShadow=true;
const floor=new THREE.Mesh(geoP,pm(null,THREE.BackSide));floor.rotation.x=Math.PI/2;floor.position.set(0,-.03,GZ);floor.receiveShadow=true;
const flip=grp();flip.position.z=GZ;const fUp=new THREE.Mesh(geoP,pm(null,THREE.BackSide)),fDn=new THREE.Mesh(geoP,pm(null,THREE.FrontSide));fUp.castShadow=true;fUp.receiveShadow=fDn.receiveShadow=true;fUp.position.z=-.01;fDn.position.z=.01;flip.add(fUp,fDn);sc.add(wall,floor,flip);
const planks=(a,b)=>x=>{for(let i=0;i<14;i++){x.fillStyle=i%2?a:b;x.fillRect(-8,i*.95,16,.95);for(let k=0;k<4;k++){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(-7+k*4+(i%2)*2,i*.95,.03,.95)}}};
const rays=(a,X=0,Y=2.6)=>x=>{x.fillStyle=a;for(let i=0;i<20;i++){const q=i*Math.PI/10;x.beginPath();x.moveTo(X,Y);x.lineTo(X+20*Math.cos(q),Y+20*Math.sin(q));x.lineTo(X+20*Math.cos(q+.157),Y+20*Math.sin(q+.157));x.fill()}};
/* characters (moved between sets) */
const wolf=makeChar('wolf',1),groom=makeChar('groom',2),exp=makeChar('expert',3),daisy=makeChar('daisy',4);
const holder={};for(const c of[wolf,groom,exp,daisy]){const g=grp(c.root);holder[c.id]=g;sc.add(g);g.visible=false}
function talk(id,t){for(const k in L){const l=L[k];if(l.who==id&&t>=l.t&&t<l.t+l.d){const i=(t-l.t)*24,a=l.env[Math.floor(i)]||0,b=l.env[Math.floor(i)+1]||0;return clamp(lerp(a,b,i%1))}}return 0}
function put(c,x,z,t,p,o={}){const h=holder[c.id];h.visible=true;h.position.set(x,0,z);const s=o.s||1;h.scale.set((o.flip?-1:1)*s,s,s);h.rotation.x=0;c.tail&&(c.tail.scale.x=o.tl?-1:1,c.tail.position.x=o.tl?-.35:.35);if(o.pop!=null)pop(h,t,o.pop,.6);c.pose(t,{talk:o.mute?0:talk(c.id,t),...p})}
const sway=(t,a=.03,s=1.3,o=0)=>a*Math.sin(t*s+o);
const drop=(t,t0,d=.7)=>{const u=(t-t0)/d;if(u<0)return 9;return 9*Math.exp(-5.2*u)*Math.cos(u*7)*(u<2.2?1:0)};
const sets=[];const S=(def)=>{def.g=grp();def.build(def.g,def);def.g.visible=false;sc.add(def.g);sets.push(def)};
const curtain=(g)=>card([-1.1,0,1.1,9.6],x=>{x.fillStyle='#a3243b';x.beginPath();x.moveTo(-1.1,9.6);x.lineTo(1.1,9.6);x.bezierCurveTo(.9,6,.2,4.6,.1,3.4);x.bezierCurveTo(.3,2,.6,1,.7,0);x.lineTo(-1.1,0);x.fill();x.save();x.clip();for(let i=0;i<8;i++){x.beginPath();x.moveTo(-1.2+i*.32,9.6);x.bezierCurveTo(-1.2+i*.27,6,-1.2+i*.18,4,-1.2+i*.17,3.4);x.bezierCurveTo(-1.2+i*.2,2,-1.2+i*.24,1,-1.2+i*.25,0);stroke(x,i%2?'#7d1730':'#c33a4e',.1)}x.restore();rr(x,-1.1,3.25,1.25,.22,.1);fill(x,'#e6b84c')},{ppu:130});
const theatre=(g,d,cx=0)=>{const cl=at(curtain(),-3.1+cx,0,-1.2),cr=at(curtain(),3.1+cx,0,-1.2);cr.scale.x=-1;
 const val=at(card([-5,-1.2,5,1.6],x=>{x.beginPath();x.moveTo(-5,1.6);x.lineTo(5,1.6);x.lineTo(5,-.3);for(let i=0;i<8;i++)x.quadraticCurveTo(5-i*1.25-.62,-1.3,5-(i+1)*1.25,-.3);x.closePath();fill(x,'#b52c43');x.save();x.clip();for(let i=0;i<8;i++){x.beginPath();x.moveTo(5-i*1.25,-.3);x.quadraticCurveTo(5-i*1.25-.62,-1.3,5-(i+1)*1.25,-.3);stroke(x,'#e6b84c',.16);for(let k=1;k<4;k++){x.beginPath();x.moveTo(5-i*1.25-k*.31,1.6);x.lineTo(5-i*1.25-k*.31,-.7);stroke(x,'#8d1c34',.05)}}x.restore()},{ppu:110}),cx,6.9,-.9);
 const lights=grp();for(let i=-5;i<6;i++){lights.add(at(card([-.26,0,.26,.42],x=>{x.beginPath();x.arc(0,.05,.25,0,Math.PI);x.closePath();fill(x,'#e6b84c');x.beginPath();x.arc(0,.05,.15,0,Math.PI);x.closePath();fill(x,'#fff3c0')}),cx+i*.62,0,2.1))}
 g.add(cl,cr,val,lights);d.th={cl,cr,val,lights}};
const thAnim=(d,t,t0)=>{const{cl,cr,val,lights}=d.th;pop(cl,t,t0,.7);pop(cr,t,t0+.08,.7);val.position.y=6.9+drop(t,t0+.1);lights.children.forEach((l,i)=>pop(l,t,t0+.25+i*.02,.4))};
const sign=(w,h,col,lines,o={})=>card([-w/2,-h,w/2,.0],x=>{rr(x,-w/2,-h,w,h,.12);fill(x,col);rr(x,-w/2+.07,-h+.07,w-.14,h-.14,.08);stroke(x,o.line||'rgba(255,255,255,.7)',.025);lines.forEach(([s,y,z,c,f])=>text(x,s,0,y,z,f||'Lilita One',c||'#fff'))},{ppu:260,...o});
const strings=(dx,len=9)=>{const g=grp();for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.022,len),new THREE.MeshLambertMaterial({color:'#f1e2c2',side:2}));m.position.set(s*dx,len/2-.1,-.02);m.castShadow=true;g.add(m)}return g};
const hang=(sg,dx)=>grp(sg,strings(dx));

/* 1 — hook */
S({back:page('#5a2a5c',rays('rgba(255,190,150,.13)',-.2,2.8)),floor:page('#8a5a3c',planks('#94613f','#855234')),t0:-9,light:['#ffe9cc',2.6,1.5],
 build(g,d){theatre(g,d,1.0)},
 cam:t=>{const k=ss(5.0,5.75,t);const push=lerp(0,.9,ss(0,5,t));return{p:[lerp(0,2.55,k)+sway(t,.03),lerp(2.7,2.7,k),lerp(11.6-push,12.0,k)+lerp(0,1.6,ss(6.9,7.7,t))],l:[lerp(0,2.5,k),lerp(2.2,2.25,k),0]}},
 upd(t,d){thAnim(d,t,-5);const hits=[.18,1.78,3.38],ks=['doctor','prof','captain'];let i=t<hits[0]?-1:t<hits[1]?0:t<hits[2]?1:2;exp.wear(i<0?null:ks[i]);
  // flying coats
  for(let j=0;j<3;j++){const c=exp.coats[ks[j]],h=exp.hats[ks[j]],u=clamp((t-(hits[j]-.32))/.32),on=j==i;const off=j<2&&t>=hits[j+1]-.02?(t-hits[j+1]+.02)/.5:0;
   c.visible=(u>0&&u<1)||on||(off>0&&off<1);h.visible=on;c.position.set(0,0,.24);c.rotation.set(0,0,0);h.rotation.z=0;
   if(u>0&&u<1){const q=1-u*u;c.position.set(q*(j%2?-3.2:3.2),q*1.4,.24+q*3);c.rotation.set(q*.5,q*1.1*(j%2?-1:1),q*.8)}
   if(off>0&&off<1){c.position.set((j%2?1:-1)*off*4.2,-off*off*2+off*1.2,.1-off);c.rotation.z=(j%2?-1:1)*off*2.2}
   if(on){const w=t-hits[j];h.position.y=(j==0?.42:.55)+Math.max(0,1-w*5)*1.6;h.rotation.z=.12*Math.exp(-6*w)*Math.sin(w*30)}}
  const hit=hits.reduce((a,h)=>a+(t>h?Math.exp(-9*(t-h)):0),0);
  const say=t<1.6?0:t<3.2?1:2,ta=[[.5,2.3],[1.9,.75],[2.35,.5]][say],pr=t<1.6?0:t<3.2?1.6:3.2,k=ss(pr,pr+.25,t),ol=[[.12,.1],[.5,2.3],[1.9,.75]][say],after=ss(4.9,5.3,t);
  put(exp,-.0,.3,t,{l:[lerp(ol[0],ta[0],k)*(1-after)+.12,lerp(ol[1],ta[1],k)*(1-after)+.1],r:[.35,2.2-1.2*after],dy:-hit*.05,tilt:.06*Math.sin(t*3),grin:1,smile:1,brow:.6,browIn:.5,open:.82,lx:.1,tail:.1});
  put(wolf,2.0,.1,t,{lx:t>5.6?ss(5.6,5.8,t)*.9:-1,ly:t>5.6?-.1:.1,brow:.3,browIn:t<5.6?.7:.1,open:.72,smile:.35,l:t>5.5?[ss(5.5,5.9,t)*1.25+.1,.5]:[.1,.1],tilt:-.05*ss(5.6,5.9,t)});
  put(groom,3.55,.4,t,{lx:-1,ly:.1,brow:1,browIn:-.7,smile:-.6,wide:1.1,l:[.6,2.1],r:[.6,2.1],shake:.8,s:1,ears:.25*ss(6.4,6.9,t),mouth:t>6.9?.25:undefined,open:t>6.6?1:.95},{s:.94});
 }});

/* 2 — shop */
const DOCS=['bear','cat','mouse','dog','badger','pig','sheep','rabbit','duck'];
const carton=(s=1)=>card([-.42*s,0,.42*s,.36*s],x=>{x.scale(s,s);rr(x,-.42,0,.84,.36,.03);fill(x,'#d9493d');x.fillStyle='#fff3d8';x.fillRect(-.42,.1,.84,.16);text(x,'PUFFWELL',0,.18,.14,'Lilita One','#b22f28')});
S({back:page('#a9d8c0',x=>{x.fillStyle='rgba(255,255,255,.28)';for(let i=-8;i<8;i++)x.fillRect(i,0,.5,13);x.fillStyle='#6fae98';x.fillRect(-8,0,16,1.7);x.fillStyle='#e9f7ee';x.fillRect(-8,1.7,16,.1)}),floor:page('#e9dcc0',x=>{for(let i=-9;i<9;i++)for(let j=0;j<13;j++)if((i+j)%2){x.fillStyle='#d08a6a';x.fillRect(i*.9,j*.9,.9,.9)}}),t0:F[0],light:['#fff3dc',2.5,1.8],
 build(g,d){
  d.poster=at(card([-1.55,0,1.55,3.5],x=>{x.fillStyle='#fbe9b8';x.fillRect(-1.55,0,3.1,3.5);x.fillStyle='#d9493d';x.fillRect(-1.55,2.85,3.1,.65);x.fillRect(-1.55,0,3.1,.45);text(x,'DOCTORS LOVE',0,3.18,.4,'Lilita One','#fff3d8');text(x,'PUFFWELL',0,.225,.36,'Lilita One','#fff3d8');
   DOCS.forEach((s,i)=>{const X=-1+(i%3),Y=2.47-Math.floor(i/3)*.78;x.save();x.beginPath();x.rect(X-.46,Y-.38,.92,.74);x.fillStyle=['#8fc7b4','#7f9fd0','#e98a77'][(i+Math.floor(i/3))%3];x.fill();x.clip();x.translate(X,Y+.02);x.scale(.62,.62);bustBody(x,'#fcfdff',{coat:1});bustHead(x,s,{grin:1,mirror:1});x.restore()})},{ppu:420}),0,3.15,-1.9);
  d.sh=[-3.1,3.1].map(X=>at(card([-1.2,0,1.2,5.6],x=>{x.fillStyle='#8a5b3d';x.fillRect(-1.2,0,2.4,5.6);x.fillStyle='#5f3c28';for(let i=0;i<5;i++)x.fillRect(-1.08,.2+i*1.08,2.16,.94);const r=rng(X>0?5:9);for(let i=0;i<5;i++)for(let k=0;k<4;k++){const a=-.95+k*.5,b=.2+i*1.08,h=.4+r()*.35,c=['#e3a13a','#4f9d8f','#d9493d','#f3e3bd','#6b7fb5'][Math.floor(r()*5)];rr(x,a,b,.4,h,.05);fill(x,c);x.fillStyle='#fff6df';x.fillRect(a+.04,b+h*.3,.32,h*.35)}},{ppu:170}),X,0,-1.5));
  d.keeper=at(card([-.75,-1.4,.75,.6],x=>{bustBody(x,'#4d7a5f');poly(x,[[-.3,-.62],[.3,-.62],[.36,-1.4],[-.36,-1.4]]);fill(x,'#f7efdc');bustHead(x,'badger',{glasses:1})}),0,2.55,-.95);d.kp=grp(d.keeper);
  d.counter=at(card([-2.3,0,2.3,1.35],x=>{rr(x,-2.3,0,4.6,1.35,.05);fill(x,'#a5663d');x.fillStyle='#7c4727';for(let i=0;i<5;i++)x.fillRect(-2.12+i*.88,.16,.72,.78);x.fillStyle='#e0a35c';x.fillRect(-2.3,1.14,4.6,.21)},{ppu:200}),0,0,-.55);
  d.ct=[];for(let i=0;i<10;i++){const c=carton(.9);d.ct.push(c);g.add(c)}
  g.add(d.poster,...d.sh,d.kp,d.counter)},
 cam:t=>key([[7.5,{}]],0)&&{p:key([[8,[0,3.1,14.2]],[8.6,[-.5,2.9,12.6]],[10.8,[-.6,2.8,11.6]],[11.3,[.7,2.7,11.4]],[12.3,[.7,2.7,11.4]],[13.0,[0,3.4,11.5]],[14.6,[0,4.6,7.7]],[15.2,[0,4.6,7.5]],[15.9,[0,3.2,13.2]]],t),l:key([[8,[0,2.6,0]],[8.6,[-.5,2.3,0]],[10.8,[-.6,2.3,0]],[11.3,[.65,2.3,0]],[12.3,[.65,2.3,0]],[13.0,[0,2.7,0]],[14.6,[0,4.1,-1.9]],[15.2,[0,4.1,-1.9]],[15.9,[0,2.6,0]]],t)},
 upd(t,d,T){pop(d.poster,t,T+.75);d.poster.rotation.z=sway(t,.008);d.sh.forEach((s,i)=>pop(s,t,T+.55+i*.07));pop(d.kp,t,T+.85);d.keeper.rotation.z=sway(t,.02,2);pop(d.counter,t,T+.9);
  d.ct.forEach((c,i)=>{const t0=10.3+i*.075,u=clamp((t-t0)/.22),r=i<4?0:i<7?1:i<9?2:3,X=[-1.2,-.4,.4,1.2,-.8,0,.8,-.4,.4,0][i];c.visible=u>0;c.position.set(X*.95,1.37+r*.34+(1-u)*(1-u)*3,-.42+i*.004);c.rotation.z=(1-u)*.6+((i*37)%7-3)*.012});
  const s=t>14.2&&t<15.3;
  put(groom,-1.15,.75,t,{lx:t>11&&t<12.5?.9:t>12.9?.5:.2,ly:t>12.9?.9:0,brow:.8,browIn:-.5,smile:t>12.4?.7:-.2,wide:1.08,shake:t<11?1:.2,l:key([[8.6,[.3,1.8]],[9.6,[1.9,.7]],[10.8,[.6,1.9]],[12.4,[.5,1.9]],[12.9,[2.2,.35]]],t),r:key([[8.6,[.8,1.7]],[9.6,[1.6,.9]],[10.8,[.8,1.5]],[12.9,[1.0,1.7]]],t),tilt:.05,lean:.03},{pop:T+1.0,s:.95});
  put(wolf,1.35,.85,t,{lx:t>13.3?-.2:-.95,ly:t>13.3?.9:0,brow:t>11?.9:.2,browIn:.35,open:.7,smile:.25,tilt:t>11?.07:0,r:[.15,.15],l:key([[11,[.12,.1]],[11.4,[.9,1.7]],[12.4,[.9,1.7]],[12.9,[.35,2.2]]],t)},{pop:T+1.05});
 }});

/* 3 — archive 1926 */
const D4=['bear','cat','sheep','otter','mouse'];
S({back:page('#c9a877',x=>{x.fillStyle='rgba(110,65,30,.16)';for(let i=-16;i<16;i++)x.fillRect(i*.5,0,.05,13);x.fillStyle='#7d5433';x.fillRect(-8,0,16,1.3);x.fillStyle='#94683f';x.fillRect(-8,1.3,16,.12);for(let i=-15;i<16;i++){x.fillStyle='rgba(60,30,10,.25)';x.fillRect(i*.5,.2,.4,.9)}}),floor:page('#b08a5a',planks('#a57d4f','#997246')),t0:F[1],light:['#ffdfae',2.6,1.4],
 build(g,d){d.door=D4.map((s,i)=>{const X=-4.4+i*2.2;const w=at(card([-.85,0,.85,3.9],x=>{x.fillStyle='#6f4527';x.fillRect(-.85,0,1.7,3.9);x.fillStyle='#8f5f38';x.fillRect(-.68,0,1.36,3.7);x.fillStyle='#e8d3a2';x.fillRect(-.52,2.0,1.04,1.4);text(x,'DOCTOR',0,3.12,.22,'IM Fell English','#4a2d16');for(const y of[.25,1.1]){x.fillStyle='#7a4d2b';x.fillRect(-.5,y,1,.68)}ell(x,.55,1.75,.06);fill(x,'#e6b84c')},{ppu:200}),X,0,-1.6);
   const b=grp(at(card([-.65,-1.35,.65,.7],x=>{bustBody(x,'#fbf6ea',{coat:1,sh:'#cdbb95'});bustHead(x,s,{mirror:1,glasses:i%2})}),0,2.15,0),at(card([-.62,0,.62,.95],x=>{rr(x,-.62,0,1.24,.95,.04);fill(x,'#7b4b2b');x.fillStyle='#5b3419';x.fillRect(-.5,.12,1,.6);x.fillStyle='#a8713f';x.fillRect(-.62,.83,1.24,.12)}),0,0,.12));at(b,X,0,-.9);g.add(w,b);
   const c=grp(carton(1.15));const sv=at(card([-.3,0,.3,.72],x=>{x.fillStyle='#fffaf0';x.fillRect(-.3,0,.6,.72);text(x,'SURVEY',0,.6,.13,'Lilita One','#b22f28');for(let k=0;k<3;k++){rr(x,-.22,.36-k*.14,.09,.09,.01);stroke(x,'#4a2d16',.014);x.fillStyle='#b9a88a';x.fillRect(-.08,.385-k*.14,.3,.03)}x.beginPath();x.moveTo(-.21,.4);x.lineTo(-.18,.37);x.lineTo(-.11,.47);stroke(x,'#b22f28',.025)}),0,.2,-.03);c.add(sv);g.add(c);return{w,b,c,sv,X}});
  d.date=at(hang(sign(2.3,1.0,'#6b3a20',[['1926',-.52,.8,'#ffe9b8']]),.8),-3.3,5.6,-.3);
  d.big=grp(at(card([-1.7,0,1.7,1.45],x=>{x.fillStyle='#d9493d';rr(x,-1.7,0,3.4,1.45,.06);x.fill();x.fillStyle='#fff3d8';x.fillRect(-1.7,.42,3.4,.62);text(x,'PUFFWELL',0,.73,.56,'Lilita One','#b22f28');text(x,'FREE CARTON',0,.21,.24,'Lilita One','#ffe9b8');text(x,'WITH COMPLIMENTS',0,1.25,.18,'Lilita One','#ffe9b8')},{ppu:340}),0,0,0));
  d.stamp=at(card([-1.45,-.45,1.45,.45],x=>{x.fillStyle='#fff8e6';rr(x,-1.45,-.45,2.9,.9,.08);x.fill();rr(x,-1.36,-.36,2.72,.72,.06);stroke(x,'#1f7a4c',.06);text(x,'PAYMENT',0,-.01,.62,'Lilita One','#1f7a4c')},{ppu:340}),0,.75,.1);d.big.add(d.stamp);g.add(d.date,d.big)},
 cam:t=>({p:key([[16.6,[-3.2,3.2,14]],[17.3,[-3.3,2.9,11.8]],[18.4,[-3.0,2.7,10.8]],[23.2,[3.0,2.7,10.8]],[24.4,[3.2,2.7,10.6]],[25.1,[.2,2.9,12.2]],[27.2,[.05,2.9,12.6]],[28.4,[0,2.8,11.6]],[29.3,[0,2.8,11.4]],[29.9,[0,3,13]]],t),l:key([[16.6,[-3.2,2.6,0]],[17.3,[-3.3,2.6,0]],[18.4,[-3,2.2,0]],[23.2,[3,2.2,0]],[24.4,[3.2,2.2,0]],[25.1,[.2,2.3,0]],[27.2,[0,2.2,0]],[28.4,[0,2.3,1]],[29.9,[0,2.4,0]]],t)}),
 upd(t,d,T){d.date.position.y=4.5+drop(t,T+1.1);d.date.rotation.z=sway(t,.02,2);
  d.door.forEach((o,i)=>{pop(o.w,t,T+.55+i*.06);pop(o.b,t,T+.75+i*.06);o.b.children[0].rotation.z=sway(t,.03,2,i);
   const t0=18.7+i*.95,u=clamp((t-t0)/.45),e=1-Math.pow(1-u,3);o.c.visible=u>0;o.c.position.set(o.X+(1-e)*4.5,.95*0+.0,.15);o.c.rotation.z=-(1-e)*.3;o.c.position.y=Math.sin(e*Math.PI)*.4;
   const k=back((t-Math.max(t0+.55,18+i*0+.0))/.4);o.sv.position.y=-.35+clamp(k,0,1.2)*.62;o.b.children[0].position.y=2.15+(t>t0+.4?.12*Math.abs(Math.sin((t-t0-.4)*9))*Math.exp(-2.5*(t-t0-.4)):0)});
  pop(d.big,t,25.4,.6);d.big.position.set(.42,0,1.6);d.big.position.y=1.75*ss(27.3,28.0,t);d.big.scale.setScalar(.74);const st=24.7+Wd.n2[12]+.05,u=clamp((t-st+.16)/.16);d.stamp.visible=t>st-.16;const s=.76*lerp(2.6,1,u*u);d.stamp.scale.set(s,s,1);d.stamp.position.z=.1+(1-u)*2;d.stamp.rotation.z=-.1;d.big.rotation.z=t>st?.05*Math.exp(-7*(t-st))*Math.sin((t-st)*40):0;
  put(wolf,-1.4,.9,t,{lx:.7,ly:-.3,brow:.1,browIn:.7,open:.68,smile:.1,r:key([[25.6,[.12,.1]],[26.1,[1.2,.5]],[29,[1.1,.6]]],t)},{pop:25.15,s:.96,mute:true,tl:1});
 }});

/* 4 — 1969 */
S({back:page('#20303a',x=>{x.fillStyle='rgba(255,240,200,.05)';for(let i=-7;i<8;i++)x.fillRect(i*1.1,3.4,.75,8);x.fillStyle='#18242c';x.fillRect(-8,0,16,2)}),floor:page('#3a2b2a',planks('#3d2d2b','#352625')),t0:F[2],light:['#ffd08a',2.3,.62],
 build(g,d){d.win=[-2.5,2.5].map(X=>at(card([-.8,0,.8,3.2],x=>{x.fillStyle='#0f1a22';x.fillRect(-.8,0,1.6,3.2);const r=rng(X>0?2:4);for(let i=0;i<4;i++){const h=.7+r()*1.8;x.fillStyle='#24404e';x.fillRect(-.75+i*.4,0,.36,h);x.fillStyle='#f3c55a';for(let k=0;k<h/.3-1;k++)if(r()>.4)x.fillRect(-.68+i*.4+(k%2)*.12,.15+k*.3,.08,.12)}x.strokeStyle='#5b4334';x.lineWidth=.12;x.strokeRect(-.8,0,1.6,3.2);x.fillStyle='#5b4334';x.fillRect(-.04,0,.08,3.2)},{ppu:180}),X,2.7,-1.9));
  d.ex=['bear','pig','dog','cat'].map((s,i)=>{const X=[-2.15,-.85,.85,2.15][i];const c=at(card([-.65,-1.35,.65,.7],x=>{bustBody(x,'#2e3440');poly(x,[[-.12,-.38],[.12,-.38],[0,-.8]]);fill(x,'#e9e2d2');poly(x,[[-.03,-.42],[.03,-.42],[.05,-.7],[0,-.78],[-.05,-.7]]);fill(x,'#8b2f35');bustHead(x,s)}),X,2.35,-1.15-Math.abs(X)*.05);const G=grp(c);g.add(G);return{G,c}});
  d.table=at(card([-3.4,0,3.4,1.3],x=>{blob(x,[[-3.4,1.1],[0,1.3],[3.4,1.1],[3.2,.0],[-3.2,0]],.2);fill(x,'#6d3f28');x.beginPath();x.moveTo(-3.3,1.0);x.quadraticCurveTo(0,1.2,3.3,1.0);stroke(x,'#93583a',.07)},{ppu:170}),0,0,-.5);
  d.memo=grp(at(card([-1.55,0,1.55,4.1],x=>{x.fillStyle='#f8efd8';x.fillRect(-1.55,0,3.1,4.1);text(x,'CONFIDENTIAL',0,3.68,.36,'Lilita One','#b22f28');x.fillStyle='#b22f28';x.fillRect(-1.3,3.42,2.6,.035);text(x,'Internal memo, 1969',-1.3,3.2,.2,'IM Fell English','#4b3a2a','left');x.fillStyle='#a89a80';for(const[y,w]of[[2.92,2.5],[2.74,2.3],[2.56,1.6],[1.02,2.5],[.84,2.4],[.66,2.55],[.48,1.3]])x.fillRect(-1.3,y,w,.055);text(x,'DOUBT IS',0,2.12,.6,'Lilita One','#231a18');text(x,'OUR PRODUCT',0,1.55,.47,'Lilita One','#231a18')},{ppu:400}),0,0,0));
  d.hi=grp();[[1.3,2.13,.52],[1.42,1.55,.44]].forEach(([w,y,h])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w*2,h).translate(w,0,0),new THREE.MeshBasicMaterial({color:'#ffd21f',transparent:true,blending:THREE.MultiplyBlending,premultipliedAlpha:true}));m.position.set(-w,y,.03);d.hi.add(m)});d.memo.add(d.hi);
  g.add(...d.win,d.table,d.memo)},
 cam:t=>({p:key([[30.4,[0,3.2,14]],[31.3,[0,3.0,12.2]],[33,[0,2.8,12.6]],[35.4,[0,2.6,11.2]],[36.0,[0,2.6,11.1]],[36.5,[0,3,13]]],t),l:key([[30.4,[0,2.6,0]],[31.3,[0,2.6,0]],[33,[0,2.3,1]],[35.4,[0,2.15,1]],[36.5,[0,2.5,0]]],t)}),
 upd(t,d,T){d.win.forEach((w,i)=>pop(w,t,T+.5));d.ex.forEach((e,i)=>{pop(e.G,t,T+.6+i*.05);e.c.rotation.z=sway(t,.05,1.6,i*1.4)});pop(d.table,t,T+.75);const m0=30.8+Wd.n3[1]+.1;pop(d.memo,t,m0,.7);d.memo.position.set(0,.35,1.1);d.memo.rotation.z=-.02;
  const a=30.8+Wd.n3[4];d.hi.children[0].scale.x=Math.max(.001,ss(a,a+.45,t));d.hi.children[1].scale.x=Math.max(.001,ss(a+.45,a+1.1,t))}});

/* 5 — court 2006 */
S({back:page('#d8c7a4',rays('rgba(255,250,230,.35)',0,5)),floor:page('#b9a585',x=>{for(let i=0;i<9;i++){x.fillStyle=i%2?'#c6b392':'#b39e7c';x.fillRect(-8,i*1.4,16,1.4)}}),t0:F[3],light:['#fff0cc',2.6,1.5],
 build(g,d){d.col=[-3.3,-2.1,2.1,3.3].map((X,i)=>at(card([-.45,0,.45,5.2],x=>{x.fillStyle='#f4ead2';x.fillRect(-.33,.3,.66,4.6);x.fillStyle='#d9c9a5';for(let k=0;k<4;k++)x.fillRect(-.27+k*.16,.3,.06,4.6);x.fillStyle='#efe3c6';x.fillRect(-.45,0,.9,.32);x.fillRect(-.45,4.85,.9,.35)},{ppu:170}),X,0,-1.6+(i%3?0:.15)));
  d.ped=at(card([-4.2,0,4.2,2],x=>{poly(x,[[-4.2,.5],[0,2],[4.2,.5]]);fill(x,'#f4ead2');x.fillStyle='#e4d5b2';x.fillRect(-4.1,0,8.2,.52);poly(x,[[-3,.62],[0,1.72],[3,.62]]);fill(x,'#dccba6');x.strokeStyle='#8a6a2c';x.lineWidth=.06;x.beginPath();x.moveTo(0,.75);x.lineTo(0,1.45);x.moveTo(-.6,1.3);x.lineTo(.6,1.3);x.stroke();for(const s of[-1,1]){x.beginPath();x.arc(s*.6,1.0,.25,Math.PI,0);x.closePath();fill(x,'#8a6a2c')}},{ppu:150}),0,5.2,-1.55);d.pg=grp(d.ped);
  d.judge=grp(at(card([-.95,-1.6,.95,.75],x=>{blob(x,mir([[0,-.3],[.4,-.35],[.85,-.7],[.95,-1.6],[0,-1.6]]),.4);fill(x,'#231f2b');poly(x,[[-.14,-.42],[.14,-.42],[.2,-.95],[-.2,-.95]]);fill(x,'#fff');
    for(const s of[-1,1]){poly(x,[[s*.2,.42],[s*.52,.72],[s*.5,.2]]);fill(x,'#7b5638')}blob(x,mir([[0,.5],[.4,.45],[.58,.05],[.42,-.38],[0,-.5]]));fill(x,'#8f6746');for(const s of[-1,1]){ell(x,s*.24,.08,.23);fill(x,'#f7e8c8');ell(x,s*.24,.08,.13);fill(x,'#f3a92b');ell(x,s*.24,.08,.075);fill(x,'#1a1212');ell(x,s*.24+.03,.11,.025);fill(x,'#fff');x.beginPath();x.moveTo(s*.04,.24);x.lineTo(s*.46,.38);stroke(x,'#5b3c25',.07)}poly(x,[[-.08,-.04],[.08,-.04],[0,-.22]]);fill(x,'#e39a2d')}),0,2.95,0));at(d.judge,0,0,-1.0);
  d.bench=at(card([-1.9,0,1.9,1.7],x=>{x.fillStyle='#7b4a2a';x.fillRect(-1.9,0,3.8,1.7);x.fillStyle='#5f361c';for(let i=0;i<4;i++)x.fillRect(-1.72+i*.9,.18,.72,1.1);x.fillStyle='#a06a3e';x.fillRect(-1.9,1.48,3.8,.22)},{ppu:200}),0,0,-.6);
  d.block=at(card([-.45,0,.45,.18],x=>{rr(x,-.45,0,.9,.18,.05);fill(x,'#4f2c16')}),.8,1.72,-.45);
  d.gav=at(card([-.36,-.2,1.75,.95],x=>{x.save();x.translate(0,.35);x.rotate(.0);x.fillStyle='#a06a3e';x.fillRect(.1,-.07,1.6,.14);rr(x,-.24,-.5,.48,1.0,.08);fill(x,'#7b4a2a');x.fillStyle='#e6b84c';x.fillRect(-.24,-.3,.48,.09);x.fillRect(-.24,.21,.48,.09);x.restore()}),0,0,.0);d.gv=grp(d.gav);
  d.date=at(hang(sign(3.5,1.55,'#8b2f35',[['AUGUST 17',-.45,.46,'#ffe9b8'],['2006',-1.03,.78,'#fff']]),1.3),0,6.3,.3);
  g.add(...d.col,d.pg,d.judge,d.bench,d.block,d.gv,d.date)},
 cam:t=>{const h=t>42.55?Math.exp(-6*(t-42.55))*.09*Math.sin((t-42.55)*55):0;return{p:[key([[37,0],[43,.0]],t)+h,key([[37,2.0],[37.4,1.9],[39.6,3.6],[40.6,3.9],[42.1,3.0],[43.3,3.0],[43.8,3.1]],t)+h,key([[37,14],[37.6,12.5],[40.6,12.2],[42.1,10.9],[43.3,10.7],[43.9,13.5]],t)],l:[0,key([[37,2.2],[37.6,1.9],[39.6,4.0],[40.6,4.1],[42.1,2.75],[43.9,2.5]],t),0]}},
 upd(t,d,T){d.col.forEach((c,i)=>pop(c,t,T+.5+i*.07));pop(d.pg,t,T+.8);d.ped.position.y=5.2*1;pop(d.judge,t,T+.8);pop(d.bench,t,T+.9);pop(d.block,t,T+.95);
  d.judge.children[0].rotation.z=sway(t,.02);const h=t-42.55;let a=h<-.18?-.95-.12*ss(-.8,-.2,h):h<0?lerp(-1.07,0,Math.pow((h+.18)/.18,2)):-.16*Math.exp(-7*h)*Math.abs(Math.sin(h*16));d.gv.visible=t>T+1;d.gav.position.set(-1.55,-.0,0);d.gv.position.set(2.35,1.92,-.3);d.gv.rotation.z=a;d.gv.scale.setScalar(clamp(back((t-T-1)/.4)));
  d.date.position.y=6.35+drop(t,37.1+Wd.n4[5]-.1)+3.5*ss(41.5,42.2,t);d.date.rotation.z=sway(t,.015,2)}});

/* 6 — lecture */
const FORM=['♥ + SOUP = √SPOON','THE REVERSED SPOON','Σ (LOVE ÷ GOOSE)'];
S({back:page('#2f4f86',x=>{x.fillStyle='#27457a';x.fillRect(-8,0,16,2.2);x.fillStyle='#1f5a4a';rr(x,-2.7,2.8,5.4,3.9,.1);x.fill();x.strokeStyle='#a5713f';x.lineWidth=.16;x.stroke();text(x,'x = y = why?',-.9,6.2,.36,'IM Fell English','rgba(255,255,255,.55)');text(x,'∴ therefore, soup',.9,3.2,.34,'IM Fell English','rgba(255,255,255,.5)')}),floor:page('#6a4a35',planks('#6f4e38','#63442f')),t0:F[4],light:['#ffeccb',2.5,1.35],
 build(g,d){d.pod=at(card([-.85,0,.85,1.75],x=>{poly(x,[[-.6,0],[.6,0],[.7,1.45],[-.7,1.45]]);fill(x,'#9a6238');x.fillStyle='#c18a52';x.fillRect(-.85,1.42,1.7,.3);ell(x,0,.8,.3);fill(x,'#e6b84c');text(x,'?',0,.79,.42,'Lilita One','#7b4a2a')}),0,0,.15);
  d.f=FORM.map((s,i)=>{const w=[2.6,2.85,2.4][i],G=grp();const a=card([-w/2,-.28,w/2,.28],x=>{rr(x,-w/2,-.28,w,.56,.12);fill(x,['#f3b562','#e98a77','#8fc7b4','#f7e6b6'][i]);text(x,s,0,-.01,.27,'Lilita One','#2a1f2d')});const b=card([-w/2,-.28,w/2,.28],x=>{rr(x,-w/2,-.28,w,.56,.12);fill(x,'#fff');text(x,'NOTHING',0,-.01,.36,'Lilita One','#c8414c')},{thick:false});b.rotation.y=Math.PI;b.position.z=-.05;G.add(a,b);g.add(G);return G});
  d.aud=[];const sp=['bear','cat','mouse','dog','sheep','pig','badger','otter','duck'];let n=0;for(let r=0;r<2;r++)for(let i=0;i<(r?4:5);i++){const s=sp[n%9],m=n++;const c=card([-.68,-1.6,.68,.7],x=>{blob(x,mir([[0,-.3],[.3,-.36],[.6,-.6],[.68,-1.6],[0,-1.6]]),.4);fill(x,['#7a3b4a','#3e6b5b','#55497a','#9a5b2f','#38597a'][m%5]);bustHead(x,s,{back:1})});const G=grp(at(c,0,1.6+0,0));at(G,r?-2.1+i*1.4:-2.7+i*1.35,-.0,r?3.9:2.6);d.aud.push({G,c,i:m});g.add(G)}
  d.nt=[];
  g.add(d.pod)},
 cam:t=>({p:key([[44.2,[0,3.6,14.6]],[45,[.9,3.4,13.6]],[47.5,[.3,3.4,12.0]],[51.0,[0,3.5,11.6]],[52.3,[0,3.5,11.7]],[54.4,[0,3.6,13.2]],[55.2,[0,3.4,14.4]]],t),l:key([[44.2,[0,2.6,0]],[45,[.2,2.6,0]],[51,[0,2.9,0]],[54.4,[0,2.7,0]]],t)}),
 upd(t,d,T){exp.wear('prof');for(const k in exp.coats){exp.coats[k].position.set(0,0,.24);exp.coats[k].rotation.set(0,0,0)}exp.hats.prof.position.y=.55;exp.hats.prof.rotation.z=0;
  const lec=t>48&&t<51.4;
  put(exp,0,-.5,t,{mouth:lec?.25+.6*Math.abs(Math.sin(t*8.3)*Math.cos(t*3.1)):0,grin:t>51.4,smile:1,brow:.7,browIn:.5,open:.75,l:lec?[1.7+.5*Math.sin(t*3.2),.9+.4*Math.sin(t*4.1)]:[.6,1.2],r:lec?[1.6+.5*Math.sin(t*2.7+2),1+.4*Math.sin(t*3.7)]:[.6,1.2],lean:lec?.05*Math.sin(t*2.4):0},{pop:T+.75});
  pop(d.pod,t,T+.85);
  d.f.forEach((f,i)=>{const t0=48.7+i*.5,u=back((t-t0)/.5),X=[-.3,.35,-.35][i],Y=[5.7,5.1,4.5][i];f.visible=t>t0;f.position.set(lerp(0,X,u),lerp(2.6,Y,u)+sway(t,.05,1.7,i),i%2?-.3:-.1);f.scale.setScalar(Math.max(.01,u));f.rotation.y=Math.PI*ss(52.0+i*.09,52.4+i*.09,t);f.rotation.z=sway(t,.04,1.4,i*2)+(i%2?.04:-.04)*1});
  d.aud.forEach(a=>{pop(a.G,t,T+.6+a.i*.03);const nod=t>48.5&&t<55?Math.max(0,Math.sin(t*5+a.i*1.3)):0;a.c.position.y=1.6-nod*.09;a.c.rotation.x=nod*.18;a.c.rotation.z=sway(t,.03,1.5,a.i)+(t>53.4?.05*Math.sin(t*16+a.i):0)});
 }});

/* 7 — three questions */
const Q=[59.0,61.35,64.3];
S({back:sets[0].back,floor:sets[0].floor,t0:F[5],light:['#ffe9cc',2.6,1.45],
 build(g,d){theatre(g,d,0);
  d.q=[['1','PROOF?','#2f8f86'],['2','WHO PAYS?','#d07a25'],['3','NO COAT?','#a3293d']].map(([n,s,c],i)=>{const h=at(hang(sign(2.9,.82,c,[[n+'  '+s,-.42,.43,'#fff']]),1.1),0,6.95-i*.9,-.35+i*.12);g.add(h);return h});
  d.title=at(card([-.62,-.8,.62,.0],x=>{x.fillStyle='#fff7df';x.fillRect(-.62,-.8,1.24,.8);x.strokeStyle='#e6b84c';x.lineWidth=.05;x.strokeRect(-.56,-.74,1.12,.68);text(x,'DOCTOR',0,-.3,.24,'Lilita One','#3a2a1c');text(x,'(says who?)',0,-.56,.17,'IM Fell English','#a3293d')}),0,0,0);d.tt=grp(d.title);
  d.money=at(card([-.6,-.35,.6,.35],x=>{rr(x,-.6,-.35,1.2,.7,.05);fill(x,'#5a9a62');rr(x,-.52,-.27,1.04,.54,.04);stroke(x,'#dff0d5',.03);ell(x,0,0,.2);fill(x,'#dff0d5');text(x,'$',0,0,.34,'Lilita One','#3c7244')}),0,0,0);g.add(d.tt,d.money)},
 cam:t=>({p:key([[55.6,[0,3.4,15.2]],[56.4,[0,3.3,14.2]],[62.8,[0,3.3,13.6]],[65.6,[0,2.9,11.6]],[67.4,[0,2.9,11.3]],[67.75,[.35,2.9,11.6]],[68.8,[.35,2.9,11.6]],[69.5,[0,3.2,14]]],t),l:key([[55.6,[0,3.1,0]],[62.8,[0,3.1,0]],[65.6,[0,2.45,0]],[67.4,[0,2.45,0]],[67.75,[.4,2.4,0]],[69.5,[0,2.6,0]]],t)}),
 upd(t,d,T){thAnim(d,t,T+.5);d.q.forEach((q,i)=>{q.position.y=6.95-i*.9+drop(t,Q[i],.65);q.rotation.z=(i%2?-.02:.02)+sway(t,.012,1.8,i)});
  // coat removal 66.1–67.2
  const off=t>=66.25;exp.wear(off?null:'doctor');const c=exp.coats.doctor,h=exp.hats.doctor;c.visible=true;h.visible=t<67.3;const u=clamp((t-66.25)/.95),peel=ss(65.95,66.25,t);
  c.position.set(-.55*u*0+u*.35,-peel*.06-u*u*2.05,.24+Math.sin(u*Math.PI)*.35+u*.25);c.rotation.set(-.35*Math.sin(u*Math.PI)-(u>.8?(u-.8)*5*1.15:0),0,-peel*.05-u*.35);
  const hu=clamp((t-66.6)/.6);h.position.set(hu*1.4,.42+hu*.7-hu*hu*3.6,.1+hu*.5);h.rotation.z=-hu*3;
  const sad=ss(66.9,67.3,t);
  put(exp,-.0,-.1,t,{grin:t<66.2,smile:lerp(1,-.7,sad),brow:lerp(.6,1,sad),browIn:lerp(.5,-.9,sad),open:lerp(.8,1,sad),wide:1+.12*sad,lx:t<66?.0:.8,ly:t>66&&t<66.8?-.6:0,mouth:t>67.2&&t<67.6?.35:0,ears:.5*sad,l:key([[58.2,[.12,.1]],[59.6,[.9,1.9]],[61,[.9,1.9]],[61.4,[.2,.2]],[66.9,[.2,.2]],[67.3,[.5,2.2]]],t),r:key([[61.4,[.12,.1]],[61.9,[1.0,1.7]],[63,[1.0,1.7]],[63.4,[.2,.2]],[66.9,[.2,.2]],[67.3,[.5,2.2]]],t)},{pop:T+.7});
  const u1=back((t-59.9)/.35)*(1-ss(61,61.3,t));d.tt.visible=t>59.9&&t<61.3;d.tt.scale.setScalar(Math.max(.01,u1));d.tt.position.set(-.42,2.1,1.1);d.tt.rotation.z=.1;
  const u2=back((t-62.0)/.35)*(1-ss(63.0,63.3,t));d.money.visible=t>62&&t<63.3;d.money.scale.setScalar(Math.max(.01,u2));d.money.position.set(.4,1.95,1.1);d.money.rotation.z=-.15+sway(t,.08,7);
  put(wolf,-1.72,.9,t,{lx:.8,ly:t>66?0:.2,brow:.2,browIn:.5,open:.72,smile:t>67?.8:.25,l:key([[58.6,[.15,.1]],[59.1,[2.5,.2]],[60.5,[2.4,.3]],[60.9,[.2,.2]],[61.3,[2.5,.2]],[62.5,[.2,.2]]],t),r:key([[62.8,[.12,.1]],[63.3,[1.2,.3]],[65.5,[1.2,.3]],[66,[.2,.2]]],t)},{pop:T+.85,s:.8,tl:1});
  put(groom,1.72,.95,t,{lx:t>60&&t<65.8?-.5:-.8,ly:t>58.8&&t<59.8||t>61.3&&t<61.9||t>64.3&&t<65?1:0,brow:t>67.3?1.2:.5,browIn:-.3,wide:t>67.3?1.18:1.03,smile:t>68.7?.8:0,mouth:t>67.0&&t<67.6?.5:undefined,l:key([[67.3,[.2,.3]],[67.7,[1.5,.25]]],t),r:key([[66.9,[.2,.3]],[67.4,[.9,2.2]]],t),lean:t>67.5?.04:0},{pop:T+.9,s:.8});
 }});

/* 8 — wedding */
S({back:page('#f2c766',rays('rgba(255,246,214,.55)',0,3)),floor:page('#f7ead0',x=>{x.fillStyle='#d9565f';x.fillRect(-1.7,0,3.4,13);x.fillStyle='#f3c55a';x.fillRect(-1.7,0,.12,13);x.fillRect(1.58,0,.12,13)}),t0:F[6],light:['#fff0c8',2.7,1.75],
 build(g,d){const flw=(x,X,Y,r,c)=>{for(let k=0;k<6;k++){ell(x,X+r*.6*Math.cos(k*1.047),Y+r*.6*Math.sin(k*1.047),r*.45);fill(x,c)}ell(x,X,Y,r*.36);fill(x,'#f3bf3c')};
  d.arch=at(card([-2.4,0,2.4,5.6],x=>{x.beginPath();x.moveTo(-2,0);x.lineTo(-2,3.2);x.arc(0,3.2,2,Math.PI,0,true);x.lineTo(2,0);stroke(x,'#5f9a5b',.34);const r=rng(12),cs=['#fff','#f7a8b4','#e8697a','#fbe3a8'];for(let i=0;i<34;i++){const q=i/33;let X,Y;if(q<.3){X=-2;Y=q/.3*3.2}else if(q>.7){X=2;Y=(1-q)/.3*3.2}else{const a=Math.PI*(1-(q-.3)/.4);X=2*Math.cos(a);Y=3.2+2*Math.sin(a)}X+=(r()-.5)*.25;Y+=(r()-.5)*.2;ell(x,X+.15,Y-.12,.13,.07,r()*3);fill(x,'#3f7d49');flw(x,X,Math.max(.2,Y),.17+r()*.09,cs[i%4])}},{ppu:200}),0,0,-1.5);
  d.bunt=at(card([-5,-1.2,5,.4],x=>{x.beginPath();x.moveTo(-5,.3);x.quadraticCurveTo(-2.5,-.9,0,.3);x.quadraticCurveTo(2.5,-.9,5,.3);stroke(x,'#b5533c',.04);for(let i=0;i<20;i++){const u=(i%10+.5)/10,X=(i<10?-5:0)+u*5,Y=.3-2.4*u*(1-u);poly(x,[[X-.17,Y],[X+.17,Y],[X,Y-.42]]);fill(x,['#d9565f','#2f8f86','#f6f0df','#e38a3a'][i%4])}},{ppu:130}),0,6.6,-1.8);
  d.rack=at(card([-.9,0,.9,3.4],x=>{x.fillStyle='#7b4a2a';x.fillRect(-.05,0,.1,3.3);x.fillRect(-.45,0,.9,.1);ell(x,0,3.32,.09);fill(x,'#7b4a2a');x.save();x.translate(0,1.7);x.beginPath();x.moveTo(-.5,1.2);x.lineTo(0,1.5);x.lineTo(.5,1.2);stroke(x,'#4a3a30',.05);blob(x,mir([[0,1.3],[.28,1.34],[.62,1.15],[.74,.6],[.66,.2],[.72,-.75],[0,-.8]]),.4);fill(x,'#fcfdff');for(const s of[-1,1]){poly(x,[[s*.2,1.34],[s*.4,1.28],[s*.34,.98],[0,.66]]);fill(x,'#e6edf4');stroke(x,'#b8c6d6',.016);x.beginPath();x.moveTo(s*.5,1.0);x.quadraticCurveTo(s*.42,.4,s*.52,-.1);stroke(x,'#c5d0dc',.02)}x.beginPath();x.moveTo(0,.66);x.lineTo(0,-.78);stroke(x,'#b8c6d6',.018);x.restore()}),1.85,0,1.6);d.rack.scale.setScalar(.8)
  d.paper=at(card([-.33,-.42,.33,.42],x=>{x.fillStyle='#fffaf0';x.fillRect(-.33,-.42,.66,.84);x.fillStyle='#8a7a6a';for(let i=0;i<5;i++)x.fillRect(-.24,.25-i*.12,.48-(i%3)*.08,.025);blob(x,[[0,-.36],[-.1,-.25],[-.05,-.19],[0,-.23],[.05,-.19],[.1,-.25]]);fill(x,'#d9565f')}),0,0,0);d.pp=grp(d.paper);
  d.sign=at(hang(sign(4.1,1.75,'#5a2a5c',[['QUESTION AUTHORITY.',-.55,.35,'#ffd95e'],['VERIFY THE EVIDENCE.',-1.17,.35,'#fff']]),1.6),0,6.55,.6);
  d.conf=[];const r=rng(21);for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.11,.07+r()*.06),new THREE.MeshLambertMaterial({color:['#d9565f','#2f8f86','#fff','#e38a3a','#f7a8b4'][i%5],side:2}));m.castShadow=true;m.userData=[r()*6-3,r()*7,r()*4-1.4,.5+r()*.6,r()*6];d.conf.push(m);g.add(m)}
  g.add(d.arch,d.bunt,d.rack,d.pp,d.sign)},
 cam:t=>({p:key([[69.8,[0,3.3,14.4]],[70.6,[-.2,3.0,13]],[72.4,[-.2,2.9,12.2]],[73.0,[0,3,12.8]],[74.8,[0,3.3,14.2]],[78,[0,3.3,13.9]]],t),l:key([[69.8,[0,2.7,0]],[70.6,[-.2,2.35,0]],[72.4,[-.2,2.35,0]],[74.8,[0,3.1,0]]],t)}),
 upd(t,d,T){pop(d.arch,t,T+.55,.7);d.bunt.position.y=6.6+drop(t,T+.8);pop(d.rack,t,T+.95);d.rack.rotation.z=sway(t,.012);d.sign.position.y=6.55+drop(t,74.75);d.sign.rotation.z=sway(t,.012,1.7);
  put(groom,-.3,.1,t,{lx:.7,ly:.1,brow:.6,browIn:-.1,smile:1,open:t>74.5?.9:1,l:[.35,1.75],r:key([[73.5,[.4,1.7]],[74.2,[.95,.5]]],t),tilt:-.05},{pop:T+.75,s:.95});
  put(daisy,.95,-.1,t,{lx:-.7,ly:.1,brow:.5,smile:1,open:.95,l:[.8,1.0],r:[.5,1.7],tilt:.06},{pop:T+.8,s:.95});
  put(wolf,-1.6,.7,t,{lx:t>74.9?.0:t>71.8&&t<73?0:.6,ly:t>75?.4:0,brow:.3,browIn:.1,open:.8,smile:.8,l:key([[70.4,[.12,.1]],[70.9,[.8,1.7]],[72.2,[.8,1.7]],[72.7,[1.5,.4]],[74.4,[1.4,.4]],[75,[.2,.1]]],t),r:[.12,.1]},{pop:T+.85,s:.86,tl:1});
  pop(d.pp,t,T+.95);d.pp.position.set(-.3,1.45,.75);d.pp.rotation.z=.08+sway(t,.03,2);
  d.conf.forEach(m=>{const[a,b,c,v,q]=m.userData;const y=((b-(t-70)*v)%7.5+7.5)%7.5;m.visible=t>70.6;m.position.set(a+.25*Math.sin(t*1.4+q),y,c);m.rotation.set(t*2.2+q,t*1.7+q,q)})
 }});
sets[0].t0=-9;
/* overlay */
const out=document.getElementById('o');out.width=W;out.height=H;const o=out.getContext('2d');
const CH=[[.0,5.0,'','THE AUTHORITY ILLUSION'],[8.4,11.2,'CHAPTER 1','WEDDING PREPARATIONS'],[16.8,20,'CHAPTER 2','THE HISTORY OF DOCTOR ADS'],[44.4,47.4,'CHAPTER 3','MANUFACTURING CREDIBILITY'],[55.9,58.4,'CHAPTER 4','BREAKING THE MANIPULATION'],[70.1,73.4,'CHAPTER 5','THE FINAL LESSON']];
const COLC={wolf:'#fff7e2',groom:'#ffc27a',expert:'#b9f0c0'};
const vg=o.createRadialGradient(W/2,H*.45,H*.32,W/2,H*.5,H*.72);vg.addColorStop(0,'rgba(20,5,15,0)');vg.addColorStop(1,'rgba(20,5,15,.5)');
function overlay(t){o.fillStyle=vg;o.fillRect(0,0,W,H);
 for(const[a,b,n,s]of CH)if(t>=a&&t<b){const k=(a==0?1:back((t-a)/.45))*(1-ss(b-.3,b,t)),x0=-620*(1-k);o.save();o.translate(x0,235);o.font='400 46px "Lilita One"';const w=o.measureText(s).width;const y=n?-62:-52,h=n?124:88;o.shadowColor='rgba(0,0,0,.45)';o.shadowBlur=18;o.shadowOffsetY=7;o.fillStyle=CREAM;o.beginPath();o.moveTo(-20,y);o.lineTo(w+112,y);o.lineTo(w+84,y+h/2);o.lineTo(w+112,y+h);o.lineTo(-20,y+h);o.fill();o.shadowColor='transparent';o.textAlign='left';o.textBaseline='middle';if(n){o.fillStyle='#b22f28';o.font='600 32px Fredoka';o.fillText(n,56,-30)}o.fillStyle='#33203a';o.font='400 46px "Lilita One"';o.fillText(s,56,n?20:-7);o.restore()}
 for(const[a,b,s,w]of TL.caps)if(t>=a&&t<b){const k=.9+.1*back((t-a)/.18);o.save();o.translate(W/2-20,1400);o.scale(k,k);o.font='700 74px Fredoka';let z=o.measureText(s).width;if(z>900)o.scale(900/z,900/z);o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';o.shadowColor='rgba(0,0,0,.5)';o.shadowBlur=14;o.shadowOffsetY=6;o.strokeStyle='#22141f';o.lineWidth=20;o.strokeText(s,0,0);o.shadowColor='transparent';o.fillStyle=COLC[w];o.fillText(s,0,0);o.restore()}
}
window.render=t=>{
 let i=sets.length-1;while(i>0&&t<sets[i].t0)i--;const cur=sets[i],FD=.85,u=i?clamp((t-cur.t0)/FD):1,flipping=u<1;
 for(const h in holder)holder[h].visible=false;
 sets.forEach((s,k)=>s.g.visible=k==i||(flipping&&k==i-1&&u<.3));
 wall.material.map=(flipping?sets[i-1]:cur).back;floor.material.map=cur.floor;flip.visible=flipping;
 if(flipping){const p=sets[i-1];fUp.material.map=p.floor;fDn.material.map=cur.back;const e=u*u*(3-2*u);flip.rotation.x=(1-e)*Math.PI/2;}
 const lk=flipping&&i?ss(0,1,u):1,pl=i?sets[i-1].light:cur.light;key1.color.set(pl[0]).lerp(new THREE.Color(cur.light[0]),lk);key1.intensity=lerp(pl[1],cur.light[1],lk);hemi.intensity=lerp(pl[2],cur.light[2],lk);
 if(flipping&&u<.3){const p=sets[i-1];p.upd(t,p,p.t0);const f=clamp(u/.3);p.g.rotation.x=0;p.g.scale.y=1-f*.97;for(const h in holder)holder[h].scale.y*=1-f*.97;cur.g.visible=false}
 else{cur.g.scale.y=1;cur.upd(t,cur,cur.t0)}
 let c=cur.cam(t);if(flipping){const p=sets[i-1].cam(cur.t0),k=ss(0,.7,u);c={p:c.p.map((v,j)=>lerp(p.p[j],v,k)),l:c.l.map((v,j)=>lerp(p.l[j],v,k))}}
 cam.position.set(c.p[0]+Math.sin(t*.7)*.025,c.p[1]+Math.sin(t*.9+1)*.02,c.p[2]);cam.lookAt(c.l[0],c.l[1],c.l[2]);
 key1.target.position.set(c.l[0],2.2,0);key1.position.set(c.l[0]-5,10.5,11);
 ren.render(sc,cam);o.drawImage(ren.domElement,0,0);overlay(t)};
window.thumb=()=>{sets.forEach(q=>q.g.visible=false);flip.visible=false;for(const h in holder)holder[h].visible=false;const W2=1280,H2=720;ren.setSize(W2,H2,false);out.width=W2;out.height=H2;const c2=new THREE.PerspectiveCamera(24,W2/H2,.5,80);
 wall.material.map=page('#2a1638',rays('rgba(255,190,90,.16)',0,2.9));floor.material.map=page('#22122c');key1.intensity=2.7;hemi.intensity=1.5;key1.target.position.set(0,2.2,0);key1.position.set(-5,10.5,11);
 const e2=makeChar('expert',9);sc.add(e2.root);
 exp.wear('doctor');exp.coats.doctor.position.set(0,0,.24);exp.coats.doctor.rotation.set(0,0,0);exp.hats.doctor.position.set(0,.42,.1);exp.hats.doctor.rotation.z=0;
 put(exp,-2.75,0,1,{grin:1,smile:1,brow:.7,browIn:.5,open:.85,lx:.2,l:[.3,.3],r:[.9,1.9]},{s:1.0});
 put(wolf,0,.7,1,{lx:-1,ly:0,brow:.2,browIn:1,open:.62,smile:-.5,l:[.1,.1],r:[.1,.1]},{s:1.06});
 e2.wear(null);e2.root.position.set(2.8,0,0);e2.pose(1,{talk:0,smile:-.8,brow:1,browIn:-.9,open:1,wide:1.15,lx:-.9,ears:.45,l:[.5,2.2],r:[1.2,.6]});const k=e2.coats.doctor;k.visible=true;k.position.set(.95,-.45,.3);k.rotation.z=-.5;
 c2.position.set(0,3.3,13);c2.lookAt(0,3.25,0);ren.render(sc,c2);o.drawImage(ren.domElement,0,0);
 o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';const tx=(s,y,z,c)=>{o.font=`400 ${z}px "Lilita One"`;o.strokeStyle='#160a1e';o.lineWidth=26;o.strokeText(s,640,y);o.fillStyle=c;o.fillText(s,640,y)};tx('WOULD YOU TRUST',74,104,'#fff');tx('THE WHITE COAT?',640,124,'#ffd21f')};
window.ready=true;
