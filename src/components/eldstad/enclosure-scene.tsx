'use client';
import { Component, Suspense, useEffect, useMemo, useRef, type RefObject, type ReactNode, type ComponentRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, MathUtils, MeshStandardMaterial, Vector3 } from 'three';
import type { KariConstruction } from '@/data/kari-construction';
import type { Placement } from '@/lib/fireplace-design';
import Fire from './fire';
import StudioRoom from './studio-room';
import { overallSize } from '@/lib/eldstad/studio';
import { roomLayout } from '@/lib/eldstad/room';
import { calculateGeometry, type BoxPart } from '@/lib/eldstad/geometry';
import { faceOffsets, faceRepeats, splitShell, hollowInsert } from '@/lib/eldstad/surfaces';
import { colors, finishes, type EnclosureConfig } from '@/lib/eldstad/configuration';
import { useSurfaceTextures, type SurfaceTextures } from './surface-textures';

export type CameraView = 'front' | 'angle' | 'close';
export type RoomPreview = { area: number | null; placement?: Placement };
export type SceneOptions = { boards: boolean; fire: boolean; camera: CameraView; cameraRevision: number };

function Part({ part, config, textures, boards, tooSmall }: {part: BoxPart; config: EnclosureConfig; textures: SurfaceTextures | null; boards: boolean; tooSmall: boolean}) {
  const invalidate = useThree(s => s.invalidate);
  const shell = part.kind === 'shell' || (part.kind === 'board' && !boards);
  const materials = useMemo(() => {
    const finish = finishes[config.finish];
    const repeats = faceRepeats(part.size, textures?.meters ?? [1, 1]);
    const offsets = faceOffsets(part.position, textures?.meters ?? [1,1]);
    return repeats.map(([u, v], face) => {
      const material = new MeshStandardMaterial({
        color: shell ? colors[config.color].hex : part.kind === 'board' ? tooSmall ? '#c16f6b' : '#ff721e' : part.kind === 'glass' ? '#344445' : part.kind === 'wood' || part.kind === 'vent' ? '#111312' : '#202221',
        roughness: shell ? finish.roughness : part.kind === 'glass' ? 0.12 : 0.85,
        metalness: shell ? finish.metalness : part.kind === 'glass' ? 0.55 : part.kind === 'insert' ? 0.5 : 0,
        emissive: part.kind === 'board' && tooSmall ? '#512222' : '#000000', emissiveIntensity: 0.25,
      });
      if (shell && textures) for (const key of ['map', 'normalMap', 'roughnessMap'] as const) {
        const source = textures[key];
        if (source) {
          const clone = source.clone();
          clone.repeat.set(u, v);
          clone.offset.set(offsets[face][0]-u/2,offsets[face][1]-v/2);
          clone.needsUpdate = true;
          material[key] = clone;
        }
      }
      return material;
    });
  }, [part, config.finish, config.color, shell, textures, tooSmall]);
  useEffect(() => () => materials.forEach(m => { m.map?.dispose(); m.normalMap?.dispose(); m.roughnessMap?.dispose(); m.dispose(); }), [materials]);
  const target = part.kind === 'glass' ? 0.13 : boards && part.kind === 'shell' && part.position[0] < 0 ? 0.12 : 1;
  useEffect(() => { invalidate(); }, [target, invalidate]);
  useFrame((_, delta) => {
    for (const m of materials) {
      const opacity = MathUtils.damp(m.opacity, target, 9, Math.min(delta, 0.1));
      m.opacity = Math.abs(opacity - target) < 0.002 ? target : opacity;
      const transparent = m.opacity < 1;
      if (m.transparent !== transparent) { m.transparent = transparent; m.needsUpdate = true; }
      m.depthWrite = !transparent;
      if (m.opacity !== target) invalidate();
    }
  });
  return <mesh position={part.position} material={materials}><boxGeometry args={part.size}/></mesh>;
}

class ModelBoundary extends Component<{children: ReactNode; fallback: ReactNode}, {failed: boolean}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
function KariModel({ path, body }: {path: string; body: BoxPart}) {
  // Drei's pinned public Draco decoder is fetched only for compressed models.
  const { scene } = useGLTF(path);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const center = new Box3().setFromObject(clone).getCenter(new Vector3());
    clone.position.sub(center);
    return clone;
  }, [scene]);
  return <group position={body.position}><primitive object={model} dispose={null}/></group>;
}

