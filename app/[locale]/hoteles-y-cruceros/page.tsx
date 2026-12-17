import { stayLabels } from '@/data/stays';
import Gallery from './Gallery';

type Props = {params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props){
 const {locale}=await params;
 const [title,,,,,,description]=stayLabels[locale] ?? stayLabels.en;
 const languages=Object.fromEntries(Object.keys(stayLabels).map(lang=>[lang,'https://www.vermilionroutes.com/'+lang+'/hoteles-y-cruceros']));
 return {title:title+' · Ecuador & Galápagos | Vermilion Routes',description,alternates:{canonical:languages[locale],languages:{...languages,'x-default':languages.en}}};
}
export default async function Page({params}:Props){
 const {locale}=await params;
 return <Gallery locale={locale}/>;
}
