import { useId } from 'react'

export function HeavyLiftHelicopter() {
  const id = useId().replaceAll(':', '')
  return (
    <svg viewBox="0 0 900 280" className="heavy-lift-art" fill="none">
      <defs>
        <linearGradient id={`${id}-body`} x1="380" y1="66" x2="490" y2="176" gradientUnits="userSpaceOnUse">
          <stop stopColor="#82939e" /><stop offset=".35" stopColor="#384754" /><stop offset=".76" stopColor="#1c2938" /><stop offset="1" stopColor="#101a27" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="285" y1="85" x2="378" y2="143" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b6e2dd" /><stop offset=".38" stopColor="#47687b" /><stop offset="1" stopColor="#16273c" />
        </linearGradient>
        <linearGradient id={`${id}-tail`} x1="548" y1="105" x2="790" y2="95" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3a4b5a" /><stop offset="1" stopColor="#182333" />
        </linearGradient>
        <linearGradient id={`${id}-rotor`} x1="80" y1="0" x2="810" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#bac9cc" stopOpacity="0" /><stop offset=".25" stopColor="#c0cbcc" stopOpacity=".4" /><stop offset=".5" stopColor="#e9dad0" stopOpacity=".8" /><stop offset=".75" stopColor="#c0cbcc" stopOpacity=".4" /><stop offset="1" stopColor="#bac9cc" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="sling-lines" stroke="#e1dad0" strokeWidth="1.8">
        <path d="M437 179 143 277M499 177 756 277" />
        <path d="M143 270v9m613-9v9" stroke="#ffc8af" strokeWidth="4" />
        <path d="m434 178 6 8 6-8m45-1 7 8 7-8" stroke="#657680" strokeWidth="3" />
      </g>
      <g className="rotor-wash" stroke="#e5c4ba" strokeWidth="1">
        <ellipse cx="450" cy="248" rx="163" ry="15" /><ellipse cx="450" cy="248" rx="210" ry="23" />
        <path d="M264 215q-35 20-70 18m449-21q44 22 76 16" />
      </g>
      <g className="helicopter-airframe">
        <path d="m526 102 242-12 30 13-38 12-235 23Z" fill={`url(#${id}-tail)`} stroke="#7d8d9855" />
        <path d="m727 94 32-62 24 2-4 60m-32 19 24 38 14-1-8-42" fill="#263544" stroke="#84969f55" />
        <path d="m664 105 53-11 38 15-48 12Z" fill="#586b76" />
        <path d="M380 77q-56-9-88 16l-35 32q-14 16 6 30 29 24 107 25l150-5q51-5 65-32l-24-36q-12-27-56-30Z" fill={`url(#${id}-body)`} stroke="#9eacb477" strokeWidth="1.4" />
        <path d="M286 104q21-24 64-24l20 12-3 49-91 4q-12-3-7-13Z" fill={`url(#${id}-glass)`} stroke="#a2c6cb88" />
        <path d="m322 85-6 58m53-49-33 3-3 45m-46-34 25-6" stroke="#152333" strokeWidth="4" />
        <path d="m285 106 21-13 9 2-11 34-28 6" fill="#c1dfd7" opacity=".16" />
        <path d="m389 91 65-2v62h-69Z" fill="#273645" stroke="#83949e88" />
        <path d="m399 99 44-1v27h-45Z" fill={`url(#${id}-glass)`} stroke="#152334" strokeWidth="2" />
        <path d="M395 137h17m50-44 58-2 17 45h-75Z" stroke="#7e8d9855" />
        <path d="m469 99 42-1 9 26-51 1Z" fill="#16293a" stroke="#799aa155" />
        <path d="M375 154q63 8 166-8l-17 23-150 6-86-20Z" fill="#15222f" />
        <path d="M375 154h128" stroke="#e3b2b9" strokeWidth="2" opacity=".6" />
        <path d="m490 80 13-12 31 5 18 21" fill="#53646e" stroke="#9ca7ac66" />
        <path d="m365 79 16-22h77l21 24" fill="#425360" stroke="#9ba8b166" />
        <path d="M387 61h56v17h-56Z" fill="#152430" />
        <path d="M393 64v11m8-11v11m8-11v11m8-11v11m8-11v11m8-11v11" stroke="#82929b" strokeWidth="2" />
        <path d="m455 59 20 1 13 14h-29Z" fill="#202c39" stroke="#8c9ca466" />
        <path d="M438 57V38h13v20" fill="#72818a" stroke="#c0c6c677" />
        <path d="M426 39h37" stroke="#233441" strokeWidth="7" />
        <path d="m325 167-15 24m203-23 13 21m-238 0h270m-269 0-13-7m282 7 15-7" stroke="#9aa7ad" strokeWidth="5" strokeLinecap="round" />
        <path d="m325 169-10 15m197-14 9 14m-222 9h240" stroke="#263441" strokeWidth="3" />
        <path d="m566 120 25 4-2 16-19-3Z" fill="#16212e" stroke="#9dabb066" />
        <path d="m263 146 16 3m256 12 13-2" stroke="#fff1ce" strokeWidth="4" strokeLinecap="round" />
        <path d="m781 65 6 2" stroke="#ff6d8b" strokeWidth="4" className="delivery-beacon" />
        <path d="M470 145h20m-20 4h20" stroke="#c6a9a0" strokeWidth="2" />
        <text x="392" y="146" fill="#e6cbbb" fontSize="8" fontFamily="monospace" letterSpacing="2">HM—001</text>
        <text x="600" y="109" fill="#b5bfc4" fontSize="6" fontFamily="monospace" letterSpacing="2">AFTERHOURS AIRLIFT</text>
        <g fill="#a5b1b8" opacity=".6">
          {[377, 459, 542].map(x => <g key={x}><circle cx={x} cy="91" r="1.1" /><circle cx={x} cy="151" r="1.1" /></g>)}
        </g>
        <g className="delivery-tail-rotor" style={{ transformOrigin: '778px 95px' }}>
          <path d="M778 71v48m-24-24h48" stroke="#b8bec0" strokeWidth="3" /><circle cx="778" cy="95" r="4" fill="#d2c8bc" />
        </g>
        <g className="delivery-main-rotor">
          <ellipse cx="445" cy="34" rx="354" ry="18" fill={`url(#${id}-rotor)`} opacity=".35" />
          <ellipse cx="445" cy="34" rx="354" ry="18" stroke="#c7c9c4" opacity=".12" />
          <path d="M84 34h722M175 23l541 23m-546-1 554-21" stroke={`url(#${id}-rotor)`} strokeWidth="5" strokeLinecap="round" />
          <path d="M390 34h110" stroke="#273845" strokeWidth="7" /><circle cx="445" cy="34" r="7" fill="#93a1a7" />
        </g>
      </g>
    </svg>
  )
}
