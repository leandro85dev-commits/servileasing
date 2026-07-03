# Servileasing

Plataforma web para descarga masiva de PDFs de actas de infracción de tránsito en Argentina.

## Requisitos

- Node.js 20+
- npm

## Desarrollo local

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Excel de entrada

- Nombre del archivo = CUIT (11 dígitos), ej. `30500003193.xlsx`
- Hoja `Hoja1`, columna A, una acta por fila sin encabezado

## Jurisdicciones

| Jurisdicción | Estado |
|---|---|
| Provincia de Buenos Aires | Activo |
| CABA, Santa Fe, Córdoba, Colegio NEA | Próximamente |

## Deploy en Vercel

```bash
npx vercel
```

O conectá el repositorio de GitHub en [vercel.com/new](https://vercel.com/new).
