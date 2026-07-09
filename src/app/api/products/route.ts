import { NextResponse } from 'next/server'
import { getSupabase, supabaseConfigured, type Product } from '@/lib/supabase'
import { FALLBACK_PRODUCTS } from '@/lib/fallback-products'

export const revalidate = 300

// Mismo filtro que la tienda dallo-selfcare: productos visibles en Dall'Ó
const DALLO_FILTER = `available_on.cs.{"both"},available_on.cs.{"dallo"}`

export async function GET() {
  if (!supabaseConfigured()) {
    return NextResponse.json({ source: 'demo', products: FALLBACK_PRODUCTS })
  }

  try {
    const { data, error } = await getSupabase()
      .from('products')
      .select(
        `
        *,
        categories ( id, name, slug ),
        product_variants ( * )
      `,
      )
      .eq('active', true)
      .or(DALLO_FILTER)

    if (error) throw new Error(error.message)

    const products = (data as Product[]) ?? []
    if (products.length === 0) {
      return NextResponse.json({ source: 'demo', products: FALLBACK_PRODUCTS })
    }
    return NextResponse.json({ source: 'supabase', products })
  } catch (e) {
    console.error('api/products fallback:', e)
    return NextResponse.json({ source: 'demo', products: FALLBACK_PRODUCTS })
  }
}
