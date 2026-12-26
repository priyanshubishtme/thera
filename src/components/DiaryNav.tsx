import '../diary.css';
import { NavLink } from 'react-router-dom';

export function DiaryNav(){
  return <nav aria-label="Diaries" className="diary-tabs">
    <NavLink end to="/journal">Personal journal</NavLink>
    <NavLink to="/community">Community diary</NavLink>
  </nav>;
}
