import { Fire } from './warmth';

// Fixed coordinates keep the island silhouettes identical on the server and client.
function pines(x:number,base:number,n:number,spacing:number,height:number){
  return Array.from({length:n},(_,i)=>{
    const h=height*(0.24+((i*37+13)%91)/120);
    const y=base-Math.sin(i*.22)*height*.15;
    return 'M'+(x+spacing*i)+' '+y.toFixed(1)+'l'+(h*.21).toFixed(1)+' -'+h.toFixed(1)+' '+(h*.21).toFixed(1)+' '+h.toFixed(1)+'v20h-'+(h*.42).toFixed(1)+'Z';
  }).join('');
}
function Window(){
  return <svg viewBox="0 0 400 380" className="sv-window" preserveAspectRatio="none">
    <defs>
      <linearGradient id="sv-sky" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="var(--himmel-1)"/><stop offset="1" stopColor="var(--himmel-2)"/>
      </linearGradient>
      <path id="sv-pine" d="M0 0l-4 18 2-1-6 15 4-2-9 19 6-3-11 20 8-4-13 22 11-5-16 21 24-5v12h8V95l24 5-16-21 11 5-13-22 8 4-11-20 6 3-9-19 4 2-6-15 2 1z"/>
      <g id="sv-house">
        <path fill="var(--tegel)" d="M0 0h46v25H0z"/><path fill="var(--sot)" d="M-4 1L4-12H38L50 1H29L21-9 16 1Z"/>
        <path fill="var(--hard)" d="M23 1h23v24H23z" opacity=".6"/>
        <path fill="var(--k-3500)" d="M6 8h6v9H6zM27 8h5v9h-5zM36 8h5v9h-5z"/>
      </g>
    </defs>
    <path d="M0 0H400V380H0z" fill="url(#sv-sky)"/>
    <g className="sv-stars" fill="var(--ute-sno)">
      {Array.from({length:31},(_,i)=><circle key={i} cx={(31+i*83)%393} cy={8+(i*61)%168} r={i%4===0?1.5:0.8}/>)}
    </g>
    <g className="sv-sun">
      <circle cx="264" cy="106" r="44" opacity=".12"/><circle cx="264" cy="106" r="37" opacity=".18"/><circle cx="264" cy="106" r="31"/>
    </g>
    <g fill="var(--ute-vinterbla)">
      <path opacity=".34" d="M0 159Q70 129 149 190T400 159V252H0Z"/>
      <path opacity=".48" d="M0 171 Q117 201 213 189T400 132V253H0Z"/>
      <path opacity=".62" d={pines(0,217,101,4,36)}/>
      <path d="M0 214Q104 154 220 225T400 211V260H0Z"/>
    </g>
    <path fill="var(--ute-midnatt)" d={pines(305,232,25,4,64)}/>
    <path fill="var(--ute-midnatt)" d="M0 217L226 240 400 219V277H0Z"/>
    <use href="#sv-house" x="281" y="215"/>
    <rect y="237" width="400" height="143" fill="var(--himmel-1)"/>
    <rect y="237" width="400" height="143" fill="var(--ute-vinterbla)" opacity=".42"/>
    <path fill="none" stroke="var(--ute-sno)" strokeWidth="1.25" opacity=".5" d="M0 239h400M121 247h69m19 0h26m28 0h38m-116 8h39m19-1h30m-50 9h52m-86 7h30m-51 9h75m-24 9h49m-75 7h54m-97 11h49m27 6h44m-79 7h44m-24 8h80m-44 13h23"/>
    <path stroke="var(--k-3500)" strokeWidth="2" opacity=".84" d="M284 242h35m-28 4h22m-19 6h13m-25 8h30m-19 8h8"/>
    <g fill="var(--ute-midnatt)">
      <path d="M400 239Q313 252 300 286T166 346L0 294V380H400Z"/>
      <use href="#sv-pine" transform="translate(324 203) scale(.8)"/>
      <use href="#sv-pine" transform="translate(369 90) scale(1.75)"/>
      <use href="#sv-pine" transform="translate(288 243) scale(.72)"/>
      <use href="#sv-pine" transform="translate(243 296) scale(.52)"/>
    </g>
    <path fill="var(--ute-sno)" opacity=".85" d="M400 280 Q285 281 216 329L116 363H400Z"/>
    <path fill="var(--ute-sno)" d="M400 325Q314 305 184 364L145 380H400Z"/>
    <path d="M199 0V380M0 180H400" stroke="var(--sot)" strokeWidth="7"/>
  </svg>;
}

export function Hearth(){
  return <div className="sv-hearth" aria-hidden="true">
    <div className="sv-arch askfilm"><Window/></div>
    <div className="sv-hearth-halo sken"/>
    <div className="sv-firewood"/>
    <div className="sv-hotplate"/>
    <div className="sv-stove">
      <div className="sv-pipe"/>
      <div className="sv-body askfilm">
        <div className="sv-glass"><Fire/></div>
        <div className="sv-handle"/>
        <div className="sv-baseplate"/>
        <div className="sv-logbox"/>
      </div>
    </div>
    <div className="sv-reflection"/>
  </div>;
}
