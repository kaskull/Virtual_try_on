# SPEC - Virtual Try-On (Astro)

## 1. Problema
Los usuarios quieren visualizar rapidamente como se veria una prenda sobre su foto sin instalar software especializado. Para una demo evaluable, se necesita una app web simple que reciba dos imagenes (persona y prenda) y entregue una imagen resultado de try-on.

## 2. Casos de uso
- CU-1: Usuario sube foto de persona y foto de prenda y obtiene resultado generado.
- CU-2: Si el proveedor publico no responde, el sistema devuelve resultado por fallback mock.
- CU-3: Usuario recibe mensaje claro del modo usado (`public`, `mock-api` o `mock`).
- CU-4: Usuario recibe error claro cuando falta algun archivo o el formato no es valido.

## 3. Requisitos funcionales
- FR-1: La UI debe permitir subir exactamente dos imagenes: persona y prenda.
- FR-2: La API `/api/tryon` debe aceptar `multipart/form-data` con campos `person` y `garment`.
- FR-3: El backend debe intentar proveedor publico cuando exista configuracion valida.
- FR-4: Si falla proveedor publico, debe activar fallback a mock API (`tools/mock-api`) cuando este configurada.
- FR-5: Si fallback mock API falla o no existe, debe activar fallback local determinista.
- FR-6: La respuesta debe incluir `mode`, `provider`, `fallbackUsed`, `durationMs` e `imageDataUrl`.
- FR-7: Soportar formatos `image/png`, `image/jpeg`, `image/webp`.

## 4. Requisitos no funcionales
- NFR-1: Tiempo de respuesta objetivo en modo mock menor a 8 segundos en entorno local.
- NFR-2: Flujo funcional tanto desktop como mobile.
- NFR-3: Tests automatizados para unit, integration y e2e.
- NFR-4: Comportamiento determinista en modo mock para reducir flakiness en CI.

## 5. Criterios de aceptacion
- AC-1 (FR-1/FR-2): Dado un usuario en la home, cuando sube ambas imagenes y envia, entonces se invoca `/api/tryon` correctamente.
- AC-2 (FR-3/FR-4/FR-5): Dado fallo en proveedor publico, cuando se procesa solicitud, entonces se entrega resultado mock (API o local) sin romper flujo.
- AC-3 (FR-6): Dado una respuesta exitosa, entonces el frontend muestra imagen y metadatos de modo/proveedor/fallback.
- AC-4 (FR-7): Dado archivo con MIME no soportado, entonces la API responde error descriptivo.
- AC-5 (NFR-3): Dado pipeline local de pruebas, entonces `npm run test`, `npm run test:e2e` pasan.

## 6. Fuera de alcance
- Segmentacion anatomica avanzada por IA de produccion.
- Autenticacion de usuarios.
- Persistencia de resultados en base de datos externa.
