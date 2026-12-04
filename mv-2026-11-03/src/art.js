/* Original editable 2D animation. No video, external assets or nondeterministic state. */
const canvas = document.getElementById('art'), c = canvas.getContext('2d');
const W=1280,H=720, P={ink:'#302f39',paper:'#f2e7d0',orange:'#d77b55',teal:'#699e9d',gold:'#dfb75b',blue:'#48566f',rose:'#ca8b87'};
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const ramp=(u,a,b)=>ease((u-a)/(b-a));
function colorMix(a,b,u){const n=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));return '#'+n(a).map((v,i)=>Math.round(mix(v,n(b)[i],clamp(u))).toString(16).padStart(2,'0')).join('')}
let time=0, activeScene=1;
function rand(n){const x=Math.sin(n*127.1+9.73)*43758.5453;return x-Math.floor(x)}
function poly(points,fill,stroke=P.ink,width=2){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}
}
function line(points,color=P.ink,width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function ellipse(x,y,rx,ry,fill,stroke=null,width=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function wash(points,color,seed=1){
  poly(points,color,null);
  c.save();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
  c.globalAlpha*=.028;
  let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
  for(let i=0;i<52;i++) ellipse(x0+rand(i+seed)*w,y0+rand(i+seed+71)*h,15+rand(i+22)*50,4+rand(i+68)*16,i%3?'#fff2d1':'#403b4a');
  c.restore();
  c.save();c.globalAlpha*=.32;line(points.concat([points[0]]),color,5);c.restore();
}
function rect(x,y,w,h,fill,seed=1,stroke=true){const pts=[[x,y+1],[x+w*.51,y-1],[x+w,y+1],[x+w-1,y+h],[x+w*.46,y+h+1],[x+1,y+h-1]];if(fill===P.ink)poly(pts,fill,null);else wash(pts,fill,seed);if(stroke)line(pts.concat([pts[0]]),P.ink,2)}
function ink(points,width=2,color=P.ink){line(points,color,width);c.save();c.globalAlpha*=.23;line(points.map(([x,y],i)=>[x+.8,y+Math.sin(i*3.3)*.7]),color,.8);c.restore()}
const grain=document.createElement('canvas');grain.width=W;grain.height=H;
const gc=grain.getContext('2d'), pixels=gc.createImageData(W,H);
for(let i=0;i<W*H;i++){let k=Math.round(90+rand(i+432)*150);pixels.data.set([k,k,k,Math.round(6+rand(i+21)*13)],i*4)}gc.putImageData(pixels,0,0);
function beam(x,y,alpha=1,target=650,spread=300){
  c.save();c.globalAlpha=alpha;let g=c.createLinearGradient(x,y,target,250);g.addColorStop(0,'#f9e6acbb');g.addColorStop(1,'#fff2c412');poly([[x,y-12],[target,130-spread*.1],[target,400+spread*.2],[x,y+12]],g,null);c.restore();
}
function room(dark=0){
  c.fillStyle=P.paper;c.fillRect(0,0,W,H);
  wash([[0,0],[1280,0],[1280,542],[0,542]],colorMix('#dfd6bc','#697386',dark),12);
  wash([[0,532],[1280,532],[1280,720],[0,720]],colorMix('#b7a78b','#4d586b',dark),23);
  // Aged plaster, border and timber floor establish one continuous place.
  for(let i=0;i<12;i++) ink([[i*137-200,720],[640+(i*137-840)*.43,531]],.7,'#756d64');
  ink([[0,580],[1280,580]],.6,'#8f816e');ink([[0,654],[1280,654]],.7,'#8f816e');
  rect(180,60,912,445,colorMix('#eae0c7','#737e8c',dark),3);
  ink([[196,77],[1074,77],[1074,489],[196,489],[196,77]],1,'#9c927f');
  // Small chipped frame and tall shutter window, never a platform/UI overlay.
  rect(52,134,91,184,colorMix('#f3d28c','#536176',dark),52);
  ink([[97,136],[97,318]],3);ink([[53,221],[142,221]],3);
  for(let i=0;i<6;i++)ink([[1120+i*8,115+i*4],[1144+i*6,135+i*5]],.8,'#b4a78d');
  roomDetails(dark);
  if(dark>0){c.fillStyle=`rgba(30,39,60,${dark*.3})`;c.fillRect(0,0,W,H)}
}
// Physical scenery changes with the activity: workshop, screening, departure lobby.
function memoryCard(x,y,w,h,kind=0){
  rect(x,y,w,h,'#ded0a7',kind+70);c.save();c.beginPath();c.rect(x+5,y+5,w-10,h-10);c.clip();
  wash([[x+5,y+5],[x+w-5,y+5],[x+w-5,y+h-5],[x+5,y+h-5]],kind%2?'#7b9c9d':'#c58c6e',9);
  ellipse(x+w*.77,y+h*.26,9,9,'#f3d17b');poly([[x,y+h],[x+w*.38,y+h*.42],[x+w*.69,y+h],[x+w,y+h*.58],[x+w,y+h]],'#677e7b',null);
  rect(x+w*.35,y+h*.48,19,13,P.orange,2);rect(x+w*.61,y+h*.55,16,12,P.teal,4);c.restore();
}
function clock(x,y,minutes){
  ellipse(x+3,y+4,29,29,'#302f3933');ellipse(x,y,29,29,'#e3c994',P.ink,3);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;ink([[x+Math.sin(a)*24,y-Math.cos(a)*24],[x+Math.sin(a)*20,y-Math.cos(a)*20]],1.2)}
  let a=minutes*Math.PI/30,b=(8+minutes/60)*Math.PI/6;ink([[x+Math.sin(b)*14,y-Math.cos(b)*14],[x,y],[x+Math.sin(a)*21,y-Math.cos(a)*21]],2.5);ellipse(x,y,3,3,P.orange);
}
function roomDetails(dark){
  // Receding ceiling beams, suspended practical lights, deep side shelves.
  wash([[0,0],[1280,0],[1280,32],[0,32]],'#38465a',4);
  ink([[0,32],[176,65],[1100,65],[1280,32]],5,'#84735c');
  for(let x of [295,985]){ink([[x,30],[x,79]],2,'#625c55');poly([[x-29,100],[x-15,80],[x+15,80],[x+29,100]],'#bf9d5b',P.ink);ellipse(x,102,24,5,dark>.6?'#b5a178':'#f8d77d');}
  rect(1121,161,139,376,'#59676a',22);for(let row=0;row<4;row++){
    rect(1128,238+row*85,124,10,'#8b7256',row);for(let k=0;k<3;k++)spool(1151+k*37,213+row*85,16,0,['#977f5e','#748e91','#a37665'][k]);
  }
  rect(17,373,133,158,'#6b6e67',4);for(let i=0;i<6;i++)rect(23+i*20,385,14,67,['#a47461','#b8a57c','#719596'][i%3],i);rect(22,464,123,9,'#a08a67',7);
  spool(58,500,20,.3);spool(110,500,23,1);
  // Workspace replaces the unused blank screen with a wall of shared film stills.
  if([2,3,4,9].includes(activeScene)){
    wash([[205,90],[1066,90],[1066,325],[205,325]],'#486166',32);ink([[220,112],[1049,112]],2,'#b29e78');
    for(let i=0;i<6;i++){let x=247+i*135,y=143+Math.sin(i*1.4)*13+Math.sin(time*1.7+i)*2;ink([[x+46,112],[x+46,y]],1,'#ccbc92');memoryCard(x,y,94,74,i);rect(x+39,y-6,15,12,'#b2a17e',i);}
    ink([[251,263],[1012,263]],1,'#a0aaa0');for(let i=0;i<7;i++)rect(255+i*103,281,77,7,i%2?'#b28c71':'#9db2a6',i,false);
  }else if(activeScene===8){
    wash([[207,88],[1061,88],[1061,493],[207,493]],'#435a64',32);clock(423,65,10);clock(854,65,48);
    for(let i=0;i<4;i++)memoryCard(216+i*223,173,66,125,i);
    ink([[205,493],[1065,493]],6,'#b79a75');
  }else{
    // Painted proscenium and scalloped valance hold a richer screening space.
    rect(172,58,18,450,'#826c58',3);rect(1086,58,18,450,'#826c58',4);
    wash([[183,61],[1094,61],[1094,109],[965,93],[840,108],[702,91],[565,108],[435,93],[308,109],[183,94]],'#a57265',6);
    for(let i=0;i<8;i++)ellipse(224+i*118,91,4,4,'#e8c67c');
    memoryCard(16,47,130,68,1);memoryCard(1133,49,126,68,2);
  }
  // Low front-row silhouettes frame the floor without hiding feet or captions.
  for(let x of [-32,1196]){rect(x,553,115,69,'#3c4c60',12);ink([[x+10,570],[x+104,570]],2,'#65717b');rect(x-8,610,132,18,'#293b4e',13);}
  // Dust is carried by the projector beam, not a full-frame random overlay.
  for(let i=0;i<17;i++){let x=230+rand(i+33)*760,y=140+rand(i+4)*330+Math.sin(time*.6+i)*6;c.save();c.globalAlpha=.18;ellipse(x,y,1+rand(i)*2,1+rand(i)*2,'#ffe4a2');c.restore();}
}
function impact(x,y,u,at=.5,color=P.gold){
  let a=clamp((u-at)/.18);if(u<at||a>=1)return;c.save();c.globalAlpha=1-a;
  for(let i=0;i<9;i++){let q=i*Math.PI*2/9,r=18+a*62;ink([[x+Math.cos(q)*r,y+Math.sin(q)*r],[x+Math.cos(q)*(r+13),y+Math.sin(q)*(r+13)]],3,color);}c.restore();
}
function curtains(open){
  let edge=640-500*open;
  wash([[0,0],[edge,0],[edge-25,170],[edge+24,337],[edge-18,600],[0,650]],'#4c566d',82);
  wash([[1280,0],[1280-edge,0],[1280-edge+23,190],[1280-edge-16,370],[1280-edge+8,600],[1280,650]],'#596278',83);
  for(let i=0;i<7;i++){let x=edge*(i+.4)/7;ink([[x,3],[x-12,205],[x+10,397],[x-4,604]],1.4,'#374355');ink([[1280-x,3],[1292-x,205],[1270-x,397],[1284-x,604]],1.4,'#43516b')}
  wash([[0,0],[1280,0],[1280,42],[0,48]],'#343e55',92);
}
function spool(x,y,r=65,angle=0,color='#938a74'){
  ellipse(x,y,r,r,color,P.ink,2);ellipse(x,y,r-6,r-6,null,'#b8ac90',1.4);
  for(let i=0;i<5;i++){let a=angle+i*Math.PI*2/5;ellipse(x+Math.cos(a)*r*.53,y+Math.sin(a)*r*.53,r*.18,r*.18,'#e7ddc6',P.ink,1)}
  ellipse(x,y,6,6,P.ink);
}
function projector(x=170,y=454,turn=0,light=0){
  if(light)beam(x+122,y+28,light,1010,200);
  rect(x-28,y+38,32,154,'#77796d',94);rect(x+71,y+38,25,154,'#77796d',95);
  rect(x-46,y+168,175,16,'#605f57',96);
  rect(x,y,121,73,'#7e8c86',39);rect(x+106,y+15,38,36,'#3d5356',29);
  spool(x+23,y-27,40,turn);spool(x+92,y-33,46,-turn);
  ink([[x+52,y+40],[x+71+Math.cos(turn)*21,y+40+Math.sin(turn)*21]],5);
  ellipse(x+71+Math.cos(turn)*21,y+40+Math.sin(turn)*21,7,7,P.orange,P.ink);
}
function table(){rect(201,452,877,24,'#9c8062',38);rect(244,478,28,150,'#977c60',61);rect(1008,478,27,150,'#977c60',64);ink([[211,457],[550,463],[1068,458]],1,'#c7ae86')}
function film(points,color='#544d4e',width=28){
  ink(points,width,color);
  for(let i=0;i<points.length-1;i++){let [a,b]=[points[i],points[i+1]],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let d=0;d<len;d+=17){let u=d/len,x=mix(a[0],b[0],u),y=mix(a[1],b[1],u);ellipse(x,y,2.2,2.2,'#ebddbb')}
  }
}
function box(x,y,closed=0){wash([[x,y],[x+130,y+4],[x+142,y+77],[x-8,y+72]],'#b49b78',3);ink([[x,y],[x-8,y+72],[x+142,y+77],[x+130,y+4],[x,y]],2);poly([[x-8,y+2],[x+125,y],[x+151,y-45*(1-closed)],[x+14,y-49*(1-closed)]],'#d0b68c',P.ink,2)}
function character(x,y,opt={}){
  const {s=1,rot=0,emotion='neutral',color=P.orange,walk=0,arms='down',fade=0,alpha=1,squash=0,look=0,companion=false,handL=null,handR=null}=opt;
  c.save();c.globalAlpha=alpha;
  ellipse(x,y+12*s,103*s,13*s,'#34333a22');
  c.translate(x,y-26*s);c.rotate(rot);c.scale(s*(1+squash),s*(1-squash));
  // Four separate short legs retain the source mascot's proportions.
  for(let i=0;i<4;i++){let dx=-72+i*46,step=Math.sin(walk+i*2.1)*8;
    wash([[dx-7,-4],[dx+9,-4],[dx+10+step*.22,28+step],[dx-5+step*.22,28+step]],color,62+i);
    ink([[dx-7,-4],[dx-5+step*.22,28+step],[dx+10+step*.22,28+step],[dx+9,-4]],2.8);
  }
  let L=[-121,-35],R=[121,-35];
  if(arms==='up'){L=[-115,-139];R=[115,-139]}
  if(arms==='reach'){L=[-104,-105];R=[132,-108]}
  if(arms==='hug'){L=[-38,-48];R=[38,-48]}
  if(arms==='pull'){L=[-109,-149];R=[112,-149]}
  if(arms==='offer'){L=[-97,-56];R=[137,-66]}
  if(arms==='chest'){L=[-114,-36];R=[16,-56]}
  if(arms==='hold'){L=[-109,-44];R=[127,-51]}
  if(arms==='wave'){L=[-117,-32];R=[112+Math.sin(time*5)*9,-137]}
  if(handL)L=handL;if(handR)R=handR;
  function arm(sign,end){ink([[sign*99,-72],[sign*110,-65],end],14,P.ink);ink([[sign*99,-72],[sign*110,-65],end],9,color)}
  arm(-1,L);arm(1,R);
  const body=[[-100,-125],[-34,-127],[31,-126],[100,-124],[99,-5],[30,-3],[-40,-5],[-99,-4]];
  wash(body,color,13);ink(body.concat([body[0]]),3.1);
  // Subtle dry-brush pigment band plus recognisable short top hatch marks.
  c.save();c.globalAlpha=.16;wash([[-97,-61],[98,-65],[98,-10],[-98,-10]],'#964f43',43);c.restore();
  for(let i=0;i<6;i++)ink([[-83+i*32,-125],[-82+i*32,-113+rand(i)*6]],1.3,'#6b4940');
  const blink=Math.sin(time*1.9)>.995;
  c.fillStyle=P.ink;
  if(emotion==='joy'||emotion==='closed'||blink){
    ink([[-59,-77],[-47,-84],[-34,-77]],3);ink([[33,-77],[47,-84],[60,-77]],3);
  } else if(emotion==='sad'||emotion==='worried'){
    poly([[-58+look,-88],[-35+look,-80],[-35+look,-62],[-58+look,-62]],P.ink,null);
    poly([[34+look,-80],[58+look,-88],[58+look,-62],[34+look,-62]],P.ink,null);
    ellipse(-48+look,-75,3,4,'#f8efda');ellipse(45+look,-75,3,4,'#f8efda');
  } else {
    rect(-56+look,-88,19,29,P.ink,3,false);rect(36+look,-88,19,29,P.ink,6,false);
    ellipse(-48+look,-80,3,4,P.paper);ellipse(44+look,-80,3,4,P.paper);
  }
  if(emotion==='surprise')ellipse(0,-40,8,11,P.ink);
  else if(emotion==='sad'||emotion==='worried')ink([[-12,-34],[0,-40],[12,-34]],3);
  else if(emotion==='joy') {c.beginPath();c.arc(0,-48,14,0,Math.PI);c.strokeStyle=P.ink;c.lineWidth=3;c.stroke()}
  else ink([[-10,-41],[0,-39],[10,-41]],2.5);
  if(emotion==='shy'||emotion==='joy'){ellipse(-70,-45,15,6,'#c6605a66');ellipse(71,-45,15,6,'#c6605a66')}
  if(companion){wash([[-105,-25],[102,-24],[105,-7],[-103,-8]],'#d6c28c',83);wash([[63,-18],[91,-13],[117,18],[97,26]],'#d6c28c',84);ink([[64,-18],[97,26],[117,18],[91,-13]],1.6)}
  // Hands crossing the torso are foreground layers, so empty embraces and self-touch read.
  if(arms==='hug'||arms==='chest'){arm(-1,L);arm(1,R)}
  c.restore();
}
function flower(x,y,r,open=1,fade=0){
  c.save();c.translate(x,y);c.scale(open,open);
  for(let i=0;i<12;i++){let a=i*Math.PI/6, rr=r*(1-fade*.4);c.save();c.rotate(a);wash([[0,0],[rr*.25,-rr*.2],[rr*.9,-rr*.28],[rr,-rr*.06],[rr*.83,rr*.24],[rr*.23,rr*.2]],i%3===0?'#d5947e':i%3===1?'#e9c46f':'#e3b998',i*9+3);ink([[8,0],[rr*.5,-2],[rr*.87,2]],.9,'#a56e62');c.restore()}
  ellipse(0,0,r*.16,r*.16,'#a17b51',P.ink,1.2);
  for(let i=0;i<22;i++)ellipse(Math.cos(i*2.4)*rand(i)*r*.14,Math.sin(i*2.4)*rand(i+9)*r*.14,1.7,1.7,'#e9d5a2');
  c.restore();
}
function paperPetals(u,seed=0){
  for(let i=0;i<22;i++){let v=clamp(u*1.7-rand(i+seed)*.5),x=640+Math.cos(i*2.3)*(70+v*360),y=240+v*350+Math.sin(i*4.4+v*4)*60;
    c.save();c.globalAlpha=1-v; c.translate(x,y);c.rotate(i+v*4);wash([[-12,-4],[7,-7],[16,3],[0,9]],i%2?'#d5b77e':'#ba8d87',i);c.restore()}
}
function stool(x,y){ellipse(x,y,56,13,'#8d7d69',P.ink,2);ink([[x-37,y],[x-43,y+102]],8,'#796858');ink([[x+37,y],[x+43,y+102]],8,'#796858');ink([[x-40,y+70],[x+40,y+70]],4,'#796858')}
function scene1(u){
  let o=ramp(u,.08,.72);room(1-o);projector(100,455,0,o*.3);curtains(o);
  let x1=mix(515,410,o),x2=mix(765,870,o),yy=556+Math.sin(o*Math.PI)*20;
  ink([[x1-58,0],[x1-58,yy-125]],3,'#ac9872');ink([[x2+58,0],[x2+58,yy-125]],3,'#ac9872');
  character(x1,yy,{s:.83,rot:-Math.sin(o*Math.PI)*.15,emotion:o>.85?'joy':'worried',arms:o<.85?'pull':'down',squash:Math.sin(o*Math.PI)*.04});
  character(x2,yy,{s:.83,color:P.teal,companion:true,rot:Math.sin(o*Math.PI)*.15,emotion:o>.85?'joy':'neutral',arms:o<.85?'pull':'down'});
  if(o>.3){c.save();c.globalAlpha=(o-.3)*.4;wash([[74,220],[126,220],[510,575],[160,575]],'#ffe1a0',1);c.restore()}
}
function scene2(u){
  room(0);
  let p=ramp(u,.15,.65);
  character(492,470,{s:1.03,emotion:p>.7?'joy':'shy',arms:'offer',handR:[137,-8]});
  character(790,470,{s:.94,color:P.teal,companion:true,emotion:'joy',arms:'offer',handL:[-97,-10]});
  table();spool(964,397,67,u*2);
  film([[360,435],[548,434],[724,429],[906,416]],'#5d615a',51);
  for(let i=0;i<5;i++){let x=365+i*103;rect(x,411,78,38,['#d2ac77','#a7b6a4','#c58d7c'][i%3],i);ink([[x+27,421],[x+32,427],[x+38,421]],1.5);ellipse(x+21,420,2,2,P.ink);ellipse(x+46,420,2,2,P.ink)}
  // A separate film patch travels with the delivering hand, then stays attached.
  rect(mix(666,614,p),mix(430,419,p),69,28,'#e3bb73',7);
  if(p>.8)ink([[623,426],[637,439],[665,421]],2.3,'#ead9ae');
  impact(646,426,u,.62);
}
function scene3(u){
  room(.1);
  const lift=ramp(u,.06,.35),fly=ramp(u,.4,.88),p=fly,fall=fly;
  character(440,470,{s:1.06,emotion:fly>.8?'closed':'worried',arms:'offer',handR:[137,-8-lift*49]});
  character(740,470,{s:.93,color:P.teal,companion:true,emotion:'closed',arms:'offer',rot:.03});
  table();film([[302,435],[543,435],[824,435]],'#575f59',38);
  rect(553,400,102,54,'#ded3b4',8);
  // A torn, visibly ink-stained frame is lifted and then drops into the paper basket.
  c.save();c.translate(mix(608,1009,fly),432-lift*52-Math.sin(fly*Math.PI)*104+fall*117);c.rotate(p*1.4);rect(-27,-18,65,36,'#3b414c',5);ink([[-22,-12],[-7,12],[17,-12],[28,10]],4,'#222d3c');c.restore();
  wash([[960,488],[1076,488],[1054,583],[977,581]],'#b6a37f',61);ink([[960,488],[977,581],[1054,583],[1076,488]],2);
  for(let i=0;i<5;i++)ink([[975+i*19,496],[985+i*15,577]],1.5,'#877d64');
  impact(1015,502,u,.83,'#809a9b');
}
function scene4(u){
  room(0);beam(128,230,.45,1000,350);
  let lean=ramp(u,.05,.4),handoff=ramp(u,.36,.75);
  character(470,542,{s:1.5,emotion:handoff>.6?'shy':'surprise',arms:handoff>.3?'hug':'down',rot:.02});
  character(825-42*lean,528,{s:1.27,color:P.teal,companion:true,emotion:'closed',arms:'offer',rot:-.1*lean});
  c.save();c.translate(mix(654,508,handoff),mix(423,448,handoff));c.rotate(-.15);flower(0,0,27,.65);film([[-11,25],[-26,64],[3,82]],'#d8b46d',10);c.restore();
  if(u<.45)for(let i=0;i<3;i++){let x=655+i*12;ink([[x,343],[x+6,348],[x,353]],1.3,'#9b7864')}
}
function scene5(u){
  room(0);let bloom=ramp(u,.12,.7),crank=u*14;
  projector(150,442,crank,bloom);
  character(350,567,{s:.96,arms:u<.5?'offer':'up',handL:u<.5?[(221+Math.cos(crank)*21-350)/.96,(482+Math.sin(crank)*21-542)/.96]:null,emotion:u<.3?'neutral':'joy',squash:Math.sin(u*14)*.018});
  character(1050,566,{s:.85,color:P.teal,companion:true,emotion:'joy',arms:bloom>.6?'up':'down',rot:.06});
  flower(760,261,230,bloom*.95+.02);
  if(bloom>.7)for(let i=0;i<10;i++){let a=i*.63;ink([[760+Math.cos(a)*250,261+Math.sin(a)*250],[760+Math.cos(a)*265,261+Math.sin(a)*265]],1.2,'#d5b16c')}
  c.save();c.globalAlpha=.15*bloom;for(let j=0;j<3;j++)ellipse(760,261,250+j*26+Math.sin(u*10)*6,250+j*26+Math.sin(u*10)*6,null,'#b97747',2);c.restore();
  impact(760,261,u,.65);if(u>.48&&u<.9)paperPetals((u-.48)*2,31);
}
function scene6(u){
  let gone=ramp(u,.16,.82);room(gone*.8);projector(145,452,2,1-gone*.8);
  c.save();c.globalAlpha=1-gone;flower(758,253,223,1,gone);c.restore();
  paperPetals(gone,4);
  if(gone>.55){c.save();c.globalAlpha=(gone-.55)*1.5;rect(626,149,259,211,'#a4a6a1',4);for(let i=0;i<8;i++)rect(635+i*31,150,10,8,'#d6d1bc',3,false);c.restore()}
  character(435,565,{s:1,arms:'reach',emotion:gone>.4?'surprise':'joy',look:8});
  character(1045,564,{s:.9,color:P.teal,companion:true,emotion:'closed',alpha:1-gone*.95});
}
function scene7(u){
  room(.85);let reach=ramp(u,.06,.33),chase=ramp(u,.4,.7),snare=ramp(u,.68,.92);
  projector(88,453,0,.35);let x=485+chase*250;
  film([[185,536],[340,573],[500,560],[x-35,594],[x+55,593],[x+87,558],[x-28,553]],'#756d68',15);
  if(snare>0){ellipse(x,573,87,20,null,'#514c50',13);ellipse(x+10,548,82,20,null,'#797063',9)}
  c.save();c.globalAlpha=(1-reach)*(1-chase);character(640,541,{s:.85,color:'#c4c0ad',companion:true,alpha:.8});c.restore();
  character(x,562+snare*13,{s:1.04,rot:mix(.13,-.19,snare),arms:snare>.4?'reach':reach>.5?'hug':'reach',emotion:snare>.3?'sad':'surprise',walk:chase*16,squash:snare*.04});
  if(reach>.5&&chase<.3)paperPetals((reach-.5)*1.5,77);
}
function door(x,open,side){
  rect(x-7,100,214,441,'#625e58',4);rect(x+5,112,189,424,'#323e50',6);
  let w=182*(1-open);
  wash([[x+8,114],[x+8+w,114+open*30],[x+8+w,531-open*18],[x+8,532]],side?'#8a9b99':'#b19a79',8);
  ink([[x+8,114],[x+8+w,114+open*30],[x+8+w,531-open*18],[x+8,532]],2);
  ellipse(x+w-7,333,4,4,'#e1c18b');
}
function scene8(u){
  room(.5);let l=Math.sin(clamp(u/.58)*Math.PI),r=Math.sin(clamp((u-.4)/.6)*Math.PI);
  door(319,l,0);door(749,r,1);
  character(287+u*129,570,{s:.85,arms:'offer',emotion:'worried',look:8,walk:u*10});
  character(851-u*51,524,{s:.65,color:P.teal,companion:true,emotion:'sad',arms:'offer',alpha:clamp(r*1.5)});
  // The dividing jamb always remains between reaching hands.
  wash([[629,78],[660,78],[660,563],[629,563]],'#8e8779',91);ink([[629,79],[629,562]],3);
}
function scene9(u){
  room(.5);let push=ramp(u,.05,.47),turn=ramp(u,.5,.85),bx=799+push*130;
  let cx=478-turn*49,rot=-turn*.19,s=1.24;
  character(cx,490,{s,emotion:turn>.35?'sad':'closed',arms:'offer',handR:[137,-15],rot});
  table();
  if(u<.3)spool(bx+63,450,28,u);
  box(bx,426,ramp(u,.1,.44));
  let hx=cx+s*(137*Math.cos(rot)+15*Math.sin(rot)),hy=490-26*s+s*(137*Math.sin(rot)-15*Math.cos(rot));
  film([[bx+4,439],[bx-100,439],[hx,hy]],'#665c59',13);
  // The held end remains touching the hand after the body turns away.
  ellipse(hx,hy,5,6,'#d59c75',P.ink,1);
}
function scene10(u){
  room(.82);let release=ramp(u,.05,.23),notice=ramp(u,.23,.5),light=ramp(u,.56,.85);
  stool(1004,506);box(921,547,1);
  film([[933,580],[781,600],[660,601],[603,578]],'#73696a',11);
  projector(158,452,0,0);
  // The lamp's warm pool moves from the empty chair toward Claude.
  c.save();c.globalAlpha=.35+light*.4;
  const spotX=mix(980,641,light);let g=c.createRadialGradient(spotX,407,8,spotX,407,260);g.addColorStop(0,'#ffe3a285');g.addColorStop(1,'#ffe3a200');c.fillStyle=g;c.fillRect(270,110,940,505);c.restore();
  beam(300,480,.25+light*.55,mix(1000,710,light),90);
  character(619,566,{s:1.28,emotion:light>.6?'shy':notice>.5?'sad':'closed',arms:release<.6?'offer':'chest',rot:mix(-.1,.03,light),squash:notice*.016});
  // The warm spotlight and hand on chest carry self-recognition without a body patch.
}
const painters=[scene1,scene2,scene3,scene4,scene5,scene6,scene7,scene8,scene9,scene10];
function subtitle(scene,frame){
  const text=scene.lyric, y=649;
  wash([[153,y-18],[1129,y-20],[1140,y+49],[141,y+48]],'#f2e7d0',350);
  c.save();c.globalAlpha=.35;ink([[169,y+46],[1114,y+45]],.8,'#9e8a6b');c.restore();
  c.font='36px KaiTi, STKaiti, serif';c.textAlign='left';c.textBaseline='middle';
  const widths=[...text].map(ch=>c.measureText(ch).width),total=widths.reduce((a,b)=>a+b,0)+7*(text.length-1);
  let x=(W-total)/2;const now=frame/24;
  const chars=window.MVCHARS.filter(r=>r.scene===scene.id);
  for(let i=0;i<text.length;i++){
    // Caption appearance follows scene; gold highlighting is machine-estimated only.
    let active=chars[i]&&chars[i].probability>=.5&&!chars[i].zero_or_shared_token&&now>=chars[i].video_start&&now<chars[i].video_end;
    c.fillStyle=active?'#ad7438':P.ink;c.fillText(text[i],x,y+14);x+=widths[i]+7;
  }
}
window.renderFrame=function(frame,{lyrics=true}={}){
  frame=Math.max(0,Math.min(window.MVPLAN.frames-1,Math.floor(frame)));time=frame/24;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.lineCap='round';
  const scene=window.MVPLAN.scenes.find(s=>frame>=s.start&&frame<s.end),u=(frame-scene.start)/(scene.end-scene.start-1);
  activeScene=scene.id;
  // A small optical push follows object events; subtitles stay in a fixed reading plane.
  let push=[2,3,4].includes(scene.id)?.025*Math.sin(u*Math.PI):scene.id===5?.04*ramp(u,.2,.75):scene.id===7?.025*ramp(u,.4,.8):0;
  c.save();c.translate(640,355);c.scale(1+push,1+push);c.translate(-640,-355);
  painters[scene.id-1](u);
  c.restore();
  // Brief physical film-leader wipe at selected narrative turns, never over the lyric strip.
  const local=frame-scene.start;
  if([4,6,8,10].includes(scene.id)&&local<6){
    let p=local/6,x=-310+p*1650;c.save();c.beginPath();c.rect(0,0,W,623);c.clip();c.translate(x,0);c.rotate(-.08);
    rect(0,-30,290,720,scene.id===6?'#8b6370':'#bc9b63',19);
    for(let j=0;j<15;j++){rect(11,j*49,18,24,'#ead8b5',4,false);rect(260,j*49,18,24,'#ead8b5',4,false);}c.restore();
  }
  // A fixed paper sheet, not a fresh random texture each frame.
  c.save();c.globalCompositeOperation='multiply';c.drawImage(grain,0,0);c.restore();
  if(lyrics)subtitle(scene,frame);
  return {frame,time,sourceTime:window.MVPLAN.sourceIn+time,scene:scene.id,lyric:scene.lyric};
};
window.renderFrame(0);
