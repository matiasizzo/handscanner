import type { Product } from './supabase'
import type { Reading } from './biomarkers'

export type Recommendation = {
  product: Product
  reading: Reading
  /** frase corta que explica por qué se recomienda */
  reason: string
}

function normalize(text: string | null | undefined): string {
  return (text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

function productText(p: Product): { name: string; body: string } {
  const items = p.nutritional_info?.items?.map((i) => i.name).join(' ') ?? ''
  return {
    name: normalize(p.name),
    body: normalize(
      [p.tagline, p.indications, p.table_ingredients, items, p.description].join(' '),
    ),
  }
}

function scoreProduct(p: Product, reading: Reading): number {
  const { marker } = reading
  let score = 0
  if (marker.slugHints.includes(p.slug)) {
    // el orden de slugHints expresa preferencia
    score += 100 - marker.slugHints.indexOf(p.slug) * 10
  }
  const { name, body } = productText(p)
  for (const kw of marker.keywords) {
    const k = normalize(kw)
    if (name.includes(k)) score += 12
    if (body.includes(k)) score += 4
  }
  return score
}

/**
 * Cruza las lecturas deficitarias con el catálogo Dall'Ó y devuelve el mejor
 * producto para cada carencia (sin repetir productos), priorizando los
 * marcadores más bajos.
 */
export function recommend(readings: Reading[], products: Product[]): Recommendation[] {
  const deficient = readings
    .filter((r) => r.status !== 'optimo')
    .sort((a, b) => a.value - b.value)

  const used = new Set<string>()
  const out: Recommendation[] = []

  for (const reading of deficient) {
    const ranked = products
      .filter((p) => p.active && !used.has(p.id))
      .map((p) => ({ p, s: scoreProduct(p, reading) }))
      .filter(({ s }) => s > 0)
      .sort((a, b) => b.s - a.s)

    const best = ranked[0]?.p
    if (!best) continue
    used.add(best.id)
    out.push({
      product: best,
      reading,
      reason:
        reading.status === 'bajo'
          ? `${reading.marker.label} en nivel bajo (${reading.value}%)`
          : `${reading.marker.label} en el límite (${reading.value}%)`,
    })
    if (out.length >= 5) break
  }
  return out
}
