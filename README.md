# 💜 FinApp · JEX Studio

App de finanzas personales — ARS, USD, USDT, crypto y más.

## Stack
- React 18 + Vite
- CSS custom properties + SVG icons inline
- localStorage para persistencia multi-usuario

## Levantar localmente

```bash
npm install
npm run dev
```
Abre http://localhost:5173

## Deploy en Vercel (recomendado)

### Opción A — Desde GitHub (automático)
1. Subí este proyecto a un repo de GitHub
2. Entrá a [vercel.com](https://vercel.com) → New Project
3. Importá el repo → Deploy
4. ✅ URL pública lista

### Opción B — Vercel CLI
```bash
npm i -g vercel
vercel
```

### Opción C — Netlify drag & drop
1. `npm run build`
2. Arrastrá la carpeta `dist/` a [netlify.com/drop](https://netlify.com/drop)
3. ✅ URL pública lista en 30 segundos

## Comandos

```bash
npm run dev      # Desarrollo local
npm run build    # Build de producción → carpeta dist/
npm run preview  # Preview del build antes de deployar
```

## Notas
- Los datos se guardan en localStorage del browser (por dispositivo)
- Cada usuario tiene su propio perfil independiente
- Sin backend — todo corre en el cliente
