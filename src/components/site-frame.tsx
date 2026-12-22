'use client';
import { usePathname } from 'next/navigation';
import { Header } from './guide/navigation';
import type { Brand } from '@/lib/guide';

export default function SiteFrame({ children, footer, brands }: {
  children:React.ReactNode; footer:React.ReactNode; brands:Brand[];
}){
  // The studio supplies its own contact action to the same header.
  const studio = usePathname() === '/designa';
  return <>
    {studio ? children : <><Header brands={brands}/><main id="main">{children}</main></>}
    {footer}
  </>;
}
