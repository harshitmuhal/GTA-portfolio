import { memo } from 'react'

const buildings = [
  [0, 390, 52, 140], [57, 354, 53, 176], [118, 404, 38, 126], [166, 331, 72, 199],
  [249, 367, 46, 163], [307, 300, 58, 230], [375, 357, 44, 173], [430, 403, 66, 127],
  [508, 346, 55, 184], [577, 377, 40, 153], [626, 278, 65, 252], [704, 319, 80, 211],
  [799, 378, 49, 152], [860, 336, 50, 194], [923, 288, 70, 242], [1006, 355, 47, 175],
  [1066, 249, 62, 281], [1144, 321, 76, 209], [1235, 370, 45, 160], [1296, 299, 64, 231],
  [1377, 363, 63, 167], [1451, 329, 66, 201], [1532, 388, 68, 142],
]

function Palm({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-11 0Q15-138-15-297L-3-300Q35-145 10 0Z" fill="#111b27" />
      <path d="M-3-285Q17-145 4-24" fill="none" stroke="#49303b" strokeWidth="3" />
      <g className="palm-crown" style={{ transformOrigin: '-8px -295px' }}>
        <path d="M-8-296Q-83-368-143-308Q-93-329-47-299L-117-309Q-62-286-8-296Z" />
        <path d="M-8-296Q-101-300-120-230Q-80-278-8-296Z" />
        <path d="M-8-296Q-71-266-62-210Q-42-262-8-296Z" />
        <path d="M-8-296Q-31-381 27-384Q-7-355-8-296Z" />
        <path d="M-8-296Q63-368 124-312Q67-336-8-296Z" />
        <path d="M-8-296Q92-317 131-249Q74-289-8-296Z" />
        <path d="M-8-296Q64-280 68-211Q37-263-8-296Z" />
        <path d="M-8-296Q-55-364-97-361Q-46-337-8-296Z" />
      </g>
    </g>
  )
}

