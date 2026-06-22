# Vínculo Seguro — Demo Constitution
<!-- Demo testeable: asistente bancario conversacional con co-navegación para personas mayores -->

## Core Principles

### I. Persona-First (NO NEGOCIABLE)
Toda decisión de diseño, arquitectura y UX parte de la persona mayor (65+) como usuario primario. La interfaz nunca puede exigir conocimiento tecnológico previo. Reglas absolutas:
- Tipografía mínima 20px; botones táctiles ≥ 60×60px; contraste WCAG AAA
- Cada pantalla expone UNA sola acción principal
- El lenguaje es siempre conversacional, en segunda persona singular, sin tecnicismos
- El error nunca es culpa del usuario; el sistema siempre ofrece una salida segura
- Toda interacción debe poder completarse también por voz

### II. Confianza Primero — Zero Credential Exposure
El usuario NUNCA introduce claves, PINs ni tokens dentro de la demo. La simulación demuestra el flujo sin datos reales:
- Las pantallas bancarias mostradas son mocks visuales (HTML/CSS estático), nunca conexiones reales
- Ningún formulario captura credenciales; si aparece un campo de contraseña, es exclusivamente decorativo/simulado
- La IA guía CON el usuario, no EN LUGAR del usuario; el clic final siempre lo da el usuario
- Los datos de ejemplo (nombre, saldo) deben ser ficticios y visiblemente etiquetados como demo

### III. Co-Navegación Visible (Elemento Diferenciador)
La demo debe materializar el concepto de co-navegación como característica central y testeable:
- Un overlay de cursor/puntero animado señala elementos en pantalla durante las instrucciones de voz/texto
- El spotlight (resaltado circular) guía la atención sin bloquear la interacción del usuario
- El agente puede "señalar" pero el usuario hace clic; esta división debe ser perceptible y verificable en pruebas
- La co-navegación debe poder activarse/desactivarse para testing A/B

### IV. Demo-Testeable por Escenario
Cada flujo de la demo debe ser un escenario discreto, completable en ≤ 5 minutos, con inicio/fin claro:
- Escenarios mínimos obligatorios: (1) Consulta de saldo, (2) Transferencia guiada, (3) Pago de servicio
- Cada escenario inicia con un botón de "Iniciar tarea" y termina con una pantalla de éxito/confirmación
- Los escenarios son idempotentes: reiniciables sin refrescar el navegador
- Debe existir un modo "facilitador" para que el evaluador pueda saltar pasos durante tests de usabilidad

### V. IA Conversacional con Voz Humana
El asistente de IA tiene personalidad cálida y pausada; no es un chatbot genérico:
- El asistente introduce cada paso con una frase corta, luego espera confirmación del usuario
- La síntesis de voz (Web Speech API o equivalente) es obligatoria en la demo; texto y voz son siempre sincrónicos
- El asistente nunca habla mientras el usuario interactúa con la pantalla
- Las respuestas de error del asistente nunca usan palabras como "incorrecto", "fallo" o "error"; usan "volvamos a intentarlo juntos"
- El ritmo puede ajustarse: botón de pausa visible en todo momento

### VI. Simplicidad Arquitectónica para Demo
La demo es una aplicación web de una sola página (SPA) sin dependencias de backend en tiempo real:
- Stack: HTML5 semántico + CSS Vanilla + JavaScript ES6 módulos; sin frameworks pesados
- Todo el estado de la demo vive en memoria del cliente (sessionStorage como máximo)
- Los "bancos simulados" son objetos JSON locales; no hay llamadas a APIs externas reales
- La demo debe correr con `npx serve .` o doble-clic en `index.html`; sin proceso de build obligatorio
- Archivos CSS separados por componente; ningún archivo JS supera 300 líneas

### VII. Accesibilidad como Requisito, no Característica
La demo es para personas mayores; la accesibilidad no es un nice-to-have:
- Todos los elementos interactivos tienen `aria-label` descriptivo en español
- Orden de tabulación lógico y visible (`:focus` siempre estilizado)
- Soporte para zoom del navegador hasta 200% sin romper layout
- Compatible con lectores de pantalla (NVDA/JAWS) en los flujos principales
- Alto contraste activable con un interruptor visible en la interfaz

## Restricciones de Alcance para la Demo

### Qué SÍ incluye la demo
- Simulación de 3 flujos bancarios completos con co-navegación y voz
- Panel de facilitador/evaluador para controlar el demo en presentaciones
- Modo "solo texto" y modo "voz + texto" conmutables
- Pantalla de bienvenida con selector de escenario
- Animación de co-navegación (cursor del agente + spotlight)
- Datos ficticios convincentes (banco: "BancoSeguro Demo", usuario: "Don Carlos, 72 años")

### Qué NO incluye la demo (fuera de alcance explícito)
- Integración con APIs bancarias reales
- Autenticación o gestión de sesiones reales
- Backend, base de datos o servidor propio
- Soporte multi-idioma (solo español colombiano)
- Aplicación móvil nativa (solo web responsiva)

## Flujo de Desarrollo

### Orden de Construcción
1. Design tokens y sistema de diseño (CSS variables, tipografía, colores)
2. Layout base + pantalla de bienvenida
3. Motor de co-navegación (spotlight + cursor del agente)
4. Motor de voz (Web Speech API wrapper)
5. Escenario 1: Consulta de saldo
6. Escenario 2: Transferencia guiada
7. Escenario 3: Pago de servicio
8. Panel de facilitador
9. Pruebas de accesibilidad y ajustes finales

### Criterios de Aceptación por Escenario
Cada escenario se considera completo cuando:
- [ ] Un evaluador externo (no desarrollador) puede completarlo sin instrucciones
- [ ] El cursor del agente señala correctamente cada paso
- [ ] La voz y el texto están sincronizados
- [ ] El escenario es reiniciable con un botón
- [ ] Funciona en Chrome, Firefox y Edge (últimas versiones)

### Nomenclatura de Archivos
```
/index.html               ← Entrada única
/css/
  tokens.css              ← Variables de diseño
  base.css                ← Reset y tipografía
  components/             ← Un CSS por componente
/js/
  main.js                 ← Orquestador principal
  voice-engine.js         ← Web Speech API wrapper
  co-navigation.js        ← Motor spotlight + cursor agente
  scenarios/
    saldo.js
    transferencia.js
    pago.js
  facilitator.js          ← Modo facilitador
/data/
  bank-mock.json          ← Datos ficticios del banco demo
/assets/
  icons/
  fonts/
```

## Governance

Esta constitución es el documento rector de la demo. Cualquier decisión técnica o de diseño que entre en conflicto con estos principios debe resolverse a favor de la constitución o mediante una enmienda explícita y documentada.

- Todos los componentes implementados deben revisarse contra el **Principio I (Persona-First)** antes de considerarse completos
- La adición de cualquier dependencia externa (librería npm, CDN) requiere justificación escrita en el commit
- Los principios **II (Zero Credential Exposure)** y **VII (Accesibilidad)** son no negociables; no admiten excepciones
- El archivo `constitution.md` se actualiza antes de iniciar cualquier nueva fase de desarrollo

**Versión**: 1.0.0 | **Ratificada**: 2026-06-21 | **Última enmienda**: 2026-06-21
