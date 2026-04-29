# Copilot Instructions

## Uso esperado
Este repositorio implementa un flujo de virtual try-on en Astro con fallback mock obligatorio. Copilot debe priorizar cambios pequenos, verificables y con pruebas.

## Reglas de codigo
- Mantener TypeScript y contratos de `src/lib/types.ts`.
- Preservar API `/api/tryon` y su forma de respuesta.
- Toda validacion de entradas va en `src/lib/validation.ts`.
- Cambios en adaptadores deben conservar interfaz `TryOnAdapter`.

## Reglas de pruebas
- Todo cambio funcional requiere test unit o integration.
- Cambios de UI del flujo principal deben validar `tests/e2e/tryon.spec.ts`.
- Evitar depender de proveedores externos en tests de CI.

## Reglas documentales
- Si cambian requisitos, actualizar `SPEC.md`.
- Si cambia diseno tecnico, actualizar `ARCHITECTURE.md`.
- Si cambian comandos o workflow, actualizar `README.md` y `AGENTS.md`.
