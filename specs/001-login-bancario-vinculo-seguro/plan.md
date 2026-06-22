# Implementation Plan: Login Bancario — Vínculo Seguro

**Branch**: `001-login-bancario-vinculo-seguro` | **Date**: 2026-06-21 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification del login biométrico facial + tradicional con flujo de transferencia bancaria guiada para personas mayores.

---

## Summary

Construir una **demo web estática** (HTML + CSS Vanilla + JS ES6) del sistema de autenticación y flujo bancario de Vínculo Seguro. La demo incluye dos métodos de login (biométrico facial via WebRTC y tradicional con usuario/PIN), co-navegación con spotlight animado, síntesis de voz (Web Speech API) y flujo completo de transferencia en 4 pasos. El deploy objetivo es **GitHub Pages** (rama `gh-pages` o carpeta `/docs`), sin proceso de build, sin backend.

---

## Technical Context

**Language/Version**: HTML5 + CSS3 (Custom Properties) + JavaScript ES6 Modules (sin transpilación)

**Primary Dependencies**:
- `Inter` font — Google Fonts CDN (solo lectura, sin JS)
- `Web Speech API` — nativo en navegadores modernos (sin librería)
- `MediaDevices.getUserMedia` — WebRTC nativo para cámara biométrica
- Sin npm, sin bundler, sin framework

**Storage**: `sessionStorage` (estado de sesión demo) + objeto JSON local `bank-mock.json` (datos ficticios)

**Testing**: Manual (checklist de usabilidad) + validación visual en Chrome/Firefox/Edge

**Target Platform**: Web — Chrome 120+, Firefox 121+, Edge 120+ | GitHub Pages (HTTPS estático)

**Project Type**: Web app estática de una sola página (SPA simulada con routing por estado JS)

**Performance Goals**: Primera pintura útil < 2s en conexión 4G; animaciones a 60fps

**Constraints**:
- Sin proceso de build obligatorio — debe funcionar con `npx serve .` o doble-clic en `index.html`
- Deploy en GitHub Pages: todo el output en carpeta raíz o `/docs`
- Ningún archivo JS > 300 líneas (Principio VI constitución)
- Zero dependencias de red en tiempo de ejecución (excepto Google Fonts CDN)
- Compatible con zoom 200% sin romper layout (Principio VII constitución)

**Scale/Scope**: Demo de presentación — 3 escenarios, ~8 pantallas, ~15 archivos fuente

---

## Constitution Check

*GATE: Verificación contra `.specify/memory/constitution.md` antes de Phase 0.*

| Principio | Estado | Notas |
|-----------|--------|-------|
| I. Persona-First | ✅ PASA | Tipografía ≥20px, botones ≥60px, una acción por pantalla, voz disponible |
| II. Zero Credential Exposure | ✅ PASA | PIN validado localmente contra JSON ficticio; no hay red; cámara solo para demo |
| III. Co-Navegación Visible | ✅ PASA | Spotlight + cursor agente como feature central del login biométrico |
| IV. Demo-Testeable por Escenario | ✅ PASA | Login biométrico y tradicional son escenarios discretos reiniciables |
| V. IA con Voz Humana | ✅ PASA | Web Speech API en todos los pasos del login y flujo |
| VI. Simplicidad Arquitectónica | ✅ PASA | HTML+CSS+JS sin build; GitHub Pages sin configuración especial |
| VII. Accesibilidad | ✅ PASA | ARIA labels en español, foco visible, zoom 200%, modo alto contraste |

