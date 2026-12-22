'use client';
import { useEffect, useRef } from 'react';

type Particle={x:number;y:number;vx:number;vy:number;liv:number;max:number;r:number;gnista?:boolean};

/** Levande eld i en <canvas>. Styrkan läses från --varme (0–1).
 *  Med minskad rörelse ritas en stilla bild. Returnerar en stoppfunktion. */
function eld(canvas:HTMLCanvasElement) {
  const bredd=300, hojd=355;
  const ctx = canvas.getContext('2d');
  if(!ctx)return;
  const dpr = 1;
  canvas.width = bredd * dpr; canvas.height = hojd * dpr;
  let delar:Particle[] = [], raf = 0;
  const readHeat=()=>parseFloat(getComputedStyle(canvas).getPropertyValue('--varme')) || 0.6;
  let intensity=readHeat(), phase=0;
  const steg = () => {
    phase+=1/60;
    const I = intensity, W = bredd, H = hojd;
    for (let i = 0; i < Math.round(1 + I * 5); i++) delar.push({ x: W / 2 + (Math.random() - 0.5) * 130 * (0.55 + I * 0.45), y: H - 72, vx: (Math.random() - 0.5) * 0.6, vy: -(1.1 + Math.random() * 2.1) * (0.55 + I * 0.85), liv: 0, max: 34 + Math.random() * 44 * (0.4 + I), r: 12 + Math.random() * 22 * (0.55 + I * 0.7) });
    if (Math.random() < 0.05 + I * 0.22) delar.push({ x: W / 2 + (Math.random() - 0.5) * 90, y: H - 86, vx: (Math.random() - 0.5) * 1.2, vy: -(1.8 + Math.random() * 2.4), liv: 0, max: 70 + Math.random() * 70, r: 1.5, gnista: true });
    for (const p of delar) { p.liv++; p.x += p.vx + Math.sin((p.liv + p.y) * 0.06) * 0.45; p.y += p.vy; if (!p.gnista) p.r *= 0.986; }
    delar = delar.filter((p) => p.liv < p.max && p.y > -20).slice(-700);
  };
  // The silhouettes keep the flames legible even in a small stove window.
  const flame=(x:number,width:number,height:number,lean:number,offset:number,color:string)=>{
    const t=phase*2+offset;
    const h=height*(.65+.48*intensity+.07*Math.sin(t*1.6));
    const tip=lean+Math.sin(t)*width*.36;
    const bend=Math.sin(t+1)*width*.35;
    ctx.save();
    ctx.translate(x,hojd-68);
    ctx.beginPath();
    ctx.moveTo(-width,0);
    ctx.bezierCurveTo(-width*1.38+bend,-h*.38,tip*.38-bend-width*.15,-h*.64,tip,-h);
    ctx.bezierCurveTo(tip*.38-bend+width*.34,-h*.64,width*1.38+bend,-h*.38,width,0);
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
    ctx.restore();
  };
  const rita = () => {
    const I = intensity, W = bredd, H = hojd;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H - 64, 4, W / 2, H - 64, 150);
    g.addColorStop(0, `rgba(255,120,20,${0.12 + 0.5 * I})`); g.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    flame(114,34,136,-27,2,'#ff5d00cc');
    flame(190,32,115,31,5,'#ff7200df');
    flame(153,47,190,10,0,'#ff8400ed');
    flame(132,31,98,-2,3,'#ffa757');
    flame(165,27,105,19,1,'#ffc18d');
    ctx.globalCompositeOperation = 'lighter';
    for (const p of delar) {
      const k = p.liv / p.max;
      if (p.gnista) { ctx.fillStyle = `rgba(255,200,120,${1 - k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); continue; }
      const f = k < 0.22 ? '255,236,190' : k < 0.55 ? '255,146,40' : '205,58,10'; // ljus kärna → låga → glöd (Kelvinpaletten)
      const a = (k < 0.1 ? k * 10 : 1 - k) * 0.085;
      const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      gr.addColorStop(0, `rgba(${f},${a})`); gr.addColorStop(1, `rgba(${f},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle='#ff7200'; ctx.fillRect(89,H-65,122,19);
    for (const [y,angle] of [[H-73,-.12],[H-51,.08]]) {
      ctx.save();
      ctx.translate(W/2,y); ctx.rotate(angle);
      ctx.fillStyle='#2e1c13'; ctx.beginPath(); ctx.roundRect(-91,-11,182,24,6); ctx.fill();
      ctx.fillStyle='#7a3a28';ctx.fillRect(-82,-9,162,4);
      ctx.fillStyle='#ff8400';ctx.fillRect(-52,-10,91,2);ctx.fillRect(54,-10,14,2);
      ctx.restore();
    }
  };
  const stilla = () => { cancelAnimationFrame(raf); delar = []; for (let i = 0; i < 90; i++) steg(); rita(); };
  // Pause below the fold. A reduced-motion preference always gets a complete still.
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,last=0,target=intensity;
  const tick=(time:number)=>{
    if(time-last>=32){
      intensity+=(target-intensity)*.095;
      steg();steg();rita();last=time;
    }
    raf=requestAnimationFrame(tick);
  };
  const refresh=()=>{
    cancelAnimationFrame(raf);
    if(!visible||document.hidden)return;
    target=readHeat();
    if(motion.matches||!delar.length){intensity=target;stilla()}
    if(!motion.matches)raf=requestAnimationFrame(tick);
  };
  const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});
  viewport.observe(canvas);
  const theme=new MutationObserver(refresh);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-ljus']});
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
    cancelAnimationFrame(raf);viewport.disconnect();theme.disconnect();
    motion.removeEventListener('change',refresh);
    document.removeEventListener('visibilitychange',refresh);
  };
}

function illuminate(canvas:HTMLCanvasElement){
  const cards=[...document.querySelectorAll<HTMLElement>('.sv .belyst')];
  let frame=0;
  function update(){
    // Source and cards scroll together. Only changes in layout affect the angle.
    const e=canvas.getBoundingClientRect();
    const positions=cards.map(card=>card.getBoundingClientRect());
    positions.forEach((rect,i)=>{
      const x=rect.left+rect.width/2-e.left-e.width/2;
      const y=rect.top+rect.height/2-e.top-e.height*.75;
      const distance=Math.hypot(x,y)||1;
      cards[i].style.setProperty('--lx',(x/distance).toFixed(3));
      cards[i].style.setProperty('--ly',(y/distance).toFixed(3));
    });
  }
  const resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)});
  resize.observe(document.body);resize.observe(canvas);
  return ()=>{resize.disconnect();cancelAnimationFrame(frame)};
}

export function Fire(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    if(!ref.current)return;
    const stop=eld(ref.current),detach=illuminate(ref.current);
    return ()=>{stop?.();detach()};
  },[]);
  return <canvas aria-hidden="true" ref={ref}/>;
}
