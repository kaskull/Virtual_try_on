# AGENTS

## Objetivo
Implementar y mantener la app de virtual try-on con prioridad en estabilidad, trazabilidad de requisitos y pruebas reproducibles.

## Build
- `npm install`
- `npm run dev`
- `npm run build`

## Test
- `npm run test` para unit + integration.
- `npm run playwright:install` (una sola vez por entorno) y `npm run test:e2e`.
- `npm run test:all` para ejecucion completa.

## Convenciones
- TypeScript estricto y contratos compartidos en `src/lib/types.ts`.
- Validaciones de entrada centralizadas en `src/lib/validation.ts`.
- Endpoint HTTP del flujo principal en `src/pages/api/tryon.ts`.
- Cada cambio en requisitos debe actualizar `SPEC.md`, `ARCHITECTURE.md` y tests.

## Reglas especificas
- Nunca romper fallback: siempre debe existir una ruta funcional mock.
- No acoplar UI a proveedor concreto; usar respuesta normalizada.
- Mantener deterministicidad en modo mock para evitar flaky tests.
- Evitar cambios destructivos de git no solicitados.

## Definition of Done
- Build pasa.
- Tests requeridos pasan.
- Documentacion requerida actualizada y coherente.
- Trazabilidad entre criterios de aceptacion y pruebas verificada.