function CameraRig({ options, height, width, glass, corner }: {options: SceneOptions; height: number; width: number; glass?: BoxPart; corner: boolean}) {
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null);
  const lastView = useRef('');
  const { camera, invalidate, size } = useThree();
  const glassX = glass?.position[0] ?? 0;
  const glassY = glass?.position[1] ?? height / 2000;
  useEffect(() => {
    const controls = ref.current;
    if (!controls) return;
    // Leave space below the model for the view switch, including on short screens.
    const short = size.height < 410;
    const y = options.camera === 'close' ? glassY : height / 1000 * (short ? .385 : .45);
    const x = options.camera === 'close' ? glassX : 0;
    const aspect = size.width / Math.max(1,size.height);
    const distance = Math.max(3, height / 1000 * (size.height < 245 ? 2.55 : short ? 2.25 : 1.89), (width+240) / 1000 / (2 * Math.tan(21 * Math.PI / 180) * aspect) * 1.2);
    const view = options.camera + ':' + options.cameraRevision + ':' + corner;
    const direction = camera.position.clone().sub(controls.target).normalize();
    controls.target.set(x, y, 0);
    if (lastView.current === view) camera.position.copy(controls.target).addScaledVector(direction, options.camera === 'close' ? 1.7 : distance);
    else {
      const turn=(corner?Math.PI/4:0)+(options.camera === 'angle' ? .26 : 0);
      const radius=options.camera==='close'?1.7:distance;
      camera.position.set(x+Math.sin(turn)*radius,y+(options.camera === 'angle' ? .45 : .05),Math.cos(turn)*radius);
    }
    lastView.current = view;
    camera.lookAt(controls.target); controls.update(); invalidate();
  }, [options.camera, options.cameraRevision, height, width, glassX, glassY, corner, camera, invalidate, size.width, size.height]);
  return <OrbitControls ref={ref} makeDefault enablePan={false} minDistance={1.1} maxDistance={20} minPolarAngle={0.35} maxPolarAngle={Math.PI / 2 - 0.015} minAzimuthAngle={corner ? .05 : -Math.PI / 2.5} maxAzimuthAngle={corner ? 1.52 : Math.PI / 2.5}/>;
}

type SceneProps = {
  data: KariConstruction; config: EnclosureConfig; options: SceneOptions; room: RoomPreview;
  capture: RefObject<(() => string) | null>; motion:boolean;
  onReady:(ready:boolean)=>void; onLost:(lost:boolean)=>void;
};

function SceneContent({ data, config, options, room, motion, capture, onReady }: SceneProps) {
  const { width:fullWidth, depth:fullDepth }=overallSize(config);
  const requested=roomLayout(room.area,room.placement,fullWidth,fullDepth);
  const layout=requested.illustrationTooSmall ? roomLayout(null,room.placement,fullWidth,fullDepth) : requested;
  const { gl, scene, camera, invalidate }=useThree();
  useEffect(()=>{
    onReady(true);
    capture.current=()=>{
      gl.render(scene,camera);
      return gl.domElement.toDataURL('image/png');
    };
    return ()=>{capture.current=null;};
  },[gl,scene,camera,capture,onReady]);
  useEffect(()=>{
    if (!motion || !options.fire) return;
    const timer=setInterval(()=>{if(!document.hidden) invalidate();},50);
    return ()=>clearInterval(timer);
  },[motion,options.fire,invalidate]);
  const geometry = useMemo(() => calculateGeometry(data, config), [data, config]);
  const textures = useSurfaceTextures(config.finish);
  const parts = useMemo(() => geometry.parts.flatMap(splitShell), [geometry]);
  const body = geometry.parts.find(p => p.id === 'insert');
  const glass = geometry.parts.find(p => p.id === 'glass-front');
  const rearGlass = geometry.parts.find(p => p.id === 'glass-back');
  const applianceParts = useMemo(() => parts.filter(p => p.kind === 'insert' || p.kind === 'glass' || p.id === 'integrated-wood'), [parts]);
  const placeholderParts = useMemo(() => applianceParts.flatMap(part => part.id === 'insert' && glass ? hollowInsert(part, glass, data.tunnel, applianceParts.filter(p => p.id === 'glass-left' || p.id === 'glass-right')) : [part]), [applianceParts, glass, data.tunnel]);
  const placeholder = placeholderParts.map(part => <Part key={part.id} part={part} config={config} textures={null} boards={false} tooSmall={false}/>);

  return <>
    <color attach="background" args={['#ddceb9']}/>
    <ambientLight intensity={1.02}/><directionalLight color="#fff4e0" position={[-4, 5, 4]} intensity={1.85}/>
    <Environment resolution={128} frames={1}><Lightformer intensity={3} position={[0, 5, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 5, 1]}/><Lightformer intensity={2} position={[-4, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[3, 4, 1]}/></Environment>
    <group rotation={[0, layout?.rotation ?? 0, 0]}>
    {parts.filter(p => !applianceParts.includes(p)).map(part => <Part key={part.id} part={part} config={config} textures={textures} boards={options.boards} tooSmall={geometry.tooSmall}/>)}
    {data.glbPath && body ? <ModelBoundary key={data.glbPath} fallback={placeholder}><Suspense fallback={placeholder}><KariModel path={data.glbPath} body={body}/></Suspense></ModelBoundary> : placeholder}
    {options.fire && glass && <Fire motion={motion} glass={glass} tunnel={false}/>}
    {options.fire && rearGlass && <Fire motion={motion} glass={rearGlass} tunnel/>}
    </group>
    <StudioRoom layout={layout} width={fullWidth} decorate={!room.placement || room.placement==='vagg'}/>
    {requested.illustrationTooSmall && <Html position={[0,1.5,0]} center className="construction-label">Rumsytan är liten för skissen</Html>}
    <ContactShadows key={JSON.stringify([config,layout])} position={[0,-.005,0]} opacity={.64} scale={6} blur={1.6} far={2.5} resolution={256} frames={1}/>
    <CameraRig options={options} height={config.height} width={fullWidth} glass={glass} corner={room.placement==='horn'}/>
  </>;
}

export default function EnclosureScene(props:SceneProps) {
  return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[1,1.4,4],fov:42}} gl={{antialias:true}}

    onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',()=>props.onLost(true),{once:true});}}>
    <SceneContent {...props}/>
  </Canvas>;
}
