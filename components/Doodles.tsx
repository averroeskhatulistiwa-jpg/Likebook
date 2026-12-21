// Ilustrasi orisinal likebook (SVG murni, tanpa gambar luar).
// Gaya: garis hitam tebal, warna aksen datar, kepala bulat sederhana.

const INK = "#111111";

type PersonProps = {
  x: number;
  y: number; // titik kaki
  head: string;
  shirt: string;
  pants?: string;
  hold?: "book" | "phone" | "none";
  scale?: number;
  flip?: boolean;
};

export function Person({ x, y, head, shirt, pants = INK, hold = "book", scale = 1, flip = false }: PersonProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} stroke={INK} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
      {/* kaki */}
      <path d="M-14 -70 L-20 -4 L-36 -2" fill="none" stroke={pants} strokeWidth={14} />
      <path d="M14 -70 L22 -4 L40 -2" fill="none" stroke={pants} strokeWidth={14} />
      {/* badan */}
      <rect x={-32} y={-150} width={64} height={88} rx={26} fill={shirt} />
      {/* kepala */}
      <circle cx={0} cy={-184} r={34} fill={head} />
      <circle cx={-10} cy={-188} r={2.6} fill={INK} />
      <circle cx={10} cy={-188} r={2.6} fill={INK} />
      <path d="M-9 -174 Q0 -166 9 -174" fill="none" />
      {/* tangan + benda */}
      {hold === "book" && (
        <>
          <path d="M-28 -126 Q-6 -104 12 -112" fill="none" stroke={shirt} strokeWidth={12} />
          <path d="M28 -126 Q30 -108 18 -108" fill="none" stroke={shirt} strokeWidth={12} />
          <path d="M-4 -128 L26 -120 L26 -92 L-4 -100 Z" fill="#FFFFFF" />
          <path d="M26 -120 L52 -128 L52 -100 L26 -92" fill="#FFFFFF" />
        </>
      )}
      {hold === "phone" && (
        <>
          <path d="M28 -128 Q46 -120 44 -146" fill="none" stroke={shirt} strokeWidth={12} />
          <rect x={36} y={-172} width={18} height={30} rx={4} fill={INK} transform="rotate(14 45 -157)" />
          <path d="M-28 -126 Q-40 -100 -34 -84" fill="none" stroke={shirt} strokeWidth={12} />
        </>
      )}
    </g>
  );
}

export function OpenBook({ x, y, w = 160, fill = "#FFFFFF" }: { x: number; y: number; w?: number; fill?: string }) {
  const h = w * 0.55;
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
      <path d={`M0 0 Q${-w * 0.25} ${-h * 0.18} ${-w / 2} ${-h * 0.05} L${-w / 2} ${h * 0.8} Q${-w * 0.25} ${h * 0.68} 0 ${h * 0.85} Z`} fill={fill} />
      <path d={`M0 0 Q${w * 0.25} ${-h * 0.18} ${w / 2} ${-h * 0.05} L${w / 2} ${h * 0.8} Q${w * 0.25} ${h * 0.68} 0 ${h * 0.85} Z`} fill={fill} />
      {[0.18, 0.32, 0.46].map((k) => (
        <g key={k}>
          <path d={`M${-w * 0.4} ${h * k} L${-w * 0.1} ${h * (k + 0.04)}`} strokeWidth={2} />
          <path d={`M${w * 0.1} ${h * (k + 0.04)} L${w * 0.4} ${h * k}`} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
}

/** Kartu ilustrasi: lingkaran warna + tokoh + benda. */
export function CircleScene({ bg, variant }: { bg: string; variant: "stack" | "read" | "doubt" | "spark" }) {
  return (
    <svg viewBox="0 0 320 260" role="img" aria-hidden="true" style={{ width: "100%", height: "auto", display: "block" }}>
      <circle cx={160} cy={140} r={112} fill={bg} stroke={INK} strokeWidth={3} />
      {variant === "stack" && (
        <g stroke={INK} strokeWidth={3}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={70 + (i % 2) * 8} y={196 - i * 22} width={110} height={22} rx={3} fill={["#FFFFFF", "#FF6A3D", "#26C6B0", "#FFFFFF", "#FF90E8", "#FFFFFF"][i]} />
          ))}
          <Person x={236} y={244} head="#FF90E8" shirt="#FFFFFF" hold="none" scale={0.72} flip />
          <text x={232} y={76} fontSize={30} fontFamily="monospace" stroke="none" fill={INK}>?!</text>
        </g>
      )}
      {variant === "read" && (
        <g>
          <Person x={160} y={248} head="#FF90E8" shirt="#FFC83D" hold="book" scale={0.86} />
          <g stroke={INK} strokeWidth={3} fill="none">
            <path d="M98 70 l-12 -12 M222 70 l12 -12 M160 52 l0 -16" />
          </g>
        </g>
      )}
      {variant === "doubt" && (
        <g>
          <Person x={160} y={248} head="#FF6A3D" shirt="#FFFFFF" hold="phone" scale={0.86} />
          <g stroke={INK} strokeWidth={3} fill="#FFFFFF">
            <path d="M70 64 q-4 -26 22 -26 q26 0 22 26 q-2 14 -22 14 l-12 12 l2 -14 q-10 -4 -12 -12 z" />
          </g>
          <text x={83} y={70} fontSize={22} fontFamily="monospace" fill={INK}>..?</text>
        </g>
      )}
      {variant === "spark" && (
        <g>
          <OpenBook x={160} y={150} w={170} />
          <g stroke={INK} strokeWidth={3} fill="#FFC83D">
            <path d="M160 50 l8 22 l22 8 l-22 8 l-8 22 l-8 -22 l-22 -8 l22 -8 z" />
            <path d="M232 92 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#FF90E8" />
            <path d="M92 100 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#26C6B0" />
          </g>
        </g>
      )}
    </svg>
  );
}
