import React from 'react';
import {MotionContext,Kinetic,clamp,pop} from './Motion';
import {C,Claude,Envelope,Ground,Heart,Position,Small,Sun,Window,heavy} from './Art';
import timeline from './timeline.json';
export type Scene=typeof timeline.scenes[number];
type Props={scene:Scene;globalFrame:number;frame:number;moving?:boolean};
const p=(f:number,a:number,b:number)=>clamp((f-a)/(b-a));
const out=(n:number)=>1-(1-n)**3;
const At=({x,y,s=1,r=0,children}:{x:number;y:number;s?:number;r?:number;children:React.ReactNode})=><Position x={Math.round(x)} y={Math.round(y)} style={{transform:`rotate(${r}deg) scale(${s})`,transformOrigin:'50% 50%'}}>{children}</Position>;
const Big=({children,size=110,color=C.ink,shadow=C.orange}:{children:React.ReactNode;size?:number;color?:string;shadow?:string})=><div style={{fontFamily:heavy,fontWeight:900,fontSize:size,lineHeight:1.12,letterSpacing:-4,whiteSpace:'nowrap',color,textShadow:`4px 4px 0 ${shadow},8px 8px 0 ${shadow}`}}><Kinetic>{children}</Kinetic></div>;
const Label=({text,color=C.ink}:{text:string;color?:string})=><Position x={48} y={90}><Small style={{color,fontSize:18}}>{text}</Small></Position>;
const Floor=({color=C.ink,y=647}:{color?:string;y?:number})=><div style={{position:'absolute',left:0,right:0,top:y,height:9,background:color}}/>;
const Actor=({x,y,f,pose='idle',width=300,r=0,blush=false}:{x:number;y:number;f:number;pose?:string;width?:number;r?:number;blush?:boolean})=><At x={x} y={y} r={r}><Claude width={width} pose={pose} frame={f} blush={blush}/></At>;
const Burst=({f,at,x,y,color=C.pink,count=18}:{f:number;at:number;x:number;y:number;color?:string;count?:number})=>{const t=f-at;return <>{t>=0&&t<100&&Array.from({length:count},(_,i)=>{const a=i/count*Math.PI*2;return <div key={i} style={{position:'absolute',left:x+Math.cos(a)*t*(2+i%3),top:y+Math.sin(a)*t*3+t*t*.018,width:10+i%3*4,height:12,background:color,opacity:1-clamp((t-60)/40),transform:`rotate(${i*41+t*4}deg)`}}/>;})}</>;};
const Card=({heart=true,stamp=false,width=280}:{heart?:boolean;stamp?:boolean;width?:number})=><div style={{width,height:width*.6,background:C.paper,border:`5px solid ${C.ink}`,boxShadow:`8px 8px 0 ${C.ink}`,position:'relative'}}><div style={{position:'absolute',left:'56%',top:12,bottom:12,width:3,background:C.ink}}/>{heart&&<Position x={18} y={22}><Heart size={width*.28} color={C.red}/></Position>}<Position x={width*.64} y={width*.25}><div style={{width:width*.25,borderTop:`4px solid ${C.ink}`,borderBottom:`4px solid ${C.ink}`,height:25}}/></Position>{stamp&&<div style={{position:'absolute',right:12,top:8,border:`4px dotted ${C.red}`,padding:3,rotate:'12deg'}}><Heart size={30} color={C.red}/></div>}</div>;
const Postbox=({sent=false}:{sent?:boolean})=><svg width="270" height="340" viewBox="0 0 270 340" shapeRendering="crispEdges"><path d="M20 32H190V52H210V250H20Z" fill={C.red} stroke={C.ink} strokeWidth="7"/><rect x="40" y="82" width="150" height="30" fill={C.ink}/><path d="M65 255H165V330H65" fill={C.ink}/><rect x="210" y={sent?0:74} width="15" height="85" fill={C.ink}/><rect x="225" y={sent?0:74} width="40" height="35" fill={C.yellow}/><text x="112" y="194" fontSize="34" fontFamily="Consolas" textAnchor="middle" fill={C.paper}>POST</text></svg>;

