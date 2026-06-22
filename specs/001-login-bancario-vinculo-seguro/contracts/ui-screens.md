# UI Screen Contracts — Vínculo Seguro Demo

**Phase 1 — Contratos de pantallas y componentes interactivos**
**Branch**: `001-login-bancario-vinculo-seguro` | **Fecha**: 2026-06-21

---

## Contrato de Pantalla: `welcome`

**ID**: `#screen-welcome`
**Título visible**: "¿Cómo puedo continuar?"

| Elemento | ID | Tipo | Acción | Destino |
|----------|-----|------|--------|---------|
| Tarjeta IA | `#card-ia` | Tarjeta clickeable | click | → `auth-choice` |
| Botón "Comenzar con IA" | `#btn-start-ia` | Botón primario verde | click | → `auth-choice` |
| Botón "Llamar Ahora" | `#btn-call-now` | Botón secundario naranja | click | Simula llamada (modal) |
| Sello privacidad | `#badge-privacy` | Decorativo | — | — |

**Voz al entrar**: *"Bienvenido a Vínculo Seguro. Estoy aquí para ayudarle. ¿Cómo desea continuar hoy?"*
**Co-nav al entrar**: `pointTo('#btn-start-ia')` después de 2s

---

## Contrato de Pantalla: `auth-choice`

**ID**: `#screen-auth-choice`
**Título visible**: "VÍNCULO SEGURO — Autenticación"

| Elemento | ID | Tipo | Acción | Destino |
|----------|-----|------|--------|---------|
| Área silueta facial | `#face-oval-container` | Contenedor video | — | — |
| Badge "IA Activa" | `#badge-ia-active` | Indicador animado | — | — |
| Botón "Comenzar Escaneo" | `#btn-start-scan` | Botón primario verde | click | → `auth-biometric` |
| Botón "Usa otro método" | `#btn-alt-method` | Botón alternativo rojo | click | → `auth-traditional` |
| Recuadro soporte | `#support-box` | Contenedor | — | — |
| Botón "Llamar Soporte" | `#btn-call-support` | Botón soporte | click | → `auth-support` |

**Voz al entrar**: *"Puede identificarse mirando a la cámara, o si prefiere, use su número y PIN."*
**Co-nav al entrar**: `spotlight('#face-oval-container')`

---

## Contrato de Pantalla: `auth-biometric`

**ID**: `#screen-auth-biometric`
**Título visible**: "Registro Con Rostro"

| Elemento | ID | Tipo | Estado inicial | Comportamiento |
|----------|-----|------|---------------|---------------|
| Video stream | `#video-stream` | `<video>` autoplay | Solicita cámara | Muestra video en vivo dentro de `#face-oval` |
| Overlay silueta | `#face-oval` | `<div>` CSS clip | Visible | Marco circular/ovalado fijo |
| Barra de progreso scan | `#scan-progress` | `<progress>` | `value=0` | Animada 0→100 durante 3s de escaneo |
| Línea de scan | `#scan-line` | `<div>` CSS | Oculta | Animación vertical durante escaneo |
| Texto estado | `#scan-status` | `<p>` | "Centre su rostro en el óvalo" | Cambia según paso |
| Botón cancelar | `#btn-cancel-scan` | Botón texto | Visible | → `auth-choice` |

**Secuencia de escaneo**:
1. `getUserMedia` solicitado → mostrar video en `#video-stream`
2. Usuario hace clic en "Comenzar Escaneo" (ya fue a `auth-biometric`)
3. Animación scan-line (3 segundos) + progreso 0→100%
4. Voz: *"Perfecto. Le estoy reconociendo..."*
5. Voz: *"Excelente. Identidad verificada. Bienvenido Don Carlos."*
6. Transición a `dashboard` con animación de éxito

**Fallback** (sin cámara): Auto-transición a `auth-traditional` + mensaje: *"No encontré la cámara. Le ayudaré con otro método."*

---

## Contrato de Pantalla: `auth-traditional`

**ID**: `#screen-auth-traditional`
**Título visible**: "Inicio de Sesión"

| Elemento | ID | Tipo | Validación | Mensaje error |
|----------|-----|------|-----------|---------------|
| Campo usuario | `#input-user-id` | `<input type="tel">` | Solo dígitos, 4-12 | "Por favor ingrese su número de usuario" |
| Campo PIN | `#input-pin` | `<input type="password">` | 4 dígitos | "Volvamos a intentarlo juntos" |
| Puntos PIN | `#pin-dots` | Indicadores visuales | Sincronizados con input | Muestra ● por cada dígito |
| Botón "Entrar" | `#btn-login-submit` | Botón primario verde | Dispara validación | — |
| Contador intentos | `#attempt-counter` | `<p>` oculto | Visible tras 1er fallo | "Le quedan X intentos" |
| Botón soporte | `#btn-support-traditional` | Botón auxiliar | Tras 3 fallos | → `auth-support` |

