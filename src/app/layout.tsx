import type { Metadata } from 'next';
import Link from 'next/link';
import SiteFrame from '@/components/site-frame';
import { Logo } from '@/components/guide/icons';
import { siteCreator, siteUrl } from '@/lib/site';
import { contactEmail, contactHref } from '@/lib/contact';
import { brands } from '@/lib/guide-data';
import { readFileSync } from 'node:fs';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './globals.css';
import './shop-theme.css';
import './levande-varme.css';
import './guide.css';

const lightScript=readFileSync(process.cwd()+'/src/lib/stockholmsljus.js','utf8');

export const metadata:Metadata={
  metadataBase:new URL(siteUrl),
  creator:siteCreator,
  title:{default:'Kaminer, vedspisar och insatser | Stockholm Vedspisar',template:'%s | Stockholm Vedspisar'},
  description:'Hitta rätt eldstad. Jämför mått, effekt och priser på kaminer, vedspisar och insatser från bland andra Jøtul, Kratki och Contura.',
  openGraph:{type:'website',locale:'sv_SE',siteName:'Stockholm Vedspisar'},
  icons:{icon:'/favicon.svg'}
};
function Footer(){
  return <footer className="sv sv-footer"><div className="sv-wrap">
    <div className="sv-footer-brand">
      <Logo/>
      <a className="sv-email" href={contactHref}>{contactEmail}</a>
    </div>
    <div><Link href="/eldstader">Eldstäder</Link><Link href="/varumarken">Varumärken</Link><Link href="/guider">Guider</Link><Link href="/inspiration">Inspiration</Link><Link href="/om-katalogen">Så jämför vi</Link><Link href="/om-eldstader">Om våra eldstäder</Link></div>
    <div><Link href="/designa">Designstudio</Link><Link href="/kontakt">Kontakt</Link><Link href="/integritet">Integritet & bilder</Link></div>
    <small><span>© {new Date().getFullYear()} Stockholm Vedspisar</span><span>Byggd av {siteCreator}</span></small>
  </div></footer>
}
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="sv" data-scroll-behavior="smooth" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:lightScript}}/></head>
    <body>
    <a className="skip-link" href="#main">Hoppa till innehåll</a>
    <SiteFrame brands={brands} footer={<Footer/>}>{children}</SiteFrame>
  </body></html>
}
