# Virtual Try-On Mock API

Mock API determinista para generar un resultado de try-on sin depender de proveedores externos.

## Run

```powershell
cd tools/mock-api
npm install
npm start
```

Servidor por defecto: `http://127.0.0.1:5050`

## Endpoints

- `GET /health`
- `POST /tryon`

Contrato en `openapi.yaml`.

## Uso con la app Astro

Configura en la raiz del proyecto:

- `TRYON_MOCK_API_URL=http://127.0.0.1:5050/tryon`
- `TRYON_PUBLIC_API_URL=<proveedor-publico-opcional>`

Si el proveedor publico falla o no esta configurado, la app usa esta API mock (si esta disponible) y luego fallback local final.