**Voz al entrar**: *"Ingrese su número de usuario y luego su PIN de cuatro dígitos."*
**Co-nav**: `pointTo('#input-user-id')` → al llenar → `pointTo('#input-pin')` → al llenar → `pointTo('#btn-login-submit')`

---

## Contrato de Pantalla: `dashboard` + `tx-type`

**ID**: `#screen-dashboard`

| Elemento | ID | Contenido |
|----------|-----|-----------|
| Saludo | `#greeting` | "Buenas tardes, Don Carlos 👴" |
| Saldo | `#balance-display` | "$ 850.000" (simulado) |
| Lista operaciones | `#tx-list` | Retirar / Consignar / **Enviar** / Pedir / Recargar |
| Ítem "Enviar" | `#tx-enviar` | Clickeable → `tx-data` |
| Burbuja asistente | `#assistant-bubble` | Texto + voz sincronizados |

**Voz al entrar**: *"Ya está adentro. ¿Qué desea hacer hoy? Puede enviar dinero, consultar su saldo o hacer una recarga."*
**Co-nav**: `pointTo('#tx-enviar')` tras 2s

---

## Contrato de Pantalla: `tx-data` (Paso 1)

**ID**: `#screen-tx-data`

| Elemento | ID | Tipo | Validación |
|----------|-----|------|-----------|
| Campo cuenta destino | `#input-account` | `<input type="tel">` | 16 dígitos, formateado en grupos de 4 |
| Campo monto | `#input-amount` | `<input type="number">` | > 0, ≤ saldo, mínimo 1000 |
| Botón continuar | `#btn-tx-continue` | Verde primario | Valida antes de avanzar |
| Burbuja asistente | `#assistant-bubble` | Guía paso a paso | — |

---

## Contrato de Pantalla: `tx-validate` (Paso 2)

**ID**: `#screen-tx-validate`

| Elemento | ID | Contenido |
|----------|-----|-----------|
| Resumen cuenta | `#summary-account` | "4093 5769 1140" |
| Resumen monto | `#summary-amount` | "$ 100.000 pesos" |
| Burbuja confirmación | `#confirm-bubble` | "¿Todo se ve bien. Continuamos?" |
| Botón "Sí, continuar" | `#btn-confirm-yes` | Verde → `tx-confirm` |
| Botón "Cambiar datos" | `#btn-confirm-edit` | Gris → `tx-data` |

**Voz**: *"Según el saldo, el número de cuenta es cuatro, cero, nueve, tres... y el monto es cien mil pesos. ¿Todo se ve bien? ¿Continuamos?"*

---

## Contrato de Pantalla: `tx-confirm`

**ID**: `#screen-tx-confirm`

| Elemento | ID | Contenido |
|----------|-----|-----------|
| Destinatario | `#confirm-recipient` | "Fantasma Ruiz" |
| Monto oculto | `#confirm-amount-hidden` | "***** €" con nota "(solo visible para usted)" |
| Monto revelado | `#confirm-amount-visible` | Visible al hacer hover/tap |
| Botón confirmar | `#btn-final-confirm` | Verde grande → `tx-success` |
| Botón cambiar | `#btn-final-edit` | Rojo → `tx-data` |

---

## Contrato de Pantalla: `tx-success`

**ID**: `#screen-tx-success`

| Elemento | ID | Contenido |
|----------|-----|-----------|
| Check animado | `#success-check` | SVG animado verde escalado |
| Título | `#success-title` | "Dinero Enviado Correctamente" |
| Detalle monto | `#success-amount` | "Monto enviado: $100.000" |
| Detalle destinatario | `#success-recipient` | "Para: Fantasma Ruiz" |
| Mensaje despedida | `#farewell-message` | "Todo perfecto, un placer ayudar" |
| Botón nueva op | `#btn-new-operation` | → `tx-type` (sin recargar) |

**Voz**: *"¡Perfecto! El dinero fue enviado correctamente a Fantasma Ruiz. Fue un placer ayudarle."*

---

## Componentes Transversales

### Burbuja del Asistente (`#assistant-bubble`)

- Siempre visible en la esquina inferior izquierda
- `aria-live="polite"` para lectores de pantalla
- Se actualiza en cada paso del flujo
- Tiene ícono de avatar del asistente

### Control de Voz (`#voice-controls`)

- Posición: fija, esquina superior derecha
- Botón pausa/reanudar: `#btn-voice-pause`
- Botón voz on/off: `#btn-voice-toggle`
- Visible en TODAS las pantallas

### Panel Facilitador (`#facilitator-panel`)

- Posición: fija, esquina inferior derecha
- Activado con `Ctrl+Shift+F` o `?facilitator=1`
- Botones: Saltar paso, Reiniciar, Ir a pantalla, Velocidad de voz
