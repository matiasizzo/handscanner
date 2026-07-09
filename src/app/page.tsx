'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import ParticleField from '@/components/ParticleField'
import HandScanner from '@/components/HandScanner'
import LoginPanel from '@/components/LoginPanel'
import AnalysisResults from '@/components/AnalysisResults'
import { generateReadings, type Reading } from '@/lib/biomarkers'
import { recommend, type Recommendation } from '@/lib/recommend'
import { getSupabase, supabaseConfigured, type Product } from '@/lib/supabase'

type Phase = 'idle' | 'auth' | 'scan' | 'processing' | 'results'

export default function Home() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [userLabel, setUserLabel] = useState<string>('')
  const [energy, setEnergy] = useState(0)
  const [readings, setReadings] = useState<Reading[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const productsRef = useRef<Product[] | null>(null)

  // restaurar sesión Supabase existente (misma cuenta que la tienda Dall'Ó)
  useEffect(() => {
    if (!supabaseConfigured()) return
    getSupabase()
      .auth.getSession()
      .then(({ data }) => {
        const email = data.session?.user?.email
        if (email) setUserLabel(email.split('@')[0])
      })
      .catch(() => {})
  }, [])

  // precargar catálogo en cuanto arranca la app
  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        productsRef.current = d.products ?? []
      })
      .catch(() => {
        productsRef.current = []
      })
  }, [])

  const startFlow = useCallback(() => {
    setPhase(userLabel ? 'scan' : 'auth')
  }, [userLabel])

  const handleAuthenticated = useCallback((label: string) => {
    setUserLabel(label)
    setPhase('scan')
  }, [])

  const handleScanComplete = useCallback((seed: number) => {
    setPhase('processing')
    setEnergy(1)
    const newReadings = generateReadings(seed)

    const finish = (products: Product[]) => {
      setReadings(newReadings)
      setRecommendations(recommend(newReadings, products))
      setEnergy(0.35)
      setPhase('results')
    }

    // pequeña pausa "de procesamiento" + asegurar catálogo cargado
    const wait = new Promise((res) => setTimeout(res, 2200))
    const catalog: Promise<Product[]> = productsRef.current
      ? Promise.resolve(productsRef.current)
      : fetch('/api/products')
          .then((r) => r.json())
          .then((d) => d.products ?? [])
          .catch(() => [])

    Promise.all([wait, catalog]).then(([, products]) => finish(products as Product[]))
  }, [])

  const restart = useCallback(() => {
    setReadings([])
    setRecommendations([])
    setEnergy(0)
    setPhase('scan')
  }, [])

  return (
    <main className="relative min-h-dvh overflow-hidden">
      {/* fondo */}
      <div className="grid-bg pointer-events-none fixed inset-0" aria-hidden />
      <ParticleField energy={energy} />
      <div
        className="pointer-events-none fixed inset-0"
        aria-hidden
        style={{ background: 'radial-gradient(ellipse 110% 90% at 50% 45%, transparent 55%, rgba(4,7,14,0.55) 100%)' }}
      />

      {/* marca */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <button
          type="button"
          onClick={() => setPhase('idle')}
          className="text-left text-sm font-light tracking-[0.3em] uppercase text-white/80 transition hover:text-white"
        >
          Dall&apos;Ó <span className="text-bio">Scanner</span>
        </button>
        <span className="font-[family-name:var(--font-mono-tech)] text-[10px] tracking-[0.25em] uppercase text-mist/60">
          {userLabel ? `sesión · ${userLabel}` : 'palm bio-analysis'}
        </span>
      </div>

      <div className="relative z-10 flex min-h-[calc(100dvh-80px)] flex-col items-center justify-center">
        {phase === 'idle' && (
          <div className="flex flex-col items-center gap-12 px-6 text-center">
            <div className="anim-fade-up">
              <p className="font-[family-name:var(--font-mono-tech)] text-[11px] tracking-[0.5em] uppercase text-bio anim-pulse">
                Tecnología de análisis biofotónico
              </p>
              <h1 className="mt-6 max-w-2xl text-4xl font-light leading-tight text-white sm:text-6xl">
                Tu equilibrio interior,
                <br />
                <span className="text-bio text-glow">leído en tu palma</span>
              </h1>
              <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-mist">
                Un escaneo no invasivo de segundos analiza tu perfil de micronutrientes
                y diseña tu protocolo personalizado Dall&apos;Ó Nutri.
              </p>
            </div>

            <button
              type="button"
              onClick={startFlow}
              className="group relative anim-fade-up delay-2"
            >
              <span className="absolute -inset-3 rounded-full bg-bio/20 blur-xl transition duration-500 group-hover:bg-bio/30" />
              <span className="relative block rounded-full border border-bio/60 bg-bio/10 px-16 py-5 text-base tracking-[0.4em] uppercase text-bio transition duration-300 group-hover:bg-bio group-hover:text-void group-hover:shadow-[0_0_40px_rgba(88,230,198,0.5)]">
                Analizar
              </span>
            </button>
          </div>
        )}

        {phase === 'auth' && (
          <div className="px-6">
            <LoginPanel onAuthenticated={handleAuthenticated} />
          </div>
        )}

        {phase === 'scan' && (
          <div className="px-6">
            <HandScanner onComplete={handleScanComplete} onProgress={setEnergy} />
          </div>
        )}

        {phase === 'processing' && (
          <div className="flex flex-col items-center gap-8 px-6 text-center anim-fade-in">
            <div className="relative h-24 w-24">
              <div className="absolute inset-0 rounded-full border border-bio/20" />
              <div
                className="absolute inset-0 rounded-full border-t-2 border-bio"
                style={{ animation: 'spin-slow 1.2s linear infinite' }}
              />
              <div className="absolute inset-4 rounded-full border border-gold/30 anim-pulse" />
            </div>
            <div>
              <p className="font-[family-name:var(--font-mono-tech)] text-xs tracking-[0.3em] uppercase text-bio anim-pulse">
                Procesando espectro
              </p>
              <p className="mt-3 max-w-xs font-[family-name:var(--font-mono-tech)] text-[11px] leading-relaxed text-mist/70">
                Cruzando 12 biomarcadores con el catálogo Dall&apos;Ó Nutri…
              </p>
            </div>
          </div>
        )}

        {phase === 'results' && (
          <AnalysisResults
            readings={readings}
            recommendations={recommendations}
            userLabel={userLabel || 'invitado'}
            onRestart={restart}
          />
        )}
      </div>
    </main>
  )
}
