import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace, type PointLight } from 'three';
import type { BoxPart } from '@/lib/eldstad/geometry';

function paint(ctx: CanvasRenderingContext2D, t:number) {
  ctx.clearRect(0,0,320,220);
  const glow=ctx.createRadialGradient(160,186,5,160,186,155);
  glow.addColorStop(0,'#ffb326');glow.addColorStop(.4,'#ff56037a');glow.addColorStop(1,'#ed440000');
  ctx.fillStyle=glow;ctx.fillRect(0,0,320,220);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<18;i++){
    const x=55+i*12;
    const h=(46+Math.sin(i*53+t*6)*17+Math.cos(i*13+t*3)*13)*(1.95-Math.abs(x-160)/100);
    const bend=Math.sin(i+t*4)*18;
    const y=188-h;
    const fire=ctx.createLinearGradient(0,y,0,190);
    fire.addColorStop(0,'#ff570009');fire.addColorStop(.32,'#ff63004d');fire.addColorStop(.8,'#ffb322aa');fire.addColorStop(1,'#fff2bf');
    ctx.fillStyle=fire;ctx.beginPath();
    ctx.moveTo(x-16,190);ctx.bezierCurveTo(x-30,180-h*.4,x+14,y+35,x+bend,y);
    ctx.bezierCurveTo(x+34,y+h*.45,x-7,146,x+20,190);
    ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
  for(let i=0;i<3;i++){
    ctx.save();ctx.translate(48+i*55,174+i*7);ctx.rotate(i===1?-.22:.14);
    ctx.fillStyle='#2e150b';ctx.fillRect(0,0,104,15);
    ctx.fillStyle='#fb6517';ctx.fillRect(2,0,101,2);
    ctx.fillStyle='#924624';ctx.fillRect(0,4,91,2);ctx.restore();
  }
}

export default function Fire({glass,tunnel,motion}:{glass:BoxPart;tunnel:boolean;motion:boolean}) {
  const light=useRef<PointLight>(null);
  const flame=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=320;canvas.height=220;
    const ctx=canvas.getContext('2d')!;
    paint(ctx,0);
    const texture=new CanvasTexture(canvas);
    texture.colorSpace=SRGBColorSpace;
    texture.generateMipmaps=false;
    return {ctx,texture};
  },[]);
  useEffect(()=>()=>flame.texture.dispose(),[flame]);
  const last=useRef(0);
  useFrame(({clock})=>{
    if(!motion || clock.elapsedTime-last.current<.038) return;
    const t=last.current=clock.elapsedTime;
    paint(flame.ctx,t);
    flame.texture.needsUpdate=true;
    if(light.current)light.current.intensity=.52+Math.sin(t*11)*.065+Math.sin(t*23.7)*.04;
  });
  return <group position={[glass.position[0],glass.position[1],glass.position[2]+(tunnel ? .035 : -.035)]}>
    <pointLight ref={light} color="#ff852c" distance={1.6} intensity={.53} position={[0,0,tunnel ? -.16 : .16]}/>
    <mesh rotation={[0,tunnel?Math.PI:0,0]}>
      <planeGeometry args={[glass.size[0],glass.size[1]]}/>
      <meshBasicMaterial map={flame.texture} transparent depthWrite={false} toneMapped={false}/>
    </mesh>
  </group>;
}