export const CityEnvironment = memo(function CityEnvironment({ id = 'hero-city', night = false }: { id?: string; night?: boolean }) {
  return (
    <div className={`city-environment ${night ? 'is-night' : ''}`} aria-hidden="true">
      <svg className="city-art" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-sky`} x2="0" y2="1">
            <stop stopColor={night ? '#141730' : '#454660'} />
            <stop offset=".35" stopColor={night ? '#593455' : '#b66b83'} />
            <stop offset=".65" stopColor={night ? '#b66479' : '#f7ac8e'} />
            <stop offset="1" stopColor="#f5c29d" />
          </linearGradient>
          <linearGradient id={`${id}-water`} x2=".15" y2="1">
            <stop stopColor="#c9868d" /><stop offset=".2" stopColor="#7d7089" />
            <stop offset=".65" stopColor="#3e5b72" /><stop offset="1" stopColor="#182b3a" />
          </linearGradient>
          <linearGradient id={`${id}-sun`} x2="0" y2="1">
            <stop stopColor="#ffe8b6" /><stop offset="1" stopColor="#ffba96" />
          </linearGradient>
          <linearGradient id={`${id}-reflection`} x2="0" y2="1">
            <stop stopColor="#ffd4aa" stopOpacity=".6" /><stop offset="1" stopColor="#f6af9b" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-road`} x2="1" y2="1">
            <stop stopColor="#2b273b" /><stop offset="1" stopColor="#111c29" />
          </linearGradient>
          <pattern id={`${id}-windows`} width="15" height="21" patternUnits="userSpaceOnUse">
            <path d="M5 5h4v8H5z" fill="#f3b99c" opacity=".52" />
          </pattern>
          <pattern id={`${id}-waterlines`} width="270" height="43" patternUnits="userSpaceOnUse">
            <path d="M0 12h70m50 0h46m35 19h65M27 33h74" fill="none" stroke="#f3c8b3" strokeWidth="1.5" opacity=".17" />
          </pattern>
          <filter id={`${id}-glow`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect width="1600" height="1000" fill={`url(#${id}-sky)`} />
        <g className="sky-clouds" fill="none" stroke="#f6c1ae" opacity=".11" strokeLinecap="round">
          <path d="M-100 164Q130 109 394 159T830 156M1070 111Q1330 72 1690 140" strokeWidth="29" />
          <path d="M170 241Q394 217 570 247M1150 236Q1400 206 1680 256" strokeWidth="9" />
        </g>
        <g className="sun-disc">
          <circle cx="1115" cy="387" r="141" fill="#ffc5a0" opacity=".08" />
          <circle cx="1115" cy="387" r="113" fill={`url(#${id}-sun)`} />
          <path d="M1002 414h226m-223 13h217m-213 15h208m-191 18h177m-149 19h120" stroke="#d69488" strokeWidth="5" opacity=".55" />
        </g>
        <g className="distant-city" fill="#8b667b" opacity=".47">
          {buildings.map(([x, y, w, h], i) => <rect key={x} x={x - 30} y={y + 85} width={w + 12} height={h} rx={i % 3 === 0 ? 8 : 0} />)}
        </g>
        <g className="skyline-layer">
          {buildings.map(([x, y, w, h], i) => (
            <g key={x}>
              <path d={`M${x} 548V${y + 85}h${w * .15}v-15h${w * .7}v15h${w * .15}V548Z`} fill={i % 3 === 0 ? '#34344c' : '#443c53'} />
              <rect className={`building-windows windows-${i % 3}`} x={x + 4} y={y + 93} width={w - 8} height={h - 28} fill={`url(#${id}-windows)`} />
              {i % 4 === 0 && <path d={`M${x + 2} ${y + 89}h${w - 4}`} stroke="#f394ad" strokeWidth="2" />}
            </g>
          ))}
          <g transform="translate(1180 437)" fill="none" stroke="#e9a6ac" strokeWidth="2" opacity=".8">
            <circle r="43" /><path d="M0-43v86M-43 0h86M-30-30l60 60m0-60-60 60M-17 63 0 0l17 63" />
          </g>
          <path d="M0 544H1600" stroke="#ffc7b3" strokeWidth="3" opacity=".7" />
        </g>
        <g className="aircraft" transform="translate(200 195)">
          <g fill="#292b40">
            <path d="M0 0h34l15 9-9 10H8L0 12h-30l-9-16h7l9 10H0Z" />
            <path d="M18 0v-8h4v8M-10-10h66v2h-66M8 23h34v3H8Z" />
          </g>
          <path className="aircraft-beacon" d="M44 9h3" stroke="#ffb5a4" strokeWidth="3" />
        </g>
        <rect y="547" width="1600" height="453" fill={`url(#${id}-water)`} />
        <path className="sun-reflection" d="M1069 551h92l131 449H916Z" fill={`url(#${id}-reflection)`} />
        <g className="ocean-ripples">
          <rect x="-270" y="557" width="2140" height="500" fill={`url(#${id}-waterlines)`} />
          <path d="M720 614h340m-430 63h580M465 787h720m-912 96h651" stroke="#edb4aa" opacity=".2" fill="none" strokeWidth="3" />
        </g>
        <g className="city-reflections" strokeWidth="3" opacity=".22">
          {buildings.filter((_, i) => i % 2 === 0).map(([x, , w], i) => <path key={x} d={`M${x + w / 2} 553v${35 + i * 7}`} stroke={i % 2 ? '#f2bfa4' : '#f494b3'} />)}
        </g>
        <g className="coastal-road">
          <path d="M-100 672Q340 572 740 676T1700 756" fill="none" stroke="#deb2a1" strokeWidth="64" />
          <path d="M-100 673Q340 573 740 677T1700 757" fill="none" stroke={`url(#${id}-road)`} strokeWidth="54" />
          <path d="M-100 673Q340 573 740 677T1700 757" fill="none" stroke="#ca998f" strokeWidth="1.5" strokeDasharray="22 24" />
          <path d="M-100 707Q340 607 740 711T1700 791" fill="none" stroke="#121e2c" strokeWidth="12" />
          {[100, 340, 580, 820, 1060, 1300, 1540].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i < 3 ? 611 + Math.abs(i - 1) * 11 : 650 + (i - 3) * 24})`}>
              <path d="M0 0v-56q0-12 15-12h14" fill="none" stroke="#343044" strokeWidth="3" />
              <path d="M18-68h16" stroke="#ffdaaa" strokeWidth="3" />
              <circle cx="27" cy="-66" r="8" fill="#ffd1a1" opacity=".4" filter={`url(#${id}-glow)`} />
            </g>
          ))}
          <g className="car car-one">
            <rect x="-16" y="-6" width="33" height="12" rx="4" fill="#e0b0aa" />
            <rect x="-7" y="-5" width="15" height="10" rx="2" fill="#40394f" />
            <path d="M18-4h5m-5 8h5" stroke="#ffe8bd" strokeWidth="3" />
            <path d="M19-4 64-14v28L19 4Z" fill="#ffe4c1" opacity=".08" />
          </g>
          <g className="car car-two">
            <rect x="-15" y="-5" width="30" height="11" rx="3" fill="#9a638b" />
            <path d="M-17-3h-5m5 7h-5" stroke="#ff856f" strokeWidth="3" />
          </g>
        </g>
        <g className="foreground-palms" fill="#111b27">
          <Palm x={80} y={985} scale={1.75} />
          <Palm x={-52} y={1005} scale={1.25} flip />
          <Palm x={1510} y={1010} scale={2.1} flip />
          <Palm x={1365} y={1008} scale={1.25} />
          <Palm x={286} y={1006} scale={.65} />
          <path d="M0 965Q200 923 350 988T740 1010H0Zm1600-19q-160-2-322 54h322Z" />
        </g>
        <g className="birds" fill="none" stroke="#4b3b50" strokeWidth="2.5" opacity=".7">
          <path d="M861 233q10-9 20 0 10-9 20 0m-85 20q7-7 14 0 7-7 14 0m42-36q6-5 12 0 6-5 12 0" />
        </g>
      </svg>
      <div className="scene-shade" />
    </div>
  )
})
