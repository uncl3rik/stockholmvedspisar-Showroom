import { useEffect,useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { roomLayout } from '@/lib/eldstad/room';
import { useOak } from './surface-textures';

function wallTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=1536; canvas.height=768;
  const ctx=canvas.getContext('2d')!;
  const gradient=ctx.createLinearGradient(0,0,1380,400);
  gradient.addColorStop(0,'#fff6e2');gradient.addColorStop(.55,'#ddcbb5');gradient.addColorStop(1,'#93806a');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1536,768);
  ctx.fillStyle='#fff7d865';
  ctx.filter='blur(8px)';
  for(let i=0;i<3;i++){
    const y=100+i*160;
    ctx.beginPath();ctx.moveTo(185,y);ctx.lineTo(1170,y+390);ctx.lineTo(1170,y+463);ctx.lineTo(185,y+238);ctx.fill();
  }
  ctx.filter='none';
  for(let x=1090;x<1536;x+=17){
    ctx.fillStyle='#624730';ctx.fillRect(x,0,17,768);
    ctx.fillStyle='#a7805e';ctx.fillRect(x+5,0,11,768);
    ctx.fillStyle='#dbb389';ctx.fillRect(x+5,0,2,768);
  }
  ctx.fillStyle='#faf4dc';ctx.fillRect(0,0,340,768);
  ctx.fillStyle='#d2c8b3';ctx.fillRect(212,0,10,768);ctx.fillRect(0,405,340,10);
  for(let x=335;x<447;x+=32){
    const curtain=ctx.createLinearGradient(x,0,x+32,0);
    curtain.addColorStop(0,'#b3a58f');curtain.addColorStop(.55,'#f8f2e7');curtain.addColorStop(1,'#cbbfac');
    ctx.fillStyle=curtain;ctx.fillRect(x,0,32,768);
  }
  const shade=ctx.createLinearGradient(0,710,0,768);
  shade.addColorStop(0,'#3b251400');shade.addColorStop(1,'#3b25144a');
  ctx.fillStyle=shade;ctx.fillRect(0,710,1536,58);
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;
  return map;
}

function Vase(){
  return <group>
    <mesh position={[0,.18,0]} scale={[1,1.28,1]}><sphereGeometry args={[.165,32,24]}/><meshStandardMaterial color="#b29374"/></mesh>
    <mesh position={[0,.36,0]}><cylinderGeometry args={[.08,.075,.16,32]}/><meshStandardMaterial color="#b29374"/></mesh>
    {[-.47,-.15,.22,.52].map((angle,k)=><group key={angle} position={[0,.41,0]} rotation={[.22*Math.sin(k*2),0,angle]}>
      <mesh position={[0,.34,0]}><cylinderGeometry args={[.003,.006,.69,6]}/><meshStandardMaterial color="#513725"/></mesh>
      {Array.from({length:7},(_,i)=><mesh key={i} position={[i%2?.038:-.038,.21+i*.078,0]} rotation={[.25,i*.7,i%2?-.68:.68]} scale={[.028,.084,.013]}>
        <sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={i%3?'#545834':'#84804d'}/>
      </mesh>)}
    </group>)}
  </group>;
}
export default function StudioRoom({layout,width,decorate}:{layout:ReturnType<typeof roomLayout>;width:number;decorate:boolean}){
  const {left,rear,side}=layout;
  const wall=useMemo(wallTexture,[]);
  useEffect(()=>()=>wall.dispose(),[wall]);
  const floor=useOak(side);
  const center=left+side/2;
  const offset=width/2000+.54;
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} position={[center,-.012,rear+side/2]}>
      <planeGeometry args={[side,side]}/><meshStandardMaterial map={floor} color="#d3ae86" roughness={.77}/>
    </mesh>
    <mesh position={[center,1.65,rear]}><planeGeometry args={[side,3.3]}/><meshStandardMaterial map={wall} roughness={1}/></mesh>
    <mesh position={[left,1.65,rear+side/2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[side,3.3]}/><meshStandardMaterial color="#dac7b2"/></mesh>
    <mesh position={[left+side,1.65,rear+side/2]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[side,3.3]}/><meshStandardMaterial color="#c6ad94"/></mesh>
    <mesh position={[center,.036,rear+.012]}><boxGeometry args={[side,.08,.028]}/><meshStandardMaterial color="#b49e84"/></mesh>
    {decorate && side>2*offset+.7 && <>
      <group position={[-offset,0,rear+.3]}><Vase/></group>
      <group position={[offset,0,rear+.27]}>
        {[-.22,.22].map(x=><mesh key={x} position={[x,.24,0]}><boxGeometry args={[.022,.48,.35]}/><meshStandardMaterial color="#35291d"/></mesh>)}
        {[.035,.49].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[.46,.032,.35]}/><meshStandardMaterial color="#382b1e"/></mesh>)}
        {Array.from({length:12},(_,i)=><mesh key={i} position={[(i%4-1.5)*.1,.12+Math.floor(i/4)*.123,.013*Math.sin(i)]} rotation={[Math.PI/2,i,0]}>
          <cylinderGeometry args={[.053,.052,.35,8]}/>
          <meshStandardMaterial attach="material-0" color="#62452a"/>
          <meshStandardMaterial attach="material-1" color={i%3?'#c7935d':'#deb078'}/>
          <meshStandardMaterial attach="material-2" color="#745537"/>
        </mesh>)}
      </group>
    </>}
  </>;
}
