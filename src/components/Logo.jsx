export default function Logo({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 100 90" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Cart handle */}
      <path d="M5 16 Q4 8 12 8 L20 8" stroke="#1565C0" strokeWidth="5" strokeLinecap="round" fill="none"/>

      {/* Main cart body — E shape:
          Three horizontal bars connected on left = E
          The bars also form top/mid/bottom of cart */}

      {/* Top bar — long, rounded */}
      <path d="M12 16 Q10 16 10 20 L10 24 Q10 28 14 28 L72 28 Q76 28 76 24 L76 20 Q76 16 72 16 Z" fill="#1565C0"/>

      {/* Left spine connecting all bars */}
      <path d="M10 20 L10 58 Q10 62 14 62 L18 62 L18 20 Z" fill="#1565C0"/>

      {/* Middle bar of E — shorter */}
      <path d="M18 38 L58 38 Q62 38 62 42 L62 46 Q62 50 58 50 L18 50 Z" fill="#1565C0"/>

      {/* Bottom bar of E — same length as top */}
      <path d="M10 54 L10 62 Q10 66 14 66 L72 66 Q76 66 76 62 L76 58 Q76 54 72 54 Z" fill="#1565C0"/>

      {/* M letter — sits to the right, overlapping with E top area */}
      {/* M is formed by two verticals with a V/peak in middle */}
      {/* Left leg of M */}
      <path d="M68 16 Q66 14 64 16 L64 54 Q64 58 68 58 L72 58 L72 16 Z" fill="#1565C0"/>
      {/* Right leg of M */}
      <path d="M88 16 Q90 14 92 16 L92 54 Q92 58 88 58 L84 58 L84 16 Z" fill="#1565C0"/>
      {/* M peak/valley - left diagonal */}
      <path d="M68 16 L80 36 L72 36 L68 20 Z" fill="#1565C0"/>
      {/* M peak/valley - right diagonal */}
      <path d="M88 16 L80 36 L84 36 L90 20 Z" fill="#1565C0"/>

      {/* Wheels */}
      <circle cx="28" cy="76" r="7" fill="#1565C0"/>
      <circle cx="64" cy="76" r="7" fill="#1565C0"/>
    </svg>
  )
}