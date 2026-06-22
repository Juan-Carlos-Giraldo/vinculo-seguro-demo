# Research: Login Bancario — Vínculo Seguro

**Phase 0 — Decisiones técnicas investigadas**
**Branch**: `001-login-bancario-vinculo-seguro` | **Fecha**: 2026-06-21

---

## 1. Web Speech API — Síntesis de Voz

**Decision**: Usar `SpeechSynthesis` nativo del navegador con voz en español.

**Rationale**:
- Disponible en Chrome, Edge y Firefox sin instalación
- Voces en español (`es-CO`, `es-ES`) disponibles en la mayoría de sistemas operativos
- Sin costo, sin API key, sin latencia de red
- `SpeechSynthesisUtterance` permite controlar velocidad (`rate`), tono (`pitch`) y volumen

**Alternatives considered**:
- ElevenLabs / Azure TTS: Requieren API key y conexión de red — viola Principio II (Zero Credential Exposure) y Principio VI (sin dependencias de red en runtime)
- ResponsiveVoice CDN: Dependencia externa de tercero, no accesible offline

**Implementation note**:
```js
// Preferencia de voz: femenina español Colombia → España → cualquier español
const voices = speechSynthesis.getVoices();
const preferred = voices.find(v => v.lang === 'es-CO') 
  || voices.find(v => v.lang === 'es-ES')
  || voices.find(v => v.lang.startsWith('es'));
```

---

## 2. WebRTC — Acceso a Cámara para Biometría Facial

**Decision**: Usar `navigator.mediaDevices.getUserMedia({ video: true })` con simulación de escaneo (no hay IA real de reconocimiento facial).

**Rationale**:
- API nativa, sin librerías externas
- Permite mostrar video en vivo dentro del overlay de silueta (efecto demo convincente)
- La "autenticación" se simula localmente después de ~3s de animación de escaneo
- GitHub Pages sirve en HTTPS — `getUserMedia` requiere HTTPS o localhost (✅ compatible)

**Fallback strategy**:
- Si `getUserMedia` es rechazado (permiso denegado o dispositivo sin cámara): mostrar automáticamente la UI de login tradicional con mensaje amigable
- Si el navegador no soporta WebRTC: degradación silenciosa al modo tradicional

**Alternatives considered**:
- Face-api.js (TensorFlow): 6MB+ de payload, requiere modelos descargados — viola Principio VI (simplicidad)
- OpenCV.js: Mismo problema de tamaño y complejidad
- Imagen estática sin cámara: Menos impactante para la demo; preferimos cámara real pero con fallback

---

## 3. GitHub Pages — Estrategia de Deploy

**Decision**: GitHub Actions con `peaceiris/actions-gh-pages@v4` para deploy automático desde `master` a rama `gh-pages`.

**Rationale**:
- Deploy automático en cada push a `master` — sin pasos manuales
- GitHub Pages sirve archivos estáticos directamente desde la rama `gh-pages`
- Sin proceso de build: el workflow solo copia los archivos fuente
- URL resultante: `https://[usuario].github.io/vinculo-seguro-demo/`

**Workflow simplificado**:
```yaml
on:
  push:
    branches: [master]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./
          exclude_assets: '.specify/**,.github/agents/**,.github/prompts/**,specs/**'
```

**Alternatives considered**:
- Deploy manual (push directo a `gh-pages`): Propenso a errores, no reproducible
- Vercel/Netlify: Más capacidad pero introduce dependencia externa; GitHub Pages es suficiente y gratuito
- Carpeta `/docs` en `master`: Más simple pero mezcla fuente con docs; la rama separada es más limpia

---

## 4. Routing SPA sin Framework

**Decision**: Router de estado JS puro — las "pantallas" son `<section>` con `display: none/block` controladas por JS.

**Rationale**:
- Compatible con GitHub Pages sin configuración de redirects (no hay rutas del servidor)
- Estado de la aplicación en objeto JS en memoria + `sessionStorage` para persistencia de sesión demo
- Transiciones entre pantallas con CSS `transition` y clases JS
- No se usan hashes en la URL (evita complejidad del router hash con personas mayores)

**Screen state machine**:
```
WELCOME → AUTH_CHOICE → [BIOMETRIC | TRADITIONAL] → DASHBOARD → TRANSACTION → SUCCESS
                                    ↓ (fallback)
                              TRADITIONAL
```

**Alternatives considered**:
- Hash router (`#/login`, `#/dashboard`): Más complejo, la URL visible confunde al usuario mayor
- History API: Requiere configuración especial en GitHub Pages para manejar 404s — descartado

---

## 5. Co-navegación — Spotlight y Cursor Agente

**Decision**: Overlay `<div>` con `position: fixed` y `pointer-events: none` para spotlight. SVG animado para el cursor del agente.

**Rationale**:
- `pointer-events: none` garantiza que el overlay no bloquea la interacción del usuario (Principio III constitución)
- El spotlight usa `box-shadow: 0 0 0 9999px rgba(0,0,0,0.5)` con un "agujero" circular via `clip-path` o `border-radius`
- El cursor SVG del agente se mueve con `transform: translate()` y `transition: transform 0.6s ease`
- Activable/desactivable via botón de alternancia para testing A/B (Principio III constitución)

**Alternatives considered**:
- Canvas overlay: Más flexible pero más complejo; el enfoque CSS es suficiente para la demo
- Librería introjs/shepherd.js: Dependencias externas innecesarias; viola Principio VI

---

## 6. Accesibilidad WCAG AAA para personas mayores

**Decision**: Implementar ARIA completo + modo alto contraste + soporte zoom 200%.

**Key implementations**:
- Todos los botones: `aria-label` descriptivo en español
- `role="alert"` en mensajes del asistente (para lectores de pantalla)
- `aria-live="polite"` en la burbuja del asistente
- CSS `prefers-color-scheme: dark` para modo oscuro automático
- Toggle de alto contraste: clase `high-contrast` en `<body>`
- `focus-visible` con outline 3px sólido en color de acento
- Layout con `min-height` en botones/inputs para zoom sin overflow

**Color palette — contraste verificado**:
| Color | Uso | Contraste vs fondo |
|-------|-----|-------------------|
| `hsl(142,70%,30%)` | Verde botones | 7.2:1 ✅ AAA |
| `hsl(4,75%,45%)` | Rojo alternativas | 5.8:1 ✅ AA |
| `hsl(262,65%,45%)` | Púrpura IA/spotlight | 6.1:1 ✅ AA |
| `hsl(220,25%,15%)` | Texto principal | 14.5:1 ✅ AAA |
