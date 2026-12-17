# Carta Digital

Plataforma web para crear, personalizar y compartir cartas digitales interactivas. Quien recibe la carta abre un sobre animado con sello de cera desde su navegador (pensado mobile-first) sin necesidad de registrarse ni descargar aplicaciones.

## Características principales

- **Editor con vista previa en vivo**: 2 columnas en desktop y pestañas (`Formulario` / `Vista previa`) en móvil.
- **Contenido enriquecido**: mensaje principal, hasta 10 fotos con descripción y fecha, música (YouTube o archivo de audio), lugares especiales, fechas importantes y sueños/deseos.
- **4 temas visuales**: `classic`, `bloom`, `midnight` y `romantic`.
- **Experiencia de apertura**: sobre interactivo 3D con sello de cera y revelación escalonada de secciones.
- **Privacidad opcional**: protección por contraseña validada en base de datos mediante `pgcrypto` (bcrypt) y RPCs `security definer`.
- **Compartir y editar**: generación automática de enlace `/g/:slug`, código QR y modo edición en `/edit/:slug`.

## Stack tecnológico

- **Frontend**: React 18 + TypeScript + Vite
- **Estilos y animaciones**: Tailwind CSS + Framer Motion
- **Routing**: React Router DOM v6
- **Backend, BD y Storage**: Supabase (Postgres + RLS + RPCs + Storage)
- **Iconos y QR**: Lucide React + `qrcode.react`
- **Deploy**: Vercel

## Configuración local

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto gratuito en [Supabase](https://supabase.com).
2. Abre **SQL Editor** → **New query**.
3. Copia y ejecuta el contenido completo de [`supabase/schema.sql`](supabase/schema.sql).
   - Esto crea la tabla `letters`, el trigger de hash de contraseñas, políticas RLS, las RPCs (`get_letter_meta`, `get_letter_content`, `update_letter`) y los buckets `letter-photos` y `letter-audio`.

### 3. Variables de entorno

Copia `.env.example` a `.env` y coloca tus credenciales de **Project Settings → API**:

```env
VITE_SUPABASE_URL=https://tu-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-public-key
```

### 4. Iniciar servidor de desarrollo

```bash
npm run dev
```

## Despliegue en Vercel

El proyecto incluye [`vercel.json`](vercel.json) con reescritura de rutas SPA hacia `/index.html` para que `/create`, `/edit/:slug` y `/g/:slug` funcionen al entrar directamente o recargar.

1. Sube el repositorio a GitHub, GitLab o Bitbucket.
2. Importa el proyecto en [Vercel](https://vercel.com) (Framework Preset: **Vite**).
3. En **Environment Variables**, agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Haz clic en **Deploy**.

## Temas disponibles

| ID | Nombre | Descripción |
| --- | --- | --- |
| `classic` | Clásico | Crema, burdeos y dorado |
| `bloom` | Bloom | Rosa suave y papel marfil |
| `midnight` | Midnight | Fondo nocturno con dorado y plateado |
| `romantic` | Romantic | Carmesí suave, rosa y crema |

## Estructura de carpetas

```text
src/
  components/
    editor/      # DynamicList, LivePreview, MusicSelector, PhotoUploader, ShareSuccessModal, ThemeSelector
    letter/      # Envelope, PasswordGate, LetterContentView, PhotoGallery, PlacesSection, DatesSection, DreamsSection, MusicPlayer, OrnamentDivider
    ui/          # SectionCard
  hooks/         # useDocumentMeta
  lib/           # supabase.ts, types.ts
  pages/         # HomePage, CreatePage, LetterPage, NotFoundPage
  utils/         # slug.ts, theme.ts, youtube.ts
  App.tsx
  main.tsx
supabase/
  schema.sql
```