const Boot=({frame:f}:Props)=><Ground bg={C.ink} color={C.paper}>
 <Label text="SUN SERVICE / MANUAL START" color={C.paper}/><At x={58} y={157}><Big size={79} color={C.paper} shadow={C.ink}>把想念发送给你</Big></At>
 <svg width="1280" height="720" style={{position:'absolute'}}><path d="M470 510H760V330H930" stroke={f>48?C.yellow:'#55534c'} strokeWidth="12" fill="none" strokeDasharray={f>48?'0':'18 10'}/></svg>
 <Actor x={100+out(p(f,0,32))*80} y={390} f={f} width={290} pose={f<32?'run':f<55?'reach':'happy'}/>
 <At x={470} y={380}><div style={{width:130,height:200,border:`6px solid ${C.paper}`,background:'#33332e'}}><div style={{width:20,height:100,background:C.paper,position:'absolute',left:60,top:24,rotate:`${-30+p(f,35,50)*65}deg`,transformOrigin:'50% 100%'}}/><Small style={{position:'absolute',bottom:8,left:22,color:C.yellow}}>{f>50?'ON':'OFF'}</Small></div></At>
 <At x={866} y={180} s={f>50?pop(f,50):.75}><div style={{filter:f<50?'grayscale(1) brightness(.35)':undefined}}><Sun size={270}/></div></At><Burst f={f} at={50} x={990} y={310} color={C.yellow}/><Floor color="#55534c"/>
</Ground>;

const Sunshine=({frame:f}:Props)=>{const lift=out(p(f,12,112)),send=p(f,145,220);return <Ground bg={f<112?C.ink:C.paper} color={f<112?C.paper:C.ink}>
 {Array.from({length:8},(_,i)=><div key={i} style={{position:'absolute',left:i*160,top:720-out(p(f,92+i*4,120+i*4))*650,width:160,height:720,background:i%2?C.yellow:C.paper}}/>)}
 <Label text="01 / 把想念变成一直亮着的太阳" color={f<112?C.paper:C.ink}/>
 <At x={48} y={145}><Big size={64} color={f<112?C.paper:C.ink} shadow={f<112?C.ink:C.paper}>我要送你</Big></At>
 <At x={45} y={244} s={.8+.2*lift}><Big size={155} color={f<112?C.paper:C.ink} shadow={C.yellow}>日不落</Big></At>
 <At x={70} y={470}><Big size={82} color={C.blue} shadow={C.paper}>的想念</Big></At>
 <Actor x={755} y={432-Math.sin(p(f,10,110)*Math.PI)*30} f={f} width={330} pose={f<115?'reach':'wave'}/>
 <At x={795} y={365-lift*240} r={f<112?-8+lift*8:0}><Sun size={250}/></At>
 {Array.from({length:4},(_,i)=><At key={i} x={870-send*(430+i*70)} y={245-send*(20-i*45)} s={pop(f,145+i*12)}><Heart size={48} color={i%2?C.red:C.pink}/></At>)}
 <Burst f={f} at={112} x={920} y={240} color={C.yellow}/><Floor/><At x={780} y={665}><Small>{f<112?'LIFTING THE SUN...':f<150?'SUN: ALWAYS ON':'THOUGHTS: SENDING ♥'}</Small></At>
 </Ground>;};

const Postcard=({frame:f}:Props)=>{const stamp=p(f,58,75),send=out(p(f,112,172));return <Ground>
 <Label text="02 / 亲手做一张明信片"/><At x={50} y={135}><Big size={74} shadow={C.paper}>寄出代表爱的</Big></At>
 <div style={{position:'absolute',left:0,top:570,width:780,height:140,background:C.blue,borderTop:`10px solid ${C.ink}`}}/>
 {f<175&&<At x={405+send*550} y={366+send*8} s={1-send*.76} r={-5+send*5}><Card width={340} heart={f>=28} stamp={f>=75}/></At>}
 <Actor x={72+out(p(f,95,165))*410} y={350} f={f} width={330} pose={f<100?'reach':f<166?'run':'wave'} blush/>
 {f<48&&<svg width="1280" height="720" style={{position:'absolute'}}><path d={`M390 406L${430+p(f,8,28)*50} ${430+Math.sin(f/4)*12}`} stroke={C.blue} strokeWidth="8"/><path d="M443 395L480 443" stroke={C.ink} strokeWidth="9"/></svg>}
 {f>=48&&f<110&&<At x={675} y={205+stamp*85-(f>75?out(p(f,75,100))*85:0)} r={-12}><div style={{width:68,height:80,background:C.red,border:`5px solid ${C.ink}`}}/><div style={{width:130,height:24,background:C.ink,marginLeft:-30}}/></At>}
 {f>=48&&f<110&&<svg width="1280" height="720" style={{position:'absolute'}}><path d="M400 388H468V267H710" fill="none" stroke={C.blue} strokeWidth="8"/><rect x="382" y="372" width="34" height="34" fill={f>=58?C.yellow:C.red} stroke={C.ink} strokeWidth="5"/></svg>}
 <At x={930} y={317}><Postbox sent={f>173}/></At><Burst f={f} at={75} x={603} y={425} color={C.red}/><Burst f={f} at={175} x={1035} y={390} color={C.yellow}/>
 <At x={770} y={165}><Big size={117} color={C.blue} shadow={C.yellow}>明信片</Big></At><At x={815} y={665}><Small>{f<28?'DRAW A HEART':f<75?'STAMPING...':f<172?'STAMPED → POST':'SENT ✓'}</Small></At>
 </Ground>;};

