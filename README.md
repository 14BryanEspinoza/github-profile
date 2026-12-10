# GitHub Profile

[![CI](https://github.com/14BryanEspinoza/github-profile/actions/workflows/ci.yml/badge.svg)](https://github.com/14BryanEspinoza/github-profile/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://github-profile-nine-pink.vercel.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Explorador de perfiles de GitHub construido con **React 19**, **TypeScript**, **Vite 7** y **Tailwind CSS v4**: búsqueda con _debounce_, perfil y repositorios públicos, errores tipados, validación con **Zod**, iconos con `lucide-react` y una interfaz accesible en inglés.

![Preview](public/og-image.png)

---

## 🌐 Demo

**<https://github-profile-nine-pink.vercel.app/>**

---

## 🚀 Inicio rápido

```bash
pnpm install   # instalar dependencias
pnpm dev       # desarrollo local → http://localhost:5173
pnpm preview   # previsualizar el build
```

**Verificación** — los checks de CI deben pasar en `0`:

```bash
pnpm typecheck     # Type check (tsc -b)
pnpm lint          # ESLint (flat config)
pnpm format:check  # Prettier
pnpm test          # Tests (Vitest + Testing Library)
pnpm build         # Build de producción (tsc -b + vite build)
pnpm size          # Presupuesto del bundle (size-limit)
```

> **Entorno requerido:** Node 26 (el CI lo fija) y pnpm 12.28 (`packageManager` en `package.json`).

---

## ✨ Características

- **Búsqueda con debounce** — espera 400 ms antes de consultar y sincroniza el usuario con `?user=` en la URL, así el perfil es compartible y responde a atrás/adelante del navegador.
- **Perfil completo** — avatar, nombre, bio, seguidores, seguidos y ubicación.
- **Repositorios públicos** — tarjetas con estrellas, forks, lenguaje y fecha de última actualización, enlazadas al repo real.
- **Fetch en paralelo** — usuario y repositorios se piden a la vez con `Promise.all`; si el usuario no existe, se descarta el error de repositorios.
- **Errores tipados** — unión discriminada para `not-found`, `rate-limit`, `network`, `invalid-response` y `unexpected`, cada uno con su mensaje en la UI.
- **Validación con Zod** — cada respuesta de la API se valida antes de entrar a la app; un payload inesperado se convierte en `invalid-response` en lugar de romper el render.
- **Cancelación de requests** — `AbortController` aborta la petición anterior al cambiar de usuario o desmontar el hook.
- **Interfaz accesible** — formulario con label, anillo de foco visible, landmarks, anuncios con `role="status"` / `role="alert"` y textos `sr-only` para iconos y estadísticas.
- **Tipografía y tema** — JetBrains Mono self-hosteada (SIL OFL), tokens CSS-first de Tailwind v4 y una shell centrada en `max-w-6xl`.
- **Guardrails de calidad** — tests con umbrales de cobertura, límite de bundle y CI en cada PR.

---

## 📁 Estructura del proyecto

```text
src/
├── components/
│   ├── badged/         # Avatar, seguidores, seguidos y ubicación
│   ├── error-boundary/ # Fallback ante errores de render
│   ├── repo/           # Tarjetas de repositorios
│   └── search/         # Formulario y hero de búsqueda
├── hooks/              # useDebouncedValue, useGitHubProfile, useUsernameQuery
├── models/             # Tipos y esquemas Zod (api, schema, user, repos)
├── services/           # githubApi: fetch, errores y mapeo de payloads
├── test/               # Setup de Vitest
├── App.tsx             # Shell, estados y composición
├── main.tsx            # Punto de entrada + ErrorBoundary
└── index.css           # Tokens de Tailwind CSS v4
public/
├── fonts/              # JetBrains Mono variable (SIL OFL)
├── favicon.ico
├── og-image.png        # Imagen Open Graph / Twitter Card
├── robots.txt
└── hero-image-github-profile.jpg
```

---

## 🛠️ Comandos

```bash
# Instalar dependencias (pnpm)
pnpm install

# Desarrollo local
pnpm dev

# Build de producción (tsc -b + vite build)
pnpm build

# Preview del build local
pnpm preview

# Type check
pnpm typecheck

# Linter
pnpm lint

# Formateo completo
pnpm format

# Tests
pnpm test

# Tests con cobertura
pnpm test:coverage

# Presupuesto del bundle
pnpm size
```

---

## 🌐 Despliegue y CI

- **CI** (`.github/workflows/ci.yml`) — ejecuta `typecheck`, `lint`, `format:check`, `test:coverage`, `build` y `size` en cada PR y en cada push a `main` o `develop`, con Node 26, pnpm 12.28 y cancelación de runs obsoletos.
- **Vercel** — despliegue continuo conectado al repositorio con `vercel.json` que define el preset de Vite, `pnpm build`, salida en `dist`, rewrite de SPA (`/(.*) → /index.html`), cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`, HSTS) y caché inmutable de un año para los assets con hash en `/assets`.
- **Archivos estáticos** — `robots.txt`, `favicon.ico`, `og-image.png`, `fonts/` y el hero se copian tal cual a `dist` y se sirven antes del rewrite.
- **SEO técnico** — canonical, Open Graph, Twitter Card, `theme-color` y JSON-LD (`WebApplication`) declarados en `index.html`.

URL final: **<https://github-profile-nine-pink.vercel.app/>**

---

## 🧠 Decisiones de diseño

- **Capas unidireccionales**: `models → services → hooks → components → App`. `models/` y `services/` no importan React y se testean sin DOM.
- **Resultado discriminado**: `GitHubResult<T>` es `{ ok: true, data }` o `{ ok: false, error }`; TypeScript obliga a manejar el error antes de leer los datos.
- **Errores con intención**: `not-found` conserva el username, `rate-limit` expone `resetAt` desde `x-ratelimit-reset` y `unexpected` guarda el status HTTP. La UI decide el mensaje, no el servicio.
- **Cancelación real**: `useGitHubProfile` crea un `AbortController` por request y lo aborta en el cleanup; las respuestas de un usuario anterior no pisan el estado actual.
- **Metadata de la URL**: `useUsernameQuery` usa `history.replaceState` para escribir `?user=` sin recargar y escucha `popstate` para reflejar la navegación.
- **Error boundary**: si un componente lanza, se muestra un fallback con botón de recarga en vez de una pantalla en blanco.
- **Tokens CSS-first**: colores y superficies viven en `@theme` dentro de `src/index.css`; no hay `tailwind.config.js` (Tailwind v4).
- **Iconografía tree-shakeable**: `lucide-react` solo incluye los iconos importados; el entry queda bajo el presupuesto de 95 kB.
- **Tipografía self-hosteada**: JetBrains Mono variable en woff2 (40 kB) con `font-display: swap` y fallback monoespaciado; sin pedidos a CDNs externos.
- **Guardrails**: cobertura mínima de 94/90/94/94 y `size-limit` sobre el chunk de entrada.

---

## ♿ Accesibilidad

- **Búsqueda semántica**: `<form role="search">` con `<label>` asociado y nombre accesible.
- **Foco visible** (`:focus-visible`): regla global con outline y anillos explícitos en el input, los enlaces y los botones.
- **Jerarquía estable**: `<h1>` persistente en todos los estados; el nombre del perfil es `h2` y los repos `h3`.
- **Lectores de pantalla**: carga y vacío con `role="status"`, errores con `role="alert"`, y textos `sr-only` para contadores de estrellas, forks y lenguaje.
- **Landmarks**: `<main>` para el contenido y secciones etiquetadas para el perfil y la lista de repositorios.
- **Movimiento reducido**: `prefers-reduced-motion` desactiva animaciones, transiciones y scroll suave.
- **Responsive desde 375 px** con una shell fluida y tarjetas que se apilan.

---

## 🔧 Stack técnico

| Herramienta              | Versión  | Uso                                                         |
| ------------------------ | -------- | ----------------------------------------------------------- |
| React                    | 19.1     | Interfaz de usuario y estado                                |
| TypeScript               | 5.8      | Tipado estricto                                             |
| Vite                     | 7.0      | Servidor de desarrollo, bundler y path aliases              |
| Tailwind CSS             | 4.1      | Estilos utility-first y design tokens (`@tailwindcss/vite`) |
| Zod                      | 4.6      | Validación de las respuestas de la API de GitHub            |
| lucide-react             | 1.89     | Iconografía                                                 |
| JetBrains Mono           | Variable | Tipografía self-hosteada (SIL OFL)                          |
| Vitest + Testing Library | 5.1      | Tests de servicios, hooks, componentes y App                |
| ESLint + Prettier        | 10 / 3   | Linting y formateo automático                               |
| size-limit               | 14.3     | Presupuesto del bundle de entrada                           |

---

## 👤 Autor

Hecho por [@14BryanEspinoza](https://github.com/14BryanEspinoza).

---

## 📝 Licencia

MIT — libre para uso personal y educativo. Ver [LICENSE](LICENSE).
