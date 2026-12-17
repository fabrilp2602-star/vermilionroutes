export const stayLabels: Record<string,string[]> = {
 es:['Hoteles y cruceros','Todos','Hoteles','Cruceros','Ver habitaciones','Ver cabinas','Fotos de los destinos. Consulta los espacios y servicios en cada establecimiento.'],
 en:['Hotels and cruises','All','Hotels','Cruises','View rooms','View cabins','Destination photos. Explore rooms and services on each property’s site.'],
 fr:['Hôtels et croisières','Tous','Hôtels','Croisières','Voir les chambres','Voir les cabines','Photos des destinations. Découvrez les espaces sur le site de chaque établissement.'],
 de:['Hotels und Kreuzfahrten','Alle','Hotels','Kreuzfahrten','Zimmer ansehen','Kabinen ansehen','Fotos der Reiseziele. Räume und Leistungen finden Sie beim jeweiligen Anbieter.'],
 it:['Hotel e crociere','Tutti','Hotel','Crociere','Vedi camere','Vedi cabine','Foto delle destinazioni. Scopri gli spazi sul sito di ogni struttura.'],
 pt:['Hotéis e cruzeiros','Todos','Hotéis','Cruzeiros','Ver quartos','Ver cabines','Fotos dos destinos. Confira os espaços no site de cada estabelecimento.'],
 zh:['酒店与游轮','全部','酒店','游轮','查看客房','查看客舱','图片展示目的地风光。请前往各官网查看房间和设施。'],
 ja:['ホテルとクルーズ','すべて','ホテル','クルーズ','客室を見る','船室を見る','写真は各地の風景です。客室や設備は各施設のサイトでご覧ください。']
};
export const stays = [
 ['dann','Dann Carlton','Quito','quito-colonial-16-9','hotelesdann.com/dann-carlton-quito/habitaciones-en-quito/'],
 ['galaxy','EcoGalaxy','Galápagos','galapagos-isabela-island-16-9','www.galaxycruises.com/ecogalaxy-catamaran'],
 ['suchipakari','Suchipakari','Napo','amazon-river-16-9','www.suchipakari.com/es/el-lodge'],
 ['samari','Samari Spa Resort','Baños','pailon-del-diablo-16-9','samarispa.com/'],
 ['andaluza','La Andaluza','Chimborazo','chimborazo-volcano-16-9','www.hosteriaandaluza.com/'],
 ['ikala','Ikala Galápagos','Puerto Ayora','galapagos-isabela-island-16-9.1','ikalagalapagoshotel.com/'],
 ['wyndham','Wyndham Garden','Quito','quito-iglesia-de-san-francisco-16-9','www.wyndhamhotels.com/wyndham-garden/quito-ecuador/wyndham-garden-quito/overview'],
 ['nemo','Nemo I','Galápagos','galapagos-isabela-island-16-9.2','www.visitgalapagos.travel/sailing-cruises/nemo-i/details.html'],
 ['sangay','Sangay Spa Hotel','Baños','pailon-del-diablo-16-9','www.hotelsangay.com/']
].map(([id,name,city,image,url])=>({id,name,city,image:'/images/tours/16-9/'+image+'.webp',url:'https://'+url,kind:['nemo','galaxy'].includes(id)?3:2}));

export function stayLink(lang:string,name:string){
 const item=stays.find(s=>name.toLowerCase().includes(s.id));
 return item ? '/'+lang+'/hoteles-y-cruceros#'+item.id : undefined;
}
