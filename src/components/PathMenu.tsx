import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, type PathInfo } from '../content/paths';

export function PathMenu({path}:{path:PathInfo}) {
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if (!open) return;
    const outside=(event:PointerEvent)=>{
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown',outside);
    return ()=>document.removeEventListener('pointerdown',outside);
  },[open]);
  return <div className="relative" ref={root}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false);}}
    onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus();}}}>
    <button ref={toggle} aria-expanded={open} aria-label="Journey menu"
      onClick={()=>setOpen(!open)} className="flex min-h-11 items-center gap-1 rounded-full bg-teal px-2 text-sm font-bold text-white sm:px-4">
      <span className="hidden lg:inline">{path.title}</span>
      <span className="lg:hidden">Journey</span>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" className={open?'rotate-180':''}>
        <path d="M3 6l5 5 5-5" stroke="currentColor" fill="none" strokeWidth="2"/>
      </svg>
    </button>
    {open && <nav aria-label="Journey choices" className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[90vw] rounded-3xl border border-teal/15 bg-white p-3 text-sm text-teal shadow-card">
      <Link to={'/path/'+path.id} aria-label="Journey overview" className="block rounded-xl bg-cream p-3 font-bold">{path.title} · Overview</Link>
      <p className="px-3 pb-1 pt-4 text-xs font-bold uppercase tracking-widest">Change path</p>
      {PATHS.filter(p=>p.id!==path.id).map(p=><Link key={p.id} className="block rounded-xl p-3 hover:bg-cream" to={'/path/'+p.id}>{p.title}</Link>)}
      <Link className="block border-t border-teal/15 p-3 font-bold" to="/#paths">Choose a path</Link>
      <Link className="block px-3 py-2 font-bold" to="/history">History</Link>
    </nav>}
  </div>;
}
