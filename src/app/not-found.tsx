import Link from 'next/link';
import { Icon } from '@/components/guide/icons';

export default function NotFound(){
  return <div className="sv"><section className="sv-page sv-wrap">
    <p className="sv-kicker">404</p>
    <h1>Sidan finns inte</h1>
    <p className="sv-lead">Sök efter en modell eller välj ett varumärke i katalogen.</p>
    <Link className="sv-btn" href="/eldstader">Alla eldstäder <Icon/></Link>
  </section></div>
}
