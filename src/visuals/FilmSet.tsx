import type { PathId } from '../content/paths';

export function FilmSet({path, time, light}: {path: PathId; time: number; light: string}) {
  if(path === 'stage') return <>
    <path d="M0 0H640V360H0Z" fill="#4c2746"/>
    <path d="M0 0H640V360H0Z" fill={light}/>
    {Array.from({length:18},(_,i)=><path key={i} d={`M${i*39-30} -12q30 125-12 374h31Q${i*39+36} 170 ${i*39} -12Z`} fill="#421637" opacity=".45"/>)}
    <path fill="#ffe39d" opacity=".26" d={`M${400+20*Math.sin(time)} 0L80 330H520L446 0Z`}/>
    <ellipse cx="293" cy="325" rx="233" ry="28" fill="#ffbd68" opacity=".48"/>
    {Array.from({length:15},(_,i)=><circle key={i} cx={i*48} cy={28+27*Math.sin(i*.22)} r="4" fill="#ffe59b"/>)}
  </>;
  const night = path === 'overthinking';
  return <>
    <rect width="640" height="360" fill={night ? '#303151' : '#81b4a4'}/>
    <rect width="640" height="360" fill={light}/>
    <g transform={night ? 'translate(330 0)' : 'translate(18 0)'}>
      <rect y="22" width="278" height="196" fill={night?'#272f64':'#ffdf9d'}/>
      <circle cx={196-time*3} cy="80" r="36" fill="#fff1bb"/>
      {Array.from({length:10},(_,i)=><g key={i} transform={`translate(${i*28} ${132+24*Math.sin(i*4)})`}>
        <rect width="28" height={86-24*Math.sin(i*4)} fill={night?'#191f48':'#d69267'}/>
        <path d="M6 10h5v9H6ZM17 10h5v9h-5ZM6 27h5v9H6Z" fill="#ffdc87" opacity={.6+.3*Math.cos(time+i)}/>
      </g>)}
      <path d="M0 22H278V218H0ZM91 22V218M185 22V218M0 104H278" stroke={night?'#191f38':'#fff1bc'} strokeWidth="9" fill="none"/>
      {night && Array.from({length:16},(_,i)=><path key={i} stroke="#bccfff" opacity=".5" d={`M${14+i*16} ${30+(time*100+i*37)%157}l-3 14`}/>)}
    </g>
    {night ? <g>
      <path d="M10 228H177V34H10ZM10 119H177" fill="#201f3c" stroke="#693e55" strokeWidth="11"/>
      {['#7064a3','#cf7470','#df975d','#5a7891','#d48c80'].map((fill,i)=><rect key={fill} x={27+23*i} y={50+i*4} width="21" height={61-i*4} fill={fill}/>)}
    </g> : <g>
      <rect x="332" y="24" width="290" height="181" fill="#185354" stroke="#bb784e" strokeWidth="11"/>
      <path stroke="#cae7ce" fill="none" strokeWidth="3" d="M368 66h100m-100 17h54m56 77 53-79 52 79ZM531 81v79"/>
      <path d="M50 25H180L640 340H450Z" fill="#fffac9" opacity=".25"/>
    </g>}
  </>;
}
