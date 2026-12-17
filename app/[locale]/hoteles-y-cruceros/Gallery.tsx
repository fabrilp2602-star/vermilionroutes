'use client';
import Image from 'next/image';
import {useState} from 'react';
import {ArrowUpRight,Hotel,Ship} from 'lucide-react';
import {stayLabels,stays} from '@/data/stays';

export default function Gallery({locale}:{locale:string}){
 const [filter,setFilter]=useState(1);
 const t=stayLabels[locale] ?? stayLabels.en;
 return <main className="min-h-screen bg-stone-50 text-zinc-950 dark:bg-slate-950 dark:text-white">
  <div className="mx-auto max-w-7xl px-5 pb-36 pt-36 md:px-10 md:pt-44">
   <p className="text-xs font-bold uppercase tracking-[.25em] text-emerald-800 dark:text-emerald-300">Ecuador · Galápagos</p>
   <h1 className="mt-3 font-serif text-4xl font-bold md:text-6xl">{t[0]}<span className="sr-only"> · Ecuador & Galápagos · Vermilion Routes</span></h1>
   <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-700 dark:text-zinc-300">{t[6]}</p>
   <div className="my-7 flex flex-wrap gap-2">{[1,2,3].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>setFilter(k)} className="rounded-full border border-zinc-400/50 px-4 py-2 text-sm font-semibold aria-pressed:bg-emerald-800 aria-pressed:text-white">{t[k]}</button>)}</div>
   <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
    {stays.filter(s=>filter===1||s.kind===filter).map(s=>{
     const Icon=s.kind===3?Ship:Hotel;
     return <a key={s.id} id={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="group scroll-mt-36 rounded-3xl p-2 target:ring-2 target:ring-amber-500 focus-visible:ring-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl"><Image fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" src={s.image} alt=""/></div>
      <div className="mt-4 flex items-center gap-2 text-sm"><Icon size={16}/>{s.city} · {t[s.kind]}</div>
      <h2 className="my-1 font-serif text-2xl font-semibold">{s.name}</h2>
      <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 group-hover:underline dark:text-emerald-300">{t[s.kind+2]}<ArrowUpRight size={16}/></span>
     </a>
    })}
   </div>
  </div>
 </main>
}
