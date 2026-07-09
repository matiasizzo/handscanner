'use client'

import { STATUS_META, type Reading } from '@/lib/biomarkers'
import type { Recommendation } from '@/lib/recommend'
import { DALLO_STORE_URL, formatPrice, getDefaultVariant } from '@/lib/supabase'

type Props = {
  readings: Reading[]
  recommendations: Recommendation[]
  userLabel: string
  onRestart: () => void
}

export default function AnalysisResults({ readings, recommendations, userLabel, onRestart }: Props) {
  const sorted = [...readings].sort((a, b) => a.value - b.value)

  return (
    <div className="mx-auto w-full max-w-5xl px-6 pb-20">
      <header className="pt-4 pb-10 text-center anim-fade-up">
        <p className="font-[family-name:var(--font-mono-tech)] text-[10px] tracking-[0.4em] uppercase text-bio">
          Análisis completado
        </p>
        <h2 className="mt-3 text-3xl font-light text-white">
          Perfil de micronutrientes · <span className="text-bio capitalize">{userLabel}</span>
        </h2>
        <p className="mt-2 text-xs text-mist">
          {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
          {' · '}espectro de palma · 12 marcadores
        </p>
      </header>

      {/* panel de biomarcadores */}
      <section className="glass rounded-2xl p-6 sm:p-8 anim-fade-up delay-1">
        <div className="grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
          {sorted.map(({ marker, value, status }) => {
            const meta = STATUS_META[status]
            return (
              <div key={marker.id} className="flex items-center gap-4">
                <span className="w-14 shrink-0 font-[family-name:var(--font-mono-tech)] text-[10px] tracking-wider text-mist">
                  {marker.short}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm text-white/85">{marker.label}</span>
                    <span
                      className="font-[family-name:var(--font-mono-tech)] text-[10px] tracking-wider uppercase"
                      style={{ color: meta.color }}
                    >
                      {meta.label} · {value}%
                    </span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${value}%`,
                        background: meta.color,
                        boxShadow: `0 0 8px ${meta.color}66`,
                      }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* recomendaciones */}
      <section className="mt-12 anim-fade-up delay-2">
        <div className="mb-6 text-center">
          <p className="font-[family-name:var(--font-mono-tech)] text-[10px] tracking-[0.4em] uppercase text-gold">
            Protocolo recomendado
          </p>
          <h3 className="mt-2 text-2xl font-light text-white">
            Tu selección Dall&apos;Ó Nutri
          </h3>
        </div>

        {recommendations.length === 0 ? (
          <p className="text-center text-sm text-mist">
            Todos tus marcadores están en rango óptimo. No se requiere suplementación.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map(({ product, reading, reason }, i) => {
              const variant = getDefaultVariant(product)
              const price = variant && variant.price_cents > 0 ? formatPrice(variant.price_cents) : null
              const statusColor = STATUS_META[reading.status].color
              return (
                <a
                  key={product.id}
                  href={`${DALLO_STORE_URL}/productos/${product.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass group flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-bio/40 anim-fade-up"
                  style={{ animationDelay: `${0.15 + i * 0.08}s` }}
                >
                  <div className="relative flex h-40 items-center justify-center bg-gradient-to-b from-white/[0.04] to-transparent">
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-32 w-auto object-contain drop-shadow-[0_8px_24px_rgba(88,230,198,0.15)] transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="grid h-20 w-20 place-items-center rounded-full border border-bio/30 text-bio/70">
                        <span className="font-[family-name:var(--font-mono-tech)] text-lg">
                          {product.name.replace(/^D-?/i, '').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <span
                      className="w-fit rounded-full px-2.5 py-1 font-[family-name:var(--font-mono-tech)] text-[9px] tracking-wider uppercase"
                      style={{ color: statusColor, border: `1px solid ${statusColor}55` }}
                    >
                      {reason}
                    </span>
                    <h4 className="text-base font-medium tracking-wide text-white">{product.name}</h4>
                    <p className="line-clamp-3 text-xs leading-relaxed text-mist">
                      {product.tagline ?? product.indications ?? product.description ?? ''}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      {price ? (
                        <span className="text-sm text-gold">{price}</span>
                      ) : (
                        <span className="text-xs text-mist/60">Ver en tienda</span>
                      )}
                      <span className="text-xs text-bio opacity-0 transition group-hover:opacity-100">
                        Dall&apos;Ó Selfcare →
                      </span>
                    </div>
                  </div>
                </a>
              )
            })}
          </div>
        )}
      </section>

      <footer className="mt-14 flex flex-col items-center gap-6 anim-fade-up delay-3">
        <button
          type="button"
          onClick={onRestart}
          className="rounded-full border border-bio/50 px-10 py-3 text-sm tracking-[0.25em] uppercase text-bio transition hover:bg-bio/10"
        >
          Nuevo análisis
        </button>
        <p className="max-w-xl text-center font-[family-name:var(--font-mono-tech)] text-[10px] leading-relaxed text-mist/50">
          Este análisis es orientativo y de carácter informativo sobre bienestar. No constituye un
          diagnóstico médico ni sustituye la consulta con un profesional de la salud.
        </p>
      </footer>
    </div>
  )
}
