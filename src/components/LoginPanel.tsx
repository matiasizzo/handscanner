'use client'

import { useState } from 'react'
import { getSupabase, supabaseConfigured } from '@/lib/supabase'

type Props = {
  onAuthenticated: (label: string) => void
}

export default function LoginPanel({ onAuthenticated }: Props) {
  const configured = supabaseConfigured()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!configured) {
      // modo demo: cualquier identificador vale
      onAuthenticated(email.split('@')[0] || 'demo')
      return
    }

    setLoading(true)
    const { error } = await getSupabase().auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError('Email o contraseña incorrectos.')
      return
    }
    onAuthenticated(email.split('@')[0])
  }

  return (
    <div className="glass w-full max-w-sm rounded-2xl px-8 py-10 anim-fade-up">
      <div className="mb-8 text-center">
        <p className="font-[family-name:var(--font-mono-tech)] text-[10px] tracking-[0.4em] uppercase text-bio">
          Acceso profesional
        </p>
        <h1 className="mt-3 text-2xl font-light tracking-wide text-white">
          Dall&apos;Ó <span className="text-bio">Scanner</span>
        </h1>
        <p className="mt-2 text-xs text-mist">
          {configured
            ? 'Usá tu cuenta Dall\'Ó Selfcare para iniciar sesión'
            : 'Prototipo en modo demo — ingresá cualquier email'}
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-mist/20 bg-void/60 px-4 py-3 text-sm text-white placeholder-mist/50 outline-none transition focus:border-bio/60 focus:ring-1 focus:ring-bio/40"
        />
        <input
          type="password"
          required={configured}
          autoComplete="current-password"
          placeholder={configured ? 'Contraseña' : 'Contraseña (opcional en demo)'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-mist/20 bg-void/60 px-4 py-3 text-sm text-white placeholder-mist/50 outline-none transition focus:border-bio/60 focus:ring-1 focus:ring-bio/40"
        />

        {error && <p className="text-xs text-alert">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-bio/90 py-3 text-sm font-medium tracking-[0.2em] uppercase text-void transition hover:bg-bio disabled:opacity-50"
        >
          {loading ? 'Verificando…' : 'Entrar'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => onAuthenticated('invitado')}
        className="mt-4 w-full text-center font-[family-name:var(--font-mono-tech)] text-[11px] tracking-widest text-mist/70 transition hover:text-bio"
      >
        continuar como invitado →
      </button>
    </div>
  )
}
