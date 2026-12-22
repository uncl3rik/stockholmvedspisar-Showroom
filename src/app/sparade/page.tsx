import { products } from '@/lib/guide-data';
import { Saved } from './saved';

export const metadata={title:'Sparade eldstäder',robots:{index:false}};
export default function Page(){
  return <Saved rows={products.map(({slug,name,brand,category,status,review,width,height,heightRange,depth,price,power,powerRange,nominal,sketch,image})=>
    ({slug,name,brand,category,status,review,width,height,heightRange,depth,price,power,powerRange,nominal,sketch,image}))}/>;
}
