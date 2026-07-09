import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | null = null

/** True when real Supabase credentials are configured (both in browser and server). */
export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  )
}

/** Lazy singleton — throws if env vars are missing, so call supabaseConfigured() first. */
export function getSupabase(): SupabaseClient {
  if (!_client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) throw new Error('Supabase no configurado')
    _client = createClient(url, key)
  }
  return _client
}

export type Category = {
  id: string
  name: string
  slug: string
}

export type ProductVariant = {
  id: string
  product_id: string
  name: string
  price_cents: number
  is_default: boolean
  active: boolean
}

export type Product = {
  id: string
  name: string
  slug: string
  tagline: string | null
  description: string | null
  indications: string | null
  table_ingredients: string | null
  nutritional_info: {
    serving?: string
    items?: Array<{ name: string; amount: string; nrv?: string }>
  } | null
  image_url: string | null
  active: boolean
  available_on: string[] | null
  categories?: Category | null
  product_variants?: ProductVariant[]
}

export function getDefaultVariant(product: Product): ProductVariant | null {
  const variants = product.product_variants ?? []
  return (
    variants.find((v) => v.is_default && v.active) ??
    variants.find((v) => v.active) ??
    variants[0] ??
    null
  )
}

export function formatPrice(cents: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

export const DALLO_STORE_URL =
  process.env.NEXT_PUBLIC_DALLO_STORE_URL ?? 'https://dallo-selfcare.vercel.app'
