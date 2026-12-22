'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { SceneOptions, CameraView, RoomPreview } from './enclosure-scene';
import { cm, overallSize, type Sketch } from '@/lib/eldstad/studio';
import { Icon } from '../guide/icons';
import SketchFront from './sketch-front';

const Scene = dynamic(() => import('./enclosure-scene'), { ssr:false });
class SceneBoundary extends Component<{children:ReactNode; onLost:(lost:boolean)=>void}, {failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){ return {failed:true}; }
  componentDidCatch(){this.props.onLost(true);}
  render(){return this.state.failed ? null : this.props.children;}
}
type Props = {sketch:Sketch; room:RoomPreview; capture:RefObject<(() => string)|null>};
export default function EnclosureViewer({sketch,room,capture}:Props) {
  const [options,setOptions]=useState<SceneOptions>({boards:false,fire:true,camera:'angle',cameraRevision:0});
  const [expanded,setExpanded]=useState(false);
  const [ready,setReady]=useState(false);
  const [lost,setLost]=useState(false);
  const [motion,setMotion]=useState(false);
  const tools=useRef<HTMLDetailsElement>(null);
  const size=overallSize(sketch.config);
  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setMotion(!mq.matches);
    sync();
    mq.addEventListener('change',sync);
    return ()=>mq.removeEventListener('change',sync);
  },[]);
  useEffect(()=>{
    const dismiss=(e:Event)=>{
      if (tools.current && !tools.current.contains(e.target as Node)) tools.current.open=false;
    };
    document.addEventListener('pointerdown',dismiss);
    return ()=>document.removeEventListener('pointerdown',dismiss);
  },[]);
  useEffect(()=>{
    if (!expanded) return;
    const siblings = Array.from(document.querySelectorAll<HTMLElement>('.skip-link, .sv-header, .studio-top, .studio-panel, .studio-footer, .sv-footer, .studio-caption'));
    siblings.forEach(el=>{el.inert=true;});
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setExpanded(false);};
    document.addEventListener('keydown',close);
    return ()=>{
      siblings.forEach(el=>{el.inert=false;});
      document.body.style.overflow=prev;
      document.removeEventListener('keydown',close);
    };
  },[expanded]);
  function changeView(camera:CameraView){
    setOptions(old=>({...old,camera,cameraRevision:old.cameraRevision+1}));
    if (tools.current) tools.current.open=false;
  }
  return <figure className="studio-preview">
    <div className={'studio-scene'+(expanded?' is-full':'')} aria-label="Skiss av eldstaden">
      {(!ready || lost) && <div className="studio-fallback">
        <SketchFront sketch={sketch} boards={options.boards} fire={options.fire}/>
      </div>}
      {!lost && <SceneBoundary onLost={setLost}>
        <Scene data={sketch.insert.construction} config={sketch.config} options={options} motion={motion}
          capture={capture} onReady={setReady} onLost={setLost} room={room}/>
      </SceneBoundary>}
      <div className="scene-top">
        {lost ? <button type="button" className="scene-retry" onClick={()=>{setReady(false);setLost(false)}}>
          <Icon name="retry" size={16}/>Ladda om 3D
        </button> : <details ref={tools} onKeyDown={event=>{
          if(event.key==='Escape'&&tools.current?.open){
            event.nativeEvent.stopImmediatePropagation();
            tools.current.open=false;
            tools.current.querySelector('summary')?.focus();
          }
        }}>
          <summary>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11H2V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="12.5" r="3.6"/>
            </svg>Visning <Icon name="down" size={14}/>
          </summary>
          <div>
            {(['front','angle','close'] as const).map(v=><button type="button" key={v} onClick={()=>changeView(v)}>{{front:'Framifrån',angle:'Snett',close:'Närbild'}[v]}</button>)}
          </div>
        </details>}
        <button type="button" className="scene-fire" aria-pressed={options.fire}
          title={options.fire?'Släck brasan':'Tänd brasan'} aria-label={options.fire?'Släck brasan':'Tänd brasan'}
          onClick={()=>setOptions(old=>({...old,fire:!old.fire}))}>
          <svg width="21" height="22" viewBox="0 0 24 24" fill={options.fire?'currentColor':'none'} stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" aria-hidden="true">
            <path d="M11 22C2 20 3 12 7 8c0 3 1 4 2 4 3-4 3-7 2-10 5 3 6 8 5 11 2-1 3-3 3-5 4 8 0 13-5 14 2-2 1-5-1-7 0 3-4 4-2 7Z"/>
          </svg>
        </button>
        <button type="button" aria-label={expanded?'Stäng helskärm':'Visa i helskärm'} onClick={()=>setExpanded(!expanded)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d={expanded?'M6 6l12 12M6 18L18 6':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'}/>
          </svg>
        </button>
      </div>
      {expanded && options.boards && <span className="board-label">Orange visar brandskivor</span>}
      <div className="scene-mode" role="group" aria-label="Välj vy">
        {[false,true].map(boards=><button key={String(boards)} type="button" aria-pressed={options.boards===boards}
          onClick={()=>setOptions(old=>({...old,boards}))}>{boards?'Brandskivor':'Färdig eldstad'}</button>)}
      </div>
    </div>
    <figcaption className="studio-caption">
      <span title="Bredd × höjd × djup med utstick">
        <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <g transform="rotate(-45 12 12)"><rect x="1.5" y="7.5" width="21" height="9" rx="1"/><path d="M6 8v3m4-3v2m4-2v3m4-3v2"/></g>
        </svg>
        <span className="sr-only">Bredd, höjd och djup med utstick</span>
        {cm(size.width)} × {cm(size.height)} × {cm(size.depth)} cm
      </span>
      {options.boards ? <span className="board-label"><span className="sr-only">Orange visar </span>Brandskivor</span> :
        <span className="studio-hint" role="status">{lost?'Förenklad vy':ready?'Dra för att rotera':'Laddar 3D…'}</span>}
    </figcaption>
  </figure>;
}