const Love=({frame:f}:Props)=>{const reply=out(p(f,80,150));return <Ground bg={C.paper}>
 <div style={{position:'absolute',inset:0,background:C.blue,clipPath:'polygon(55% 0,100% 0,100% 100%,43% 100%)'}}/>
 <Label text="03 / 发出去的喜欢，有了回音"/><At x={48} y={157}><Big size={66} shadow={C.paper}>我要送你</Big><Big size={100} shadow={C.yellow}>日不落的</Big><Big size={178} color={C.pink} shadow={C.ink}>爱恋</Big></At>
 <At x={775} y={122} s={pop(f,12)} r={-3}><Window title={f<80?'OUTBOX → YOU':'YOU → 1 NEW REPLY'} style={{width:370}}><div style={{height:165,padding:20,display:'flex',gap:16,alignItems:'center'}}>{[0,1,2].map(i=><div key={i} style={{opacity:pop(f,20+i*15)}}><Heart size={65} color={f<80?C.orange:C.red}/></div>)}</div></Window></At>
 <Actor x={780} y={416} f={f} width={340} pose={f<80?'idle':f<150?'reach':'hug'} blush={f>130}/>
 <At x={917-reply*20} y={205+reply*310} s={pop(f,80)} r={reply*12}><Heart size={110} color={C.red}/></At>
 <Burst f={f} at={150} x={950} y={530} color={C.pink}/><At x={788} y={665}><Small style={{color:C.paper}}>{f<80?'WAITING FOR YOU...':f<150?'A HEART IS COMING!':'RECEIVED / ♥ + ♥'}</Small></At>
 </Ground>;};

const Travel=({frame:f}:Props)=>{const run=p(f,20,190),x=80+run*740;return <Ground bg={C.blue} color={C.paper}>
 <Label text="04 / 心牵着心，一起出发" color={C.paper}/><At x={48} y={132}><Big size={92} color={C.paper} shadow={C.ink}>心牵着心</Big></At>
 <At x={765} y={120}><svg width="430" height="290" viewBox="0 0 430 290"><g transform={`translate(220,150) rotate(${-run*65})`}><circle r="125" fill={C.paper}/><path d="M-85-40H-25V-90H45V-40H95V25H45V90H-15V35H-85Z" fill={C.yellow}/><ellipse rx="55" ry="125" stroke={C.ink} strokeWidth="4" fill="none"/><path d="M-123 0H123" stroke={C.ink} strokeWidth="4"/></g></svg></At>
 <svg width="1280" height="720" style={{position:'absolute'}}><path d="M65 625H430V590H805V625H1190" stroke={C.paper} strokeWidth="7" fill="none" strokeDasharray="14 12"/>{[120,520,950].map((n,i)=><g key={i}><rect x={n} y="603" width="34" height="34" fill={x>n-40?C.yellow:C.blue} stroke={C.ink} strokeWidth="5"/></g>)}<path d={`M${x+230} 480L${x+340} 403`} stroke={C.pink} strokeWidth="7" strokeDasharray="12 5"/></svg>
 <At x={x+290} y={342+Math.sin(f/12)*12}><Heart size={100}/></At>
 <At x={x-35} y={545-Math.abs(Math.sin(f/5))*4}><div style={{width:65,height:65,background:C.yellow,border:`6px solid ${C.ink}`}}><div style={{position:'absolute',left:18,top:-20,width:25,height:20,border:`5px solid ${C.ink}`}}/></div></At>
 <Actor x={x} y={415-Math.abs(Math.sin(f/5))*10} f={f} width={280} pose={f<195?'run':'happy'}/>
 <At x={53} y={265}><Big size={80} color={C.yellow} shadow={C.ink}>把世界</Big></At><At x={65} y={405} s={pop(f,160)}><Big size={130} color={C.paper} shadow={C.ink}>走遍</Big></At>
 <At x={55} y={665}><Small>MAP / {Math.min(3,1+Math.floor(run*3))} STOPS TOGETHER</Small></At>
 </Ground>;};

