import Link from 'next/link';

const paths = {
  check:'m4 12 5 5L20 6',
  retry:'M3 4v6h6M3 10a9 9 0 1 1 1.7 7',
  down:'m5 9 7 7 7-7', arrow:'M3 12h17m-7-7 7 7-7 7', up:'M5 19 19 5M6 5h13v13',
  heart:'M20.7 5.3a5.6 5.6 0 0 0-7.9 0l-.8.9-.8-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.7-7.8a5.6 5.6 0 0 0 0-7.9Z',
  search:'M17 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 6.5 6.5',
  menu:'M2 5h20M2 12h20M2 19h20',close:'M4 4l16 16M4 20 20 4'
};
export function Icon({name='arrow',size=19}:{name?:keyof typeof paths;size?:number}){
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
export function Logo(){
  return <Link href="/" className="sv-logo" aria-label="Stockholm Vedspisar, startsida">
    <svg aria-hidden="true" width="32" height="40" viewBox="0 0 32 40" fill="var(--accent)">
      <path d="M12.8 39C5.4 37.4 1 31.7 1 24.9c0-9.5 10.6-13 9.1-24.6 6.3 3.5 12.2 10.2 11.6 18.5 2.7-2 4-5.3 4.1-7.6 3.7 4.4 5.4 8.8 5.1 14-.4 7.3-5.9 12.8-12.5 13.9 7.6-6.8 1.1-14.4-3-19.2 1.8 7.5-10.4 11.2-2.6 19.1Z"/>
    </svg>Stockholm Vedspisar</Link>;
}
