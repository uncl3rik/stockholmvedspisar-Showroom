'use client';
import { useMemo, useEffect } from 'react';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import type { EnclosureConfig } from '@/lib/eldstad/configuration';

export type SurfaceTextures = { map?: Texture; normalMap?: Texture; roughnessMap?: Texture; meters: [number, number] };
type Finish = EnclosureConfig['finish'];

// Seamless, locally generated samples. The physical scale is set by the finish.
function surface(type: Finish | 'oak') {
  const tile = document.createElement('canvas');
  const n = 512;
  tile.width = tile.height = n;
  const ctx=tile.getContext('2d')!;
  const pixels=ctx.createImageData(n,n);
  let seed=127;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const levels=[2,4,8,16,32,64,128].map(size=>{
    const values=Array.from({length:size*size},()=>random()-.5);
    return (u:number,v:number)=>{
      const x=u*size,y=v*size,i=Math.floor(x),j=Math.floor(y);
      const at=(a:number,b:number)=>values[(a%size)+size*(b%size)];
      const line=(row:number)=>at(i,row)*(1-x+i)+at(i+1,row)*(x-i);
      return line(j)*(1-y+j)+line(j+1)*(y-j);
    };
  });
  for(let y=0;y<n;y++){
    const streak=random();
    for(let x=0;x<n;x++){
      const u=x/n,v=y/n;
      const grain=random()-.5;
      const wave=levels[0](u,v)+levels[1](u,v)*.6+levels[2](u,v)*.35+levels[3](u,v)*.2;
      const fine=levels[4](u,v)+levels[5](u,v)+levels[6](u,v);
      let value=243+grain*21+fine*5+wave*4;
      if(type==='mikrocement') value=230+wave*28+fine*6+grain*8;
      if(type==='kakel') value=x%128<4||y%128<4?134:244+wave*10+grain*6;
      if(type==='stal') value=228+streak*14+grain*12;
      if(type==='natursten') value=232+wave*22+fine*9+grain*9-33*Math.pow(Math.abs(Math.cos((v*3+u+wave*.9+fine*.045)*Math.PI)),30);
      if(type==='oak') value=(x%128<2?135:223)+streak*5+grain*16+wave*30+Math.sin((u+wave*.02)*240)*10;
      const offset=(y*n+x)*4;
      pixels.data.fill(value,offset,offset+3);
      pixels.data[offset+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  const map=new CanvasTexture(tile);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.colorSpace=SRGBColorSpace;
  return map;
}

export function useSurfaceTextures(finish: Finish): SurfaceTextures {
  const map=useMemo(()=>surface(finish),[finish]);
  useEffect(()=>()=>map.dispose(),[map]);
  return useMemo(()=>({map,meters:finish==='natursten'?[2.4,2.4]:[1,1]}),[map,finish]);
}
export function useOak(size:number) {
  const map=useMemo(()=>surface('oak'),[]);
  useEffect(()=>()=>map.dispose(),[map]);
  useEffect(()=>{map.repeat.set(size,size*.32);},[size,map]);
  return map;
}
