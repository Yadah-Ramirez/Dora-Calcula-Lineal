# Dora Calcula Lineal

Aplicación web Next.js para resolver ejercicios de álgebra lineal con cálculo exacto, pasos y almacenamiento de historial.

## Estructura principal

- `src/app`: páginas y rutas API de Next.js
- `src/lib/math`: lógica matemática modular
- `src/components`: componentes reutilizables
- `tests`: pruebas unitarias

## Usar localmente

1. Copia `.env.example` a `.env.local` y configura `DATABASE_URL`.
2. Ejecuta `npm install`.
3. Ejecuta `npm run dev`.
4. Abre `http://localhost:3000`.

## API

- `POST /api/history`: guardar cálculo. Payload: `{ type, summary, detail }`
- `GET /api/history`: obtener historial.

## Pruebas

Ejecuta `npm run test`.
