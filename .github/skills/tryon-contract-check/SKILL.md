---
name: tryon-contract-check
description: Revisa que cambios de virtual try-on mantengan coherencia entre SPEC, arquitectura, endpoint y pruebas.
---

# Skill: Try-On Contract Check

## Cuando usar
Usar antes de merge cuando se modifiquen:
- `SPEC.md`
- `ARCHITECTURE.md`
- `src/pages/api/tryon.ts`
- adaptadores en `src/lib/adapters/`
- pruebas en `tests/`

## Inputs
- Diff de cambios actuales.
- `SPEC.md`.
- `ARCHITECTURE.md`.
- `tools/mock-api/openapi.yaml`.

## Procedimiento
1. Verificar que los campos de respuesta de `/api/tryon` siguen incluyendo:
   - `mode`
   - `provider`
   - `fallbackUsed`
   - `durationMs`
   - `imageDataUrl`
2. Comprobar que los MIME soportados en codigo coinciden con SPEC/OpenAPI.
3. Confirmar que existe ruta de fallback cuando falla proveedor publico.
4. Revisar trazabilidad FR/NFR de `SPEC.md` con pruebas actuales.
5. Reportar gaps con severidad alta/media/baja.

## Output esperado
- Lista de hallazgos.
- Riesgos de regresion.
- Checklist final de coherencia (pass/fail por item).

## No usar
- Para cambios puramente cosmeticos sin tocar flujo try-on.
