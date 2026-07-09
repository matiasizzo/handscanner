// Modelo de biomarcadores que el "escáner de palma" reporta.
// En el prototipo las lecturas se generan de forma simulada; cuando exista
// integración con el dispositivo real (BLE / API del fabricante) solo hay que
// reemplazar generateReadings() por la lectura real.

export type MarkerStatus = 'optimo' | 'limite' | 'bajo'

export type MarkerDef = {
  id: string
  label: string
  short: string
  /** Palabras clave para casar contra nombre/descripcion/ingredientes del producto */
  keywords: string[]
  /** Slugs de productos Dall'Ó que resuelven directamente esta carencia */
  slugHints: string[]
}

export type Reading = {
  marker: MarkerDef
  /** 0–100, porcentaje respecto al rango óptimo */
  value: number
  status: MarkerStatus
}

export const MARKERS: MarkerDef[] = [
  {
    id: 'vit-c',
    label: 'Vitamina C',
    short: 'VIT-C',
    keywords: ['vitamina c', 'ascorbic', 'ascórbico', 'ascorbico'],
    slugHints: ['d-vitc'],
  },
  {
    id: 'vit-b',
    label: 'Complejo B / B12',
    short: 'VIT-B',
    keywords: ['vitamina b', 'b12', 'b6', 'tiamina', 'riboflavina', 'niacina', 'folato', 'fólico'],
    slugHints: ['d-vitbs', 'd-bevac'],
  },
  {
    id: 'vit-dk',
    label: 'Vitaminas D · K · A · E',
    short: 'KADE',
    keywords: ['vitamina d', 'vitamina k', 'vitamina a', 'vitamina e', 'liposoluble', 'colecalciferol'],
    slugHints: ['d-kea', 'd-kade'],
  },
  {
    id: 'magnesio',
    label: 'Magnesio',
    short: 'MG',
    keywords: ['magnesio', 'magnésio', 'citrato de magnesio'],
    slugHints: ['d-mgc'],
  },
  {
    id: 'zinc-se',
    label: 'Zinc · Selenio',
    short: 'ZN/SE',
    keywords: ['zinc', 'selenio', 'selênio', 'lisina', 'defensas', 'inmun'],
    slugHints: ['d-sezil'],
  },
  {
    id: 'omega3',
    label: 'Omega-3 (EPA/DHA)',
    short: 'Ω-3',
    keywords: ['omega', 'epa', 'dha', 'cardiovascular'],
    slugHints: ['d-omega-3'],
  },
  {
    id: 'q10',
    label: 'Coenzima Q10',
    short: 'Q10',
    keywords: ['q10', 'ubiquinol', 'mitocondrial', 'coenzima'],
    slugHints: ['d-q10ubi'],
  },
  {
    id: 'antiox',
    label: 'Capacidad antioxidante',
    short: 'AOX',
    keywords: ['glutatión', 'glutation', 'glutationa', 'antioxidante', 'nac', 'cisteína', 'resveratrol', 'oxidativo'],
    slugHints: ['d-glutanac', 'd-glut', 'd-aox'],
  },
  {
    id: 'colageno',
    label: 'Matriz de colágeno',
    short: 'COL',
    keywords: ['colágeno', 'colageno', 'verisol', 'hialurónico', 'hialuronico', 'elasticidad', 'piel'],
    slugHints: ['d-collagen'],
  },
  {
    id: 'metabolico',
    label: 'Índice metabólico',
    short: 'MET',
    keywords: ['metabolismo', 'insulina', 'carbohidratos', 'glucosa', 'peso', 'saciedad'],
    slugHints: ['d-almot', 'd-slim'],
  },
  {
    id: 'hepatico',
    label: 'Función hepática',
    short: 'HEP',
    keywords: ['hepático', 'hepatico', 'hígado', 'figado', 'detox', 'depurativ'],
    slugHints: ['d-hepatic'],
  },
  {
    id: 'muscular',
    label: 'Rendimiento muscular',
    short: 'MUS',
    keywords: ['creatina', 'músculo', 'musculo', 'muscular', 'fuerza', 'glutamina'],
    slugHints: ['d-creat', 'd-glut'],
  },
]

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Genera un panel de lecturas plausible: 3 marcadores bajos, 2 en el límite,
 * el resto en rango óptimo. Determinista para una misma semilla, de modo que
 * la sesión de escaneo produce un resultado estable.
 */
export function generateReadings(seed: number): Reading[] {
  const rand = mulberry32(seed)
  const shuffled = [...MARKERS].sort(() => rand() - 0.5)
  const low = new Set(shuffled.slice(0, 3).map((m) => m.id))
  const borderline = new Set(shuffled.slice(3, 5).map((m) => m.id))

  return MARKERS.map((marker) => {
    let value: number
    let status: MarkerStatus
    if (low.has(marker.id)) {
      value = 22 + Math.round(rand() * 26) // 22–48
      status = 'bajo'
    } else if (borderline.has(marker.id)) {
      value = 52 + Math.round(rand() * 16) // 52–68
      status = 'limite'
    } else {
      value = 74 + Math.round(rand() * 24) // 74–98
      status = 'optimo'
    }
    return { marker, value, status }
  })
}

export const STATUS_META: Record<MarkerStatus, { label: string; color: string }> = {
  optimo: { label: 'Óptimo', color: '#58e6c6' },
  limite: { label: 'Límite', color: '#c9a96e' },
  bajo: { label: 'Bajo', color: '#e8896a' },
}
