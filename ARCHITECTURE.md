# ARCHITECTURE - Virtual Try-On (Astro)

## 1. Stack
- App: Astro + TypeScript.
- Procesamiento de imagen mock: Sharp.
- Validacion: Zod.
- Tests: Vitest (unit/integration) + Playwright (e2e).
- Herramienta externa del repo: `tools/mock-api` (Express + Sharp).

## 2. Flujo E2E
1. Usuario sube `person` y `garment` en la pagina principal.
2. Frontend envia `multipart/form-data` a `/api/tryon`.
3. API valida presencia de archivos y construye `TryOnInput`.
4. `processTryOn()` intenta proveedor publico (`TRYON_PUBLIC_API_URL`).
5. Si falla, intenta `TRYON_MOCK_API_URL`.
6. Si vuelve a fallar, ejecuta `MockTryOnAdapter` local determinista.
7. API responde JSON con metadatos y `imageDataUrl`.
8. UI muestra resultado y modo usado.

## 3. Componentes
- `src/pages/index.astro`: UI de carga, estado y render de resultado.
- `src/pages/api/tryon.ts`: endpoint HTTP principal.
- `src/lib/tryOnService.ts`: orquestacion de adaptadores y fallback.
- `src/lib/adapters/publicTryOnAdapter.ts`: llamada a proveedor publico.
- `src/lib/adapters/mockApiAdapter.ts`: llamada a herramienta en `tools/mock-api`.
- `src/lib/adapters/mockTryOnAdapter.ts`: composicion local determinista.
- `src/lib/validation.ts`: validaciones y limites de entrada.
- `src/lib/requestStore.ts`: trazabilidad minima por request.

## 4. Decisiones y trade-offs
- Decision: usar Astro full-stack en lugar de separar frontend/backend.
  - Ventaja: menor complejidad de bootstrap, entrega rapida.
  - Trade-off: menos separacion formal de capas para escalar.
- Decision: proveedor publico configurable + fallback mock.
  - Ventaja: demo realista y estable a la vez.
  - Trade-off: proveedor publico puede variar en latencia o formato.
- Decision: resultado como data URL.
  - Ventaja: no requiere storage externo.
  - Trade-off: payloads mas grandes en respuesta.

## 5. Trazabilidad SPEC -> arquitectura -> tests
- FR-1, FR-2 -> `index.astro`, `api/tryon.ts` -> `tests/integration/tryon-api.test.ts`, `tests/e2e/tryon.spec.ts`
- FR-3 -> `publicTryOnAdapter.ts`, `tryOnService.ts` -> `tests/unit/tryOnService.test.ts`
- FR-4, FR-5 -> `mockApiAdapter.ts`, `mockTryOnAdapter.ts`, `tryOnService.ts` -> `tests/unit/tryOnService.test.ts`
- FR-6 -> `api/tryon.ts`, `index.astro` -> `tests/integration/tryon-api.test.ts`, `tests/e2e/tryon.spec.ts`
- FR-7 -> `validation.ts` -> `tests/unit/validation.test.ts`
- NFR-3 -> configuraciones `vitest.config.ts`, `playwright.config.ts` -> comandos `npm run test`, `npm run test:e2e`

## 6. Riesgos
- Un proveedor publico real puede cambiar contrato sin previo aviso.
- Imagenes complejas no tendran realismo de modelo IA avanzado.

## 7. Mitigaciones
- Contrato normalizado de adaptadores en `types.ts`.
- Fallback local siempre disponible.
- Skill reusable para revisar cambios de contrato.
