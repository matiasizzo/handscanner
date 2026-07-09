# Dall'Ó Scanner — prototipo de análisis nutricional de palma

Web minimalista y futurista para el "escáner de vitaminas" de la clínica Dall'Ó.
El paciente inicia sesión, apoya la mano sobre el sensor en pantalla, y al
terminar el escaneo recibe su perfil de micronutrientes junto con los productos
**Dall'Ó Nutri** recomendados, obtenidos en vivo desde la misma base de datos
de Supabase que usa [dallo-selfcare](https://github.com/matiasizzo/dallo-selfcare).

## Flujo

1. **Inicio** — landing oscura con partículas y un único botón: `ANALIZAR`.
2. **Login** — misma cuenta Supabase que la tienda Dall'Ó (o "continuar como invitado").
3. **Escaneo** — se apoya la palma sobre el sensor (mantener presionado ~6,5 s,
   funciona con touch, mouse o barra espaciadora).
4. **Procesamiento** — animación de análisis del espectro.
5. **Resultados** — panel de 12 biomarcadores + protocolo recomendado con
   productos reales (nombre, precio y link a la tienda).

> El escaneo es **simulado** en este prototipo: genera un perfil plausible de
> carencias. Cuando se conozcan las especificaciones del dispositivo real
> (Bluetooth LE, API del fabricante, etc.) solo hay que reemplazar
> `generateReadings()` en `src/lib/biomarkers.ts` por la lectura real —
> el resto del flujo y el motor de recomendación ya funcionan con datos reales.

## Configuración

```bash
npm install
cp .env.example .env.local   # completar con las credenciales de Supabase
npm run dev
```

Variables de entorno (las mismas del proyecto dallo-selfcare):

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase de Dall'Ó |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key del proyecto |
| `NEXT_PUBLIC_DALLO_STORE_URL` | URL de la tienda (para los links de producto) |

**Modo demo:** si no se configuran las variables, la app funciona igual con un
catálogo de respaldo embebido (sin precios) y login simulado — ideal para
mostrar el prototipo sin exponer credenciales.

## Deploy en Vercel

1. Importar este repo en Vercel (framework: Next.js, sin configuración extra).
2. Añadir las variables de entorno de arriba en *Project Settings → Environment Variables*.
3. Deploy. Sin las variables también funciona (modo demo).

## Motor de recomendación

`src/lib/recommend.ts` cruza los marcadores deficitarios con el catálogo:
puntúa cada producto por coincidencia de slug (`slugHints`) y por palabras
clave contra nombre, tagline, indicaciones, ingredientes y descripción.
Los mapeos marcador → producto están en `src/lib/biomarkers.ts` (`MARKERS`).

## Aviso

El análisis mostrado es orientativo y de bienestar; la interfaz incluye el
descargo correspondiente: no constituye diagnóstico médico.
