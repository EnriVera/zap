# Componentes — Atomic Design

Estructura inspirada en [Atomic Design](https://atomicdesign.bradfrost.com/) de Brad Frost. Cada nivel sólo puede consumir niveles **inferiores**.

```
atoms       ← bloques mínimos, sin lógica de negocio (Button, Input, ZapLogo, FileIcon, icons/*)
molecules   ← combinan átomos (LangToggle, OTPInput, FileItem, FormField)
organisms   ← bloques completos con estado o composición fuerte (Header, DropZone, FilesTable, AuthEmailModal)
templates   ← layouts agnósticos a contenido (HomeTemplate, DashboardTemplate)
```

Las **pages** viven en `src/pages/*.astro` y montan la(s) island(s) React correspondientes con `client:load`.

## Reglas

1. Un componente por carpeta: `Button/Button.tsx` + `Button/index.ts` (re-export).
2. Atoms y molecules son **stateless** salvo por estado interno trivial (hover, focus). Nunca llaman fetch ni mutan estado de app.
3. La paleta y tipografía vienen SOLO de tokens Tailwind (`bg-bg`, `text-ink`, `font-display`, `font-body`, `animate-fade-in`). Cero estilos hardcodeados con hex/oklch directo.
4. i18n: organisms y templates reciben `t: Translations` por props. Los atoms son agnósticos al idioma.
5. Tipos compartidos en `src/types/*`.

## Tokens disponibles (resumen)

| Color | Token | Uso |
|-------|-------|-----|
| `#f7f5f1` | `bg-bg` | Fondo principal |
| `#1c1917` | `text-ink` | Texto principal |
| `oklch(0.72 0.15 55)` | `bg-accent` / `text-accent` | CTA / acento |
| `#6b6560` | `text-ink-muted` | Texto secundario |
| `#b0aa9e` | `text-ink-soft` | Texto terciario |
| `#e2ddd7` | `border-line-strong` | Bordes |

| Fuente | Token | Uso |
|--------|-------|-----|
| Syne 700/800 | `font-display` | Logo y headings |
| DM Sans | `font-body` | Body |

| Animación | Token |
|-----------|-------|
| `fadeIn` | `animate-fade-in` |
| `scaleIn` | `animate-scale-in` |
| `slideUp` | `animate-slide-up` |
| `spin` | `animate-spin-fast` |
