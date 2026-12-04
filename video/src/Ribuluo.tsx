import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {staticFile} from 'remotion';
import {SceneView} from './Scenes';
import timeline from './timeline.json';
import {C, Small} from './Art';

const Shot = ({index,moving}: {index:number;moving:boolean}) => {
  const frame = useCurrentFrame();
  const scene = timeline.scenes[index];
  return <SceneView scene={scene} frame={moving?frame:Math.floor(scene.duration/2)} globalFrame={scene.from+frame} moving={moving}/>;
};

export const Ribuluo = ({moving=true}: {moving?:boolean}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background:C.ink}}>
    {timeline.scenes.map((scene,i)=><Sequence key={scene.id} from={scene.from} durationInFrames={scene.duration} name={`${scene.id.toString().padStart(2,'0')} ${scene.kind}`}><Shot index={i} moving={moving}/></Sequence>)}
    <div style={{position:'absolute',left:0,right:0,top:0,height:66,background:C.ink,color:C.paper,padding:'21px 48px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'2px solid #44433e'}}><Small style={{fontSize:18}}>CLAUDE CODE <span style={{color:C.orange}}>×</span> 日不落</Small><div style={{display:'flex',gap:9}}>{timeline.scenes.slice(1).map((scene,i)=><div key={i} style={{width:17,height:17,background:frame>=scene.from?C.yellow:'#44433e'}}/>)}</div><Small style={{fontSize:18,color:'#b8b6ac'}}>DAYLIGHT.EXE</Small></div>
    <div style={{position:'absolute',left:0,bottom:0,width:1280,height:6,background:'#55534c'}}><div style={{width:`${frame/1889*100}%`,height:6,background:C.orange}}/></div>
    <Audio src={staticFile('audio/ribuluo-chorus.wav')}/>
  </AbsoluteFill>;
};
