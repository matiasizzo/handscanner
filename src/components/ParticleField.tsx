'use client'

import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  hue: number // 0 = teal, 1 = gold
  phase: number
}

/**
 * Campo de partículas flotantes con líneas de conexión, en canvas puro.
 * `energy` sube la intensidad (velocidad + brillo) durante el escaneo.
 */
export default function ParticleField({ energy = 0 }: { energy?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const energyRef = useRef(energy)
  energyRef.current = energy

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let w = 0
    let h = 0
    let dpr = 1
    const mouse = { x: -9999, y: -9999 }
    let particles: Particle[] = []

    function resize() {
      if (!canvas || !ctx) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const target = Math.min(150, Math.round((w * h) / 11000))
      while (particles.length < target) particles.push(spawn())
      particles.length = target
    }

    function spawn(): Particle {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 0.6 + Math.random() * 1.7,
        hue: Math.random() < 0.82 ? 0 : 1,
        phase: Math.random() * Math.PI * 2,
      }
    }

    function tick(t: number) {
      if (!ctx) return
      const e = energyRef.current
      const speed = 1 + e * 2.2
      ctx.clearRect(0, 0, w, h)

      const linkDist = 110
      for (const p of particles) {
        p.x += p.vx * speed
        p.y += p.vy * speed
        if (p.x < -20) p.x = w + 20
        if (p.x > w + 20) p.x = -20
        if (p.y < -20) p.y = h + 20
        if (p.y > h + 20) p.y = -20

        // leve repulsión del cursor
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const d2 = dx * dx + dy * dy
        if (d2 < 120 * 120 && d2 > 0.01) {
          const d = Math.sqrt(d2)
          p.x += (dx / d) * 0.35
          p.y += (dy / d) * 0.35
        }
      }

      // conexiones
      ctx.lineWidth = 0.5
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < linkDist * linkDist) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * (0.10 + e * 0.14)
            ctx.strokeStyle = `rgba(88, 230, 198, ${alpha})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // puntos
      for (const p of particles) {
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t / 1400 + p.phase))
        const alpha = twinkle * (0.5 + e * 0.5)
        ctx.fillStyle =
          p.hue === 0
            ? `rgba(88, 230, 198, ${alpha})`
            : `rgba(201, 169, 110, ${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (1 + e * 0.4), 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(tick)
    }

    function onMove(ev: PointerEvent) {
      const rect = canvas!.getBoundingClientRect()
      mouse.x = ev.clientX - rect.left
      mouse.y = ev.clientY - rect.top
    }
    function onLeave() {
      mouse.x = -9999
      mouse.y = -9999
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerleave', onLeave)

    if (reduced) {
      // un solo frame estático
      tick(0)
      cancelAnimationFrame(raf)
    } else {
      raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}
