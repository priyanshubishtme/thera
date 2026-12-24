import { NavLink } from 'react-router-dom';
export function ResourceNav() {
  return <nav aria-label="About and research" className="mb-6 flex flex-wrap gap-2">
    {[['/about', 'About'], ['/sources', 'Study records'], ['/surveys', 'Survey charts'], ['/privacy', 'Privacy and limits']].map(([to, label]) =>
      <NavLink key={to} to={to} className={({ isActive }) => `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-bold ${isActive ? 'border-teal bg-teal text-white' : 'border-teal/20 bg-white text-teal hover:bg-teal/5'}`}>{label}</NavLink>)}
  </nav>;
}
