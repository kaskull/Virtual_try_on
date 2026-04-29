# Virtual Try-On App (Astro)

## Tema elegido y justificacion
El tema es **virtual try-on de ropa**. Se eligio porque permite evaluar un flujo completo de producto IA con valor visible para usuario final: carga de entradas reales (persona + prenda), orquestacion de proveedor externo y resiliencia mediante fallback mock para garantizar continuidad operativa en demos y CI.

## Que incluye este repo
- App web Astro funcional para subir dos fotos y obtener resultado try-on.
- Integracion configurable con proveedor publico via `TRYON_PUBLIC_API_URL`.
- Fallback obligatorio a mock API en `tools/mock-api` y fallback local final.
- Documentacion evaluable: `SPEC.md`, `ARCHITECTURE.md`, `AGENTS.md`, `.github/copilot-instructions.md`.
- Skill reutilizable: `.github/skills/tryon-contract-check/SKILL.md`.
- Tests: unit, integration y e2e.

## Requisitos
- Node 22+
- npm 10+

## Quickstart
```powershell
npm install
npm run dev
```

Abrir: `http://127.0.0.1:4321`

## Variables de entorno
Opcionales en un archivo `.env` en la raiz:

```env
TRYON_PUBLIC_API_URL=
TRYON_PUBLIC_API_KEY=
TRYON_MOCK_API_URL=http://127.0.0.1:5050/tryon
TRYON_FORCE_MOCK=false
```

Notas:
- Si `TRYON_PUBLIC_API_URL` no esta definido o falla, se activa fallback.
- Si `TRYON_MOCK_API_URL` esta disponible, se usa antes del mock local.
- `TRYON_FORCE_MOCK=true` fuerza el modo mock.

## Comandos
```powershell
npm run dev
npm run build
npm run test
npm run playwright:install
npm run test:e2e
npm run test:all
```

## Ejecutar herramienta mock (tools)
```powershell
cd tools/mock-api
npm install
npm start
```

## Estructura principal
- `src/pages/index.astro`: UI principal.
- `src/pages/api/tryon.ts`: endpoint de negocio.
- `src/lib/*`: tipos, validacion, adaptadores y servicio de fallback.
- `tests/unit`: pruebas de reglas y fallback.
- `tests/integration`: pruebas del endpoint.
- `tests/e2e`: flujo de usuario con Playwright.
- `tools/mock-api`: herramienta mock runnable con OpenAPI.

## Como regenerar esta app desde IA
1. Crear un repo vacio.
2. Pedir al agente IA: "Genera app Astro virtual try-on con proveedor publico + fallback mock, docs SPEC/ARCHITECTURE/AGENTS, skill en .github/skills y herramienta en tools/mock-api con tests".
3. Verificar que se creen los archivos requeridos por rubrica.
4. Ejecutar `npm install` y `npm run test`.
5. Ejecutar `npm run playwright:install` y `npm run test:e2e`.
6. Validar coherencia documental y trazabilidad FR/NFR en pruebas.
