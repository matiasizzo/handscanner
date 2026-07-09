'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const SCAN_SECONDS = 6.5
const DECAY_PER_SEC = 14 // % que retrocede al soltar

const READOUT_LINES = [
  'λ 447 nm · flavonoides séricos',
  'λ 473 nm · carotenoides dérmicos',
  'λ 528 nm · índice de perfusión capilar',
  'espectro Raman · colágeno tipo I/III',
  'bioimpedancia · hidratación intracelular',
  'λ 660 nm · saturación de oxígeno tisular',
  'matriz espectral · minerales traza (Zn·Se·Mg)',
  'fotopletismografía · variabilidad cardíaca',
  'λ 810 nm · actividad mitocondrial (CCO)',
  'firma antioxidante · glutatión estimado',
]

type Props = {
  onComplete: (seed: number) => void
  onProgress?: (energy: number) => void
}

export default function HandScanner({ onComplete, onProgress }: Props) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const [line, setLine] = useState(0)

  const holdingRef = useRef(false)
  const progressRef = useRef(0)
  const doneRef = useRef(false)
  const rafRef = useRef(0)
  const lastRef = useRef(0)

  const setHold = useCallback((v: boolean) => {
    holdingRef.current = v
    setHolding(v)
  }, [])

  useEffect(() => {
    function frame(t: number) {
      const dt = lastRef.current ? (t - lastRef.current) / 1000 : 0
      lastRef.current = t

      let p = progressRef.current
      if (holdingRef.current) {
        p += (dt / SCAN_SECONDS) * 100
      } else if (p > 0 && p < 100) {
        p -= dt * DECAY_PER_SEC
      }
      p = Math.max(0, Math.min(100, p))

      if (p !== progressRef.current) {
        progressRef.current = p
        setProgress(p)
        onProgress?.(p / 100)
      }

      if (p >= 100 && !doneRef.current) {
        doneRef.current = true
        // semilla estable derivada del instante de finalización
        onComplete(Math.floor(t) ^ 0x5f3759df)
        return
      }
      rafRef.current = requestAnimationFrame(frame)
    }
    rafRef.current = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafRef.current)
  }, [onComplete, onProgress])

  // rotación de líneas de lectura mientras se escanea
  useEffect(() => {
    if (!holding) return
    const id = setInterval(() => setLine((l) => (l + 1) % READOUT_LINES.length), 700)
    return () => clearInterval(id)
  }, [holding])

  // permitir escanear con teclado (accesibilidad / demo de escritorio)
  useEffect(() => {
    function down(e: KeyboardEvent) {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) setHold(true)
    }
    function up(e: KeyboardEvent) {
      if (e.key === ' ' || e.key === 'Enter') setHold(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [setHold])

  const pct = Math.round(progress)
  const ringLen = 2 * Math.PI * 158

  return (
    <div className="flex flex-col items-center gap-8 select-none">
      <div className="text-center anim-fade-up">
        <p className="font-[family-name:var(--font-mono-tech)] text-[11px] tracking-[0.35em] uppercase text-mist">
          Sensor biofotónico activo
        </p>
        <h2 className="mt-2 text-xl font-light text-white/90">
          Apoyá la palma sobre el sensor y mantené la presión
        </h2>
      </div>

      {/* zona del sensor */}
      <button
        type="button"
        aria-label="Sensor de palma: mantener presionado para escanear"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setHold(true)
        }}
        onPointerUp={() => setHold(false)}
        onPointerCancel={() => setHold(false)}
        onContextMenu={(e) => e.preventDefault()}
        className="relative grid place-items-center rounded-full outline-none cursor-pointer touch-none"
        style={{ width: 340, height: 340 }}
      >
        {/* anillo de progreso */}
        <svg className="absolute inset-0" viewBox="0 0 340 340" fill="none" aria-hidden>
          <circle cx="170" cy="170" r="158" stroke="rgba(139,163,184,0.15)" strokeWidth="1.5" />
          <circle
            cx="170" cy="170" r="158"
            stroke="#58e6c6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={ringLen}
            strokeDashoffset={ringLen * (1 - progress / 100)}
            transform="rotate(-90 170 170)"
            style={{ filter: 'drop-shadow(0 0 8px rgba(88,230,198,0.6))', transition: 'stroke-dashoffset 80ms linear' }}
          />
          {/* marcas de calibración giratorias */}
          <g className={holding ? 'anim-spin-slow' : ''} style={{ transformOrigin: '170px 170px' }}>
            {Array.from({ length: 36 }).map((_, i) => (
              <line
                key={i}
                x1="170" y1="24" x2="170" y2={i % 9 === 0 ? '34' : '29'}
                stroke={i % 9 === 0 ? 'rgba(88,230,198,0.5)' : 'rgba(139,163,184,0.3)'}
                strokeWidth="1"
                transform={`rotate(${i * 10} 170 170)`}
              />
            ))}
          </g>
        </svg>

        {/* halo del sensor */}
        <div
          className={`absolute inset-6 rounded-full ring-glow transition-all duration-500 ${holding ? 'bg-bio/[0.06]' : 'bg-panel/40'}`}
        />

        {/* mano */}
        <svg
          viewBox="0 0 220 260"
          className={`relative z-10 h-56 w-auto transition-transform duration-500 ${holding ? 'scale-[1.03] anim-breathe' : ''}`}
          aria-hidden
        >
          <defs>
            <clipPath id="hand-clip">
              <HandShape />
            </clipPath>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(88,230,198,0)" />
              <stop offset="45%" stopColor="rgba(88,230,198,0.55)" />
              <stop offset="55%" stopColor="rgba(88,230,198,0.55)" />
              <stop offset="100%" stopColor="rgba(88,230,198,0)" />
            </linearGradient>
          </defs>

          {/* silueta */}
          <g opacity={holding ? 0.34 : 0.2} fill="#58e6c6">
            <HandShape />
          </g>
          <g fill="none" stroke="rgba(88,230,198,0.75)" strokeWidth="1.3">
            <HandShape />
          </g>

          {/* rejilla + barrido dentro de la mano */}
          <g clipPath="url(#hand-clip)">
            {Array.from({ length: 13 }).map((_, i) => (
              <line key={i} x1="0" y1={i * 20} x2="220" y2={i * 20} stroke="rgba(88,230,198,0.18)" strokeWidth="0.5" />
            ))}
            {holding && (
              <rect
                x="0" y="0" width="220" height="90"
                fill="url(#beam)"
                style={{ animation: 'scan-sweep 1.8s linear infinite' }}
              />
            )}
          </g>

          {/* puntos de medición */}
          {[
            [64, 52], [96, 30], [130, 36], [160, 68], [46, 152], [110, 160], [150, 150], [92, 200],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x} cy={y} r="3"
              fill="#58e6c6"
              className={holding ? 'anim-blink' : ''}
              opacity={holding ? 1 : 0.35}
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </svg>

        {/* porcentaje */}
        <div className="absolute bottom-3 z-10 font-[family-name:var(--font-mono-tech)] text-sm text-bio text-glow tabular-nums">
          {pct > 0 ? `${pct}%` : ''}
        </div>
      </button>

      {/* consola de lecturas */}
      <div className="h-10 text-center">
        {holding ? (
          <p className="font-[family-name:var(--font-mono-tech)] text-xs text-bio/80 anim-fade-in" key={line}>
            ▸ {READOUT_LINES[line]}
          </p>
        ) : progress > 0 ? (
          <p className="font-[family-name:var(--font-mono-tech)] text-xs text-alert/80">
            señal interrumpida — volvé a apoyar la mano
          </p>
        ) : (
          <p className="font-[family-name:var(--font-mono-tech)] text-xs text-mist/70">
            mantené presionado el sensor · {SCAN_SECONDS.toString().replace('.', ',')} segundos
          </p>
        )}
      </div>
    </div>
  )
}

/** Silueta estilizada de mano abierta (palma derecha). */
function HandShape() {
  return (
    <>
      {/* pulgar */}
      <rect x="10" y="118" width="27" height="86" rx="13.5" transform="rotate(-38 23 161)" />
      {/* índice */}
      <rect x="66" y="22" width="26" height="112" rx="13" transform="rotate(-4 79 78)" />
      {/* medio */}
      <rect x="98" y="10" width="27" height="126" rx="13.5" />
      {/* anular */}
      <rect x="130" y="22" width="26" height="116" rx="13" transform="rotate(4 143 80)" />
      {/* meñique */}
      <rect x="160" y="52" width="23" height="88" rx="11.5" transform="rotate(9 171 96)" />
      {/* palma */}
      <path d="M 58 118 C 58 108 68 100 110 100 C 152 100 168 110 168 126 L 168 176 C 168 214 142 240 108 240 C 76 240 56 218 56 186 Z" />
    </>
  )
}
