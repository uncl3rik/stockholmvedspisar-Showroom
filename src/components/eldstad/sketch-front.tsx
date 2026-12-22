import { calculateGeometry } from '@/lib/eldstad/geometry';
import { colors } from '@/lib/eldstad/configuration';
import { describe, type Sketch } from '@/lib/eldstad/studio';

// Project the generated parts onto the front plane for comparisons and the WebGL fallback.
export default function SketchFront({ sketch, boards = false, fire = true }: { sketch:Sketch; boards?:boolean; fire?:boolean }) {
  const {config,insert} = sketch;
  const parts = calculateGeometry(insert.construction,config).parts
    .filter(p=>p.id!=='board-back' && (!p.id.startsWith('glass-') || p.id==='glass-front'))
    .sort((a,b)=>a.position[2]+a.size[2]/2-b.position[2]-b.size[2]/2);
  const scale = 200 / Math.max(2.4, ...parts.map(p=>Math.max(p.position[1]+p.size[1]/2,Math.abs(p.position[0])*2+p.size[0])));
  return <svg viewBox="-110 0 220 230" role="img" aria-label={describe(sketch)}>
    {parts.map(p=>{
      const [w,h] = p.size.map(n=>n*scale);
      const x = p.position[0]*scale-w/2, y = 210-p.position[1]*scale-h/2;
      const shell = p.kind==='shell'||p.kind==='board';
      return <g key={p.id}><rect x={x} y={y} width={w} height={h}
        fill={p.kind==='board' && boards?'#ef7841':shell?colors[config.color].hex:p.kind==='glass'?'#392116':'#171615'}
        stroke={shell?'#34231522':'none'} strokeWidth=".6"/>
        {p.kind==='glass' && fire && <path transform={'translate('+(x+w/2)+' '+(y+h*.88)+') scale('+h/36+')'} fill="#ff9634" d="M-9 0Q-16 -5 -8 -19L-5 -9Q2 -17 -2 -29Q10 -23 7 -10L13 -15Q16 -3 8 0Z"/>}
      </g>;
    })}
  </svg>;
}