const Party=({frame:f}:Props)=>{const jump=Math.sin(p(f,45,125)*Math.PI)*170,clear=out(p(f,116,170));return <Ground bg={C.yellow}>
 <div style={{position:'absolute',left:690,top:0,width:590,height:720,background:C.blue}}/><Label text="05 / 你一出现，就值得庆祝"/>
 <At x={48} y={140}><Big size={68} shadow={C.yellow}>你就是</Big><Big size={177} shadow={C.paper}>庆典</Big></At>
 <At x={770} y={140}><Big size={68} color={C.paper} shadow={C.blue}>你就是</Big></At><At x={788} y={247} s={pop(f,128)}><Big size={165} color={C.paper} shadow={C.ink}>晴天</Big></At>
 <At x={1050} y={451} s={.7+clear*.3}><Sun size={145}/></At>
 {[0,1].map(i=><At key={i} x={946+(i?1:-1)*clear*330} y={445-clear*120}><div style={{width:150,height:90,background:'#777b91',clipPath:'polygon(0 30%,20% 30%,20% 0,70% 0,70% 20%,100% 20%,100% 100%,0 100%)',opacity:1-clear}}/></At>)}
 <Actor x={515} y={425-jump} f={f} width={300} pose={f<45?'reach':'happy'} r={jump>0?-8:0}/>
 <div style={{position:'absolute',left:530,top:633,width:210,height:15,background:f>45?C.red:C.ink}}/>
 <At x={365} y={540} r={-25}><div style={{width:70,height:110,background:C.pink,border:`6px solid ${C.ink}`}}/></At><At x={830} y={540} r={25}><div style={{width:70,height:110,background:C.pink,border:`6px solid ${C.ink}`}}/></At>
 {[C.blue,C.red,C.pink,C.paper].map((color,i)=><React.Fragment key={color}><Burst f={f} at={45+i*3} x={400} y={545} color={color} count={12}/><Burst f={f} at={116+i*3} x={862} y={545} color={color} count={12}/></React.Fragment>)}<Floor/>
 </Ground>;};

const Awake=({frame:f}:Props)=>{const light=out(p(f,72,115)),lift=out(p(f,125,170));return <Ground bg={C.ink} color={C.paper}>
 <Label text="06 / 夜深了，也继续为你亮着" color={C.paper}/><At x={48} y={135}><Big size={122} color={C.paper} shadow={C.ink}>我的<span style={{color:C.pink}}>爱</span>未眠</Big></At>
 <At x={850} y={295}><svg width="260" height="260" viewBox="0 0 260 260"><circle cx="130" cy="130" r="115" fill={C.paper} stroke={C.blue} strokeWidth="12"/>{Array.from({length:12},(_,i)=><rect key={i} x="125" y="27" width="10" height="18" fill={C.ink} transform={`rotate(${i*30} 130 130)`}/>)}<g transform={`rotate(${Math.floor(f/4)*12} 130 130)`}><path d="M130 55V130H185" stroke={C.ink} strokeWidth="12" fill="none"/></g></svg></At>
 <div style={{position:'absolute',left:280,top:300,width:600,height:370,background:C.yellow,opacity:light*.16,clipPath:'polygon(45% 10%,65% 10%,100% 100%,0 100%)'}}/>
 <Actor x={145} y={415-lift*20} f={f} width={340} pose={f<72?'sleepy':f<125?'reach':'hug'} blush={f>115}/>
 <At x={490} y={480-lift*100}><div style={{width:150,height:160,border:`7px solid ${C.paper}`,background:light?C.yellow:'#33332e'}}><div style={{position:'absolute',left:44,top:-38,width:55,height:35,border:`7px solid ${C.paper}`}}/><At x={16} y={30} s={.5+light*.5}><Heart size={110} color={C.red}/></At></div></At>
 <At x={762} y={590} s={pop(f,130)}><Big size={52} color={C.yellow} shadow={C.ink}>我的爱未眠</Big></At><At x={55} y={669}><Small style={{color:C.pink}}>{f<72?'00:00 / STILL HERE':f<125?'KEEP THIS HEART ALIGHT':'03:00 / STILL HERE'}</Small></At>
 </Ground>;};

