# Data Model: Login Bancario — Vínculo Seguro

**Phase 1 — Entidades, estado de la demo y transiciones**
**Branch**: `001-login-bancario-vinculo-seguro` | **Fecha**: 2026-06-21

---

## Entidades del Dominio

### `AppState` — Estado global de la aplicación (en memoria)

```js
const AppState = {
  currentScreen: 'welcome',          // string: ver enum de pantallas abajo
  authMethod: null,                  // 'biometric' | 'traditional' | null
  user: null,                        // objeto Usuario (tras autenticación)
  transaction: {                     // estado del flujo de transferencia
    type: null,                      // 'enviar' | 'retirar' | 'consignar' | 'pedir' | 'recargar'
    targetAccount: '',               // string número de cuenta destino
    amount: 0,                       // number monto en pesos
    confirmed: false,                // boolean
    recipient: null                  // objeto Destinatario
  },
  voice: {
    enabled: true,                   // boolean — activado por defecto
    paused: false,                   // boolean
    rate: 0.85                       // number — velocidad (0.1–2.0; <1 = más lento = más claro)
  },
  coNav: {
    enabled: true,                   // boolean — co-navegación activa
    spotlightTarget: null            // selector CSS | null
  },
  facilitatorMode: false             // boolean — activado con Ctrl+Shift+F o ?facilitator=1
};
```

---

### `Usuario` — Objeto del usuario ficticio

```js
// Fuente: data/bank-mock.json
{
  "id": "demo-001",
  "nombre": "Don Carlos",
  "apellido": "Ramírez",
  "edad": 72,
  "banco": "BancoSeguro Demo",
  "cuenta": "4093 5769 1140",
  "saldo": 850000,
  "pin_valido": "1234",
  "avatar": "👴"
}
```

---

### `Destinatario` — Cuenta destino de transferencia

```js
// Fuente: data/bank-mock.json → destinatarios[]
{
  "id": "dest-001",
  "nombre": "Fantasma Ruiz",
  "cuenta": "1234 5678 9012",
  "banco": "BancoColombia Demo"
}
```

---

### `Pantalla` — Enum de pantallas / estados de la SPA

| ID | Nombre visible | Activada por |
|----|---------------|-------------|
| `welcome` | Bienvenida / ¿Cómo continuar? | Inicio de app |
| `auth-choice` | Autenticación Vínculo Seguro | Botón "Comenzar con IA" |
| `auth-biometric` | Registro Con Rostro | Botón "Comenzar Escaneo" (en auth-choice) |
| `auth-traditional` | Inicio de Sesión Normal | Botón rojo "Usa otro método" |
| `auth-support` | Soporte Inmediato | Botón "Llamar Soporte" |
| `dashboard` | Dashboard principal | Auth exitosa (cualquier método) |
| `tx-type` | ¿Tipo de transacción? | Botón "Realizar operación" |
| `tx-data` | Paso 1: Llenar datos | Selección de "Enviar" |
| `tx-validate` | Paso 2: Validar datos | Botón "Continuar" en tx-data |
| `tx-confirm` | Confirmación + privacidad | Botón "Sí, continuar" en tx-validate |
| `tx-success` | Dinero Enviado Correctamente | Botón "Confirmar envío" |

---

### `Paso de Escenario` — Unidad atómica del flujo guiado

```js
{
  id: 'bio-step-1',
  screen: 'auth-biometric',
  voiceText: 'Mire directamente a la cámara y mantenga su rostro dentro del óvalo.',
  spotlight: '#face-oval-container',
  agentCursorTarget: '#btn-start-scan',
  waitForAction: 'btn-start-scan:click',
  nextStep: 'bio-step-2'
}
```

---

## Reglas de Validación

### Login tradicional
- `numeroUsuario`: solo dígitos, longitud 4–12; mensaje si vacío: "Por favor ingrese su número de usuario"
- `pin`: solo dígitos, exactamente 4 dígitos; enmascarado; mensaje si incorrecto: "Volvamos a intentarlo juntos"
- Máximo 3 intentos fallidos → mostrar "Llamar Soporte"

### Transferencia
- `targetAccount`: exactamente 16 dígitos (con o sin espacios); formato display: grupos de 4
- `amount`: número entero > 0, ≤ saldo disponible; mensaje si excede: "El monto supera su saldo disponible"
- `amount` mínimo: $1.000 pesos

---

## Transiciones de Estado (State Machine)

```
[welcome]
    │ click "Comenzar con IA"
    ▼
[auth-choice]
    │ click "Comenzar Escaneo"          │ click "Usa otro método"
    ▼                                   ▼
[auth-biometric]                  [auth-traditional]
    │ escaneo completo (~3s)            │ PIN correcto
    │ OR fallback si no cámara         │
    └──────────────┬────────────────────┘
                   ▼
              [dashboard]
                   │ click "Realizar operación"
                   ▼
              [tx-type]
                   │ click "Enviar"
                   ▼
              [tx-data]
                   │ click "Continuar"
                   ▼
             [tx-validate]
                   │ click "Sí, continuar"
                   ▼
             [tx-confirm]
                   │ click "Confirmar envío"
                   ▼
             [tx-success]
                   │ click "Nueva operación"
                   ▼
              [tx-type] ← reinicio del flujo sin recargar

Rutas de error:
[auth-traditional] → 3 fallos → [auth-support]
[auth-biometric] → sin cámara → [auth-traditional]
[tx-validate] → click "Cambiar datos" → [tx-data]
[tx-confirm] → click "Cambiar datos" → [tx-data]
```
