import React from 'react';

export const C = {ink:'#11110f', paper:'#f4f0e7', blue:'#1748ff', orange:'#d77d58', yellow:'#ffe24a', pink:'#ff94c3', red:'#f15747'};
export const mono = 'Consolas, "Courier New", monospace';
export const heavy = '"Microsoft YaHei", "SimHei", sans-serif';

export const Claude = ({width=240, pose='idle', blush=false,frame=0}: {width?:number; pose?:string; blush?:boolean;frame?:number}) => <svg width={width} height={width*0.75} viewBox="0 0 160 120" shapeRendering="crispEdges" aria-label="橙色 Claude Code 像素角色" style={{overflow:'visible'}}>
  <g fill={C.orange}>
    <rect x="20" y="12" width="120" height="80"/>
    {[28,48,102,122].map((x,i)=><rect key={x} x={x} y={92+(pose==='run'?(Math.floor(frame/5+i)%2?-6:4):0)} width="10" height="20"/>)}
    <rect x={pose==='hug'?12:0} y={pose==='reach'?4:pose==='hug'?58:24} width="20" height="20"/>
    <rect x={pose==='hug'?128:140} y={pose==='reach'?4:pose==='hug'?58:pose==='wave'?(Math.floor(frame/8)%2?0:12):24} width="20" height="20"/>
  </g>
  {pose==='happy' || pose==='wave' ? <g fill={C.ink}><path d="M39 37H45V31H53V37H59V44H39Z"/><path d="M101 37H107V31H115V37H121V44H101Z"/></g> : <g fill={C.ink}><rect x="40" y={pose==='sleepy'?44:26} width="16" height={pose==='sleepy'?6:pose==='shy'?20:30}/><rect x="104" y={pose==='sleepy'?44:26} width="16" height={pose==='sleepy'?6:pose==='shy'?20:30}/></g>}
  {blush && <g fill={C.pink}><rect x="27" y="57" width="24" height="9"/><rect x="109" y="57" width="24" height="9"/></g>}
</svg>;

export const Heart = ({size=64,color=C.pink}: {size?:number;color?:string}) => <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges"><path d="M2 1H5V2H7V1H10V2H11V6H10V7H9V8H8V9H7V10H5V9H4V8H3V7H2V6H1V2H2Z" fill={color}/></svg>;

export const Sun = ({size=220}: {size?:number}) => <svg width={size} height={size} viewBox="0 0 128 128" shapeRendering="crispEdges"><g fill={C.yellow}><path d="M48 24H80V32H96V48H104V80H96V96H80V104H48V96H32V80H24V48H32V32H48Z"/><path d="M58 0H70V16H58ZM58 112H70V128H58ZM0 58H16V70H0ZM112 58H128V70H112ZM16 16H28V28H16ZM100 16H112V28H100ZM16 100H28V112H16ZM100 100H112V112H100Z"/></g><g fill={C.ink}><rect x="46" y="52" width="8" height="12"/><rect x="74" y="52" width="8" height="12"/><path d="M52 74H76V80H52Z"/></g></svg>;

export const Envelope = ({width=220,wings=false}: {width?:number;wings?:boolean}) => <svg width={width} height={width*0.7} viewBox="0 0 200 140" shapeRendering="crispEdges">
  {wings && <g fill={C.paper} stroke={C.ink} strokeWidth="4"><path d="M30 60L0 35V65L30 87Z"/><path d="M170 60L200 35V65L170 87Z"/></g>}
  <rect x="25" y="36" width="150" height="88" fill={C.paper} stroke={C.ink} strokeWidth="5"/><path d="M27 38L100 86L173 38M27 122L74 78M173 122L126 78" fill="none" stroke={C.ink} strokeWidth="4"/><path d="M88 67H98V72H103V67H113V82H108V87H103V92H98V87H93V82H88Z" fill={C.red}/>
</svg>;

export const Small = ({children,style={}}: {children:React.ReactNode;style?:React.CSSProperties}) => <div style={{fontFamily:mono,fontSize:20,letterSpacing:1,...style}}>{children}</div>;

export const Window = ({title,children,style={}}: {title:string;children:React.ReactNode;style?:React.CSSProperties}) => <div style={{border:`4px solid ${C.ink}`,boxShadow:`10px 10px 0 ${C.ink}`,background:C.paper,color:C.ink,...style}}>
  <div style={{height:42,background:C.blue,color:C.paper,padding:'6px 14px',fontFamily:mono,fontSize:20,display:'flex',alignItems:'center',justifyContent:'space-between'}}><span>{title}</span><span>─ □ ×</span></div>
  {children}
</div>;

export const Ground = ({children,bg=C.paper,color=C.ink}: {children:React.ReactNode;bg?:string;color?:string}) => <div style={{position:'absolute',inset:0,background:bg,color,overflow:'hidden',fontFamily:heavy}}>
  <svg width="1280" height="720" style={{position:'absolute',inset:0,opacity:0.07,pointerEvents:'none'}}><defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="2" height="2" fill={color}/></pattern></defs><rect width="1280" height="720" fill="url(#dots)"/></svg>
  {children}
</div>;

export const Position = ({x,y,children,style={}}: {x:number;y:number;children:React.ReactNode;style?:React.CSSProperties}) => <div style={{position:'absolute',left:x,top:y,...style}}>{children}</div>;