const Fly=({frame:f}:Props)=>{const launch=out(p(f,15,75)),orbit=p(f,75,160),settle=p(f,160,210);const ex=f<75?320+launch*380:f<160?700+Math.sin(orbit*Math.PI*2)*290:700-settle*40;const ey=f<75?420-launch*150:f<160?270-Math.sin(orbit*Math.PI)*130:270+settle*130;return <Ground>
 <Label text="07 / 让想念真的飞到你身边"/><At x={48} y={135}><Big size={104} shadow={C.yellow}>不落的想念</Big></At>
 <svg width="1280" height="720" style={{position:'absolute'}}><path d="M360 480Q620 70 1030 300T670 450" stroke={C.blue} strokeWidth="6" fill="none" strokeDasharray="12 12" opacity={p(f,20,100)}/></svg>
 <Actor x={140+settle*170} y={410} f={f} width={320} pose={f<75?'reach':f<160?'wave':'run'}/>
 <At x={ex} y={ey} r={f<75?-20:Math.sin(f/9)*12}><Envelope width={260}/><div style={{position:'absolute',left:-30,top:68,width:68,height:44,background:C.blue,clipPath:'polygon(0 0,100% 35%,100% 100%,0 75%)',transform:`rotate(${Math.floor(f/5)%2?-35:20}deg)`}}/><div style={{position:'absolute',right:-30,top:68,width:68,height:44,background:C.blue,clipPath:'polygon(0 35%,100% 0,100% 75%,0 100%)',transform:`rotate(${Math.floor(f/5)%2?35:-20}deg)`}}/></At>
 <Burst f={f} at={75} x={770} y={330} color={C.pink}/><At x={650} y={550}><Big size={77} color={C.blue} shadow={C.yellow}>飞在你身边</Big></At><Floor/>
 </Ground>;};

const Ending=({frame:f}:Props)=>{const land=out(p(f,0,65));return <Ground bg={C.blue} color={C.paper}>
 <Label text="08 / 送达。太阳继续亮着。" color={C.paper}/><At x={170} y={140}><Big size={150} color={C.paper} shadow={C.ink}>我的<span style={{color:C.pink}}>爱</span>未眠</Big></At>
 <At x={900} y={360}><Sun size={205}/></At><Actor x={430} y={384} f={f} width={365} pose={f<75?'reach':f<130?'hug':'wave'} blush/>
 <At x={840-land*280} y={305+land*174} s={.9-land*.25} r={-12+land*12}><Card heart stamp width={250}/></At>
 <At x={90} y={445} s={pop(f,78)} r={-12}><div style={{border:`9px solid ${C.yellow}`,padding:'10px 20px',fontFamily:heavy,fontWeight:900,fontSize:57,color:C.yellow}}>已送达 ♥</div></At>
 <Burst f={f} at={78} x={645} y={540} color={C.pink}/><Floor color={C.paper}/><At x={420} y={667}><Small>SUN: ALWAYS ON / LOVE: DELIVERED</Small></At>
 </Ground>;};

export const SceneView=(props:Props)=>{
 const components=[Boot,Sunshine,Postcard,Love,Travel,Party,Awake,Fly,Ending];const Component=components[props.scene.id];
 const f=Math.floor(props.frame/2)*2;
 return <MotionContext.Provider value={{...props,moving:!!props.moving}}><div style={{position:'absolute',inset:0,transform:props.moving&&f<6?`translateX(${f%4?4:-4}px) scale(1.025)`:undefined}}><Component {...props} frame={f}/>{props.scene.id>0&&props.scene.id<8&&Array.from({length:8},(_,i)=><div key={i} style={{position:'absolute',left:i*160,top:720-p(f,props.scene.duration-10+i,props.scene.duration-2+i)*720,width:160,height:720,background:props.scene.id===6?C.yellow:props.scene.id===5?C.ink:C.blue}}/>)}</div></MotionContext.Provider>;
};
