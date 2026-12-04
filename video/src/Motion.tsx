import React,{createContext,useContext} from 'react';
import timeline from './timeline.json';
export const MotionContext=createContext({frame:0,globalFrame:0,moving:false,scene:timeline.scenes[0]});
export const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const pop=(frame:number,at=0)=>{
 const t=frame-at;
 return t<0?0:t<4?0.75:t<8?1.09:t<12?0.97:1;
};
export const Kinetic=({children,offset=0}:{children:React.ReactNode;offset?:number})=>{
 const {scene,globalFrame,moving}=useContext(MotionContext);
 const plain=(nodes:React.ReactNode):string=>React.Children.toArray(nodes).map(n=>typeof n==='string'?n:typeof n==='number'?String(n):React.isValidElement<{children?:React.ReactNode}>(n)?plain(n.props.children):'').join('');
 const index=scene.text.indexOf(plain(children),offset);
 let cursor=index;
 const paint=(nodes:React.ReactNode):React.ReactNode=>React.Children.map(nodes,n=>{
  if(typeof n==='string') return [...n].map((char,i)=>{
   const glyph=index<0?undefined:scene.glyphs[cursor++];
   const age=glyph?globalFrame-glyph.from:99;
   const active=moving&&glyph&&age>=0&&age<Math.max(8,glyph.to-glyph.from);
   return <span key={i} style={{display:'inline-block',opacity:moving&&age<0?0.28:1,transform:active?`translateY(${age<4?-7:0}px) scale(${age<4?1.06:1})`:undefined}}>{char}</span>;
  });
  return React.isValidElement<{children?:React.ReactNode}>(n)?React.cloneElement(n,{},paint(n.props.children)):n;
 });
 return <>{paint(children)}</>;
};