**Resultado**: SIN VIOLACIONES — Autorizado para proceder.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-login-bancario-vinculo-seguro/
├── plan.md              ← Este archivo
├── research.md          ← Decisiones técnicas investigadas (Phase 0)
├── data-model.md        ← Entidades y estado de la demo (Phase 1)
├── quickstart.md        ← Cómo correr y desplegar en GitHub Pages (Phase 1)
├── contracts/
│   └── ui-screens.md   ← Contrato de pantallas y transiciones de estado
└── tasks.md             ← (generado por /speckit.tasks — aún no creado)
```

### Source Code (repository root)

```text
vinculo-seguro-demo/
├── index.html                    ← Entrada única; todas las pantallas se renderizan aquí
├── css/
│   ├── tokens.css                ← Variables CSS globales (colores, tipografía, espaciado)
│   ├── base.css                  ← Reset, layout base, utilidades globales
│   └── components/
│       ├── welcome.css           ← Pantalla de bienvenida / selector de asistencia
│       ├── auth.css              ← Contenedor de autenticación (ambos métodos)
│       ├── face-scan.css         ← Overlay de cámara, silueta, animación scanner
│       ├── traditional-login.css ← Formulario usuario + PIN
│       ├── assistant.css         ← Burbuja del asistente conversacional
│       ├── co-nav.css            ← Spotlight y cursor del agente
│       ├── transaction.css       ← Pantallas de flujo de transferencia (4 pasos)
│       └── success.css           ← Pantalla de confirmación y éxito
├── js/
│   ├── main.js                   ← Orquestador: router de pantallas, inicialización
│   ├── voice-engine.js           ← Wrapper Web Speech API (speak/pause/stop)
│   ├── co-navigation.js          ← spotlight(), agentCursor(), pointTo(), clearAll()
│   ├── face-biometric.js         ← WebRTC getUserMedia + simulación escaneo facial
│   ├── scenarios/
│   │   ├── login-biometric.js    ← Flujo completo login biométrico (pasos + voz)
│   │   ├── login-traditional.js  ← Flujo login usuario/PIN + validación local
│   │   └── transaction.js        ← Flujo transferencia 4 pasos (selección→éxito)
│   └── facilitator.js            ← Panel de facilitador (Ctrl+Shift+F)
├── data/
│   ├── bank-mock.json            ← Datos ficticios: usuario, saldo, destinatarios, PIN
│   └── mockup.jpg                ← Referencia visual del wireframe (ya existe)
├── assets/
│   └── icons/
│       └── agent-cursor.svg      ← Ícono del cursor del agente para co-navegación
└── .github/
    └── workflows/
        └── deploy-pages.yml      ← GitHub Actions: deploy automático a GitHub Pages
```

**Structure Decision**: SPA estática con routing por estado JS. Sin carpeta `/docs` separada — GitHub Pages configurado para servir desde la raíz (`/`) de la rama `gh-pages`. El workflow de GitHub Actions hace push a `gh-pages` automáticamente en cada merge a `master`.

---

## Complexity Tracking

Sin violaciones a la constitución. No se requiere justificación de complejidad.

---

## Deployment Architecture

### GitHub Pages — Flujo de Deploy

```
Developer → git push → master branch
                            ↓
              GitHub Actions: deploy-pages.yml
                            ↓
              Copia archivos estáticos a gh-pages branch
                            ↓
              GitHub Pages sirve desde gh-pages/
                            ↓
              URL pública: https://[usuario].github.io/vinculo-seguro-demo/
```

### `deploy-pages.yml` — Estrategia

```yaml
# Trigger: push a master
# Action: usar peaceiris/actions-gh-pages
# Source dir: . (raíz del repo, excluyendo .specify/ .github/ specs/)
# Target branch: gh-pages
# Sin build step — archivos estáticos directos
```

### Por qué NO se usa React ni bundler

| Criterio | Decisión |
|----------|----------|
| Deploy en GitHub Pages | ✅ HTML estático nativo — sin build step |
| Complejidad de la demo | ✅ 3 escenarios, ~8 pantallas — JS Vanilla suficiente |
| Constitución Principio VI | ✅ "Sin proceso de build obligatorio" |
| Mantenibilidad del equipo | ✅ Cualquier persona puede editar HTML/CSS/JS directamente |
| Web Speech API | ✅ Nativa — no necesita React wrapper |
| WebRTC | ✅ Nativa — no necesita librería |

React se consideraría SOLO si se necesitara: gestión de estado complejo entre >10 componentes, SSR, o múltiples desarrolladores trabajando en componentes paralelos. Ninguno aplica para esta demo.

---

## Complexity Tracking

*No hay violaciones constitucionales que justificar.*
